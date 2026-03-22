# ChatAssistance — Architecture

## System Overview

ChatAssistance is a 3-tier web application that uses self-hosted AI to generate contextually intelligent conversation replies.

```
┌─────────┐    ┌──────────┐    ┌───────────┐    ┌────────┐
│ React   │───>│ FastAPI  │───>│ vLLM/     │    │ Celery │
│ Frontend│<──WebSocket──│ Backend │<───│ Ollama AI │    │ Worker │
│ :3000   │    │ :8000    │    │ :8001     │    │        │
└─────────┘    └────┬─────┘    └───────────┘    └───┬────┘
                    │                               │
              ┌─────┴──────┐                   ┌────┴───┐
              │ PostgreSQL │                   │ Redis  │
              │ :5432      │                   │ :6379  │
              └────────────┘                   └────────┘
```

## Design Principles

### SOLID Compliance

| Principle | Implementation |
|-----------|---------------|
| **Single Responsibility** | Each class has one job: `ConversationRepo` handles DB queries, `ReplyGenerator` generates replies, `MessageAnalyzer` analyzes sentiment |
| **Open/Closed** | New tones, filters, and goals are added via DB configuration — no code changes needed |
| **Liskov Substitution** | `VLLMProvider` and `OllamaProvider` both implement `AIProvider` ABC — swap freely |
| **Interface Segregation** | `AIProvider` is focused (generate, stream, health_check) — no bloated interfaces |
| **Dependency Inversion** | Services depend on abstract `AIProvider`, not concrete `VLLMProvider`. FastAPI DI wires implementations |

### Design Patterns

- **Repository Pattern**: Data access abstracted behind `BaseRepository<T>` with model-specific subclasses
- **Strategy Pattern**: Tone profiles act as runtime-swappable strategies for reply generation
- **Factory Pattern**: `PromptFactory` constructs prompts from context, tone, goal, and filters
- **Observer Pattern**: WebSocket notifies frontend when new suggestions are ready
- **Chain of Responsibility**: Message pipeline (validate → OCR → analyze → generate → rank → store)

## Layer Architecture

```
┌─────────────────────────────────────────┐
│ API Layer (FastAPI routes)              │  ← HTTP/WS interface
├─────────────────────────────────────────┤
│ Service Layer (business logic)          │  ← Orchestration, validation
├─────────────────────────────────────────┤
│ Repository Layer (data access)          │  ← SQLAlchemy queries
├──────────────┬──────────────────────────┤
│ AI Pipeline  │ OCR Pipeline             │  ← External integrations
│ (providers,  │ (PaddleOCR, parser)      │
│  prompts,    │                          │
│  ranker)     │                          │
├──────────────┴──────────────────────────┤
│ Model Layer (SQLAlchemy ORM)            │  ← Data definitions
├─────────────────────────────────────────┤
│ Infrastructure (DB, Redis, Storage)     │  ← Persistence
└─────────────────────────────────────────┘
```

## Data Flow: Generate Reply Suggestions

1. User pastes incoming message or uploads screenshot
2. API endpoint receives request, passes to `SuggestionService`
3. Service loads conversation (with tone profile and recent messages)
4. `MessageAnalyzer` runs sentiment/intent analysis on the incoming message
5. `PromptFactory` builds a complete prompt from: tone + goal + context + analysis
6. `ReplyGenerator` calls vLLM to generate N reply variants
7. `ReplyRanker` scores and ranks replies by goal alignment and tone match
8. Results stored in `reply_suggestions` table and streamed to frontend via WebSocket

## Context Window Management

Long conversations exceed model context limits. Solution:
- Keep last 15-20 messages verbatim in each prompt
- Every 20 messages, Celery triggers `ConversationSummarizer`
- Summary stored in `conversation_snapshots` table
- Prompt includes: cumulative summary + recent messages

## Technology Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| AI Model | Mistral 7B (self-hosted) | Full control, no content restrictions, privacy |
| Serving | vLLM | 2-5x faster than alternatives, OpenAI-compatible API |
| Backend | FastAPI | Async-first, auto OpenAPI docs, Pydantic validation |
| ORM | SQLAlchemy 2.0 async | Non-blocking queries, mature migration tooling |
| Frontend | React + TypeScript | Largest ecosystem, type safety |
| State | Zustand | Minimal boilerplate for single-user app |
| OCR | PaddleOCR | Superior accuracy on chat screenshots vs Tesseract |
| Queue | Celery + Redis | Proven, scalable background task processing |
