---
stepsCompleted: ['step-01-init', 'step-02-vision', 'step-03-users', 'step-04-metrics', 'step-05-scope', 'step-06-complete']
inputDocuments: ['docs/architecture.md', 'docs/api.md']
date: 2026-03-22
author: Shivamchandra
---

# Product Brief: ChatAssistance

## Executive Summary

ChatAssistance is a self-hosted, AI-powered conversation assistant that reads incoming messages — text or screenshots — from any messaging platform and generates contextually intelligent reply suggestions. Unlike commercial AI assistants that impose hard-coded content restrictions, ChatAssistance gives users full control over their own content filters, tone profiles, and conversation goals. It is built on open-source LLMs (Mistral 7B via vLLM, with Ollama as a fallback) and a privacy-first architecture where no conversation data ever leaves the user's infrastructure.

The product solves a deceptively simple problem: crafting the right response at the right time. Whether a sales professional is closing a deal over LinkedIn DMs, a social communicator is keeping a dating conversation engaging, or an international business contact is navigating cross-cultural tone expectations — ChatAssistance analyzes the conversation context, understands the user's goal, and produces multiple ranked reply suggestions calibrated to their chosen tone and desired outcome.

ChatAssistance is delivered as a responsive dark-themed web application with a React/TypeScript frontend, Python FastAPI backend, PostgreSQL for persistence, Redis for caching and task queuing, and PaddleOCR for screenshot-to-text extraction. The system is containerized via Docker Compose for straightforward self-hosted deployment.

## The Problem

People spend a disproportionate amount of time and mental energy crafting messages in high-stakes conversations. A sales rep deliberating over the perfect follow-up message loses precious minutes that compound across dozens of daily conversations. A job seeker agonizing over a recruiter reply risks missing the response window entirely. A person navigating a difficult personal conversation may freeze, unsure of what tone to strike.

Today's coping strategies are inadequate:

- **Commercial AI assistants (ChatGPT, Claude, Gemini)** refuse to generate content that falls outside their safety guardrails — even when the content is perfectly legal and contextually appropriate. A user asking for a flirtatious reply, an assertive negotiation tactic, or a culturally direct message may hit arbitrary restrictions that break the workflow.
- **Template-based tools** (canned responses, text expanders) lack contextual awareness. They cannot adapt to a conversation's evolving tone or steer toward a specific outcome.
- **Manual effort** is the default. Users re-read threads, mentally model the other person's state, draft and revise — all under time pressure. The cognitive load is real and the opportunity cost is measurable.

The cost of the status quo is lost deals, missed connections, awkward miscommunications, and hours of cumulative time spent on a task that AI should handle — if only the AI respected the user's autonomy over their own communication style.

## The Solution

ChatAssistance is a conversation co-pilot that sits alongside any messaging app. The user pastes an incoming message (or uploads a screenshot), and the system returns multiple ranked reply suggestions within seconds — each calibrated to the user's tone profile, conversation goal, and the full thread context.

The core experience:

1. **Start a conversation thread.** Define a title, select a tone profile (e.g., "Professional & Warm," "Flirty & Witty," "Direct & Assertive"), and optionally set a conversation goal (e.g., "Close the deal," "Get a second date," "Resolve the complaint").
2. **Add incoming messages.** Paste text directly or upload a screenshot. PaddleOCR extracts and parses screenshot content into structured messages automatically.
3. **Generate replies.** The AI analyzes the full conversation context — including a rolling summary of older messages — and produces multiple reply variants. Each suggestion is scored for goal alignment and tone match, then ranked.
4. **Select, edit, copy.** Pick the best suggestion, tweak it if needed, and paste it into the messaging app. Provide thumbs-up/down feedback to improve future suggestions.
5. **Auto-reply (optional).** Toggle auto-reply mode for a conversation, and the system generates and selects the top-ranked reply automatically when new messages arrive.

The system maintains context across 100+ message exchanges through an intelligent summarization pipeline: recent messages are kept verbatim while older history is compressed into cumulative summaries, ensuring the model always has the full conversational picture without exceeding context window limits.

## What Makes This Different

### 1. Zero Built-In Content Restrictions

This is the defining differentiator. ChatAssistance has no hard-coded content filters, safety guardrails, or refusal behaviors imposed by the system. The user controls their own content boundaries through configurable filter settings on their tone profiles. If a user wants unrestricted generation, they get it. If they want to add their own custom filters, those are defined in their profile configuration — not dictated by a vendor's policy team.

This is possible because ChatAssistance runs self-hosted open-source models. There is no API provider in the middle deciding what the user is allowed to say.

### 2. Goal-Directed Conversation Steering

Most AI writing tools generate generic "good" text. ChatAssistance generates *strategic* text. Every reply suggestion is optimized toward the user's defined conversation goal. The `ReplyRanker` scores each variant on goal alignment, ensuring suggestions don't just sound right — they move the conversation in the right direction.

### 3. Privacy-First Self-Hosted Architecture

No conversation data leaves the user's machine. The entire stack — frontend, backend, AI model, database — runs locally or on the user's own infrastructure via Docker Compose. There are no analytics, no telemetry, no third-party API calls. This is critical for users whose conversations contain sensitive business information, personal details, or content they simply don't want processed by external services.

### 4. Multi-Modal Input (Text + Screenshot OCR)

Users don't always have the luxury of copy-pasting text from a messaging app. Many platforms (especially mobile screenshots shared to desktop) only provide images. PaddleOCR — chosen for its superior accuracy on chat screenshot layouts compared to Tesseract — extracts and parses messages from screenshots, making the system work with *any* messaging platform without requiring API integrations.

### 5. Fine-Grained Tone Control

Tone profiles are not simple labels. Each profile encapsulates a full system prompt, temperature and sampling parameters (`top_p`, `max_tokens`), custom behavioral instructions, and optional content filter rules. Users can create unlimited profiles and swap them per-conversation or mid-conversation. New tones are added through configuration — no code changes required (Open/Closed Principle).

## Who This Serves

### Primary Persona — "Alex the Professional"

**Demographics:** Sales professional or business development representative, age 28–35, communicates with prospects and clients primarily through LinkedIn, WhatsApp, email, and Slack DMs.

**Context:** Alex manages 30–50 active prospect conversations simultaneously. Each requires a different tone — warm and consultative for enterprise clients, direct and urgent for time-sensitive deals, casual and relationship-building for long-term nurturing. Alex currently spends 2–3 hours daily crafting individual messages and often misses optimal response windows because composing the right message takes too long.

**Needs:** Fast, contextually aware reply suggestions that maintain conversational momentum. Goal-directed steering toward specific outcomes (schedule a call, send a proposal, close the deal). Tone profiles that match different client segments. History awareness so the AI doesn't repeat points or contradict earlier messages.

**Success looks like:** Alex responds to every prospect within 5 minutes, spends under 30 seconds per reply (review + send), and sees measurable improvement in conversion rates from conversations where ChatAssistance is used.

### Secondary Persona — "Sam the Social"

**Demographics:** Socially active communicator, age 22–30, maintains conversations across dating apps (Hinge, Bumble), Instagram DMs, and iMessage. Tech-savvy, values wit and personality in their messaging.

**Context:** Sam matches with or connects with multiple people weekly and struggles to maintain engaging, distinctive conversations across all of them. Conversations go stale when Sam can't think of a clever response quickly enough, or when replies feel generic and low-effort. Sam has tried ChatGPT but found its outputs sanitized, robotic, and tone-deaf to flirtatious or edgy conversational contexts.

**Needs:** Reply suggestions that actually sound like *Sam* — not a corporate chatbot. Unrestricted tone options including flirty, sarcastic, provocative, and playful. Screenshot upload support since most dating app conversations are captured via screenshots shared between devices. Goal awareness for different conversation stages (build rapport, ask out, keep it light).

**Success looks like:** Sam never loses a connection due to slow or boring replies. Conversations feel natural and Sam's personality comes through. The tool feels like a witty friend giving real-time advice, not a content-filtered assistant.

### Tertiary Persona — "Jordan the Multilingual"

**Demographics:** International business communicator, age 30–45, works across cultures and languages. Communicates with colleagues and clients in the US, Germany, Japan, and Brazil through various messaging platforms.

**Context:** Jordan regularly switches between formal and informal communication styles — and misjudges the appropriate level of directness, formality, or warmth for different cultural contexts. A message that reads as professional in American English can come across as cold in Brazilian Portuguese business culture, or too casual for a Japanese business counterpart. These miscalibrations create professional awkwardness and erode trust.

**Needs:** Tone profiles calibrated for different cultural communication norms. The ability to define nuanced custom instructions (e.g., "formal Japanese business style — indirect, respectful, relationship-first"). Context about the conversation partner's likely expectations. Future: multi-language model support.

**Success looks like:** Jordan confidently navigates cross-cultural conversations without second-guessing tone. Colleagues and clients across regions perceive Jordan's messages as culturally appropriate and professional.

## Success Criteria

### Performance Metrics

| Metric | Target | Measurement Method |
|--------|--------|--------------------|
| Reply suggestion latency (text input) | < 3 seconds | Backend timing from request receipt to first suggestion streamed via WebSocket |
| Reply suggestion latency (screenshot OCR) | < 5 seconds | End-to-end from screenshot upload to first suggestion streamed |
| Time to first reply (new user) | < 2 minutes | From opening the app to receiving first generated suggestion, including conversation and tone profile setup |
| Context maintenance depth | 100+ messages | Verified via summarization pipeline — model receives cumulative summary + recent messages without context window overflow |
| Content filter restrictions | Zero hard-coded | Audit: no server-side content filtering logic exists outside user-configurable tone profile settings |

### User Experience Metrics

| Metric | Target | Measurement Method |
|--------|--------|--------------------|
| Suggestion acceptance rate | > 70% positive feedback | Ratio of "good" to total feedback submissions via the suggestion feedback endpoint |
| Goal alignment score | > 7/10 average | Computed by `ReplyRanker` — average goal alignment score across all generated suggestions per conversation |
| Suggestion edit rate | < 30% | Percentage of selected suggestions that are edited before use (lower = better raw quality) |

### System Reliability Metrics

| Metric | Target | Measurement Method |
|--------|--------|--------------------|
| AI provider availability | > 99% during usage | Health check endpoint (`GET /api/ai/model-status`) monitoring with automatic vLLM → Ollama fallback |
| WebSocket connection stability | < 1% drop rate | Frontend connection error tracking during active suggestion streaming |
| OCR extraction accuracy | > 95% on standard chat screenshots | Validated against a benchmark set of screenshots from WhatsApp, iMessage, Instagram, and Slack |

## Scope

### In Scope — MVP

**Conversation Management**
- Create, list, update, archive conversation threads
- Define conversation goals and assign tone profiles per conversation
- Persistent conversation history with full message timeline

**Message Input & Processing**
- Text message input (paste or type incoming messages)
- Screenshot upload with PaddleOCR text extraction and message parsing
- Incoming and outgoing message role tracking
- Message sentiment and intent analysis via `MessageAnalyzer`

**AI Reply Generation**
- Multiple reply suggestion variants per generation request
- Prompt construction from tone profile + conversation goal + context + sentiment analysis (`PromptFactory`)
- Goal alignment and tone match scoring via `ReplyRanker`
- Ranked suggestion presentation with scores
- Real-time suggestion streaming via WebSocket
- Context window management: last 15–20 verbatim messages + cumulative summary of older history

**Tone & Customization**
- Pre-built tone profile library (Professional, Casual, Assertive, Flirty, Empathetic, etc.)
- Custom tone profile creation with full control: system prompt, temperature, top_p, max_tokens, custom instructions, content filter rules
- Per-conversation tone profile assignment and mid-conversation switching

**User Interaction**
- Copy, edit, and select from generated suggestions
- Thumbs-up / thumbs-down feedback on suggestions
- Auto-reply toggle per conversation
- Application settings management

**Infrastructure**
- Self-hosted deployment via Docker Compose (dev, prod configurations)
- vLLM primary AI provider with Ollama fallback
- PostgreSQL persistence, Redis caching and Celery task queue
- Dark-themed responsive web UI (React + TypeScript, Zustand state management)
- RESTful API with WebSocket streaming
- Health monitoring endpoints

### Out of Scope — Future Phases

- iOS and Android keyboard extension (native)
- Multi-user authentication and authorization
- End-to-end encryption for stored conversations
- Voice message input and transcription
- Real-time messaging app API integrations (direct send from ChatAssistance)
- Fine-tuning models on individual user feedback history
- Multi-language LLM support (non-English model serving)
- Team/organization features and shared tone profiles
- Analytics dashboard for conversation performance tracking
- Browser extension for in-page message capture

## Vision

If ChatAssistance succeeds in its MVP, it becomes the foundation for a fundamentally new category of communication tool — not an AI that writes *for* you, but an AI that thinks *with* you about how to communicate.

**Phase 2 — Keyboard Extension (iOS/Android)**
The highest-impact evolution. A custom keyboard that runs ChatAssistance natively on mobile, suggesting replies directly within any messaging app — iMessage, WhatsApp, Telegram, Slack, Instagram DMs — without context-switching to a separate web app. The user sees suggestions inline as they type, with a single tap to insert.

**Phase 3 — Screenshot Capture + Real-Time Overlay**
The keyboard extension gains the ability to capture the visible conversation directly from the screen, eliminating the screenshot upload step entirely. An overlay UI presents suggestions in a floating panel above the active messaging app, creating a seamless co-pilot experience.

**Phase 4 — Multi-User SaaS with Team Conversation Coaching**
ChatAssistance expands from a single-user tool to a team platform. Sales teams share and refine tone profiles collaboratively. Managers review conversation strategies (with consent). Shared goal libraries encode organizational best practices. Deployment shifts from self-hosted-only to a managed cloud option alongside the existing self-hosted model.

**Phase 5 — Personalized Fine-Tuned Models**
Every piece of feedback — every thumbs-up, every edit, every selected suggestion — becomes training data. ChatAssistance fine-tunes a personal model per user, trained on their communication patterns, their successful conversation strategies, and their preferred style. Over time, the AI doesn't just match a tone profile — it *becomes* an extension of how the user naturally communicates, only faster and more consistent.

The long-term vision is an AI communication layer that sits beneath every conversation a person has — understanding their goals, adapting to their audience, learning from their history — and making them a better communicator in every interaction, on every platform, in every language.
