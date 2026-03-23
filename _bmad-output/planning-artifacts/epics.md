---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation']
inputDocuments: ['_bmad-output/planning-artifacts/prd.md', '_bmad-output/planning-artifacts/architecture.md', '_bmad-output/planning-artifacts/ux-design-specification.md']
---

# ChatAssistance — Epic Breakdown

## Overview

This document decomposes the ChatAssistance Product Requirements Document, Architecture Decision Document, and UX Design Specification into implementable epics and user stories with Given/When/Then acceptance criteria. Every functional requirement (FR) from the PRD is mapped to at least one story.

---

## Requirements Inventory

### Functional Requirements (from PRD)

**Conversation Management (FR1–FR6):**
FR1: User can create a new conversation with title, goal, and tone profile
FR2: User can list, search, and filter conversations
FR3: User can archive or delete conversations
FR4: User can update conversation goal and tone mid-conversation
FR5: User can export conversation history
FR6: System maintains conversation status (active, archived)

**Message Handling (FR7–FR12):**
FR7: User can paste/type incoming messages into a conversation
FR8: User can upload a screenshot for OCR processing
FR9: System preprocesses uploaded images for OCR accuracy
FR10: System extracts text from screenshots via PaddleOCR
FR11: System parses extracted text into sender/receiver message bubbles
FR12: User can review and edit OCR-parsed messages before confirmation

**AI Reply Generation (FR13–FR20):**
FR13: System analyzes incoming messages for sentiment and intent
FR14: System builds context-aware prompts from tone + goal + history + analysis
FR15: System generates 3–5 reply suggestions per request
FR16: System streams suggestions token-by-token via WebSocket
FR17: System scores suggestions for tone-match and goal-alignment
FR18: System ranks suggestions by composite score
FR19: User can copy a suggestion to clipboard
FR20: User can edit a suggestion before copying

**Tone & Style Control (FR21–FR27):**
FR21: System ships 8 default tone profiles
FR22: User can create custom tone profiles with system prompt, temperature, and instructions
FR23: User can edit and delete custom tone profiles
FR24: User can duplicate an existing tone profile
FR25: User can select a tone profile per conversation
FR26: User can switch tone mid-conversation with immediate effect
FR27: Tone profiles include configurable content filter rules (JSONB)

**Goal Management (FR28–FR31):**
FR28: User can set a conversation goal in natural language
FR29: User can update the goal at any point
FR30: System factors goal into every prompt construction
FR31: AI progressively steers suggestions toward the defined goal

**Auto-Reply (FR32–FR34):**
FR32: User can toggle auto-reply per conversation
FR33: When auto-reply is on, system selects highest-ranked suggestion automatically
FR34: User can configure default auto-reply behavior in settings

**Context Management (FR35–FR38):**
FR35: System tracks full message history per conversation
FR36: System generates rolling AI summaries every 20 messages
FR37: Summaries are stored as conversation snapshots
FR38: Prompt construction uses latest summary + recent messages for context

**Settings & Configuration (FR39–FR42):**
FR39: User can configure AI model provider (vLLM/Ollama) and base URL
FR40: User can set default tone profile and suggestion count
FR41: User can configure global content filter rules
FR42: System displays health status for API, database, and AI model

### Non-Functional Requirements (from PRD)

**Performance:** Reply latency < 3s (text), < 5s (OCR); WebSocket delivery < 100ms; UI render < 16ms
**Scalability:** 100+ messages per conversation; 50+ concurrent conversations; 10MB screenshot limit
**Security:** Self-hosted data residency; Pydantic input validation; CORS per environment; file upload limits
**Reliability:** Graceful AI degradation; Celery retry on OCR failure; error boundaries in UI
**Usability:** WCAG 2.1 AA; keyboard navigation; responsive 3 breakpoints; dark theme
**Maintainability:** Repository pattern; 80%+ test coverage target; structured logging; Docker reproducibility

### Architecture Requirements (from ADRs)

- ADR-001: Self-hosted LLM via vLLM (Mistral 7B)
- ADR-002: Ollama as CPU dev fallback with same AIProvider interface
- ADR-003: FastAPI async-first with WebSocket support
- ADR-004: PostgreSQL + JSONB for relational + flexible data
- ADR-005: Zustand + React Query for frontend state
- ADR-006: PaddleOCR for screenshot text extraction
- ADR-007: Celery + Redis for background tasks
- ADR-008: Repository pattern for data access abstraction
- ADR-009: Rolling context summarization every 20 messages
- ADR-010: WebSocket streaming for real-time suggestion delivery

### UX Design Requirements (from UX Specification)

- 10 screens: Dashboard, New Conversation Modal, Screenshot Upload, Tone Manager, Tone Editor, Settings, Conversation Drawer, Loading State, Generating State, Mobile View
- Design system: slate dark palette, Inter + JetBrains Mono, 4px grid, 8 tone colors
- Component hierarchy: Atomic → Molecular → Organism → Page
- Interaction patterns: hover lift, copy feedback, skeleton loading, streaming typewriter, glass-morphism modals
- Responsive: xl (3-panel), md (2-panel collapsible), sm (single panel + tabs)
- Accessibility: WCAG 2.1 AA, 4.5:1 contrast, ARIA labels, keyboard nav, reduced motion

---

## FR Coverage Map

| FR | Epic | Story | Description |
|----|------|-------|-------------|
| FR1 | E1 | 1.5, E4/4.3 | Create conversation API + modal UI |
| FR2 | E1 | 1.5, E4/4.3 | List/search conversations API + sidebar |
| FR3 | E1 | 1.5, E4/4.3 | Archive/delete conversation |
| FR4 | E1 | 1.4, E5/5.1-5.2 | Update goal/tone mid-conversation |
| FR5 | E1 | 1.5 | Export conversation endpoint |
| FR6 | E1 | 1.2 | Conversation status in data model |
| FR7 | E1 | 1.5, E4/4.5 | Message creation API + input UI |
| FR8 | E3 | 3.3, E4/4.5 | Screenshot upload API + UI trigger |
| FR9 | E3 | 3.1 | Image preprocessing |
| FR10 | E3 | 3.1 | PaddleOCR extraction |
| FR11 | E3 | 3.2 | Chat parser bubble detection |
| FR12 | E3 | 3.4, E5/5.7 | OCR review/edit UI |
| FR13 | E2 | 2.3 | Sentiment/intent analyzer |
| FR14 | E2 | 2.2 | PromptFactory context building |
| FR15 | E2 | 2.4 | Multi-variant generation |
| FR16 | E2 | 2.7, E4/4.8 | WebSocket streaming |
| FR17 | E2 | 2.5 | Tone-match + goal-alignment scoring |
| FR18 | E2 | 2.5 | Composite ranking |
| FR19 | E4 | 4.6 | Copy suggestion to clipboard |
| FR20 | E4 | 4.6 | Edit suggestion |
| FR21 | E1 | 1.6 | Seed 8 default tone profiles |
| FR22 | E5 | 5.3-5.4, E1/1.5 | Custom tone CRUD |
| FR23 | E5 | 5.3-5.4 | Edit/delete tone profiles |
| FR24 | E5 | 5.3 | Duplicate tone profile |
| FR25 | E5 | 5.1 | Tone selector per conversation |
| FR26 | E5 | 5.1 | Mid-conversation tone switch |
| FR27 | E1 | 1.2, E5/5.4 | Content filter JSONB in tone profiles |
| FR28 | E5 | 5.2 | Goal input component |
| FR29 | E5 | 5.2 | Update goal |
| FR30 | E2 | 2.2 | Goal in prompt construction |
| FR31 | E2 | 2.4-2.5 | Goal-directed steering |
| FR32 | E5 | 5.5 | Auto-reply toggle |
| FR33 | E2 | 2.5, E5/5.5 | Auto-select highest-ranked |
| FR34 | E5 | 5.6 | Default auto-reply in settings |
| FR35 | E1 | 1.2-1.3 | Message history in DB |
| FR36 | E2 | 2.6 | Rolling summarization |
| FR37 | E1 | 1.2 | Conversation snapshots model |
| FR38 | E2 | 2.2 | Summary + recent in prompt |
| FR39 | E5 | 5.6, E1/1.5 | AI model config in settings |
| FR40 | E5 | 5.6 | Default tone + suggestion count |
| FR41 | E5 | 5.6 | Global content filters |
| FR42 | E5 | 5.6 | System health display |

---

## Epic List

| Epic | Title | Stories | Priority |
|------|-------|---------|----------|
| E1 | Project Foundation & Infrastructure | 7 | P0 — Critical |
| E2 | AI Integration Pipeline | 8 | P0 — Critical |
| E3 | OCR Pipeline | 4 | P1 — High |
| E4 | Frontend Core UI | 9 | P0 — Critical |
| E5 | Frontend Advanced Features | 10 | P1 — High |
| E6 | Production Readiness | 7 | P1 — High |
| E7 | BMAD Integration & Design System | 4 | P2 — Medium |

---

## Epic 1: Project Foundation & Infrastructure

**Goal:** Establish the monorepo structure, database layer, service layer, and core API so all subsequent epics have a stable foundation.

### Story 1.1: Project Scaffolding

As a developer,
I want a properly structured monorepo with Docker Compose, environment configs, and build tooling,
So that the team can develop, build, and deploy consistently across environments.

**Acceptance Criteria:**

**Given** a fresh clone of the repository
**When** I run `docker compose up`
**Then** all services (frontend, backend, postgres, redis) start without errors
**And** the backend health endpoint returns 200

**Given** the project root
**When** I inspect the directory structure
**Then** I see `backend/`, `frontend/`, `scripts/`, `docs/`, `docker-compose.yml`, `.env.example`
**And** each service has its own Dockerfile

**Given** the `.env.example` file
**When** I copy it to `.env` and fill in values
**Then** all services can read their configuration from environment variables

### Story 1.2: Database Models and Migrations

As a developer,
I want SQLAlchemy 2.0 async models for all 6 entities with Alembic migrations,
So that the data layer is type-safe, async-ready, and version-controlled.

**Acceptance Criteria:**

**Given** the backend application starts
**When** Alembic migrations run
**Then** 6 tables are created: conversations, messages, tone_profiles, reply_suggestions, conversation_snapshots, app_settings
**And** all foreign keys, indexes, and constraints are applied

**Given** the Conversation model
**When** I create a conversation with title, goal, tone_profile_id
**Then** it is persisted with a UUID primary key, timestamps, and status defaults to 'active'
**And** the metadata and context_summary JSONB fields accept arbitrary JSON

**Given** the ToneProfile model
**When** I create a profile with content_filter as JSONB
**Then** the content filter stores user-defined rules as structured JSON

### Story 1.3: Repository Layer

As a developer,
I want a generic CRUD base repository plus domain-specific repositories,
So that data access is abstracted, testable, and consistent.

**Acceptance Criteria:**

**Given** BaseRepository[T] with AsyncSession
**When** I call create(), get(), list(), update(), delete()
**Then** each method performs the correct SQLAlchemy async operation
**And** returns Pydantic-compatible model instances

**Given** ConversationRepository extends BaseRepository
**When** I call `get_with_messages(conversation_id)`
**Then** it returns the conversation with eagerly loaded messages
**And** supports filtering by status

**Given** any repository method receives invalid input
**When** the operation fails
**Then** a typed exception (NotFoundError, ValidationError) is raised

### Story 1.4: Service Layer

As a developer,
I want service classes that encapsulate business logic and coordinate repositories,
So that API endpoints remain thin and logic is reusable.

**Acceptance Criteria:**

**Given** ConversationService
**When** I call create_conversation(title, goal, tone_profile_id)
**Then** it validates inputs, creates the conversation via repository, and returns the response schema

**Given** SuggestionService
**When** I call generate_suggestions(conversation_id, message_id)
**Then** it orchestrates: analyze → build_prompt → generate → rank → store → return

**Given** ToneService
**When** I call get_default_profiles()
**Then** it returns all 8 built-in tone profiles with is_default=True

### Story 1.5: Core API Endpoints

As a developer,
I want RESTful API endpoints for all CRUD operations across 7 routers,
So that the frontend can interact with all backend capabilities.

**Acceptance Criteria:**

**Given** the FastAPI application
**When** I visit `/docs`
**Then** I see auto-generated OpenAPI docs for all 14+ REST endpoints

**Given** POST `/api/conversations` with valid body
**When** the request is processed
**Then** a conversation is created and returned with 201 status
**And** invalid bodies return 422 with Pydantic validation errors

**Given** GET `/api/conversations`
**When** I request the list
**Then** conversations are returned sorted by updated_at descending
**And** support pagination via skip/limit query params

### Story 1.6: Seed Default Tone Profiles

As a user,
I want 8 pre-configured tone profiles available on first launch,
So that I can start using the app immediately without manual setup.

**Acceptance Criteria:**

**Given** a fresh database
**When** the seed script runs
**Then** 8 tone profiles are created: Professional, Casual, Flirty, Persuasive, Empathetic, Humorous, Assertive, Intellectual
**And** each has a unique system_prompt, temperature, and is_default=True

**Given** the seed script runs on an existing database
**When** profiles already exist
**Then** it skips creation (idempotent) without duplicating profiles

### Story 1.7: Utility Infrastructure

As a developer,
I want structured logging, custom exceptions, request middleware, and dependency injection,
So that the application has consistent error handling, observability, and testability.

**Acceptance Criteria:**

**Given** any API request
**When** it is processed by the middleware
**Then** a unique request ID is attached, timing is logged, and errors are caught

**Given** a NotFoundError is raised in a service
**When** the exception handler catches it
**Then** a structured 404 JSON response is returned with the error message

**Given** the dependency injection setup
**When** an endpoint declares `Depends(get_db)`
**Then** it receives an async database session that is properly closed after the request

---

## Epic 2: AI Integration Pipeline

**Goal:** Build the complete AI suggestion pipeline from message analysis through ranked reply delivery, powered by self-hosted LLMs.

### Story 2.1: AI Provider Abstraction

As a developer,
I want an AIProvider ABC with vLLM and Ollama implementations,
So that AI backends can be swapped via configuration without changing business logic.

**Acceptance Criteria:**

**Given** the AIProvider abstract base class
**When** I inspect its interface
**Then** it defines `generate()`, `generate_stream()`, and `health_check()` methods

**Given** VLLMProvider configured with a base URL
**When** I call `generate(prompt, temperature, max_tokens)`
**Then** it sends an OpenAI-compatible request to vLLM and returns the response text

**Given** OllamaProvider configured as fallback
**When** vLLM is unavailable and Ollama is configured
**Then** the same AIProvider interface works with Ollama's OpenAI-compatible endpoint

### Story 2.2: Prompt Engineering System

As a developer,
I want a PromptFactory that constructs context-aware prompts from tone, goal, analysis, and history,
So that every AI generation request is optimally contextualized.

**Acceptance Criteria:**

**Given** a conversation with tone_profile="Professional", goal="Close the deal", and 15 messages
**When** PromptFactory.build_prompt() is called
**Then** it combines: system_template + tone instructions + goal directive + context summary + recent messages + analysis
**And** the total token count fits within the model's context window

**Given** templates in prompt/templates.py
**When** the BASE_SYSTEM_TEMPLATE is rendered
**Then** it includes role definition, tone instructions placeholder, goal placeholder, and response format guidance

**Given** no conversation goal is set
**When** the prompt is built
**Then** the goal section is omitted gracefully without template errors

### Story 2.3: Message Analyzer

As a developer,
I want an AIAnalyzer that detects sentiment and intent from incoming messages,
So that reply suggestions can be calibrated to the conversation's emotional context.

**Acceptance Criteria:**

**Given** an incoming message "I'm not sure this is going to work out"
**When** the analyzer processes it
**Then** it returns structured analysis: sentiment (negative), intent (expressing doubt), key_topics, emotional_tone

**Given** the ANALYSIS_TEMPLATE prompt
**When** sent to the AI provider
**Then** the response is parsed as structured JSON with sentiment, intent, and topics fields

### Story 2.4: Reply Generator

As a developer,
I want an AIGenerator that produces 3–5 reply variants per request with streaming support,
So that users receive diverse, contextually relevant suggestions quickly.

**Acceptance Criteria:**

**Given** a fully constructed prompt
**When** generate_replies(prompt, count=4) is called
**Then** 4 distinct reply suggestions are generated
**And** each reply respects the tone profile's temperature and max_tokens settings

**Given** streaming mode is enabled
**When** generate_stream() is called
**Then** tokens are yielded one-by-one for real-time WebSocket delivery

**Given** the AI provider is temporarily unavailable
**When** generation is attempted
**Then** a graceful error is returned without crashing the application

### Story 2.5: Reply Ranker

As a developer,
I want a ReplyRanker that scores suggestions for tone-match and goal-alignment,
So that the best suggestion appears first and users see quality metrics.

**Acceptance Criteria:**

**Given** 4 generated reply suggestions and a tone profile
**When** the ranker scores them
**Then** each suggestion gets a tone_match_score (0.0–1.0) and goal_alignment_score (0.0–1.0)
**And** suggestions are sorted by composite score (weighted average)

**Given** a conversation with goal "Schedule a meeting"
**When** a suggestion contains meeting-scheduling language
**Then** its goal_alignment_score is higher than suggestions without such language

### Story 2.6: Context Summarizer

As a developer,
I want rolling AI summaries generated every 20 messages,
So that long conversations maintain context without exceeding the LLM's token limit.

**Acceptance Criteria:**

**Given** a conversation reaches 20 messages
**When** the summarization trigger fires
**Then** an AI summary is generated from previous_summary + last_20_messages
**And** stored as a conversation_snapshot with message_count

**Given** the SUMMARIZE_TEMPLATE
**When** summarization runs
**Then** the output captures key topics, decisions, tone shifts, and goal progress

**Given** a conversation with 60 messages and 3 snapshots
**When** the latest prompt is built
**Then** it uses the most recent snapshot + messages since that snapshot

### Story 2.7: WebSocket Streaming Endpoint

As a user,
I want to see reply suggestions appear token-by-token in real-time,
So that I get immediate feedback and don't wait for the full generation to complete.

**Acceptance Criteria:**

**Given** a WebSocket connection at `/ws/conversations/{id}`
**When** suggestion generation starts
**Then** tokens are streamed to the client as they are generated
**And** a completion event is sent when all suggestions are ready

**Given** the WebSocket connection drops mid-stream
**When** the client reconnects
**Then** it can retrieve completed suggestions via the REST API

### Story 2.8: vLLM Docker Setup

As a developer,
I want vLLM configured in Docker Compose with a model download script,
So that the AI inference engine is ready for production deployment.

**Acceptance Criteria:**

**Given** `docker-compose.yml`
**When** the ai-service is started
**Then** vLLM serves Mistral 7B on port 8001 with OpenAI-compatible API

**Given** `scripts/download_model.sh`
**When** executed
**Then** it downloads the specified model to the local cache directory
**And** verifies the download checksum

**Given** `docker-compose.dev.yml`
**When** used as override
**Then** Ollama replaces vLLM for CPU-friendly development

---

## Epic 3: OCR Pipeline

**Goal:** Enable users to upload chat screenshots, extract text via OCR, and convert it into structured conversation messages.

### Story 3.1: PaddleOCR Integration and Image Preprocessor

As a developer,
I want PaddleOCR configured for chat screenshot processing with image preprocessing,
So that text extraction is accurate across diverse screenshot formats.

**Acceptance Criteria:**

**Given** a chat screenshot image (PNG/JPEG)
**When** the preprocessor runs
**Then** it applies: resize, contrast enhancement, noise reduction, and binarization
**And** outputs a normalized image suitable for OCR

**Given** a preprocessed image
**When** PaddleOCR processes it
**Then** it returns bounding boxes with text content and confidence scores

### Story 3.2: Chat Message Parser

As a developer,
I want a parser that converts OCR output into structured sender/receiver message pairs,
So that screenshots become usable conversation context.

**Acceptance Criteria:**

**Given** OCR results with bounding boxes and text
**When** the chat parser processes them
**Then** messages are classified as incoming (left-aligned) or outgoing (right-aligned) based on position
**And** each message has: role, content, approximate_order

**Given** a screenshot with mixed text (timestamps, usernames, message content)
**When** parsing occurs
**Then** non-message text (timestamps, status bars) is filtered out

### Story 3.3: Screenshot Upload API with Celery Processing

As a user,
I want to upload chat screenshots and have them processed in the background,
So that OCR doesn't block the UI and I can continue working.

**Acceptance Criteria:**

**Given** POST `/api/messages/screenshot` with an image file
**When** the upload is received
**Then** the image is saved, a Celery task is queued, and a task_id is returned immediately

**Given** the Celery OCR task
**When** it processes the image
**Then** it runs preprocessing → OCR → parsing and stores results in the database
**And** retries up to 3 times on transient failures

**Given** the file exceeds 10MB
**When** upload is attempted
**Then** a 413 error is returned with a clear message

### Story 3.4: OCR Confirmation Flow

As a user,
I want to review and edit OCR-parsed messages before they are added to my conversation,
So that I can correct any extraction errors.

**Acceptance Criteria:**

**Given** OCR processing completes for a screenshot
**When** results are returned to the UI
**Then** parsed messages are displayed as preview bubbles (left/right aligned by detected role)

**Given** the parsed preview
**When** I edit a message's text or change its role
**Then** the corrections are saved before messages are added to the conversation

**Given** I click "Confirm"
**When** the parsed messages are accepted
**Then** they are inserted into the conversation as regular messages and AI suggestion generation is triggered

---

## Epic 4: Frontend Core UI

**Goal:** Build the responsive 3-panel web interface with chat, suggestions, and state management.

### Story 4.1: Vite + React + TypeScript + Tailwind Setup

As a developer,
I want a properly configured frontend build pipeline,
So that the UI is fast to develop, type-safe, and produces optimized production builds.

**Acceptance Criteria:**

**Given** the `frontend/` directory
**When** I run `npm run build`
**Then** it produces an optimized production bundle with zero TypeScript errors

**Given** `vite.config.ts`
**When** the dev server starts
**Then** API requests are proxied to the backend and WebSocket connections are forwarded

**Given** Tailwind CSS v4 with `@tailwindcss/vite` plugin
**When** utility classes are used in components
**Then** only used classes are included in the production CSS bundle

### Story 4.2: App Shell (3-Panel Responsive Layout)

As a user,
I want a clean 3-panel layout that adapts to my screen size,
So that I can use the app on desktop and mobile devices.

**Acceptance Criteria:**

**Given** a viewport ≥ 1280px
**When** the app loads
**Then** I see 3 panels: sidebar (280px), chat (flexible), suggestions (360px)

**Given** a viewport 768–1279px
**When** the app loads
**Then** the sidebar is collapsible and I see 2 panels

**Given** a viewport < 768px
**When** the app loads
**Then** I see a single panel with bottom tab navigation (Conversations, Chat, Suggestions)

### Story 4.3: Conversation Sidebar

As a user,
I want a sidebar listing my conversations with search and creation controls,
So that I can quickly navigate between conversations.

**Acceptance Criteria:**

**Given** I have 5 conversations
**When** I view the sidebar
**Then** each conversation card shows: title (bold), last message preview, tone badge (colored pill), relative timestamp
**And** the active conversation has an indigo left border

**Given** the search input at the top of the sidebar
**When** I type a query
**Then** conversations are filtered in real-time by title match

**Given** the "New Conversation" button
**When** I click it
**Then** the New Conversation modal opens

### Story 4.4: Chat Window

As a user,
I want message bubbles displayed in a scrollable chat window,
So that I can see the full conversation history.

**Acceptance Criteria:**

**Given** a conversation with messages
**When** the chat window renders
**Then** incoming messages appear as left-aligned gray bubbles and outgoing as right-aligned indigo bubbles
**And** each message shows a timestamp

**Given** new messages are added
**When** they appear in the chat
**Then** the window auto-scrolls to the bottom

**Given** no conversation is selected
**When** the chat area renders
**Then** I see an empty state with a welcome message and "Start your first conversation" CTA

### Story 4.5: Message Input

As a user,
I want a text input with screenshot upload and generate button,
So that I can add messages and request AI suggestions.

**Acceptance Criteria:**

**Given** the message input area
**When** I type text and press Enter (or click send)
**Then** the message is created as an incoming message in the conversation

**Given** the camera/upload icon button
**When** I click it
**Then** a file picker opens (or drag-and-drop zone appears) for screenshot upload

**Given** the "Generate Replies" button
**When** I click it
**Then** the AI suggestion pipeline is triggered for the latest incoming message
**And** the button shows a loading state during generation

### Story 4.6: Suggestion Panel

As a user,
I want ranked AI suggestion cards with scores and actions,
So that I can quickly evaluate and use the best reply.

**Acceptance Criteria:**

**Given** suggestions have been generated
**When** I view the suggestion panel
**Then** I see 3–5 cards sorted by rank, each showing: reply text, tone-match bar, goal-alignment bar

**Given** a suggestion card
**When** I click the copy button
**Then** the text is copied to my clipboard and the button shows "Copied!" for 2 seconds

**Given** a suggestion card
**When** I click the edit button
**Then** the reply text becomes editable and I can modify it before copying

**Given** a suggestion card
**When** I click thumbs up or thumbs down
**Then** feedback is recorded and sent to the backend

### Story 4.7: State Management

As a developer,
I want Zustand stores + React Query for state management,
So that UI state is predictable, server state is cached, and components stay in sync.

**Acceptance Criteria:**

**Given** conversationStore (Zustand)
**When** the active conversation changes
**Then** all subscribed components re-render with the new conversation's data

**Given** React Query hooks (useConversation, useSuggestions)
**When** data is fetched
**Then** it is cached, and stale data triggers background refetching

**Given** uiStore
**When** I toggle the sidebar or suggestion panel
**Then** the layout adjusts immediately without data refetch

### Story 4.8: WebSocket Integration

As a user,
I want to see suggestions stream in real-time,
So that I don't wait for the full generation to complete.

**Acceptance Criteria:**

**Given** an active conversation with WebSocket connected
**When** suggestion generation starts
**Then** I see suggestion cards appear with text streaming token-by-token (typewriter effect)

**Given** the WebSocket connection drops
**When** I notice the connection status indicator
**Then** it shows disconnected and auto-reconnects within 5 seconds

### Story 4.9: API Client Layer

As a developer,
I want typed Axios API clients for all backend endpoints,
So that frontend-backend communication is type-safe and centralized.

**Acceptance Criteria:**

**Given** `api/client.ts` with base Axios instance
**When** any API function is called
**Then** it uses the configured base URL, includes error interceptors, and returns typed responses

**Given** `api/conversations.ts`, `api/messages.ts`, `api/suggestions.ts`, `api/toneProfiles.ts`
**When** I inspect each module
**Then** every backend endpoint has a corresponding typed function

---

## Epic 5: Frontend Advanced Features

**Goal:** Implement tone control, goal management, settings, and advanced UI interactions.

### Story 5.1: Tone Selector Component

As a user,
I want to select and switch tones via horizontal scrollable colored pills,
So that I can quickly change the conversation's style.

**Acceptance Criteria:**

**Given** the tone selector in the suggestion panel
**When** I view it
**Then** I see colored pills for each available tone profile (e.g., blue "Professional", green "Casual")
**And** the active tone has a filled background while others are outlined

**Given** I click a different tone pill
**When** the selection changes
**Then** the conversation's tone_profile_id is updated immediately
**And** new suggestions (if requested) use the new tone

### Story 5.2: Goal Input Component

As a user,
I want to set and update a conversation goal in natural language,
So that the AI steers suggestions toward my desired outcome.

**Acceptance Criteria:**

**Given** the goal input textarea in the suggestion panel
**When** I type a goal like "Close the deal by Friday"
**Then** a "Set Goal" button appears, and clicking it saves the goal

**Given** an existing goal
**When** I edit the text and click "Update"
**Then** the goal is updated and subsequent suggestions factor in the new goal

### Story 5.3: Tone Profile Manager Page

As a user,
I want a dedicated page to manage all my tone profiles,
So that I can create, edit, duplicate, and delete profiles.

**Acceptance Criteria:**

**Given** I navigate to the Tone Profiles page
**When** it loads
**Then** I see a 2-column grid of tone profile cards with name, color badge, description, temperature

**Given** a tone profile card
**When** I click "Edit"
**Then** the Tone Profile Editor modal opens with the profile's data pre-filled

**Given** the "Create New Profile" card
**When** I click it
**Then** the editor modal opens with empty fields for a new profile

**Given** a custom tone profile card
**When** I click "Duplicate"
**Then** a copy of the profile is created with "(Copy)" appended to the name

### Story 5.4: Tone Profile Editor Modal

As a user,
I want a detailed editor with system prompt, temperature slider, and content filter controls,
So that I can fine-tune exactly how the AI generates replies for this tone.

**Acceptance Criteria:**

**Given** the editor modal
**When** it opens
**Then** I see: Name, Description, System Prompt (monospace textarea), Temperature slider (0–2), Top-P slider, Max Tokens, Custom Instructions, Content Filter toggles

**Given** the Temperature slider
**When** I drag it
**Then** the current value updates in real-time (e.g., "0.7")

**Given** I fill in all fields and click "Save"
**When** the form submits
**Then** the tone profile is created/updated and the modal closes with a success toast

### Story 5.5: Auto-Reply Toggle

As a user,
I want to enable auto-reply per conversation,
So that the AI automatically selects the best suggestion without manual intervention.

**Acceptance Criteria:**

**Given** the auto-reply toggle in the suggestion panel
**When** I enable it
**Then** the toggle slides to "on" (green) and the conversation's auto_reply_enabled is set to true

**Given** auto-reply is enabled and suggestions are generated
**When** ranking completes
**Then** the highest-ranked suggestion is automatically marked as selected

### Story 5.6: Settings Page

As a user,
I want a settings page to configure AI model, defaults, and system status,
So that I can customize the application to my preferences.

**Acceptance Criteria:**

**Given** I navigate to Settings
**When** the page loads
**Then** I see grouped sections: AI Model Config, Default Preferences, Content Filters, System Status

**Given** the AI Model section
**When** I change the provider to Ollama and update the base URL
**Then** the configuration is saved and a connection test can be triggered
**And** a green/red indicator shows the connection status

**Given** the System Status section
**When** I view it
**Then** I see health indicators for: API server, Database, AI Model (green=healthy, red=down)

### Story 5.7: Screenshot Upload Overlay

As a user,
I want a drag-and-drop zone with OCR progress and parsed message preview,
So that I can easily upload screenshots and verify extracted text.

**Acceptance Criteria:**

**Given** I trigger screenshot upload
**When** the overlay appears
**Then** I see a dashed-border drop zone with camera icon and instruction text

**Given** I drop an image file
**When** OCR processing starts
**Then** a progress indicator shows "Processing OCR..." and the upload zone is replaced by results

**Given** OCR results are ready
**When** parsed messages appear
**Then** I can edit text, change roles, and click "Confirm" to add them to the conversation

### Story 5.8: New Conversation Modal

As a user,
I want a modal to create conversations with title, goal, tone, and filter settings,
So that each conversation is properly configured from the start.

**Acceptance Criteria:**

**Given** I click "New Conversation"
**When** the modal opens
**Then** I see a glass-morphism overlay with: Title input, Goal textarea, Tone dropdown, Content Filter toggles

**Given** I fill in the form and click "Create"
**When** the conversation is created
**Then** the modal closes, the new conversation appears in the sidebar, and it becomes the active conversation

### Story 5.9: Mobile Responsive Layout

As a mobile user,
I want the app to work on small screens with tab navigation,
So that I can use ChatAssistance on my phone.

**Acceptance Criteria:**

**Given** a viewport < 768px
**When** the app renders
**Then** I see a bottom tab bar with 3 tabs: Conversations, Chat, Suggestions
**And** only one panel is visible at a time

**Given** I tap the "Chat" tab
**When** the view switches
**Then** the chat window takes the full width with message bubbles optimized for mobile

### Story 5.10: Error Boundary, Loading States, Toast Notifications

As a user,
I want graceful error handling, loading indicators, and feedback toasts,
So that the app feels polished and communicates its state clearly.

**Acceptance Criteria:**

**Given** a component throws a JavaScript error
**When** the error boundary catches it
**Then** a friendly error message is shown with a "Retry" button instead of a white screen

**Given** suggestions are being generated
**When** the suggestion panel is in loading state
**Then** I see skeleton cards with shimmer animation

**Given** I copy a suggestion successfully
**When** the toast notification appears
**Then** it slides in from the top-right, shows "Copied to clipboard!", and auto-dismisses after 3 seconds

---

## Epic 6: Production Readiness

**Goal:** Harden the application for production deployment with error handling, testing, security, and documentation.

### Story 6.1: Backend Error Handling and Structured Logging

As a developer,
I want consistent error responses and structured JSON logs,
So that issues are easy to diagnose in production.

**Acceptance Criteria:**

**Given** any unhandled exception in an API endpoint
**When** the global exception handler catches it
**Then** a structured JSON error response is returned with status code, error type, and message
**And** the full traceback is logged (not exposed to client)

**Given** structured logging via structlog
**When** any log event fires
**Then** it includes: timestamp, level, request_id, module, and message as JSON

### Story 6.2: Request Middleware

As a developer,
I want request ID tracking, timing, and error middleware,
So that every request is traceable and performance is observable.

**Acceptance Criteria:**

**Given** any incoming HTTP request
**When** middleware processes it
**Then** a unique X-Request-ID header is generated and attached to the response
**And** request duration is logged on completion

**Given** a request that raises an application error
**When** the error middleware catches it
**Then** it maps the error to the appropriate HTTP status code and logs the context

### Story 6.3: Production Docker Builds

As a DevOps engineer,
I want multi-stage Docker builds with nginx and health checks,
So that production images are small, secure, and monitorable.

**Acceptance Criteria:**

**Given** `Dockerfile.prod` for the backend
**When** built
**Then** the final image uses a slim Python base, includes only production dependencies
**And** exposes a `/health` endpoint

**Given** `Dockerfile.prod` for the frontend
**When** built
**Then** the final image uses nginx to serve the built React app
**And** nginx config handles SPA routing (fallback to index.html)

**Given** `docker-compose.prod.yml`
**When** deployed
**Then** all services have restart policies, health checks, and resource limits

### Story 6.4: Environment-Specific Configurations

As a developer,
I want separate Docker Compose configs for dev and production,
So that each environment has appropriate settings.

**Acceptance Criteria:**

**Given** `docker-compose.dev.yml` as override
**When** used in development
**Then** Ollama replaces vLLM, hot reload is enabled, and debug logging is active

**Given** `docker-compose.prod.yml`
**When** used in production
**Then** vLLM is used, production builds are served, and security headers are set

### Story 6.5: Backend Unit Tests

As a developer,
I want comprehensive unit tests for all AI pipeline components and utilities,
So that regressions are caught early and code quality is maintained.

**Acceptance Criteria:**

**Given** the test suite
**When** `python -m pytest` runs
**Then** all 35+ tests pass with zero failures

**Given** tests for PromptFactory, Ranker, Analyzer, Generator, OCR Parser, Exceptions
**When** each module is tested
**Then** edge cases, error paths, and happy paths are all covered

### Story 6.6: Documentation

As a developer,
I want architecture, API, and deployment documentation,
So that new developers and operators can understand and run the project.

**Acceptance Criteria:**

**Given** `docs/architecture.md`
**When** read by a new developer
**Then** they understand: system components, data flow, design patterns, ADRs

**Given** `docs/api.md`
**When** read by a frontend developer
**Then** they can use every API endpoint correctly with request/response examples

**Given** `docs/deployment.md`
**When** followed by an operator
**Then** they can deploy the full stack from scratch using Docker Compose

### Story 6.7: Setup and Model Download Scripts

As an operator,
I want setup and model download scripts,
So that initial deployment is automated and reproducible.

**Acceptance Criteria:**

**Given** `scripts/setup.sh`
**When** executed
**Then** it creates `.env` from template, initializes the database, and seeds default tone profiles

**Given** `scripts/download_model.sh`
**When** executed
**Then** it downloads the configured LLM model to the local cache
**And** provides progress feedback during download

---

## Epic 7: BMAD Integration & Design System

**Goal:** Integrate the BMAD-METHOD framework, generate planning artifacts, and align the UI with Stitch design specifications.

### Story 7.1: BMAD-METHOD Installation

As a developer,
I want BMAD-METHOD installed in the project with BMM module,
So that the project follows the BMAD workflow for planning and implementation.

**Acceptance Criteria:**

**Given** the project root
**When** `npx bmad-method install` completes
**Then** `_bmad/` directory exists with core + bmm modules
**And** `_bmad/bmm/config.yaml` contains project_name: ChatAssistance

**Given** the BMAD installation
**When** I inspect the structure
**Then** I find agents, workflows, skills, and data directories

### Story 7.2: BMAD Planning Artifacts

As a product manager,
I want all BMAD planning artifacts generated from the existing implementation,
So that the project has formal product documentation aligned with BMAD methodology.

**Acceptance Criteria:**

**Given** the BMAD workflow
**When** all planning artifacts are generated
**Then** `_bmad-output/planning-artifacts/` contains: product-brief.md, prd.md, ux-design-specification.md, architecture.md, epics.md

**Given** each artifact
**When** inspected
**Then** it follows BMAD template format with YAML frontmatter including stepsCompleted and inputDocuments

**Given** the PRD
**When** reviewed
**Then** it contains 40+ Functional Requirements and 30+ Non-Functional Requirements with full traceability

### Story 7.3: Stitch UI Design Generation

As a UX designer,
I want UI designs generated from the Stitch prompt,
So that the frontend has a clear visual specification to implement against.

**Acceptance Criteria:**

**Given** the Stitch prompt at `docs/stitch-prompt.md`
**When** designs are generated
**Then** 10 screen designs are produced covering all specified views

**Given** each screen design
**When** reviewed against the UX specification
**Then** it matches the color palette, typography, spacing, and interaction patterns defined in the spec

### Story 7.4: Frontend Design System Alignment

As a developer,
I want the frontend components updated to match Stitch-generated designs,
So that the UI is pixel-perfect against the design specification.

**Acceptance Criteria:**

**Given** the generated designs
**When** compared to the current frontend
**Then** all components use the specified color tokens, typography, and spacing

**Given** the design system in the UX specification
**When** applied to the frontend
**Then** Tailwind utility classes map to the exact hex values and sizes in the spec

---

## Final Validation

### Requirements Coverage
- All 42 Functional Requirements are mapped to at least one story (see FR Coverage Map)
- All Non-Functional Requirements are addressed in Epic 6 (Production Readiness)
- All 10 ADRs are reflected in technical stories across Epics 1, 2, and 3
- All 10 UX screens are covered in Epics 4 and 5

### Epic Dependencies
```
E1 (Foundation) ──> E2 (AI Pipeline)
E1 (Foundation) ──> E3 (OCR Pipeline)
E1 (Foundation) ──> E4 (Frontend Core)
E4 (Frontend Core) ──> E5 (Advanced Features)
E2 + E3 + E5 ──> E6 (Production Readiness)
E6 ──> E7 (BMAD & Design System)
```

### Story Count Summary
| Epic | Stories | Priority |
|------|---------|----------|
| E1: Foundation | 7 | P0 |
| E2: AI Pipeline | 8 | P0 |
| E3: OCR Pipeline | 4 | P1 |
| E4: Frontend Core | 9 | P0 |
| E5: Advanced Features | 10 | P1 |
| E6: Production Readiness | 7 | P1 |
| E7: BMAD & Design | 4 | P2 |
| **Total** | **49** | |
