import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { HindsightClient } from "@vectorize-io/hindsight-client";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, "data.json");

function loadData() {
  try { return JSON.parse(fs.readFileSync(dataFile, "utf8")); }
  catch { return { tickets: [
    { id: "T-1001", customer: "Aarav Mehta", issue: "Refund not received", status: "Open", priority: "High", date: new Date().toISOString() },
    { id: "T-1002", customer: "Maya Rao", issue: "Cannot update account email", status: "In Progress", priority: "Medium", date: new Date().toISOString() },
    { id: "T-1003", customer: "Ishaan Verma", issue: "Order tracking delay", status: "Resolved", priority: "Low", date: new Date().toISOString() }
  ] }; }
}
function saveData(data) { fs.writeFileSync(dataFile, JSON.stringify(data, null, 2)); }

let hindsight = null;
const bankId = process.env.HINDSIGHT_BANK_ID || "resolveai-support-demo";
if (process.env.HINDSIGHT_API_KEY) {
  hindsight = new HindsightClient({
    baseUrl: process.env.HINDSIGHT_BASE_URL || "https://api.hindsight.ai",
    apiKey: process.env.HINDSIGHT_API_KEY
  });
}

app.get("/api/health", (_req, res) => res.json({
  ok: true,
  app: "ResolveAI",
  hindsightConfigured: Boolean(hindsight),
  groqConfigured: Boolean(process.env.GROQ_API_KEY)
}));

app.get("/api/tickets", (_req, res) => res.json(loadData().tickets));
app.post("/api/tickets", (req, res) => {
  const { customer, issue, priority = "Medium" } = req.body;
  if (!customer || !issue) return res.status(400).json({ error: "Customer and issue are required." });
  const data = loadData();
  const ticket = { id: `T-${Date.now().toString().slice(-6)}`, customer, issue, priority, status: "Open", date: new Date().toISOString() };
  data.tickets.unshift(ticket); saveData(data); res.status(201).json(ticket);
});
app.patch("/api/tickets/:id", (req, res) => {
  const data = loadData();
  const ticket = data.tickets.find(t => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: "Ticket not found." });
  if (["Open", "In Progress", "Resolved"].includes(req.body.status)) ticket.status = req.body.status;
  saveData(data); res.json(ticket);
});

app.post("/api/chat", async (req, res) => {
  const { customerId = "demo-customer", customerName = "Demo Customer", message } = req.body;
  if (!message?.trim()) return res.status(400).json({ error: "Please enter a message." });

  let recalled = [];
  let memoryStatus = "not-connected";
  if (hindsight) {
    try {
      const result = await hindsight.recall(bankId, `Customer ID: ${customerId}. ${message}`);
      recalled = (result.results || []).map(item => item.text).filter(Boolean).slice(0, 6);
      memoryStatus = "recalled";
    } catch (e) {
      memoryStatus = "error";
      console.error("Hindsight recall:", e.message);
    }
  }

  const memoryText = recalled.length ? recalled.map((m, i) => `${i + 1}. ${m}`).join("\n") : "No previous memories found.";
  const systemPrompt = `You are ResolveAI, a helpful and professional customer support agent.
Customer: ${customerName} (ID: ${customerId}).
Use the recalled customer history below when relevant. Never claim an issue is resolved unless you have actually done so.
If the issue needs a human, say so clearly and recommend creating/escalating a ticket.
Be concise, empathetic, and practical. Do not invent order, payment, or account facts.
Previous customer memories:
${memoryText}`;

  let reply;
  if (process.env.GROQ_API_KEY) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
          messages: [{ role: "system", content: systemPrompt }, { role: "user", content: message }],
          temperature: 0.4
        })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message || "Groq request failed");
      reply = body.choices?.[0]?.message?.content || "I couldn't generate a response. Please try again.";
    } catch (e) {
      console.error("Groq:", e.message);
      return res.status(502).json({ error: "AI response failed. Check your Groq API key and try again." });
    }
  } else {
    reply = "Thanks for explaining the issue. I can help you investigate it. Please share the relevant order or ticket reference so I can guide you accurately. (Demo mode: add a Groq API key for live AI responses.)";
  }

  let retained = false;
  if (hindsight) {
    try {
      await hindsight.retain(bankId,
        `Customer ID: ${customerId}; Customer name: ${customerName}; Customer message: ${message}; ResolveAI response: ${reply}`);
      retained = true;
    } catch (e) { console.error("Hindsight retain:", e.message); }
  }
  res.json({ reply, memoriesUsed: recalled.length, memoryStatus, retained, recalled });
});

app.listen(PORT, () => console.log(`ResolveAI API running at http://localhost:${PORT}`));
