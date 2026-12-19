# ResolveAI — Hackathon MVP

A software-only customer support agent with a React dashboard, Express API, Groq-powered responses, ticket management, and Hindsight retain/recall integration.

## Requirements
- Node.js 20+
- Groq API key
- Hindsight Cloud API key and bank access
- Band Desktop installed separately if required by the event rules

## Setup (Windows / VS Code)
1. Extract this ZIP.
2. Open the `ResolveAI` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:
   ```bash
   npm install
   npm run install:all
   ```
5. In VS Code Explorer, open `server/.env.example`, copy it and create a new file named `.env` in the same `server` folder.
6. Add your real keys to `server/.env`:
   - `GROQ_API_KEY`
   - `HINDSIGHT_API_KEY`
   Keep the other values as shown. Never commit `.env` to GitHub.
7. Run from the project root:
   ```bash
   npm run dev
   ```
8. Open `http://localhost:5173`. Backend health: `http://localhost:5000/api/health`.

## Hindsight setup
- Create/sign in to Hindsight Cloud and copy the API key from its connection/API page.
- Set `HINDSIGHT_BASE_URL=https://api.hindsight.ai`
- Set `HINDSIGHT_API_KEY=...`
- Keep `HINDSIGHT_BANK_ID=resolveai-support-demo`
- The backend calls `recall()` before generating a response and `retain()` after the response.
- The Memory Activity panel shows the number of recalled memories and whether retaining succeeded.
- If Hindsight is not configured, the dashboard still opens, but the real memory demonstration is not active.

## Groq setup
- Create an API key in Groq Console.
- Put it in `GROQ_API_KEY`.
- The default model is `openai/gpt-oss-120b`; if your account does not have access, set `GROQ_MODEL` to a model currently available in your Groq console.

## Demo flow
1. Open AI Support and select Aarav Mehta.
2. Send: `My refund for order 7842 is still pending. I contacted support last week and was told it would be checked.`
3. Wait for the assistant reply and check Memory Activity: Recall + Retain.
4. Send: `I contacted you about this before. What do you remember?`
5. Show that the same customer context is recalled. Do not switch customer IDs between the two messages.
6. Show Tickets and Memory Center.
7. Create a sample ticket and change its status.

## Important
- The sample customers and tickets are fictional demo data.
- The starter does not connect to a real company CRM, payment gateway, email or order database.
- Do not claim refunds are actually processed or customer accounts changed.
- Add `.env` to `.gitignore` before pushing to GitHub.
- For a real deployment, add authentication, authorization, rate limiting, validation, privacy controls and a production database.
