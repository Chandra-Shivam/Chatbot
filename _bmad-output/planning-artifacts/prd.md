---
stepsCompleted: ['step-01-init', 'step-02-discovery', 'step-02b-vision', 'step-02c-executive-summary', 'step-03-success', 'step-04-journeys', 'step-05-domain', 'step-06-innovation', 'step-07-project-type', 'step-08-scoping', 'step-09-functional', 'step-10-nonfunctional', 'step-11-polish', 'step-12-complete']
inputDocuments: ['_bmad-output/planning-artifacts/product-brief.md']
workflowType: 'prd'
---

# Product Requirements Document — ChatAssistance

**Author:** BMAD Workflow  
**Date:** 2025-07-15  
**Version:** 1.0  
**Status:** Complete (Brownfield — documenting existing implementation)

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision & Strategy](#2-product-vision--strategy)
3. [Success Criteria & KPIs](#3-success-criteria--kpis)
4. [User Journeys](#4-user-journeys)
5. [Domain Requirements](#5-domain-requirements)
6. [Project Classification](#6-project-classification)
7. [MVP Scope](#7-mvp-scope)
8. [Functional Requirements](#8-functional-requirements)
9. [Non-Functional Requirements](#9-non-functional-requirements)
10. [Integration Points](#10-integration-points)

---

## 1. Executive Summary

### 1.1 Product Overview

ChatAssistance is a self-hosted, AI-powered conversation assistant web application that reads incoming messages, analyzes their context, sentiment, and intent, and generates ranked reply suggestions tailored to user-defined tone profiles and conversation goals. The system leverages a locally served Mistral 7B large language model via vLLM, ensuring all data remains within the user's infrastructure — no messages, conversations, or personal information are ever sent to third-party cloud AI services.

The application presents a three-panel responsive interface: a conversation sidebar, a central chat window, and a suggestion panel. Users paste or type incoming messages, optionally upload chat screenshots for OCR extraction, and receive multiple AI-generated reply options scored and ranked by tone match and goal alignment. The system supports eight default tone profiles (Professional, Casual, Flirty, Persuasive, Empathetic, Humorous, Assertive, Intellectual) with full support for custom profile creation.

### 1.2 Target Market

- **Primary:** Individuals managing high-stakes or high-volume text conversations (sales professionals, recruiters, customer support agents, online dating users, freelancers negotiating contracts).
- **Secondary:** Privacy-conscious users who refuse to send their personal messages to cloud AI services (journalists, legal professionals, activists).
- **Tertiary:** Power users who want full control over AI personality, tone, and conversation strategy via customizable system prompts and temperature settings.

### 1.3 Key Differentiators

| Differentiator | Description |
|---|---|
| **Fully Self-Hosted** | All AI inference runs locally. Zero data leaves the user's machine. No API keys, no cloud dependency, no usage limits. |
| **Goal-Directed Suggestions** | Users set explicit conversation goals (e.g., "close the deal," "get a second date") and the AI progressively steers suggestions toward those outcomes. |
| **Granular Tone Control** | Eight built-in tone profiles plus unlimited custom profiles with full system prompt, temperature, top-p, max tokens, custom instructions, and content filter configuration. |
| **OCR Chat Import** | Upload screenshots of chat conversations and PaddleOCR extracts and parses messages, including automatic incoming/outgoing classification based on spatial positioning. |
| **Real-Time Streaming** | WebSocket-based token streaming delivers reply suggestions progressively, eliminating wait-for-completion latency. |
| **Multi-Suggestion Ranking** | Each request generates multiple reply variants scored on tone match (0–1) and goal alignment (0–1), ranked by weighted composite score (default: 60% goal, 40% tone). |

---

## 2. Product Vision & Strategy

### 2.1 Long-Term Vision

ChatAssistance aims to become the definitive self-hosted AI conversation copilot — an always-available assistant that understands conversational context, respects user privacy, and helps users communicate more effectively across any text-based medium. The long-term vision encompasses:

- **Multi-platform integration** — Browser extensions, mobile apps, and desktop clients that intercept messages from any chat platform and provide inline AI suggestions.
- **Conversation intelligence** — Analytics dashboards showing communication patterns, goal completion rates, sentiment trends, and relationship health metrics over time.
- **Multi-model support** — Pluggable model backends allowing users to swap between local models (Mistral, Llama, Phi) or opt in to cloud providers when privacy is acceptable.
- **Team collaboration** — Shared tone libraries, approved response templates, and centralized content policies for customer-facing teams.
- **Learning from feedback** — Fine-tuning loop where user feedback (good/bad ratings, edits, selections) improves model responses over time.

### 2.2 Strategic Alignment

ChatAssistance sits at the intersection of three accelerating trends:

1. **AI-assisted communication** — LLMs are increasingly used to draft emails, messages, and social media posts. ChatAssistance extends this to real-time conversation assistance with goal awareness.
2. **Privacy-first AI** — Growing distrust of cloud AI services handling personal conversations drives demand for fully self-hosted alternatives. ChatAssistance runs entirely on user infrastructure.
3. **Customizable AI personalities** — Users demand control over AI behavior beyond simple prompt tweaking. ChatAssistance's tone profile system provides deep customization without requiring prompt engineering expertise.

### 2.3 Market Opportunity

The AI writing assistant market is projected to reach $6.5B by 2030. However, nearly all major players (ChatGPT, Claude, Jasper, Grammarly) are cloud-hosted and general-purpose. ChatAssistance targets an underserved niche: **privacy-conscious, goal-directed, real-time conversation assistance with granular tone control.** No existing product combines self-hosted inference, conversation goal tracking, OCR chat import, and multi-profile tone management in a single application.

---

## 3. Success Criteria & KPIs

### 3.1 Performance KPIs

| Metric | Target | Measurement Method |
|---|---|---|
| **Reply generation latency (first token)** | < 500ms | WebSocket time-to-first-token from generate command |
| **Reply generation latency (complete)** | < 5s for 3 suggestions | Time from generate request to all suggestions stored |
| **OCR processing time** | < 3s per screenshot | Celery task duration for `process_screenshot_task` |
| **API response time (CRUD)** | < 200ms (p95) | FastAPI middleware timing |
| **WebSocket connection stability** | < 1 reconnect per hour | Frontend reconnection counter |
| **Message analysis latency** | < 1s per message | `MessageAnalyzer.analyze()` execution time |

### 3.2 Quality KPIs

| Metric | Target | Measurement Method |
|---|---|---|
| **Suggestion selection rate** | > 40% of generated suggestions are selected or copied | `reply_suggestions.selected = true` / total generated |
| **Positive feedback rate** | > 60% of feedback is "good" | `feedback = 'good'` / total feedback submissions |
| **Edit rate before sending** | < 30% of selected suggestions are edited | `edited_content IS NOT NULL` / selected |
| **OCR accuracy** | > 90% character-level on chat screenshots | Manual validation against ground truth |
| **Tone match score average** | > 0.7 across all suggestions | Mean of `tone_match_score` column |
| **Goal alignment score average** | > 0.6 across all suggestions | Mean of `goal_alignment_score` column |

### 3.3 Adoption KPIs (Post-Launch)

| Metric | Target | Measurement Method |
|---|---|---|
| **Daily active conversations** | > 5 conversations per day | Conversations with messages in last 24h |
| **Messages per conversation** | > 10 average | `message.count` / `conversation.count` |
| **Custom tone profiles created** | > 2 per user | `tone_profiles` where `is_default = false` |
| **Auto-reply adoption** | > 20% of conversations enable auto-reply | `auto_reply_enabled = true` / total conversations |
| **Screenshot uploads per week** | > 3 | Screenshot upload endpoint calls |
| **Context summary triggers** | Automatic every 20 messages | `conversation_snapshots` creation frequency |

---

## 4. User Journeys

### 4.1 Journey 1: First-Time Setup

**Persona:** Alex, a sales professional who wants AI help crafting persuasive replies to prospective clients.

**Trigger:** Alex installs ChatAssistance via Docker and opens `localhost:3000` in their browser.

| Step | User Action | System Response | UI State |
|---|---|---|---|
| 1 | Opens application for the first time | App loads with empty state — no conversations | Center panel shows "Start your first conversation" CTA |
| 2 | Clicks "New Conversation" button | New Conversation modal opens | Modal with Title, Goal, and Tone selector fields |
| 3 | Enters title: "Prospect: Acme Corp", goal: "Close the deal by end of week", selects "Persuasive" tone | Fields validated, ready to submit | Tone badge shows amber pill |
| 4 | Clicks "Create" | Conversation created in DB, appears in sidebar | Sidebar shows new card with title, tone badge; center panel shows empty chat |
| 5 | Pastes incoming message: "We're still evaluating other options" | Message saved as `role=incoming`, displayed as left-aligned bubble | Message appears in chat window with sentiment indicator |
| 6 | Clicks "Generate Replies" | WebSocket `generate` command sent; AI pipeline activates | Right panel shows skeleton loading cards |
| 7 | Watches suggestions stream in | Tokens stream via WebSocket, 3 suggestion cards populate progressively | Cards appear with partial text + blinking cursor, then complete with score bars |
| 8 | Reviews suggestion #1 (tone: 0.85, goal: 0.92) | Suggestion displayed with Persuasive tone match and goal alignment bars | Top-ranked card highlighted with scores |
| 9 | Clicks "Copy" on preferred suggestion | Text copied to clipboard, button transforms to checkmark | "Copied!" tooltip shown for 2 seconds |
| 10 | Pastes reply in their actual chat application | — (external action) | Conversation remains ready for next incoming message |

**Success Criteria:** User creates their first conversation, receives suggestions, and copies a reply within 3 minutes.

**Error Handling:**
- If AI service is unavailable, the health check indicator shows red and a toast notification explains the issue.
- If WebSocket disconnects during generation, the connection status component shows reconnecting state with automatic 3s retry.

---

### 4.2 Journey 2: Screenshot OCR Flow

**Persona:** Jordan, a user who receives messages on their phone and wants AI suggestions on their desktop.

**Trigger:** Jordan has a chat conversation on their phone and takes a screenshot to import into ChatAssistance.

| Step | User Action | System Response | UI State |
|---|---|---|---|
| 1 | Opens existing conversation | Messages and context loaded | Chat window shows previous messages |
| 2 | Clicks screenshot upload icon in message input area | File picker opens (or drag-and-drop zone activates) | Dashed-border upload zone with camera icon appears |
| 3 | Selects/drops screenshot file (PNG/JPG) | File uploaded to backend via `POST /api/conversations/{id}/screenshot` | Progress bar: "Uploading..." |
| 4 | — | Celery task `process_screenshot_task` queued; PaddleOCR processes image | Progress bar: "Processing OCR..." |
| 5 | — | OCR pipeline: preprocess → PaddleOCR text extraction → ChatParser parses messages | Extracted text blocks with spatial analysis |
| 6 | Reviews parsed messages | Parsed messages shown: incoming (left-aligned in gray) and outgoing (right-aligned in accent) based on spatial positioning | Editable text area with parsed results, "Confirm" and "Edit & Retry" buttons |
| 7 | Confirms parsed messages | Messages saved to DB with `source=screenshot` and `ocr_text` field populated | Messages appear in chat window as normal bubbles |
| 8 | Clicks "Generate Replies" | AI pipeline runs with full conversation context including OCR-extracted messages | Suggestions generated and streamed |

**Success Criteria:** Screenshot uploaded, OCR processed, messages correctly classified as incoming/outgoing, and suggestions generated within 10 seconds total.

**Error Handling:**
- If OCR fails to extract text, user sees error toast with option to manually type the messages.
- If message classification is incorrect, user can edit the parsed output before confirming.
- Unsupported file types are rejected at the frontend with a clear error message.

---

### 4.3 Journey 3: Goal-Directed Conversation

**Persona:** Morgan, a freelancer negotiating project rates with a client over several days.

**Trigger:** Morgan has set a conversation goal: "Negotiate rate up to $150/hr without losing the client."

| Step | User Action | System Response | UI State |
|---|---|---|---|
| 1 | Creates conversation with goal: "Negotiate rate up to $150/hr without losing the client" | Goal stored in `conversation.goal`, used in every prompt | Goal visible in suggestion panel header |
| 2 | Day 1: Pastes client message: "Our budget is limited to $100/hr" | Message analyzed: intent=negotiation, sentiment=neutral | Sentiment dot shows gray (neutral) |
| 3 | Generates replies | PromptFactory includes goal in system prompt; AI generates diplomatically assertive replies | Suggestions emphasize value proposition, score high on goal_alignment |
| 4 | Selects a reply that acknowledges budget while introducing value | Suggestion marked `selected=true`, stored for context | Selected reply appears as outgoing bubble |
| 5 | Day 2: Pastes follow-up: "What if we do $120/hr for 3 months?" | Analysis: intent=counter_offer, sentiment=positive | Sentiment dot green, topics=["pricing", "contract"] |
| 6 | Generates replies | AI sees progression toward goal; suggestions push toward $150/hr while showing flexibility | Goal alignment scores increase (0.75-0.90) |
| 7 | After 20 messages, context auto-summarizes | Celery triggers `ConversationSummarizer`; summary stored in `conversation_snapshots` | Context summary updated in conversation metadata |
| 8 | Day 3: Pastes: "Let's meet in the middle at $135/hr" | AI recognizes near-goal achievement | Suggestions offer strategic acceptance with conditions |
| 9 | Reviews suggestion: "That works — let's formalize at $140/hr for the first phase" | Goal alignment: 0.95, tone match: 0.88 | Top-ranked card shows high scores |
| 10 | Updates goal to "Finalize contract terms" | Conversation goal updated; future prompts reflect new objective | Goal text area shows updated text |

**Success Criteria:** AI suggestions demonstrably steer toward the stated goal over multiple exchanges, with goal alignment scores increasing as the conversation progresses.

---

### 4.4 Journey 4: Tone Switching Mid-Conversation

**Persona:** Riley, who starts a conversation professionally but needs to switch to a more casual tone as rapport builds.

| Step | User Action | System Response | UI State |
|---|---|---|---|
| 1 | Active conversation with "Professional" tone profile selected | Suggestions generated with formal language and structure | Professional (blue) tone pill selected |
| 2 | After several exchanges, rapport is established | Messages show positive sentiment progression | Sentiment indicators trending green |
| 3 | Clicks "Casual" tone pill in suggestion panel | `conversation.tone_profile_id` updated via `PUT /api/conversations/{id}` | Casual (green) pill becomes selected; Professional deselected |
| 4 | Generates replies for the next incoming message | PromptFactory loads Casual profile's system_prompt, temperature (higher), and custom instructions | — |
| 5 | Reviews new suggestions | Suggestions use informal language, contractions, emoji-friendly phrasing | Tone match scores high (>0.8) for Casual profile |
| 6 | Notices one suggestion is too informal | Clicks edit icon on suggestion card, adjusts wording | Inline edit mode on card; edited text saved to `edited_content` |
| 7 | Provides "good" feedback on the adjusted suggestion | Feedback stored: `feedback='good'` | Thumbs-up icon highlighted |

**Success Criteria:** Tone switch takes effect immediately on the next generation. Suggestions reflect the new tone profile within the same conversation without losing context. Latency for tone switch is < 200ms (database update only).

---

### 4.5 Journey 5: Auto-Reply Flow

**Persona:** Sam, a busy user who wants the AI to automatically select the best reply for routine conversations.

| Step | User Action | System Response | UI State |
|---|---|---|---|
| 1 | Opens conversation settings in suggestion panel | Auto-reply toggle visible | Toggle switch in "off" position |
| 2 | Enables auto-reply toggle | `conversation.auto_reply_enabled = true` saved via API | Toggle slides to "on" position with accent color |
| 3 | New incoming message arrives | Message saved, triggers automatic suggestion generation | Message appears in chat; suggestion panel shows "Generating..." |
| 4 | — | AI generates 3 suggestions, ranker scores and ranks them | Suggestions appear in panel as normal |
| 5 | — | System selects highest-ranked suggestion (rank=1) with confidence above threshold | Top suggestion highlighted with "Auto-selected" badge |
| 6 | — | Selected suggestion stored as outgoing message with `source=auto` | Reply appears as right-aligned outgoing bubble |
| 7 | User reviews auto-sent reply | Can provide feedback or override if needed | Feedback icons available on auto-selected card |
| 8 | Disables auto-reply for a sensitive conversation | `auto_reply_enabled = false` | Toggle returns to "off" state |

**Success Criteria:** Auto-reply selects and prepares the optimal reply without user intervention. User retains ability to override and provide feedback.

---

## 5. Domain Requirements

### 5.1 AI/ML Domain

| Requirement | Description | Implementation |
|---|---|---|
| **Model Serving** | Self-hosted LLM inference with OpenAI-compatible API | vLLM serving Mistral 7B on port 8001; Ollama fallback for CPU-only development |
| **Prompt Engineering** | Multi-part prompt construction combining tone profile, conversation goal, message history, context summary, and sentiment analysis | `PromptFactory` with `BASE_SYSTEM_TEMPLATE`, `ANALYSIS_TEMPLATE`, `SUMMARIZE_TEMPLATE` |
| **Inference Optimization** | Low-latency token generation with streaming output | vLLM continuous batching, streaming via `generate_stream()` method |
| **Multi-Suggestion Generation** | Generate N reply variants per request (configurable, default 3) | `ai_num_suggestions` config parameter; parallel or sequential generation |
| **Reply Scoring** | Score each suggestion on tone match and goal alignment (0–1 scale) | AI returns `tone_match` (0–10) and `goal_alignment` (0–10); normalized to 0–1 |
| **Reply Ranking** | Weighted composite ranking of suggestions | `ReplyRanker` with 60% goal alignment + 40% tone match weighting |
| **Message Analysis** | Extract sentiment, intent, topics, confidence, and emotional tone from incoming messages | `MessageAnalyzer` with JSON-structured output and fallback defaults |
| **Context Summarization** | Compress long conversations to fit model context window | `ConversationSummarizer` triggered every 20 messages; summary stored in `conversation_snapshots` |
| **Provider Abstraction** | Swap AI backends without code changes | `AIProvider` ABC with `VLLMProvider` and `OllamaProvider` concrete implementations |

### 5.2 NLP Domain

| Requirement | Description | Implementation |
|---|---|---|
| **Sentiment Analysis** | Classify message sentiment (positive, negative, neutral) with confidence score | Part of `MessageAnalyzer.analyze()` output |
| **Intent Detection** | Identify conversation intent (question, negotiation, complaint, greeting, etc.) | Extracted via AI analysis prompt |
| **Topic Extraction** | Identify key topics discussed in each message | Topics array in `ai_analysis` JSONB field |
| **Emotional Tone Recognition** | Detect emotional undertone beyond basic sentiment | `emotional_tone` field in analysis output |
| **Conversation Flow Tracking** | Maintain awareness of conversation progression and phase | Context summary + recent message window in each prompt |
| **Goal Progress Assessment** | Evaluate how close the conversation is to achieving the stated goal | `goal_alignment_score` per suggestion reflects goal proximity |

### 5.3 OCR Domain

| Requirement | Description | Implementation |
|---|---|---|
| **Image Preprocessing** | Normalize screenshots for optimal OCR accuracy | `preprocess_screenshot()` — contrast adjustment, normalization |
| **Text Extraction** | Extract text from chat screenshot images with bounding box positions | PaddleOCR with GPU support (optional) |
| **Layout Parsing** | Understand chat app layouts to distinguish message bubbles | `ChatParser` uses spatial positioning (left/right alignment relative to image width) |
| **Message Classification** | Classify extracted text as incoming vs. outgoing messages | Spatial heuristic: left-aligned = incoming, right-aligned = outgoing |
| **Multi-Format Support** | Handle PNG, JPG, and common screenshot formats | Image format handled by PaddleOCR/PIL |

### 5.4 Privacy & Security Domain

| Requirement | Description | Implementation |
|---|---|---|
| **Self-Hosted Inference** | All AI processing occurs on user's own hardware | vLLM/Ollama running as local Docker container |
| **No External API Calls** | No message data is sent to any third-party service | No cloud AI API keys required; all services are containerized |
| **Local Data Storage** | All conversations, messages, and suggestions stored in local PostgreSQL | PostgreSQL container with persistent Docker volume |
| **No Telemetry** | Application does not phone home or collect usage analytics | No analytics SDKs, no tracking pixels, no external requests |
| **Content Filters** | User-configurable content filtering rules per tone profile | `content_filter` JSONB field on `ToneProfile` model |

---

## 6. Project Classification

### 6.1 Project Type

**AI-powered SaaS web application (single-user MVP)**

ChatAssistance is a full-stack web application with a React frontend, Python FastAPI backend, and self-hosted AI inference layer. The current implementation targets single-user deployment via Docker Compose, with architecture designed for future multi-user and multi-tenant expansion.

### 6.2 Domain Complexity

**Medium-High**

The application spans three complex technical domains:

1. **AI/ML** — LLM serving, prompt engineering, multi-suggestion generation, streaming inference, reply ranking.
2. **NLP** — Sentiment analysis, intent detection, topic extraction, conversation flow tracking, goal alignment scoring.
3. **OCR** — Image preprocessing, text extraction, chat layout parsing, message classification.

Additionally, the system requires real-time communication (WebSocket), background task processing (Celery), and multiple data persistence layers (PostgreSQL, Redis).

### 6.3 Architecture Classification

**Monolithic with service layer separation, microservice-ready.**

```
┌─────────────────────────────────────────────────┐
│ API Layer         — FastAPI routes + WebSocket   │
├─────────────────────────────────────────────────┤
│ Service Layer     — Business logic orchestration │
├─────────────────────────────────────────────────┤
│ Repository Layer  — SQLAlchemy async data access │
├──────────────────┬──────────────────────────────┤
│ AI Pipeline      │ OCR Pipeline                  │
│ (providers,      │ (PaddleOCR, ChatParser)       │
│  prompts,        │                               │
│  ranker)         │                               │
├──────────────────┴──────────────────────────────┤
│ Model Layer      — SQLAlchemy ORM (7 models)     │
├─────────────────────────────────────────────────┤
│ Infrastructure   — PostgreSQL, Redis, vLLM       │
└─────────────────────────────────────────────────┘
```

The AI service (vLLM) already runs as a separate container. The backend is structured with clear layer boundaries — services, repositories, providers — making extraction into independent microservices straightforward when scaling demands it.

### 6.4 Design Patterns Employed

| Pattern | Application |
|---|---|
| **Repository** | `BaseRepository<T>` with model-specific subclasses abstract all database operations |
| **Strategy** | Tone profiles act as runtime-swappable strategies for reply generation behavior |
| **Factory** | `PromptFactory` constructs LLM prompts from context, tone, goal, and analysis inputs |
| **Observer** | WebSocket connection notifies frontend of new suggestion tokens in real time |
| **Chain of Responsibility** | Message pipeline: validate → OCR → analyze → generate → rank → store |
| **Provider/Adapter** | `AIProvider` ABC with `VLLMProvider` and `OllamaProvider` adapters |
| **Dependency Injection** | FastAPI's DI system wires services, repositories, and providers at runtime |

---

## 7. MVP Scope

### 7.1 MVP Features (Implemented)

| Feature | Status | Notes |
|---|---|---|
| Conversation CRUD (create, read, update, delete) | ✅ Complete | With title, goal, tone profile assignment |
| Conversation list with search | ✅ Complete | Sidebar with search bar, active conversation highlighting |
| Message management (text input) | ✅ Complete | Incoming/outgoing/system roles, source tracking |
| Screenshot upload UI | ✅ Complete | Drag-and-drop zone, file picker |
| OCR processing pipeline | ✅ Core built | PaddleOCR processor, ChatParser, preprocessing; endpoint integration pending |
| AI reply suggestion generation | ✅ Complete | 3 suggestions per request via vLLM/Ollama |
| WebSocket streaming | ✅ Complete | Token-by-token streaming with status/done events |
| Message analysis (sentiment, intent, topics) | ✅ Complete | JSON-structured output with fallback defaults |
| Suggestion scoring and ranking | ✅ Complete | Weighted composite: 60% goal + 40% tone |
| 8 default tone profiles | ✅ Complete | Seeded via database script |
| Custom tone profile CRUD | ✅ Complete | System prompt, temperature, top_p, max tokens, custom instructions, content filter |
| Tone selector (pill-based UI) | ✅ Complete | Horizontal scrollable colored pills |
| Goal input per conversation | ✅ Complete | Text area in suggestion panel |
| Auto-reply toggle UI | ✅ Complete | Toggle switch per conversation |
| Suggestion feedback (good/bad) | ✅ Complete | Thumbs up/down with database storage |
| Copy-to-clipboard | ✅ Complete | With checkmark confirmation animation |
| Suggestion editing | ✅ Complete | Inline edit with `edited_content` storage |
| Context summarization pipeline | ✅ Core built | Summarizer service exists; auto-trigger scheduling pending |
| Settings page | ✅ Complete | AI model, defaults, content filters, data management |
| Dark theme | ✅ Complete | Slate-900/800/700 palette with indigo accent |
| Responsive 3-panel layout | ✅ Complete | Sidebar + chat window + suggestion panel |
| Error boundaries and connection status | ✅ Complete | ErrorBoundary component, ConnectionStatus indicator |
| Toast notifications | ✅ Complete | Success/error/info toasts via Zustand store |

### 7.2 Post-MVP Enhancements (Planned)

| Feature | Priority | Description |
|---|---|---|
| User authentication | High | JWT-based auth (currently stub: `get_current_user`) |
| Full OCR endpoint integration | High | Connect OCR processor to screenshot upload endpoint |
| Auto-reply selection logic | High | Automatic selection of highest-ranked suggestion with confidence threshold |
| Context summarization auto-trigger | Medium | Celery beat schedule every 20 messages |
| Content filter enforcement | Medium | Apply filter rules during generation and post-processing |
| Conversation export (JSON/CSV) | Medium | Download conversation history with messages and suggestions |
| Multi-user support | Medium | User accounts, personal conversations, shared tone libraries |
| Mobile responsive layout | Medium | Bottom tab bar, swipeable suggestion sheet |
| Analytics dashboard | Low | Communication patterns, goal completion rates, sentiment trends |
| Browser extension | Low | Inline suggestions in any web chat platform |
| Model fine-tuning loop | Low | Use feedback data to improve model via LoRA/QLoRA |
| Multi-model support | Low | Switch between Mistral, Llama, Phi models |
| Conversation templates | Low | Pre-built conversation starters for common scenarios |
| Keyboard shortcuts | Low | Power-user shortcuts for generation, copy, navigation |

---

## 8. Functional Requirements

### 8.1 Conversation Management

**FR-CM-01:** User can create a new conversation with a title, optional goal, and optional tone profile assignment.

**FR-CM-02:** User can view a paginated list of all conversations sorted by most recently updated, showing title, last message preview, tone badge, and timestamp.

**FR-CM-03:** User can search conversations by title or content via the sidebar search bar.

**FR-CM-04:** User can select a conversation from the sidebar to load its full message history and suggestion context in the center and right panels.

**FR-CM-05:** User can update a conversation's title, goal, tone profile, auto-reply setting, and status at any time.

**FR-CM-06:** User can delete a conversation, which cascades to remove all associated messages, suggestions, and snapshots.

**FR-CM-07:** System displays conversation metadata including message count and last message preview on each conversation card.

**FR-CM-08:** System maintains a `status` field on conversations to support future archiving and lifecycle management.

**FR-CM-09:** System stores arbitrary metadata in a `metadata_json` JSONB field per conversation for extensibility.

### 8.2 Message Handling

**FR-MH-01:** User can create a new message in a conversation with content text and a role designation (incoming, outgoing, or system).

**FR-MH-02:** User can view a paginated, chronologically ordered list of messages within a conversation.

**FR-MH-03:** System displays incoming messages as left-aligned gray bubbles and outgoing messages as right-aligned accent-colored bubbles in the chat window.

**FR-MH-04:** System tracks the source of each message as `text` (manual input), `screenshot` (OCR-extracted), or `auto` (auto-reply generated).

**FR-MH-05:** User can upload a chat screenshot image (PNG, JPG) via the file picker or drag-and-drop interface.

**FR-MH-06:** System processes uploaded screenshots through the OCR pipeline: preprocess image → PaddleOCR text extraction → ChatParser message classification.

**FR-MH-07:** System classifies OCR-extracted messages as incoming or outgoing based on spatial positioning (left/right alignment relative to image width).

**FR-MH-08:** User can review, edit, and confirm OCR-extracted messages before they are saved to the conversation.

**FR-MH-09:** System stores the raw OCR text in the `ocr_text` field and the screenshot URL in `screenshot_url` for each OCR-sourced message.

**FR-MH-10:** System displays a sentiment indicator dot on each incoming message (green = positive, gray = neutral, red = negative) based on AI analysis.

### 8.3 AI Reply Generation

**FR-RG-01:** User can trigger reply suggestion generation by clicking the "Generate Replies" button or via WebSocket command.

**FR-RG-02:** System generates a configurable number of reply suggestions per request (default: 3) using the conversation's assigned tone profile and goal.

**FR-RG-03:** System streams reply suggestion tokens in real time via WebSocket, sending `status`, `token`, and `done` event types.

**FR-RG-04:** System constructs prompts using `PromptFactory`, incorporating: tone profile system prompt, conversation goal, recent message history (last 15–20 messages), context summary, and incoming message analysis.

**FR-RG-05:** System runs `MessageAnalyzer` on each incoming message to extract sentiment, intent, topics, confidence score, and emotional tone before generating replies.

**FR-RG-06:** System scores each generated suggestion on `tone_match_score` (0–1) and `goal_alignment_score` (0–1) based on AI-reported metrics.

**FR-RG-07:** System ranks suggestions using `ReplyRanker` with a weighted composite score (default: 60% goal alignment + 40% tone match).

**FR-RG-08:** System stores all generated suggestions in the `reply_suggestions` table with scores, rank, and association to the triggering message.

**FR-RG-09:** System supports both streaming (`generate_replies_stream`) and non-streaming (`generate_replies`) generation modes.

**FR-RG-10:** System returns structured JSON per suggestion containing: reply text, reasoning, tone_match score, and goal_alignment score.

### 8.4 Tone & Style Control

**FR-TS-01:** System provides 8 default tone profiles seeded on first run: Professional, Casual, Flirty, Persuasive, Empathetic, Humorous, Assertive, Intellectual.

**FR-TS-02:** User can create custom tone profiles with: name, description, system prompt, temperature (0–2), top_p, max_tokens, custom instructions, and content filter rules.

**FR-TS-03:** User can view all available tone profiles in a paginated list or grid layout on the Tone Profiles page.

**FR-TS-04:** User can update any tone profile's fields (name, system prompt, temperature, etc.) except default profiles' names.

**FR-TS-05:** User can delete custom tone profiles (default profiles are protected).

**FR-TS-06:** User can select a tone profile for a conversation via the horizontal scrollable pill selector in the suggestion panel.

**FR-TS-07:** System applies the selected tone profile's system prompt, temperature, top_p, and custom instructions to all subsequent reply generation for that conversation.

**FR-TS-08:** Tone profile changes take effect immediately on the next generation request without requiring conversation restart or context reset.

**FR-TS-09:** Each tone profile is displayed with a unique color badge (Professional = blue, Casual = green, Flirty = pink, Persuasive = amber, etc.).

**FR-TS-10:** User can configure content filter rules (JSONB) per tone profile to control what types of content the AI may generate.

### 8.5 Goal Management

**FR-GM-01:** User can set a conversation goal as free-text when creating a conversation or at any time via the goal text area in the suggestion panel.

**FR-GM-02:** User can update a conversation's goal at any point, and the updated goal takes effect on the next reply generation.

**FR-GM-03:** System includes the conversation goal in every prompt sent to the AI model, instructing it to steer suggestions toward the stated objective.

**FR-GM-04:** System scores each generated suggestion on `goal_alignment_score` (0–1) indicating how well the reply advances the conversation toward the goal.

**FR-GM-05:** System weights goal alignment at 60% (configurable) in the composite ranking score, ensuring goal-directed suggestions are ranked higher.

**FR-GM-06:** System displays the goal alignment score as a visual progress bar on each suggestion card.

### 8.6 Auto-Reply

**FR-AR-01:** User can enable or disable auto-reply mode per conversation via the toggle switch in the suggestion panel.

**FR-AR-02:** System persists the `auto_reply_enabled` flag on the conversation record.

**FR-AR-03:** When auto-reply is enabled, system automatically triggers reply generation when a new incoming message is added.

**FR-AR-04:** System selects the highest-ranked suggestion (rank = 1) as the auto-reply candidate.

**FR-AR-05:** System stores auto-selected replies as outgoing messages with `source = auto` for auditability.

**FR-AR-06:** User can review, override, or provide feedback on auto-selected replies after the fact.

### 8.7 Context Management

**FR-CX-01:** System maintains a rolling window of the last 15–20 messages as verbatim context in each prompt.

**FR-CX-02:** System triggers conversation summarization every 20 messages to compress history for long conversations.

**FR-CX-03:** System stores context summaries in the `conversation_snapshots` table with timestamps for audit trail.

**FR-CX-04:** System includes the cumulative context summary plus recent messages in every prompt, enabling the AI to reference earlier conversation points.

**FR-CX-05:** System uses the `SUMMARIZE_TEMPLATE` prompt to generate concise, relevant summaries that preserve key facts, decisions, and emotional tone.

**FR-CX-06:** System updates the `context_summary` field on the conversation record with the latest summary for quick access.

### 8.8 Settings & Configuration

**FR-SC-01:** User can access the Settings page to configure application-level preferences.

**FR-SC-02:** User can select the active AI provider (vLLM or Ollama) and view its health status via a green/red indicator.

**FR-SC-03:** User can configure default values: default tone profile, default number of suggestions (1–5), default temperature.

**FR-SC-04:** User can manage content filter rules at the application level.

**FR-SC-05:** System stores settings as key-value pairs in the `app_settings` table with JSONB values.

**FR-SC-06:** User can view the AI service health check status via the `/api/ai/health` endpoint indicator.

**FR-SC-07:** Settings changes take effect immediately without requiring application restart.

---

## 9. Non-Functional Requirements

### 9.1 Performance

**NFR-PF-01:** First token of a streamed reply suggestion must arrive within 500ms of the generate command under normal load.

**NFR-PF-02:** Complete generation of 3 reply suggestions must complete within 5 seconds, including analysis, generation, scoring, and ranking.

**NFR-PF-03:** All REST API CRUD endpoints must respond within 200ms at the 95th percentile.

**NFR-PF-04:** OCR screenshot processing (upload, preprocess, extract, parse) must complete within 3 seconds for a standard chat screenshot (< 2MB).

**NFR-PF-05:** WebSocket connection establishment must complete within 500ms, including conversation context loading.

**NFR-PF-06:** Message analysis (sentiment, intent, topics) must complete within 1 second per message.

**NFR-PF-07:** Conversation list loading (sidebar) must render within 300ms for up to 500 conversations.

**NFR-PF-08:** Context summarization must complete within 3 seconds for a 20-message batch.

**NFR-PF-09:** Frontend initial page load (Time to Interactive) must be under 2 seconds on a modern browser.

### 9.2 Scalability

**NFR-SC-01:** System must handle at least 50 concurrent conversations with active message flow without performance degradation.

**NFR-SC-02:** Database must support at least 100,000 messages across all conversations without query performance degradation (indexes on conversation_id, created_at).

**NFR-SC-03:** System must support at least 100 tone profiles (8 default + custom) without dropdown rendering lag.

**NFR-SC-04:** Context summarization must gracefully handle conversations exceeding 500 messages via incremental summarization.

**NFR-SC-05:** PostgreSQL connection pool must be configurable (default pool size managed via `database_pool_size` config) to support concurrent requests.

**NFR-SC-06:** Redis must handle Celery task queuing for at least 20 concurrent background tasks (OCR, summarization).

**NFR-SC-07:** Architecture must support extraction of AI pipeline into a separate microservice without backend code restructuring (already partially achieved with containerized vLLM).

### 9.3 Security & Privacy

**NFR-SP-01:** All AI inference must execute on the user's local infrastructure. No message, conversation, or personal data may be transmitted to external services.

**NFR-SP-02:** No third-party analytics, telemetry, or tracking SDKs may be included in the application.

**NFR-SP-03:** Uploaded screenshots must be stored in a local Docker volume (`upload_data`) with filesystem-level access control.

**NFR-SP-04:** Database credentials must be configured via environment variables, never hardcoded in source code.

**NFR-SP-05:** CORS origins must be explicitly configured (`cors_origins` setting), not set to wildcard in production.

**NFR-SP-06:** File uploads must be restricted to allowed image types (PNG, JPG) and enforced size limits (`max_upload_size_mb` config).

**NFR-SP-07:** API inputs must be validated via Pydantic schemas to prevent injection and malformed data.

**NFR-SP-08:** WebSocket connections must be associated with a valid conversation ID; invalid IDs must be rejected.

**NFR-SP-09:** Content filter configuration must be enforceable per tone profile to prevent generation of unwanted content categories.

**NFR-SP-10:** Future authentication implementation must use industry-standard JWT with secure token storage.

### 9.4 Reliability

**NFR-RL-01:** WebSocket connections must auto-reconnect within 3 seconds after disconnection, with exponential backoff for repeated failures.

**NFR-RL-02:** AI provider health check must be accessible via `/api/ai/health` with clear up/down status and response time.

**NFR-RL-03:** If the AI service is unavailable, the system must display a clear error state and prevent generation attempts (graceful degradation, not crash).

**NFR-RL-04:** Message analysis must fall back to neutral defaults (`sentiment: neutral, intent: unknown, confidence: 0.5`) if the AI analysis prompt fails.

**NFR-RL-05:** OCR processing failures must not block conversation functionality — users must be able to manually enter messages.

**NFR-RL-06:** Database migrations (Alembic) must support forward and rollback operations to prevent data loss during upgrades.

**NFR-RL-07:** Celery workers must be configured with task retries and dead-letter queuing for failed background tasks.

**NFR-RL-08:** Frontend ErrorBoundary components must catch rendering errors and display recovery UI instead of white screens.

**NFR-RL-09:** Toast notifications must surface actionable error messages to the user for all API failures.

**NFR-RL-10:** PostgreSQL and Redis must have health checks (interval: 5s, retries: 5) in Docker Compose to prevent dependent services from starting before infrastructure is ready.

### 9.5 Usability

**NFR-US-01:** The application must use a consistent dark theme (slate-900/800/700 palette) with indigo accent colors throughout all pages and components.

**NFR-US-02:** All interactive elements must provide visual feedback: hover states, loading spinners, skeleton cards during generation, copied confirmations.

**NFR-US-03:** The 3-panel layout must be responsive, with the right suggestion panel collapsible via a toggle button.

**NFR-US-04:** Typography must follow the established hierarchy: Inter for UI text (13–24px), JetBrains Mono for code/prompts (13px), 1.5 line height for body text.

**NFR-US-05:** Tone profile badges must use consistent, distinguishable colors (blue, green, pink, amber, violet, yellow, red, cyan) across all views.

**NFR-US-06:** Suggestion cards must display tone match and goal alignment as visual progress bars, not just numbers.

**NFR-US-07:** The copy-to-clipboard action must provide a clear checkmark confirmation with "Copied!" tooltip lasting 2 seconds.

**NFR-US-08:** New suggestion cards must animate in with a slide-from-right effect with staggered 100ms delay.

**NFR-US-09:** Empty states must display helpful CTAs (e.g., "Start your first conversation") rather than blank screens.

**NFR-US-10:** Connection status must be visible in the UI, indicating whether the WebSocket and AI service are healthy.

### 9.6 Maintainability

**NFR-MT-01:** Backend code must follow SOLID principles with clear separation between API routes, services, repositories, and providers.

**NFR-MT-02:** All database access must go through the repository layer — no direct ORM queries in API routes or services.

**NFR-MT-03:** AI provider implementations must conform to the `AIProvider` abstract base class, enabling new providers without modifying existing code.

**NFR-MT-04:** Configuration must be centralized in `config.py` with environment variable overrides for all deployment-sensitive values.

**NFR-MT-05:** Frontend state must be managed via Zustand stores with clear separation between conversation, settings, toast, and UI state.

**NFR-MT-06:** TypeScript interfaces must be defined for all data types (Conversation, Message, ReplySuggestion, ToneProfile) in a dedicated `types/` directory.

**NFR-MT-07:** Docker Compose files must support both development (hot-reload, debug logging, CPU-only AI) and production (optimized, GPU-enabled) configurations.

**NFR-MT-08:** Database schema changes must be managed exclusively through Alembic migrations, never through manual SQL.

**NFR-MT-09:** All API endpoints must be documented via FastAPI's automatic OpenAPI/Swagger generation.

**NFR-MT-10:** Logging must use structured logging via the `utils/logging.py` utility with configurable log levels per environment.

---

## 10. Integration Points

### 10.1 vLLM / Ollama (AI Inference)

| Attribute | Detail |
|---|---|
| **Protocol** | HTTP REST (OpenAI-compatible API) |
| **Endpoint** | vLLM: `http://ai-service:8001/v1` · Ollama: `http://ai-service:11434/v1` |
| **Operations** | `POST /chat/completions` (generate + stream), `GET /models` (health check) |
| **Configuration** | `AI_PROVIDER` env var selects backend; `VLLM_BASE_URL`, `VLLM_MODEL_NAME` configure endpoint |
| **Abstraction** | `AIProvider` ABC → `VLLMProvider` / `OllamaProvider` concrete implementations |
| **Data Flow** | `PromptFactory` builds messages → Provider sends to model → Tokens streamed back → Parsed into suggestions |
| **Error Handling** | Health check endpoint; timeout handling; fallback to neutral analysis defaults |

### 10.2 PaddleOCR

| Attribute | Detail |
|---|---|
| **Protocol** | Python library (in-process) |
| **Integration** | `OCRProcessor` wraps PaddleOCR with lazy initialization |
| **Operations** | `process_screenshot(image_bytes)` → `{raw_text, text_blocks, parsed_messages}` |
| **Pipeline** | Preprocess image → PaddleOCR extract text + bounding boxes → ChatParser classify messages |
| **Configuration** | `OCR_ENGINE`, `OCR_LANGUAGE` environment variables |
| **GPU Support** | Optional GPU acceleration; falls back to CPU |
| **Async Execution** | Runs via Celery task (`process_screenshot_task`) to avoid blocking the API event loop |

### 10.3 PostgreSQL

| Attribute | Detail |
|---|---|
| **Protocol** | Async TCP via asyncpg driver |
| **Connection** | `DATABASE_URL` env var; SQLAlchemy 2.0 async session factory |
| **ORM** | 7 models: Conversation, Message, ReplySuggestion, ToneProfile, ConversationSnapshot, AppSetting + Base mixins |
| **Migrations** | Alembic with async support |
| **Connection Pool** | Configurable via `DATABASE_POOL_SIZE` |
| **Data** | All conversations, messages, suggestions, tone profiles, settings, snapshots |
| **Docker** | `postgres:16-alpine` with health check and persistent `postgres_data` volume |

### 10.4 Redis

| Attribute | Detail |
|---|---|
| **Protocol** | TCP via redis-py |
| **Connection** | `REDIS_URL` env var (default: `redis://redis:6379/0`) |
| **Roles** | (1) Celery message broker for background task queuing; (2) Result backend for task status; (3) Caching layer for frequently accessed data |
| **Docker** | `redis:7-alpine` with health check and persistent `redis_data` volume |
| **Operations** | Task enqueue/dequeue, task result storage, cache get/set |

### 10.5 WebSocket (Real-Time Streaming)

| Attribute | Detail |
|---|---|
| **Protocol** | WebSocket (RFC 6455) via FastAPI/Starlette |
| **Endpoint** | `WS /ws/conversations/{conversation_id}` |
| **Commands** | Client sends: `{"command": "generate"}` |
| **Events** | Server sends: `{"type": "status", "content": "..."}`, `{"type": "token", "content": "..."}`, `{"type": "done", "content": "..."}` |
| **Frontend** | `useWebSocket` hook with auto-reconnect (3-second interval) |
| **Connection Lifecycle** | Connect on conversation select → Send commands → Receive streamed tokens → Disconnect on conversation change |
| **Error Handling** | Auto-reconnect on disconnect; `ConnectionStatus` component shows connection state |

### 10.6 Celery (Background Tasks)

| Attribute | Detail |
|---|---|
| **Protocol** | AMQP-like via Redis broker |
| **Worker** | Separate Docker container (`celery-worker`) sharing backend codebase |
| **Tasks** | `process_screenshot_task` (OCR), conversation summarization (planned) |
| **Configuration** | Celery app configured via `REDIS_URL` for broker and result backend |
| **Execution** | Tasks are non-blocking — API enqueues and returns immediately; results polled or pushed via WebSocket |

---

## Appendix A: Data Model Reference

```
┌──────────────────┐       ┌──────────────────┐
│  Conversation    │       │  ToneProfile     │
├──────────────────┤       ├──────────────────┤
│ id (UUID PK)     │──┐    │ id (UUID PK)     │
│ title            │  │    │ name (unique)    │
│ goal             │  │    │ description      │
│ tone_profile_id  │──┼───>│ system_prompt    │
│ auto_reply_enabled│  │    │ temperature      │
│ context_summary  │  │    │ top_p            │
│ status           │  │    │ max_tokens       │
│ metadata_json    │  │    │ custom_instructions│
│ created_at       │  │    │ content_filter   │
│ updated_at       │  │    │ is_default       │
└──────────────────┘  │    └──────────────────┘
         │            │
         │ 1:N        │
         ▼            │
┌──────────────────┐  │    ┌──────────────────────┐
│  Message         │  │    │ ConversationSnapshot  │
├──────────────────┤  │    ├──────────────────────┤
│ id (UUID PK)     │  │    │ id (UUID PK)         │
│ conversation_id  │──┘    │ conversation_id      │──┐
│ role (enum)      │       │ snapshot_text        │  │
│ content          │       │ created_at           │  │
│ source (enum)    │       └──────────────────────┘  │
│ screenshot_url   │                                  │
│ ocr_text         │       ┌──────────────────┐      │
│ ai_analysis (JSON)│       │  AppSetting      │      │
│ created_at       │       ├──────────────────┤      │
│ updated_at       │       │ id (UUID PK)     │      │
└──────────────────┘       │ key (unique)     │      │
         │                 │ value (JSONB)    │      │
         │ 1:N             └──────────────────┘      │
         ▼                                            │
┌──────────────────┐                                  │
│ ReplySuggestion  │                                  │
├──────────────────┤                                  │
│ id (UUID PK)     │                                  │
│ message_id (FK)  │                                  │
│ content          │                                  │
│ tone_match_score │                                  │
│ goal_alignment_score│                               │
│ rank             │                                  │
│ selected         │                                  │
│ edited_content   │                                  │
│ feedback         │                                  │
│ created_at       │                                  │
└──────────────────┘                                  │
                                                      │
         Conversation ◄───────────────────────────────┘
                          1:N (snapshots)
```

## Appendix B: API Endpoint Summary

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/conversations/` | Create conversation |
| `GET` | `/api/conversations/` | List conversations (paginated, searchable) |
| `GET` | `/api/conversations/{id}` | Get conversation with messages |
| `PUT` | `/api/conversations/{id}` | Update conversation |
| `DELETE` | `/api/conversations/{id}` | Delete conversation (cascade) |
| `GET` | `/api/conversations/{id}/suggestions` | Get suggestions for conversation |
| `GET` | `/api/conversations/{id}/messages` | List messages (paginated) |
| `POST` | `/api/conversations/{id}/messages` | Create message |
| `POST` | `/api/conversations/{id}/screenshot` | Upload screenshot for OCR |
| `POST` | `/api/conversations/{id}/generate` | Generate reply suggestions |
| `POST` | `/api/suggestions/{id}/select` | Mark suggestion as selected |
| `POST` | `/api/suggestions/{id}/feedback` | Submit feedback (good/bad) |
| `POST` | `/api/tone-profiles/` | Create tone profile |
| `GET` | `/api/tone-profiles/` | List tone profiles |
| `GET` | `/api/tone-profiles/{id}` | Get tone profile |
| `PUT` | `/api/tone-profiles/{id}` | Update tone profile |
| `DELETE` | `/api/tone-profiles/{id}` | Delete tone profile |
| `GET` | `/api/settings/` | Get settings |
| `POST` | `/api/settings/` | Update settings |
| `GET` | `/api/ai/health` | AI provider health check |
| `WS` | `/ws/conversations/{id}` | WebSocket streaming |

---

*This PRD documents the ChatAssistance application as implemented. Features marked as "planned" or "pending" in Section 7 represent the next iteration of development beyond the current MVP.*
