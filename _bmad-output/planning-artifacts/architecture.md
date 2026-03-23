---
stepsCompleted: ['step-01-init', 'step-02-context', 'step-03-starter', 'step-04-decisions', 'step-05-patterns', 'step-06-structure', 'step-07-validation', 'step-08-complete']
inputDocuments: ['_bmad-output/planning-artifacts/prd.md', '_bmad-output/planning-artifacts/ux-design-specification.md']
workflowType: 'architecture'
project_name: 'ChatAssistance'
user_name: 'Shivamchandra'
date: '2026-03-22'
---

# ChatAssistance — Architecture Decision Document

> **BMAD Workflow Step 08 — Complete**
> This document captures the finalized architecture of the ChatAssistance system as implemented. It follows the BMAD 8-step Architecture workflow and serves as the authoritative reference for all technical decisions, patterns, data models, and deployment topology.

---

## Table of Contents

1. [System Context & Constraints](#1-system-context--constraints)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Architecture Decision Records (ADRs)](#3-architecture-decision-records-adrs)
4. [Design Patterns Applied](#4-design-patterns-applied)
5. [Data Model](#5-data-model)
6. [API Architecture](#6-api-architecture)
7. [AI Pipeline Architecture](#7-ai-pipeline-architecture)
8. [Deployment Architecture](#8-deployment-architecture)
9. [Security Considerations](#9-security-considerations)
10. [Scalability Path](#10-scalability-path)

---

## 1. System Context & Constraints

| Dimension | Decision |
|-----------|----------|
| **Project Type** | AI-powered web application (monolithic with service separation) |
| **Domain Complexity** | Medium-High (AI/ML inference + NLP sentiment analysis + OCR processing) |
| **Deployment** | Docker Compose with dev, prod, and base configurations |
| **Users** | Single-user MVP with multi-user-ready architecture |
| **Primary Language** | Python 3.12 (backend), TypeScript (frontend) |

### Key Constraints

- **Self-hosted AI** — No cloud API dependencies. The user requires unrestricted content generation free from commercial API content policies. All inference runs locally.
- **GPU required for production** — vLLM serving engine with Mistral 7B Instruct demands 8 GB+ VRAM. A CPU-only Ollama fallback is provided for development.
- **Unrestricted content generation** — Tone profiles carry optional `content_filter` JSONB but no hard content policy is enforced at the model level.
- **Single-user scope** — No authentication layer in MVP. The data model and service layer are designed so authentication can be added without schema changes.
- **Docker-first** — All services are containerized. No bare-metal installation path is documented or supported.

---

## 2. High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                          Docker Compose Network                          │
│                                                                          │
│  ┌────────────────┐     ┌────────────────┐     ┌─────────────────────┐  │
│  │    Frontend     │     │    Backend      │     │    AI Service       │  │
│  │  React + TS     │────>│    FastAPI      │────>│  vLLM (prod)       │  │
│  │  Vite + Zustand │     │  Python 3.12   │     │  Ollama (dev)      │  │
│  │  Port 3000      │     │  Port 8000      │     │  Port 8001         │  │
│  └────────────────┘     └───────┬─────────┘     └─────────────────────┘  │
│                                 │                                        │
│                    ┌────────────┼────────────┐                           │
│                    │            │            │                            │
│              ┌─────┴──────┐ ┌──┴───────┐ ┌──┴──────────┐               │
│              │ PostgreSQL  │ │  Redis   │ │ Celery       │               │
│              │  16-alpine  │ │ 7-alpine │ │ Worker       │               │
│              │  Port 5432  │ │ Port 6379│ │ (OCR, summ.) │               │
│              └────────────┘ └──────────┘ └──────────────┘               │
└──────────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Technology | Responsibility |
|-----------|-----------|----------------|
| **Frontend** | React 18 + TypeScript + Vite + Zustand | Conversation UI, real-time streaming display, screenshot upload |
| **Backend** | FastAPI + SQLAlchemy 2.0 (async) + Pydantic v2 | REST API, WebSocket streaming, AI orchestration, business logic |
| **AI Service** | vLLM (prod) / Ollama (dev) | LLM inference via OpenAI-compatible API |
| **PostgreSQL** | PostgreSQL 16 Alpine | Relational data persistence with JSONB support |
| **Redis** | Redis 7 Alpine | Celery message broker and optional caching |
| **Celery Worker** | Celery 5 (same backend image) | Background OCR processing and conversation summarization |

### Communication Patterns

- **Frontend → Backend**: REST (HTTP/JSON) + WebSocket (token streaming)
- **Backend → AI Service**: OpenAI-compatible HTTP API (`/v1/chat/completions`)
- **Backend → PostgreSQL**: Async SQLAlchemy with `asyncpg` driver
- **Backend → Redis**: Celery task dispatch; standard Redis protocol
- **Celery Worker → PostgreSQL**: Sync SQLAlchemy sessions inside `asyncio.run()` wrappers

---

## 3. Architecture Decision Records (ADRs)

### ADR-001: Self-Hosted LLM over Commercial APIs

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | The user requires unrestricted content generation without commercial API content policies (OpenAI, Anthropic, Google). Data must not leave the user's infrastructure. |
| **Decision** | Use vLLM serving engine with `mistralai/Mistral-7B-Instruct-v0.3` (and uncensored model variants). |
| **Rationale** | Full control over content policies, complete data privacy, no per-token costs, deterministic cost model (hardware only). |
| **Trade-offs** | Requires NVIDIA GPU with 8 GB+ VRAM. Higher upfront hardware cost. Model quality trails frontier commercial models. |
| **Alternatives Considered** | OpenAI API (rejected: content restrictions, data leaves infrastructure), Anthropic (rejected: content restrictions), local llama.cpp (rejected: significantly slower inference, no continuous batching). |

---

### ADR-002: vLLM as Primary Inference Engine

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | Need fast LLM inference with streaming support and an OpenAI-compatible API surface. |
| **Decision** | vLLM as the production inference engine; Ollama as a CPU-only development fallback. Both deployed as Docker images—no custom service code. |
| **Rationale** | vLLM provides 2–5× faster inference through PagedAttention and continuous batching. Its OpenAI-compatible API lets the backend use the same `AsyncOpenAI` client regardless of provider. |
| **Trade-offs** | vLLM requires an NVIDIA GPU and CUDA runtime. More complex production setup. |
| **Implementation** | Both providers implement the `AIProvider` abstract base class. The active provider is selected at runtime via the `AI_PROVIDER` environment variable (`"vllm"` or `"ollama"`). The `VLLMProvider` and `OllamaProvider` both use `AsyncOpenAI` internally, differing only in `base_url` and `api_key`. |

---

### ADR-003: FastAPI over Django / Flask

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | Need an async-first Python web framework with native WebSocket support for token-by-token LLM streaming. |
| **Decision** | FastAPI with async SQLAlchemy 2.0 and Pydantic v2. |
| **Rationale** | Native `async`/`await` throughout the stack. Auto-generated OpenAPI documentation at `/docs`. Pydantic v2 for request/response validation. First-class WebSocket support without additional libraries. Dependency injection via `Depends()`. |
| **Trade-offs** | Smaller ecosystem than Django. No built-in admin panel (acceptable for single-user MVP). |

---

### ADR-004: PostgreSQL with JSONB over MongoDB

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | Need to store relational data (conversations → messages → suggestions) alongside flexible, schema-less metadata (AI analysis results, content filters, app settings). |
| **Decision** | PostgreSQL 16 with JSONB columns for `ai_analysis`, `metadata_json`, `content_filter`, and `value` (app_settings). |
| **Rationale** | Strong relational model for core entities and foreign-key integrity. JSONB provides document-store flexibility where needed. Proven scalability. Rich indexing (GIN indexes on JSONB if needed). |
| **Trade-offs** | Schema migrations required for relational columns (mitigated by Alembic). |

---

### ADR-005: Zustand over Redux for State Management

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | Single-user web application with moderate state complexity: active conversation, message list, suggestion list, tone profiles, WebSocket connection state. |
| **Decision** | Zustand for client state + React Query (TanStack Query) for server-state synchronization. |
| **Rationale** | Zustand is ~1 KB, zero boilerplate, built-in selectors, and works naturally with React hooks. React Query handles caching, refetching, and optimistic updates for server data. Together they cleanly separate client state from server state. |
| **Trade-offs** | Less ecosystem tooling and middleware than Redux. Sufficient for the application's scope. |

---

### ADR-006: PaddleOCR over Tesseract

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | Need accurate OCR for mobile chat screenshots containing varied fonts, emoji, mixed layouts, and bubble-style chat formatting. |
| **Decision** | PaddleOCR with the `en` language pack. |
| **Rationale** | Superior accuracy on chat screenshots compared to Tesseract. Excellent layout detection for multi-column and bubble-style chat UIs. Supports 80+ languages. Active development. |
| **Trade-offs** | Larger package size (~500 MB with models). Acceptable inside Docker containers. |
| **Implementation** | `app/ocr/processor.py` wraps PaddleOCR. `app/ocr/preprocessor.py` handles image preprocessing. `app/ocr/chat_parser.py` parses raw OCR text into structured `[sender]: message` pairs. |

---

### ADR-007: Celery for Background Tasks

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | OCR processing (2–5 s per screenshot) and context summarization (1–3 s per summarization call) must not block the API request cycle. |
| **Decision** | Celery with Redis as the message broker. Two task types: `process_screenshot` and `summarize_conversation`. |
| **Rationale** | Proven task queue with horizontal scalability, automatic retries, and dead-letter support. Redis is already in the stack for caching. |
| **Trade-offs** | Adds operational complexity (a separate worker process). Celery tasks run synchronous code; async DB operations are wrapped in `asyncio.run()`. |
| **Implementation** | `app/tasks/celery_app.py` configures the Celery application. `app/tasks/ocr_tasks.py` defines `process_screenshot`. `app/tasks/summarize_tasks.py` defines `summarize_conversation`. The worker runs the same Docker image as the backend with a different entrypoint (`celery -A app.tasks.celery_app worker`). |

---

### ADR-008: Repository Pattern for Data Access

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | Need clean separation between business logic (services) and data access (SQL queries). Must support unit testing with mock repositories. |
| **Decision** | Generic `BaseRepository[T]` providing CRUD operations + domain-specific repository subclasses adding specialized queries. |
| **Rationale** | Testable (mock at repository boundary). Swappable data layer. Consistent API across all entities. Eliminates raw SQL in service functions. |
| **Implementation** | `BaseRepository[T]` provides: `create()`, `get_by_id()`, `get_all()`, `update()`, `delete()`. Subclasses: `ConversationRepository` (search, archive), `MessageRepository` (get_recent, get_by_conversation, count_by_conversation, get_since_count), `SuggestionRepository` (get_by_message, select_suggestion, set_feedback, create_batch), `ToneProfileRepository` (get_by_name, get_default, set_default). |

---

### ADR-009: Rolling Context Summarization

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | Long conversations exceed the LLM context window (4,096 tokens with Mistral 7B default `max-model-len`). Sending full history degrades quality and increases latency. |
| **Decision** | AI-generated conversation summaries triggered every 20 messages. Summaries are stored in the `conversation_snapshots` table and the latest summary is cached in `conversations.context_summary`. |
| **Rationale** | Maintains high-quality context while fitting within the model's context window. Each summary compounds: `new_summary = AI(previous_summary + last_20_messages)`. |
| **Implementation** | `ConversationSummarizer` (via `PromptFactory.build_summarize_prompt()`) generates summaries. The Celery task `summarize_conversation` runs asynchronously after the 20-message threshold is crossed. `conversation_snapshots` stores historical snapshots with `message_count` for auditability. |

---

### ADR-010: WebSocket for Real-Time Streaming

| Field | Detail |
|-------|--------|
| **Status** | Accepted |
| **Context** | AI reply generation takes 2–5 seconds. Users need responsive feedback during generation. |
| **Decision** | WebSocket endpoint at `/ws/conversations/{conversation_id}` for token-by-token streaming. |
| **Rationale** | Matches vLLM's streaming output mode. Better UX than polling. Enables real-time "typing" effect in the UI. Bidirectional: the client can send `{"command": "generate"}` to trigger generation and cancel in-flight requests. |
| **Protocol** | Client sends `{"command": "generate"}`. Server responds with a sequence of `{"type": "status", "message": "..."}` → `{"type": "token", "content": "..."}` (repeated) → `{"type": "done"}`. Errors: `{"error": "..."}`. |
| **Alternative Considered** | Server-Sent Events (SSE). Rejected: WebSocket provides bidirectional capability needed for client-initiated commands and potential future features (cancel, regenerate). |

---

## 4. Design Patterns Applied

| Pattern | Location | Purpose |
|---------|----------|---------|
| **Repository** | `app/repositories/` | Abstract data access from business logic. `BaseRepository[T]` provides generic CRUD; subclasses add domain queries. |
| **Service Layer** | `app/services/` | Encapsulate business logic and orchestrate repositories. Stateless async functions. |
| **Strategy** | `app/ai/providers/` | Swap AI backends (vLLM ↔ Ollama) at runtime via `AI_PROVIDER` config. Both implement the `AIProvider` ABC. |
| **Factory** | `app/ai/prompt/factory.py` | `PromptFactory` builds structured prompt messages from tone profile + goal + context summary + message history + AI analysis. |
| **Chain of Responsibility** | Suggestion pipeline in `SuggestionService` | Sequential pipeline: validate conversation → get recent messages → analyze sentiment → generate replies → rank suggestions → persist to DB. |
| **Observer** | WebSocket endpoint | Frontend subscribes to `/ws/conversations/{id}` and receives token events as they are generated. |
| **Dependency Injection** | FastAPI `Depends()` | Injects `AsyncSession` (via `get_db()`), `Settings` (via `get_config()`), and repository instances into route handlers. |
| **Template Method** | `AIProvider` ABC | Defines the generation skeleton (`generate`, `generate_stream`, `health_check`). Concrete subclasses (`VLLMProvider`, `OllamaProvider`) implement provider-specific details. |
| **Async Session-per-Request** | `app/models/base.py` | `get_db()` async generator provides a fresh `AsyncSession` per request with automatic commit/rollback. |
| **Soft Delete** | `ConversationRepository` | `archive()` sets `status = "archived"` instead of deleting rows. |

### Layered Architecture

```
┌─────────────────────────────────────────────────────┐
│  API Layer (app/api/)                                │
│  FastAPI routers, Pydantic schemas, WebSocket        │
├─────────────────────────────────────────────────────┤
│  Service Layer (app/services/)                       │
│  Business logic, AI orchestration, validation        │
├─────────────────────────────────────────────────────┤
│  Repository Layer (app/repositories/)                │
│  Data access, query building, BaseRepository[T]      │
├─────────────────────────────────────────────────────┤
│  Model Layer (app/models/)                           │
│  SQLAlchemy ORM, mixins, database session            │
├─────────────────────────────────────────────────────┤
│  AI Layer (app/ai/)                                  │
│  Providers, Analyzer, Generator, Ranker, Summarizer  │
├─────────────────────────────────────────────────────┤
│  Task Layer (app/tasks/)                             │
│  Celery tasks for OCR and summarization              │
└─────────────────────────────────────────────────────┘
```

---

## 5. Data Model

### Entity Relationship Diagram

```
┌──────────────────┐       ┌──────────────────┐
│  tone_profiles   │       │  app_settings    │
│──────────────────│       │──────────────────│
│  id (PK, UUID)   │       │  id (PK, UUID)   │
│  name (UNIQUE)   │       │  key (UNIQUE)    │
│  description     │       │  value (JSONB)   │
│  system_prompt   │       │  created_at      │
│  temperature     │       │  updated_at      │
│  top_p           │       └──────────────────┘
│  max_tokens      │
│  custom_instr.   │
│  content_filter  │◄──────────────────┐
│  is_default      │                   │
│  created_at      │                   │
│  updated_at      │                   │
└──────────────────┘                   │
                                       │ FK
┌──────────────────┐          ┌────────┴─────────┐
│ conv_snapshots   │          │  conversations   │
│──────────────────│          │──────────────────│
│  id (PK, UUID)   │◄─────── │  id (PK, UUID)   │
│  conversation_id │  FK      │  title           │
│  snapshot_text   │          │  goal            │
│  ai_context_sum. │          │  tone_profile_id │──►
│  message_count   │          │  auto_reply_en.  │
│  created_at      │          │  context_summary │
│  updated_at      │          │  status          │
└──────────────────┘          │  metadata_json   │
                              │  created_at      │
                              │  updated_at      │
                              └────────┬─────────┘
                                       │ FK
                              ┌────────┴─────────┐
                              │    messages       │
                              │──────────────────│
                              │  id (PK, UUID)   │
                              │  conversation_id │
                              │  role (ENUM)     │
                              │  content         │
                              │  source (ENUM)   │
                              │  screenshot_url  │
                              │  ocr_text        │
                              │  ai_analysis     │
                              │  created_at      │
                              │  updated_at      │
                              └────────┬─────────┘
                                       │ FK
                              ┌────────┴─────────┐
                              │ reply_suggestions │
                              │──────────────────│
                              │  id (PK, UUID)   │
                              │  message_id      │
                              │  content         │
                              │  tone_match_score│
                              │  goal_align_score│
                              │  rank            │
                              │  selected        │
                              │  edited_content  │
                              │  feedback        │
                              │  created_at      │
                              │  updated_at      │
                              └──────────────────┘
```

### Table Definitions

#### `conversations`

| Column | Type | Constraints | Default | Notes |
|--------|------|-------------|---------|-------|
| `id` | `UUID` | PK | `uuid4()` | Via `UUIDMixin` |
| `title` | `String` | NOT NULL | — | User-provided or auto-generated |
| `goal` | `Text` | NULLABLE | `None` | Conversation objective (e.g., "get a date", "resolve conflict") |
| `tone_profile_id` | `UUID` | FK → `tone_profiles.id`, NULLABLE | `None` | Active tone for suggestions |
| `auto_reply_enabled` | `Boolean` | — | `False` | Future: auto-send top suggestion |
| `context_summary` | `Text` | NULLABLE | `None` | Latest rolling summary (cached from snapshots) |
| `status` | `String` | — | `"active"` | `"active"` or `"archived"` (soft delete) |
| `metadata_json` | `JSONB` | NULLABLE | `{}` | Extensible metadata |
| `created_at` | `DateTime` | — | `now()` | Via `TimestampMixin` |
| `updated_at` | `DateTime` | — | `now()` | Auto-updated via `onupdate` |

**Relationships**: `messages` (1:N, cascade delete), `tone_profile` (N:1), `snapshots` (1:N, cascade delete)

---

#### `messages`

| Column | Type | Constraints | Default | Notes |
|--------|------|-------------|---------|-------|
| `id` | `UUID` | PK | `uuid4()` | |
| `conversation_id` | `UUID` | FK → `conversations.id`, NOT NULL | — | |
| `role` | `Enum(MessageRole)` | NOT NULL | — | `"incoming"`, `"outgoing"`, `"system"` |
| `content` | `Text` | NOT NULL | — | Message text |
| `source` | `Enum(MessageSource)` | — | `"text"` | `"text"`, `"screenshot"`, `"auto"` |
| `screenshot_url` | `String` | NULLABLE | `None` | Path to uploaded image |
| `ocr_text` | `Text` | NULLABLE | `None` | Raw PaddleOCR output |
| `ai_analysis` | `JSONB` | NULLABLE | `None` | `{sentiment, intent, topics, confidence, emotional_tone}` |
| `created_at` | `DateTime` | — | `now()` | |
| `updated_at` | `DateTime` | — | `now()` | |

**Relationships**: `conversation` (N:1), `suggestions` (1:N, cascade delete)

---

#### `tone_profiles`

| Column | Type | Constraints | Default | Notes |
|--------|------|-------------|---------|-------|
| `id` | `UUID` | PK | `uuid4()` | |
| `name` | `String` | UNIQUE, NOT NULL | — | e.g., "Flirty", "Professional", "Casual" |
| `description` | `String` | NULLABLE | `None` | Human-readable description |
| `system_prompt` | `Text` | NOT NULL | — | LLM system prompt defining persona |
| `temperature` | `Float` | — | `0.7` | LLM sampling temperature |
| `top_p` | `Float` | — | `0.9` | Nucleus sampling threshold |
| `max_tokens` | `Integer` | — | `512` | Max response length |
| `custom_instructions` | `Text` | NULLABLE | `None` | Additional user instructions appended to prompt |
| `content_filter` | `JSONB` | NULLABLE | `None` | Optional content guidelines |
| `is_default` | `Boolean` | — | `False` | Only one profile can be default |
| `created_at` | `DateTime` | — | `now()` | |
| `updated_at` | `DateTime` | — | `now()` | |

---

#### `reply_suggestions`

| Column | Type | Constraints | Default | Notes |
|--------|------|-------------|---------|-------|
| `id` | `UUID` | PK | `uuid4()` | |
| `message_id` | `UUID` | FK → `messages.id`, NOT NULL | — | The incoming message this replies to |
| `content` | `Text` | NOT NULL | — | Generated reply text |
| `tone_match_score` | `Float` | — | `0.0` | 0.0–1.0: how well it matches the tone profile |
| `goal_alignment_score` | `Float` | — | `0.0` | 0.0–1.0: how well it advances the conversation goal |
| `rank` | `Integer` | — | `0` | Display order (1 = best) |
| `selected` | `Boolean` | — | `False` | User chose this suggestion |
| `edited_content` | `Text` | NULLABLE | `None` | User-modified version of suggestion |
| `feedback` | `String` | NULLABLE | `None` | `"good"` or `"bad"` |
| `created_at` | `DateTime` | — | `now()` | |
| `updated_at` | `DateTime` | — | `now()` | |

---

#### `conversation_snapshots`

| Column | Type | Constraints | Default | Notes |
|--------|------|-------------|---------|-------|
| `id` | `UUID` | PK | `uuid4()` | |
| `conversation_id` | `UUID` | FK → `conversations.id`, NOT NULL | — | |
| `snapshot_text` | `Text` | NOT NULL | — | Raw message text at snapshot time |
| `ai_context_summary` | `Text` | NOT NULL | — | AI-generated summary |
| `message_count` | `Integer` | NOT NULL | — | Total messages at snapshot time |
| `created_at` | `DateTime` | — | `now()` | |
| `updated_at` | `DateTime` | — | `now()` | |

---

#### `app_settings`

| Column | Type | Constraints | Default | Notes |
|--------|------|-------------|---------|-------|
| `id` | `UUID` | PK | `uuid4()` | |
| `key` | `String` | UNIQUE, NOT NULL | — | Setting identifier |
| `value` | `JSONB` | NOT NULL | — | Setting value (any JSON type) |
| `created_at` | `DateTime` | — | `now()` | |
| `updated_at` | `DateTime` | — | `now()` | |

### Database Tooling

- **ORM**: SQLAlchemy 2.0 with async extensions (`asyncpg` driver)
- **Migrations**: Alembic (configured in `backend/alembic/` and `backend/alembic.ini`)
- **Session Management**: `AsyncSessionLocal` factory with `get_db()` async generator providing session-per-request with auto-commit/rollback
- **Mixins**: `UUIDMixin` (auto-UUID primary key), `TimestampMixin` (`created_at`, `updated_at`)

---

## 6. API Architecture

### Base Configuration

- **Base URL**: `/api`
- **Documentation**: Auto-generated OpenAPI at `/docs` (Swagger UI) and `/redoc`
- **Health Check**: `GET /health` (root-level, outside `/api` prefix)
- **Validation**: Pydantic v2 schemas in `app/schemas/`
- **Error Handling**: Custom `ChatAssistanceError` exception hierarchy with HTTP status codes

### REST Endpoints (14 routes across 7 routers)

#### Conversations Router — `/api/conversations`

| Method | Path | Status | Description |
|--------|------|--------|-------------|
| `POST` | `/` | `201` | Create a new conversation |
| `GET` | `/` | `200` | List active conversations (paginated, supports `?search=` query) |
| `GET` | `/{conversation_id}` | `200` | Get conversation detail with messages, enriched with `message_count` and `last_message_preview` |
| `PUT` | `/{conversation_id}` | `200` | Update conversation (title, goal, tone_profile_id, auto_reply_enabled) |
| `DELETE` | `/{conversation_id}` | `204` | Archive conversation (soft delete — sets `status = "archived"`) |
| `GET` | `/{conversation_id}/suggestions` | `200` | Get latest suggestions for the conversation |

#### Messages Router — `/api/conversations/{conversation_id}`

| Method | Path | Status | Description |
|--------|------|--------|-------------|
| `GET` | `/messages` | `200` | Get messages (paginated: `?offset=0&limit=100`) |
| `POST` | `/messages` | `201` | Add a message (role, content, source) |
| `POST` | `/screenshot` | `200` | Upload screenshot → OCR processing → returns extracted text and parsed messages |
| `POST` | `/generate` | `200` | Trigger synchronous suggestion generation pipeline |

#### Suggestions Router — `/api/suggestions`

| Method | Path | Status | Description |
|--------|------|--------|-------------|
| `POST` | `/{suggestion_id}/select` | `200` | Mark suggestion as selected (auto-deselects siblings for same message) |
| `POST` | `/{suggestion_id}/feedback` | `200` | Submit feedback (`"good"` or `"bad"`) |

#### Tone Profiles Router — `/api/tone-profiles`

| Method | Path | Status | Description |
|--------|------|--------|-------------|
| `POST` | `/` | `201` | Create tone profile (validates unique name) |
| `GET` | `/` | `200` | List all profiles (sorted: defaults first, then alphabetical) |
| `GET` | `/{profile_id}` | `200` | Get specific tone profile |
| `PUT` | `/{profile_id}` | `200` | Update tone profile |
| `DELETE` | `/{profile_id}` | `204` | Delete tone profile |

#### Settings Router — `/api/settings`

| Method | Path | Status | Description |
|--------|------|--------|-------------|
| `GET` | `/` | `200` | Get all app settings (sorted by key) |
| `PUT` | `/{key}` | `200` | Update setting by key |

#### AI Router — `/api/ai`

| Method | Path | Status | Description |
|--------|------|--------|-------------|
| `GET` | `/model-status` | `200` | AI provider health check — returns `{status, provider, models}` |

### WebSocket Endpoint (1 route)

| Protocol | Path | Description |
|----------|------|-------------|
| `WS` | `/ws/conversations/{conversation_id}` | Bidirectional streaming for reply suggestion generation |

**WebSocket Protocol**:

```
Client → Server:  {"command": "generate"}

Server → Client:  {"type": "status", "message": "Analyzing message..."}
Server → Client:  {"type": "status", "message": "Generating suggestions..."}
Server → Client:  {"type": "token", "content": "Hey"}      // repeated per token
Server → Client:  {"type": "token", "content": " there"}
Server → Client:  {"type": "token", "content": "!"}
Server → Client:  {"type": "done"}

Server → Client:  {"error": "Conversation not found"}       // on error
```

The WebSocket handler opens a fresh `AsyncSession` per generation request and streams tokens as they arrive from the AI provider's `generate_stream()` method.

---

## 7. AI Pipeline Architecture

### Pipeline Overview

```
                    ┌─────────────────┐
                    │  User Input     │
                    │  (text or OCR)  │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
              ┌─────│  Message Intake │
              │     └────────┬────────┘
              │              │
     Screenshot?      Text message
              │              │
     ┌────────▼────────┐    │
     │  OCR Pipeline   │    │
     │  (Celery task)  │    │
     │  PaddleOCR →    │    │
     │  Preprocessor → │    │
     │  ChatParser     │    │
     └────────┬────────┘    │
              │              │
              └──────┬───────┘
                     │
            ┌────────▼────────┐
            │  Step 1: Analyze │
            │  MessageAnalyzer │
            │  sentiment,      │
            │  intent, topics  │
            └────────┬────────┘
                     │
            ┌────────▼─────────────────┐
            │  Step 2: Build Context    │
            │  PromptFactory            │
            │  tone + goal + summary +  │
            │  history + analysis       │
            └────────┬─────────────────┘
                     │
            ┌────────▼────────────────┐
            │  Step 3: Generate        │
            │  ReplyGenerator          │
            │  3–5 variant suggestions │
            │  via AIProvider          │
            └────────┬────────────────┘
                     │
            ┌────────▼──────────────┐
            │  Step 4: Rank          │
            │  ReplyRanker           │
            │  composite_score =     │
            │  (goal × 0.6) +       │
            │  (tone × 0.4)         │
            └────────┬──────────────┘
                     │
            ┌────────▼──────────────┐
            │  Step 5: Store         │
            │  SuggestionRepository  │
            │  .create_batch()       │
            └────────┬──────────────┘
                     │
            ┌────────▼──────────────┐
            │  Step 6: Deliver       │
            │  REST response or      │
            │  WebSocket stream      │
            └───────────────────────┘
```

### Step-by-Step Detail

#### Step 1 — Message Intake

- **Text input**: User submits via `POST /api/conversations/{id}/messages` with `role: "incoming"` and `source: "text"`.
- **Screenshot input**: User uploads via `POST /api/conversations/{id}/screenshot`. The backend saves the image to the uploads volume, dispatches a Celery task (`process_screenshot`), and returns the OCR-extracted text. The OCR pipeline: `preprocessor.py` (image enhancement) → `processor.py` (PaddleOCR execution) → `chat_parser.py` (parse raw text into structured `[sender]: message` pairs).

#### Step 2 — Sentiment & Intent Analysis (`MessageAnalyzer`)

The `MessageAnalyzer` uses `PromptFactory.build_analysis_prompt()` to construct a prompt that includes the latest incoming message, recent message history (up to 15 messages), and the conversation's rolling summary. The AI provider returns a structured JSON response:

```json
{
  "sentiment": "positive",
  "intent": "flirting",
  "topics": ["weekend plans", "movies"],
  "confidence": 0.85,
  "emotional_tone": "playful"
}
```

This analysis is stored in the message's `ai_analysis` JSONB column and passed to the generation step.

#### Step 3 — Context Building (`PromptFactory`)

`PromptFactory.build_reply_prompt()` assembles the complete prompt from:

1. **System message** — The tone profile's `system_prompt` (defines persona)
2. **Custom instructions** — User-defined `custom_instructions` from the tone profile
3. **Conversation goal** — e.g., "get a date", "resolve the argument"
4. **Context summary** — Rolling AI summary of earlier conversation history
5. **Recent messages** — Last 15 messages formatted as `[Them]: ...` / `[You]: ...`
6. **AI analysis** — Sentiment, intent, and emotional tone of the latest message
7. **Content filter** — Optional guidelines from the tone profile's `content_filter` JSONB
8. **Generation directive** — Instructs the model to produce N distinct reply variants as JSON

#### Step 4 — Multi-Variant Generation (`ReplyGenerator`)

The `ReplyGenerator` calls `AIProvider.generate()` with the assembled prompt, requesting `num_suggestions` (default: 3) reply variants. The AI model returns a JSON array where each element contains:

- `reply` — The suggested reply text
- `reasoning` — Why this reply is appropriate
- `tone_match` — Self-assessed tone match score (0.0–1.0)
- `goal_alignment` — Self-assessed goal alignment score (0.0–1.0)

The `_parse_suggestions()` method handles JSON extraction, including stripping markdown code blocks.

For WebSocket streaming, `generate_replies_stream()` uses `AIProvider.generate_stream()` and yields tokens as they arrive.

#### Step 5 — Scoring & Ranking (`ReplyRanker`)

The `ReplyRanker` computes a composite score for each suggestion:

```
composite_score = (goal_alignment_score × 0.6) + (tone_match_score × 0.4)
```

Suggestions are sorted by `composite_score` descending and assigned sequential `rank` values (1 = best). The 60/40 weighting prioritizes goal advancement over tone matching.

#### Step 6 — Storage & Delivery

Ranked suggestions are batch-inserted via `SuggestionRepository.create_batch()`. Delivery depends on the client's entry point:

- **REST** (`POST /api/conversations/{id}/generate`): Returns the full list of ranked `ReplySuggestion` objects as JSON.
- **WebSocket** (`/ws/conversations/{id}`): Streams tokens in real-time as `{"type": "token", "content": "..."}` messages, followed by `{"type": "done"}`.

### Summarization Pipeline (Background)

When `message_count` crosses a 20-message threshold, the Celery task `summarize_conversation` fires:

1. Fetch messages added since the last snapshot (`MessageRepository.get_since_count()`)
2. Fetch the previous summary from `conversations.context_summary`
3. Call `ConversationSummarizer.summarize(new_messages, previous_summary)`
4. Store new snapshot in `conversation_snapshots`
5. Update `conversations.context_summary` with the new summary

---

## 8. Deployment Architecture

### Service Topology

| Service | Image | Port | Replicas | GPU | Restart |
|---------|-------|------|----------|-----|---------|
| `frontend` | `./frontend/Dockerfile` | 3000 (dev), 80 (prod) | 1 | No | always (prod) |
| `backend` | `./backend/Dockerfile` | 8000 | 1 (4 workers in prod) | No | always (prod) |
| `celery-worker` | `./backend/Dockerfile` (different entrypoint) | — | 1 (4 concurrency in prod) | No | always (prod) |
| `postgres` | `postgres:16-alpine` | 5432 | 1 | No | always (prod) |
| `redis` | `redis:7-alpine` | 6379 | 1 | No | always (prod) |
| `ai-service` | `vllm/vllm-openai:latest` (prod) / `ollama/ollama:latest` (dev) | 8001 | 1 | Yes (prod) | — |

### Docker Compose Files

#### `docker-compose.yml` — Base Configuration

Defines all six services with production-grade defaults. The AI service uses `vllm/vllm-openai:latest` with GPU reservation:

```yaml
ai-service:
  image: vllm/vllm-openai:latest
  command: >
    --model mistralai/Mistral-7B-Instruct-v0.3
    --port 8001
    --max-model-len 4096
    --dtype auto
  deploy:
    resources:
      reservations:
        devices:
          - driver: nvidia
            count: 1
            capabilities: [gpu]
```

#### `docker-compose.dev.yml` — Development Overrides

- Replaces vLLM with Ollama (CPU-friendly, no GPU required)
- Maps Ollama's port 11434 to the expected 8001
- Sets `AI_PROVIDER=ollama` and `LOG_LEVEL=DEBUG`
- Enables hot reload on backend
- Usage: `docker compose -f docker-compose.yml -f docker-compose.dev.yml up`

#### `docker-compose.prod.yml` — Production Overrides

- Uses multi-stage Dockerfiles (`Dockerfile.prod`) for smaller images
- Backend runs 4 uvicorn workers (no reload)
- Celery worker runs with concurrency of 4
- Frontend builds and serves via production server on port 80
- All services have `restart: always`
- Log level set to `WARNING`
- vLLM AI service uses base config (GPU-enabled)

### Volumes

| Volume | Mount Point | Purpose |
|--------|-------------|---------|
| `postgres_data` | `/var/lib/postgresql/data` | PostgreSQL data persistence |
| `redis_data` | `/data` | Redis data persistence |
| `upload_data` | `./uploads` | User-uploaded screenshots |
| `model_data` | `/root/.cache/huggingface` | Hugging Face model cache (vLLM) |
| `ollama_data` | `/root/.ollama` | Ollama model storage (dev only) |

### Initialization Flow

```
1.  docker compose up
2.  PostgreSQL starts → healthcheck (pg_isready)
3.  Redis starts → healthcheck (redis-cli ping)
4.  Backend waits for postgres + redis health
5.  Alembic migrations run (alembic upgrade head)
6.  Default tone profiles seeded (scripts/seed_tones)
7.  FastAPI starts on :8000
8.  Celery worker starts (same image, celery entrypoint)
9.  AI service starts (vLLM/Ollama model loading)
10. Frontend starts on :3000 (or :80 in prod)
```

---

## 9. Security Considerations

### Data Privacy

- **Self-hosted**: All data (conversations, messages, AI inference) stays on the user's infrastructure. No external API calls. No telemetry.
- **Model weights**: Downloaded once from Hugging Face and cached in a persistent Docker volume.

### Authentication & Authorization

- **Current state**: No authentication (single-user MVP). All endpoints are open.
- **Documented upgrade path**: Add a `users` table, JWT middleware via FastAPI `Security()` dependency, and `user_id` foreign keys to `conversations` and `tone_profiles`. The schema and service layer are designed to accommodate this without breaking changes.

### Input Validation

- **Pydantic v2**: All request bodies validated through Pydantic schemas in `app/schemas/`. Type coercion, field constraints, and custom validators.
- **SQL injection prevention**: All database queries go through SQLAlchemy ORM — no raw SQL strings with user input.
- **File upload limits**: Maximum 10 MB per upload (`settings.max_upload_size_mb`). File type validation in the screenshot upload endpoint.

### Network Security

- **CORS**: Configured per environment via `settings.cors_origins` (default: `http://localhost:3000`). Comma-separated origins parsed at startup.
- **Docker network isolation**: Services communicate over an internal Docker bridge network. Only frontend (3000), backend (8000), and AI service (8001) expose ports to the host.

### Content Security

- **No enforced content policy**: By design (ADR-001). Tone profiles carry an optional `content_filter` JSONB field that can guide generation but does not hard-block any content.
- **User responsibility**: The system is designed for self-hosted, single-user deployment. Content policy is the user's responsibility.

---

## 10. Scalability Path

### Current State — Single-User, Single-Server

```
Single Docker Compose host
├── 1 × Frontend (static assets + dev server)
├── 1 × Backend (single uvicorn process or 4 workers in prod)
├── 1 × Celery Worker (1–4 concurrency)
├── 1 × PostgreSQL
├── 1 × Redis
└── 1 × AI Service (single GPU)
```

### Near-Term — Multi-User Support

| Change | Effort | Impact |
|--------|--------|--------|
| Add `users` table + JWT auth | Medium | Enables multi-user access |
| Add `user_id` FK to conversations, tone_profiles | Low | Data isolation per user |
| Rate limiting per user | Low | Prevents abuse |
| Session management via Redis | Low | Stateless backend scaling |

### Mid-Term — Service Separation

| Change | Effort | Impact |
|--------|--------|--------|
| Extract AI orchestration into dedicated microservice | High | Independent scaling of AI workload |
| Horizontal API scaling (multiple backend replicas behind load balancer) | Medium | Handle concurrent users |
| PostgreSQL read replicas | Medium | Scale read-heavy conversation listing |
| Redis Cluster | Medium | High-availability message broker |
| Separate Celery queues (OCR vs. summarization) | Low | Priority-based task processing |

### Long-Term — Production at Scale

| Change | Effort | Impact |
|--------|--------|--------|
| Kubernetes deployment (Helm charts) | High | Container orchestration, auto-scaling |
| AI model load balancing (multiple GPUs, model replicas) | High | Handle concurrent inference |
| CDN for frontend static assets | Low | Global latency reduction |
| Object storage (S3/MinIO) for uploads | Medium | Scalable file storage |
| Monitoring stack (Prometheus + Grafana) | Medium | Observability |
| Database connection pooling (PgBouncer) | Low | Handle high connection counts |
| Model A/B testing infrastructure | High | Compare model quality |

### Performance Characteristics (Current)

| Operation | Typical Latency | Bottleneck |
|-----------|----------------|------------|
| REST API (CRUD) | 5–50 ms | Database query |
| Message analysis | 1–3 s | AI inference |
| Suggestion generation (3 variants) | 2–5 s | AI inference |
| OCR processing | 2–5 s | PaddleOCR (CPU) |
| Context summarization | 1–3 s | AI inference |
| WebSocket first token | 200–500 ms | AI provider startup |

---

## Appendix A: Technology Stack Summary

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Frontend** | React | 18.x | UI framework |
| | TypeScript | 5.x | Type safety |
| | Vite | 5.x | Build tool + dev server |
| | Zustand | 4.x | Client state management |
| | TanStack Query | 5.x | Server state + caching |
| **Backend** | Python | 3.12 | Runtime |
| | FastAPI | 0.100+ | Web framework |
| | SQLAlchemy | 2.0 | Async ORM |
| | Pydantic | 2.x | Validation + schemas |
| | Alembic | 1.x | Database migrations |
| | Celery | 5.x | Task queue |
| | PaddleOCR | 2.x | OCR engine |
| | structlog | — | Structured logging |
| **Database** | PostgreSQL | 16 | Primary datastore |
| | Redis | 7 | Message broker + cache |
| **AI** | vLLM | latest | Production inference (GPU) |
| | Ollama | latest | Development inference (CPU) |
| | Mistral 7B Instruct | v0.3 | Language model |
| **Infrastructure** | Docker Compose | 2.x | Container orchestration |
| | nginx | — | Production reverse proxy (prod frontend) |

## Appendix B: Key File Index

| Purpose | Path |
|---------|------|
| FastAPI app creation | `backend/app/main.py` |
| Application config | `backend/app/config.py` |
| Dependency injection | `backend/app/dependencies.py` |
| SQLAlchemy models | `backend/app/models/*.py` |
| Pydantic schemas | `backend/app/schemas/*.py` |
| API routers | `backend/app/api/*.py` |
| Service layer | `backend/app/services/*.py` |
| Repository layer | `backend/app/repositories/*.py` |
| AI providers | `backend/app/ai/providers/*.py` |
| AI pipeline components | `backend/app/ai/analyzer.py`, `generator.py`, `ranker.py`, `summarizer.py` |
| Prompt construction | `backend/app/ai/prompt/factory.py`, `templates.py` |
| Celery tasks | `backend/app/tasks/*.py` |
| OCR processing | `backend/app/ocr/*.py` |
| Database migrations | `backend/alembic/` |
| Docker base config | `docker-compose.yml` |
| Docker dev overrides | `docker-compose.dev.yml` |
| Docker prod overrides | `docker-compose.prod.yml` |
| Setup script | `scripts/setup.sh` |
| Model download script | `scripts/download_model.sh` |

---

*Generated as part of the BMAD Architecture workflow. This document reflects the implemented architecture as of 2026-03-22.*
