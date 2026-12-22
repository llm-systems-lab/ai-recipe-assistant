# AI Recipe Assistant

An AI-powered Telegram bot that helps users discover recipes based on ingredients they have available.

Users can submit a photo, text message, or voice message describing their ingredients. The assistant extracts the ingredients, searches for matching recipes, and returns up to three relevant suggestions.

## Features

- **Image input:** Identify food ingredients from photos using Google Gemini.
- **Text input:** Extract ingredients from natural-language descriptions.
- **Voice input:** Transcribe Telegram voice messages and extract ingredients.
- **Recipe discovery:** Search TheMealDB API for recipes matching the available ingredients.
- **Recipe ranking:** Deduplicate results, compare ingredient matches, and return up to three suggestions.
- **Telegram integration:** Deliver recipe suggestions with images and links to full recipes.
- **Error handling:** Handle empty inputs, missing recipe matches, and workflow execution errors.

## Architecture

The application is built around n8n workflows.

Three input paths handle photos, text, and voice messages. Each path extracts ingredients and converges into a shared recipe discovery workflow.

The shared workflow searches TheMealDB, deduplicates results, retrieves recipe details, ranks candidates by ingredient matches, and sends the best results to Telegram.

## Tech Stack

- **Workflow automation:** n8n
- **AI:** Google Gemini
- **Messaging:** Telegram Bot API
- **Recipe data:** TheMealDB API
- **Database:** PostgreSQL (Neon)
- **Infrastructure:** Docker Compose
- **Public webhook endpoint:** Cloudflare Tunnel

## Local Setup

### Prerequisites

- Docker and Docker Compose
- A Neon PostgreSQL database
- A Telegram bot token
- A Google Gemini API key
- A public HTTPS endpoint for Telegram webhooks

### Configuration

Clone the repository:

```bash
git clone https://github.com/llm-systems-lab/ai-recipe-assistant.git
cd ai-recipe-assistant
```

Create your environment file:

```bash
cp .env.example .env
```

Configure the required environment variables in `.env`.

Start n8n:

```bash
docker compose up -d
```

Open the n8n editor:

```text
http://localhost:5678
```

Complete the initial n8n setup, configure the Telegram and Gemini credentials, and import the workflow export.

Configure the Telegram Trigger using your public HTTPS webhook URL.

## Workflow

The n8n workflow export and screenshots are provided in this repository.

## Project Scope

This project demonstrates practical workflow automation, multimodal AI integration, API orchestration, data transformation, and error handling using n8n.
