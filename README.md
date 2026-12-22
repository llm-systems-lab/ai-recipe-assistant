# AI Recipe Assistant

A Telegram bot that helps users discover recipes based on ingredients provided through **photos, text messages, or voice messages**.

The assistant uses Gemini to identify or extract ingredients, searches TheMealDB for matching recipes, and returns ranked suggestions directly in Telegram.

## Features

- **Photo input** — identifies visible food ingredients using Gemini.
- **Text input** — extracts ingredients from natural language.
- **Voice input** — transcribes voice messages and extracts ingredients.
- **Recipe search** — finds recipes using TheMealDB API.
- **Recipe ranking** — deduplicates results and ranks recipes by the number of matching ingredients.
- **Telegram responses** — returns recipe images, ingredients, instructions, and source links when available.
- **Error handling** — a separate workflow handles execution failures and notifies users when possible.

## Architecture

The workflow supports three input types:

1. Photo → Gemini image analysis → ingredient extraction.
2. Text → Gemini ingredient extraction.
3. Voice → Gemini transcription → ingredient extraction.

All three paths feed into a shared recipe discovery workflow:

Ingredient normalization → TheMealDB API → recipe deduplication → recipe details lookup → ranking and formatting → Telegram response.

A separate Error Handler workflow retrieves execution details through the n8n API and sends an error notification to the user.

## Workflow diagrams

### Main workflow

![Main workflow](screenshots/main-workflow.svg)

### Error handler

<!-- ![Error handler](screenshots/error-handler.svg) -->
<img src="screenshots/error-handler.svg" width="800" alt="Main workflow" />

## Tech Stack

- **Workflow automation:** n8n
- **AI:** Google Gemini 3.5 Flash Lite
- **Messaging:** Telegram Bot API
- **Recipe data:** TheMealDB API
- **Infrastructure:** Docker Compose, PostgreSQL (Neon, n8n backend database), Cloudflare Tunnel

## Project Structure

```text
ai-recipe-assistant/
├── scripts/
│   └── generate-workflow-diagrams.js
├── workflows/
│   ├── recipe-assistant.json
│   └── error-handler.json
├── screenshots/
│   ├── main-workflow.svg
│   └── error-handler.svg
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
├── yarn.lock
└── README.md
```

## Setup

### Prerequisites

- Docker and Docker Compose
- A Neon PostgreSQL database
- A Telegram bot token
- A Google Gemini API key
- A public HTTPS URL for Telegram webhooks (for example, Cloudflare Tunnel)

### 1. Clone the repository

```bash
git clone https://github.com/llm-systems-lab/ai-recipe-assistant.git
cd ai-recipe-assistant
```

### 2. Configure environment variables

Create your local `.env` file:

```bash
cp .env.example .env
```

Fill in the Neon PostgreSQL connection details.

Generate an encryption key:

```bash
openssl rand -hex 32
```

Set the generated value as `N8N_ENCRYPTION_KEY`.

Set `N8N_WEBHOOK_URL` to your public HTTPS URL. This URL must be reachable by Telegram.

### 3. Start n8n

```bash
docker compose up -d
```

Open n8n at:

```text
http://localhost:5678
```

Complete the initial n8n owner setup.

### 4. Import workflows

Import both JSON files from the `workflows/` directory:

- `recipe-assistant.json`
- `error-handler.json`

### 5. Configure credentials

Set up the required credentials in n8n:

- **Telegram API** — your Telegram bot token.
- **Google Gemini API** — your Gemini API key.
- **n8n API** — API credentials used by the Error Handler to retrieve execution details.

Make sure the Error Handler is selected as the main workflow's error workflow.

### 6. Activate the workflow

Activate the main Recipe Assistant workflow.

Ensure your public HTTPS tunnel is running and that `N8N_WEBHOOK_URL` matches its current URL. If the tunnel URL changes, update the environment variable and restart the n8n container.

## Scope

This project demonstrates practical workflow automation and applied AI integration, including:

- Multimodal input processing.
- LLM-based information extraction.
- API orchestration and data transformation.
- Recipe matching, deduplication, and ranking.
- Error handling across workflow executions.
- Self-hosted n8n deployment with PostgreSQL.
