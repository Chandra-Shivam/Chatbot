# ChatAssistance

AI-powered conversation assistant that reads messages, analyzes context, and suggests intelligent replies based on your chosen tone, style, and conversation goals.

## Features

- **Smart Reply Suggestions** — AI generates multiple reply options ranked by goal alignment
- **Customizable Tone Profiles** — Professional, Casual, Flirty, Persuasive, and more
- **Goal-Directed Conversations** — Define your desired outcome, AI steers replies accordingly
- **Screenshot OCR** — Upload chat screenshots, AI reads and parses messages automatically
- **Conversation History** — Maintains context across long conversations via AI summarization
- **Fully Customizable Filters** — You control the content rules, not the AI
- **Real-time Streaming** — Watch replies generate in real-time via WebSocket
- **Auto-Reply Mode** — Let the AI automatically select and prepare responses

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript + Tailwind CSS (Vite) |
| Backend | Python + FastAPI + SQLAlchemy 2.0 (async) |
| AI | Self-hosted Mistral 7B via vLLM |
| OCR | PaddleOCR |
| Database | PostgreSQL |
| Queue | Celery + Redis |
| Deployment | Docker Compose |

## Quick Start

### Prerequisites

- Docker & Docker Compose
- NVIDIA GPU with 8GB+ VRAM (for vLLM) — or use Ollama for CPU-only dev

### Setup

```bash
# Clone and configure
cp .env.example .env
# Edit .env with your settings

# Start all services (GPU mode)
docker compose up -d

# OR start in dev mode (CPU, uses Ollama)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# Run database migrations
docker compose exec backend alembic upgrade head

# Seed default tone profiles
docker compose exec backend python -m scripts.seed_tones
```

### Access

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## Project Structure

```
ChatAssistance/
├── backend/          # FastAPI backend
│   ├── app/
│   │   ├── api/          # REST endpoints
│   │   ├── models/       # SQLAlchemy ORM models
│   │   ├── schemas/      # Pydantic request/response schemas
│   │   ├── repositories/ # Data access layer
│   │   ├── services/     # Business logic
│   │   ├── ai/           # AI provider + prompt engineering
│   │   ├── ocr/          # Screenshot OCR pipeline
│   │   └── tasks/        # Celery background tasks
│   └── tests/
├── frontend/         # React + TypeScript frontend
│   └── src/
│       ├── components/   # UI components
│       ├── pages/        # Route pages
│       ├── stores/       # Zustand state
│       ├── hooks/        # Custom hooks
│       └── api/          # API client
├── ai-service/       # vLLM configuration
├── scripts/          # Setup & seed scripts
└── docs/             # Documentation
```

## License

Private — All rights reserved.
