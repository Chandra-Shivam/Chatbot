# Story 8.2: Install Ollama & Fix AI Generation Pipeline

**Status:** in-progress
**Epic:** 8 — Testing & Operational Readiness
**Priority:** Critical (blocks core feature)

## Story
**As a** ChatAssistance user
**I want** AI-powered reply suggestions to work when I click "Generate"
**So that** I get contextual, tone-aware reply suggestions for my conversations

## Root Cause
The `/api/conversations/{id}/generate` endpoint returns 503 because:
1. Ollama is not installed on the host machine
2. No AI model server is reachable at the configured URL
3. The OllamaProvider uses `vllm_base_url` config (localhost:11434) but Ollama binary is missing

## Acceptance Criteria
- [ ] AC1: Ollama is installed and running on the host machine
- [ ] AC2: A capable model (mistral) is pulled and available
- [ ] AC3: `/api/ai/model-status` returns `{"status":"healthy"}`
- [ ] AC4: `POST /api/conversations/{id}/generate` returns 200 with suggestion array
- [ ] AC5: Frontend "Generate AI Replies" button produces visible suggestions
- [ ] AC6: OllamaProvider config correctly points to Ollama's API (localhost:11434)

## Tasks
- [ ] Task 1: Install Ollama via official installer
- [ ] Task 2: Pull mistral model (`ollama pull mistral`)
- [ ] Task 3: Fix OllamaProvider to use correct Ollama base URL and model name
- [ ] Task 4: Restart backend to pick up config changes
- [ ] Task 5: Verify `/api/ai/model-status` returns healthy
- [ ] Task 6: Verify `/api/conversations/{id}/generate` returns suggestions
- [ ] Task 7: Test from frontend UI

## Dev Notes
- Ollama serves OpenAI-compatible API at `http://localhost:11434/v1`
- The `.env` already has `AI_PROVIDER=ollama` and `VLLM_BASE_URL=http://localhost:11434/v1`
- The `OllamaProvider` reads `vllm_base_url` for its OpenAI client — this is correct since Ollama exposes /v1 compatible API
- Model name in `.env` is `mistral` which matches Ollama's model naming
- Need `ollama serve` running as background daemon

## File List
- .env (verify config)
- backend/app/ai/providers/ollama_provider.py (verify provider)
- backend/app/config.py (verify settings)
