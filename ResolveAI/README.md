# ResolveAI – Intelligent Customer Support Agent

### The Customer Support Agent That Remembers, Learns and Resolves.

ResolveAI is an AI-powered customer support platform designed to help businesses manage customer conversations, remember previous interactions, and organize support tickets in one place.

## Problem Statement

Traditional customer support systems often require customers to repeat their issues across multiple conversations. This can create delays, frustration, and inefficient support operations.

## Our Solution

ResolveAI combines conversational AI, persistent customer memory, and ticket management to provide a more continuous and organized customer support experience.

## Key Features

- **AI-Powered Support:** Conversational assistance for customer queries.
- **Persistent Customer Memory:** Uses Hindsight to retain and recall useful customer context.
- **Smart Ticket Management:** Create and manage customer support tickets.
- **Ticket Priority:** Organize issues based on priority.
- **Ticket Status Tracking:** Track open, in-progress, and resolved tickets.
- **Customer Profiles:** Maintain customer-specific conversation context.
- **Support Dashboard:** View ticket activity and support performance.
- **Modern Interface:** Clean and easy-to-use React dashboard.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| AI Integration | Groq API |
| Memory | Hindsight |
| Styling | CSS |
| Data Storage | JSON demo data |

## System Architecture

Customer → React Frontend → Express Backend → Groq AI

The backend also connects with Hindsight to recall relevant customer context and retain new conversation information.

The ticket management module handles ticket creation and status updates.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/divyanamburu/ResolveAI.git
cd ResolveAI
```

### 2. Install dependencies

```bash
npm install
npm run install:all
```

### 3. Configure environment variables

Create a `.env` file inside the `server` folder using `.env.example`.

Add your API credentials:

```env
PORT=5000
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
HINDSIGHT_BASE_URL=https://api.hindsight.ai
HINDSIGHT_API_KEY=your_hindsight_api_key
HINDSIGHT_BANK_ID=resolveai-support-demo
```

### 4. Start the application

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## Future Enhancements

- Integration with real business CRM systems.
- Live order and refund status verification.
- Human support agent handoff.
- Advanced customer sentiment analysis.
- Multilingual customer support.
- Advanced analytics and reporting.

## Project Goal

Our goal is to transform customer conversations into organized customer resolutions by combining AI assistance, persistent memory, and support ticket workflows.

**ResolveAI – From Customer Conversations to Customer Resolution.**
