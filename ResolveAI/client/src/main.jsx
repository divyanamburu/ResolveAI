import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { LayoutDashboard, MessageCircle, Ticket, BrainCircuit, Search, Bell, Plus, Send, Sparkles, CheckCircle2, Clock3, AlertCircle, Menu, ChevronDown, Zap, ShieldCheck, Headphones, ArrowUpRight } from "lucide-react";
import "./style.css";

const API = "http://localhost:5000/api";
function App() {
  const [page, setPage] = useState("Overview");
  const [tickets, setTickets] = useState([]);
  const [messages, setMessages] = useState([{ role: "assistant", text: "Hello! I'm ResolveAI. I can help with orders, refunds, account access and more. I also remember useful details from previous conversations. What can I help you with today?" }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [customer, setCustomer] = useState("Aarav Mehta");
  const [customerId, setCustomerId] = useState("cust-aarav-001");
  const [memoryInfo, setMemoryInfo] = useState(null);
  const [health, setHealth] = useState({});
  const [showNew, setShowNew] = useState(false);
  const [newCustomer, setNewCustomer] = useState("");
  const [newIssue, setNewIssue] = useState("");
  const [newPriority, setNewPriority] = useState("Medium");
  const [search, setSearch] = useState("");

  async function refresh() {
    try {
      const [t, h] = await Promise.all([fetch(`${API}/tickets`), fetch(`${API}/health`)]);
      setTickets(await t.json()); setHealth(await h.json());
    } catch { setHealth({ ok: false }); }
  }
  useEffect(() => { refresh(); }, []);

  async function sendMessage(e) {
    e?.preventDefault(); if (!input.trim() || busy) return;
    const text = input.trim(); setInput(""); setMessages(m => [...m, { role: "user", text }]); setBusy(true); setMemoryInfo(null);
    try {
      const r = await fetch(`${API}/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customerId, customerName: customer, message: text }) });
      const data = await r.json(); if (!r.ok) throw new Error(data.error || "Request failed");
      setMessages(m => [...m, { role: "assistant", text: data.reply }]);
      setMemoryInfo(data);
    } catch (err) { setMessages(m => [...m, { role: "assistant", text: `Connection issue: ${err.message}. Please check that the backend is running.` }]); }
    finally { setBusy(false); }
  }
  async function createTicket(e) {
    e.preventDefault();
    const r = await fetch(`${API}/tickets`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customer: newCustomer, issue: newIssue, priority: newPriority }) });
    if (r.ok) { setShowNew(false); setNewCustomer(""); setNewIssue(""); refresh(); setPage("Tickets"); }
  }
  async function updateStatus(id, status) {
    await fetch(`${API}/tickets/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }); refresh();
  }
  const open = tickets.filter(t => t.status === "Open").length;
  const progress = tickets.filter(t => t.status === "In Progress").length;
  const resolved = tickets.filter(t => t.status === "Resolved").length;
  const nav = [{name:"Overview",icon:LayoutDashboard},{name:"AI Support",icon:MessageCircle},{name:"Tickets",icon:Ticket},{name:"Memory Center",icon:BrainCircuit}];
  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brandmark"><Headphones size={21}/></div><div><b>resolve<span>ai</span></b><small>SUPPORT INTELLIGENCE</small></div></div>
      <div className="workspace"><div className="workspace-icon">N</div><div><b>Nova Commerce</b><small>Workspace</small></div><ChevronDown size={15}/></div>
      <div className="navlabel">WORKSPACE</div>
      {nav.map(n=><button key={n.name} className={`navitem ${page===n.name?"active":""}`} onClick={()=>setPage(n.name)}><n.icon size={18}/>{n.name}{n.name==="Tickets"&&<span className="navcount">{tickets.length}</span>}</button>)}
      <div className="side-bottom"><div className="memory-card"><div className="memory-icon"><BrainCircuit size={17}/></div><b>Memory is active</b><p>ResolveAI learns from every support conversation.</p><span className="online-dot"/> Hindsight connection {health.hindsightConfigured?"ready":"needs API key"}</div><div className="profile"><div className="avatar">DN</div><div><b>Divya N.</b><small>Team workspace</small></div><ChevronDown size={15}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><div className="status"><i className={health.ok?"green":"red"}/> {health.ok?"System operational":"Backend offline"}</div><button className="iconbtn"><Bell size={18}/></button><div className="avatar small">DN</div></div></header>
      <div className="content">
        {page==="Overview"&&<><div className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> CUSTOMER EXPERIENCE OVERVIEW</div><h1>Good evening, Divya <span>✦</span></h1><p>Here's what's happening across your support workspace today.</p></div><button className="primary" onClick={()=>setPage("AI Support")}><MessageCircle size={16}/> Open AI Support</button></div>
          <div className="hero"><div className="hero-copy"><div className="hero-tag"><Zap size={13}/> MEMORY-POWERED SUPPORT</div><h2>Every conversation makes<br/>your support smarter.</h2><p>ResolveAI remembers customer context, learns from past resolutions and helps your team deliver support that feels personal.</p><button className="hero-btn" onClick={()=>setPage("AI Support")}>Try the AI agent <ArrowUpRight size={15}/></button></div><div className="hero-art"><div className="orbit orbit1"/><div className="orbit orbit2"/><div className="brain"><BrainCircuit size={62}/></div><div className="float-card fc1"><CheckCircle2 size={15}/> Memory retained</div><div className="float-card fc2"><Sparkles size={15}/> Context recalled</div></div></div>
          <div className="section-head"><div><h3>Support performance</h3><p>Live snapshot of your ticket activity</p></div><span className="period">Today <ChevronDown size={14}/></span></div>
          <div className="stats"><Stat icon={Ticket} label="Total tickets" value={tickets.length} note="Across all customers" tone="blue"/><Stat icon={AlertCircle} label="Open tickets" value={open} note="Needs attention" tone="orange"/><Stat icon={Clock3} label="In progress" value={progress} note="Being handled" tone="purple"/><Stat icon={CheckCircle2} label="Resolved" value={resolved} note="Successfully closed" tone="green"/></div>
          <div className="lower"><div className="panel recent"><div className="panel-head"><div><h3>Recent tickets</h3><p>Latest customer support requests</p></div><button className="textbtn" onClick={()=>setPage("Tickets")}>View all <ArrowUpRight size={14}/></button></div><TicketRows tickets={tickets.slice(0,4)} updateStatus={updateStatus}/></div><div className="panel insight"><div className="panel-head"><div><h3><BrainCircuit size={17}/> Memory insights</h3><p>What your AI agent is learning</p></div></div><div className="insight-row"><div className="insight-ico"><MessageCircle size={16}/></div><div><b>Conversation context</b><small>Customer history is recalled before responses.</small></div></div><div className="insight-row"><div className="insight-ico violet"><Sparkles size={16}/></div><div><b>Personalized support</b><small>Past preferences guide future interactions.</small></div></div><div className="insight-row"><div className="insight-ico greenbg"><ShieldCheck size={16}/></div><div><b>Resolution continuity</b><small>Previous attempts help avoid repeated steps.</small></div></div><button className="memory-link" onClick={()=>setPage("Memory Center")}>Explore memory center <ArrowUpRight size={14}/></button></div></div>
        </>}
        {page==="AI Support"&&<><div className="page-title"><div><div className="eyebrow"><Sparkles size={14}/> RESOLVEAI ASSISTANT</div><h1>AI Support Desk</h1><p>Chat with a memory-powered support agent.</p></div><span className="live-pill"><i/> Agent online</span></div><div className="chat-layout"><div className="chat-panel"><div className="chat-head"><div className="bot-avatar"><Headphones size={20}/></div><div><b>ResolveAI Assistant</b><small><i/> Powered by Groq + Hindsight</small></div><button className="reset" onClick={()=>{setMessages([{role:"assistant",text:"Hello! I'm ResolveAI. I can help with orders, refunds, account access and more. What can I help you with today?"}]);setMemoryInfo(null)}}>New conversation</button></div><div className="customer-strip"><div className="avatar">AM</div><div><b>{customer}</b><small>Customer profile · {customerId}</small></div><select value={customerId} onChange={e=>{setCustomerId(e.target.value);setCustomer(e.target.value==="cust-aarav-001"?"Aarav Mehta":e.target.value==="cust-maya-002"?"Maya Rao":"Ishaan Verma");setMessages([{role:"assistant",text:"Hi! I'm ready to help. What can I do for you?"}]);setMemoryInfo(null)}}><option value="cust-aarav-001">Aarav Mehta</option><option value="cust-maya-002">Maya Rao</option><option value="cust-ishaan-003">Ishaan Verma</option></select></div><div className="messages">{messages.map((m,i)=><div key={i} className={`message ${m.role}`}><div className="msg-icon">{m.role==="assistant"?<Sparkles size={14}/>:customer.slice(0,1)}</div><div className="bubble"><small>{m.role==="assistant"?"RESOLVEAI":"CUSTOMER"}</small><p>{m.text}</p></div></div>)}{busy&&<div className="message assistant"><div className="msg-icon"><Sparkles size={14}/></div><div className="bubble"><small>RESOLVEAI</small><p className="typing">Thinking and checking customer memory<span>.</span><span>.</span><span>.</span></p></div></div>}</div><form className="composer" onSubmit={sendMessage}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Describe your issue or ask a question..." /><button disabled={busy||!input.trim()}><Send size={17}/></button></form><div className="composer-note">ResolveAI can make mistakes. Verify important account or payment details.</div></div><div className="right-rail"><div className="panel"><h3><BrainCircuit size={17}/> Memory activity</h3><p className="muted">Live memory trace for this conversation</p>{memoryInfo?<><div className="trace"><div className="trace-step done"><CheckCircle2 size={16}/><div><b>Recall completed</b><small>{memoryInfo.memoriesUsed} relevant memories found</small></div></div><div className={`trace-step ${memoryInfo.retained?"done":"pending"}`}><CheckCircle2 size={16}/><div><b>Retain conversation</b><small>{memoryInfo.retained?"New interaction stored in Hindsight":"Not confirmed — check API setup"}</small></div></div></div>{memoryInfo.recalled?.length>0&&<div className="recalled"><b>Recalled context</b>{memoryInfo.recalled.map((m,i)=><p key={i}>{m}</p>)}</div>}</>:<div className="empty-memory"><BrainCircuit size={30}/><b>Waiting for a conversation</b><small>Send a message to see recall and retain activity here.</small></div>}</div><div className="panel tips"><h3><Zap size={16}/> Try these prompts</h3>{["I still haven't received my refund.","I contacted support about this yesterday.","Can you help me update my account?"].map(x=><button key={x} onClick={()=>setInput(x)}>{x}<ArrowUpRight size={13}/></button>)}</div></div></div></>}
        {page==="Tickets"&&<><div className="page-title"><div><div className="eyebrow">SUPPORT OPERATIONS</div><h1>Ticket management</h1><p>Track customer issues from first report to resolution.</p></div><button className="primary" onClick={()=>setShowNew(true)}><Plus size={16}/> Create ticket</button></div><div className="panel ticket-panel"><div className="panel-head"><div><h3>All tickets <span className="count">{tickets.length}</span></h3><p>Manage and update support requests</p></div><div className="searchbox"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tickets..."/></div></div><TicketRows tickets={tickets.filter(t=>(t.customer+t.issue+t.id).toLowerCase().includes(search.toLowerCase()))} updateStatus={updateStatus}/></div></>}
        {page==="Memory Center"&&<><div className="page-title"><div><div className="eyebrow"><BrainCircuit size={14}/> HINDSIGHT MEMORY LAYER</div><h1>Memory Center</h1><p>Understand how ResolveAI remembers and recalls customer context.</p></div><span className={`live-pill ${health.hindsightConfigured?"":"warn"}`}><i/> {health.hindsightConfigured?"Hindsight connected":"API key required"}</span></div><div className="memory-hero"><div className="memory-big"><BrainCircuit size={36}/></div><div><h2>From conversations to context.</h2><p>Hindsight stores useful information from previous interactions and retrieves relevant memories when a customer returns.</p></div></div><div className="memory-grid"><div className="panel"><div className="stepnum">01</div><h3>Retain</h3><p>After each conversation, ResolveAI sends the customer message and response to Hindsight for long-term memory.</p><code>hindsight.retain(bankId, content)</code></div><div className="panel"><div className="stepnum">02</div><h3>Recall</h3><p>Before generating a reply, ResolveAI searches for relevant memories using the customer ID and current question.</p><code>hindsight.recall(bankId, query)</code></div><div className="panel"><div className="stepnum">03</div><h3>Respond better</h3><p>Retrieved context is added to the AI prompt so the agent can avoid asking customers to repeat known details.</p><code>Groq + recalled context</code></div></div><div className="panel demo-callout"><b>How to demonstrate memory</b><ol><li>Select Aarav Mehta and say: “My refund for order 7842 is still pending.”</li><li>Wait for the reply. The conversation is retained in Hindsight.</li><li>Send another message: “I contacted you about this before. What do you remember?”</li><li>Show the Memory Activity panel with the recalled context and retained status.</li></ol><small>Use the same customer profile for both messages. Hindsight must be connected for a real memory demonstration.</small></div></>}
      </div>
    </main>
    {showNew&&<div className="modal-backdrop"><form className="modal" onSubmit={createTicket}><button type="button" className="close" onClick={()=>setShowNew(false)}>×</button><div className="eyebrow">NEW SUPPORT REQUEST</div><h2>Create ticket</h2><label>Customer name<input required value={newCustomer} onChange={e=>setNewCustomer(e.target.value)} placeholder="e.g. Priya Sharma"/></label><label>Issue description<textarea required value={newIssue} onChange={e=>setNewIssue(e.target.value)} placeholder="Describe the customer's issue..."/></label><label>Priority<select value={newPriority} onChange={e=>setNewPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label><button className="primary full">Create support ticket</button></form></div>}
  </div>;
}
function Stat({icon:Icon,label,value,note,tone}) { return <div className="stat"><div className={`stat-icon ${tone}`}><Icon size={18}/></div><div><small>{label}</small><strong>{value}</strong><span>{note}</span></div></div>; }
function TicketRows({tickets,updateStatus}) { return <div className="ticket-table"><div className="table-head"><span>TICKET</span><span>CUSTOMER / ISSUE</span><span>PRIORITY</span><span>STATUS</span><span>UPDATE</span></div>{tickets.map(t=><div className="table-row" key={t.id}><b className="ticket-id">{t.id}</b><div className="issue-cell"><b>{t.customer}</b><small>{t.issue}</small></div><span className={`priority ${t.priority.toLowerCase()}`}>{t.priority}</span><span className={`status-pill ${t.status.toLowerCase().replace(" ","-")}`}>{t.status}</span><select value={t.status} onChange={e=>updateStatus(t.id,e.target.value)}><option>Open</option><option>In Progress</option><option>Resolved</option></select></div>)}{!tickets.length&&<div className="no-data">No tickets found.</div>}</div>; }
createRoot(document.getElementById("root")).render(<App/>);
