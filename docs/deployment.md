# ChatAssistance — Deployment Guide

## Local Development

### Prerequisites
- Docker & Docker Compose v2+
- Node.js 20+ (for frontend dev without Docker)
- Python 3.11+ (for backend dev without Docker)

### Quick Start (Docker)

```bash
# Clone and configure
cd ChatAssistance
cp .env.example .env

# Start all services (CPU mode with Ollama)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# Pull a model in Ollama
docker exec chatassist-ai-dev ollama pull mistral

# Run migrations
docker compose exec backend alembic upgrade head

# Seed default tone profiles
docker compose exec backend python -m scripts.seed_tones
```

### Without Docker

```bash
# Backend
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"

# Start PostgreSQL and Redis locally
# Update .env with local connection strings

alembic upgrade head
python -m scripts.seed_tones
uvicorn app.main:app --reload --port 8000

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

## Production Deployment

### GPU Server (vLLM)

```bash
# Start with GPU support
docker compose up -d

# Verify AI service
curl http://localhost:8001/v1/models
```

### Environment Variables

Set these in `.env` for production:
```
APP_ENV=production
LOG_LEVEL=WARNING
DATABASE_URL=postgresql+asyncpg://user:strong_password@db:5432/chatassistance
CORS_ORIGINS=https://your-domain.com
```

### Cloud GPU Options

| Provider | Instance | Cost | Notes |
|----------|----------|------|-------|
| RunPod | A40 (48GB) | ~$0.39/hr | Best for prototyping |
| AWS | g5.xlarge (A10G) | ~$1.00/hr | Production-ready |
| Lambda Cloud | A10 (24GB) | ~$0.60/hr | Good balance |
| Vast.ai | Various | ~$0.15-0.50/hr | Cheapest, spot instances |

### Health Checks

```bash
# Backend
curl http://localhost:8000/health

# AI Service
curl http://localhost:8000/api/ai/model-status

# Database (via backend)
docker compose exec backend alembic current
```
