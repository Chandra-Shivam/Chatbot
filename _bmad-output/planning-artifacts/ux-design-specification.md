---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-03-core-experience
  - step-04-emotional-response
  - step-05-inspiration
  - step-06-design-system
  - step-07-defining-experience
  - step-08-visual-foundation
  - step-09-design-directions
  - step-10-user-journeys
  - step-11-component-strategy
  - step-12-ux-patterns
  - step-13-responsive-accessibility
  - step-14-complete
inputDocuments:
  - _bmad-output/planning-artifacts/product-brief.md
  - _bmad-output/planning-artifacts/prd.md
---

# UX Design Specification — ChatAssistance

> **Version:** 1.0.0
> **Status:** Complete (brownfield documentation of existing UI)
> **Last Updated:** 2025-07-15

---

## Table of Contents

1. [Core Experience Definition](#1-core-experience-definition)
2. [Emotional Design & User Psychology](#2-emotional-design--user-psychology)
3. [Design Inspiration](#3-design-inspiration)
4. [Design System](#4-design-system)
5. [Screen Inventory](#5-screen-inventory)
6. [User Journey Maps](#6-user-journey-maps)
7. [Component Strategy](#7-component-strategy)
8. [Interaction Patterns](#8-interaction-patterns)
9. [Responsive Strategy](#9-responsive-strategy)
10. [Accessibility](#10-accessibility)

---

## 1. Core Experience Definition

### Primary Experience

ChatAssistance is a **3-panel conversation assistant** that helps users craft intelligent, contextually appropriate replies to any conversation. The interface is built around a dark-themed, keyboard-first layout optimized for power users who need fast, high-quality messaging support.

### Layout Architecture

```
┌──────────────┬──────────────────────────┬──────────────────┐
│              │                          │                  │
│   SIDEBAR    │       CHAT WINDOW        │   SUGGESTION     │
│   (280px)    │       (flexible)         │   PANEL (360px)  │
│              │                          │                  │
│ • Search     │  • Message bubbles       │ • Tone selector  │
│ • Conv list  │  • Scroll history        │ • Goal input     │
│ • New btn    │  • Input bar             │ • Auto-reply     │
│ • Settings   │  • Screenshot upload     │ • Ranked cards   │
│              │                          │  (collapsible)   │
└──────────────┴──────────────────────────┴──────────────────┘
```

| Panel | Width | Purpose |
|-------|-------|---------|
| Left — Sidebar | 280px (fixed) | Conversation list, search, navigation |
| Center — Chat Window | Flexible (fills remaining space) | Message history, input, uploads |
| Right — Suggestion Panel | 360px (fixed, collapsible) | AI-generated reply suggestions |

### Core Interaction Loop

The fundamental UX cycle follows five stages:

```
Input → Analyze → Suggest → Select → Send
```

1. **Input:** User adds messages (typing, pasting, or screenshot OCR)
2. **Analyze:** AI processes conversation context, tone profile, and goal
3. **Suggest:** Ranked reply suggestions stream into the suggestion panel
4. **Select:** User reviews, edits, or copies their preferred suggestion
5. **Send:** User sends the message via their external messaging platform

This loop repeats for each exchange in the conversation, with the AI maintaining full context across the thread.

---

## 2. Emotional Design & User Psychology

### Design Principles

| Principle | How It Manifests | Emotional Outcome |
|-----------|-----------------|-------------------|
| **Confidence** | AI suggestions are ranked with transparent scoring; users see *why* a reply was recommended | Users feel empowered, not judged — the tool adapts to THEIR style |
| **Control** | Every aspect is customizable — tone, goal, filters, auto-reply, temperature, system prompts | Users feel ownership and agency over their communication |
| **Speed** | Real-time streaming of suggestions with typewriter effect; keyboard-first navigation | Creates a sense of intelligence and responsiveness; reduces friction |
| **Privacy** | Self-hosted architecture; no data leaves the user's infrastructure | Reinforces trust — "your data stays yours" |

### Psychological Patterns

- **Progressive Disclosure:** Advanced settings (temperature, top-p, system prompts) are hidden behind expandable sections; new users see a clean, simple interface while power users can access everything.
- **Anchoring Effect:** Suggestions are ranked with the best option first, guiding users toward the optimal reply while preserving free choice.
- **Goal Salience:** The active conversation goal is always visible in the suggestion panel, keeping users focused on their objective across multi-message exchanges.
- **Immediate Feedback:** Every action produces a visible response — copy confirmations, generation animations, score updates — eliminating uncertainty.

---

## 3. Design Inspiration

### Reference Products

| Product | Borrowed Pattern | Application in ChatAssistance |
|---------|-----------------|------------------------------|
| **Linear** | Clean, minimal, keyboard-first design; monochrome + accent color system | Overall UI structure, sidebar navigation, dark theme with indigo accent |
| **Raycast** | Speed-focused, dark theme, glass-morphism modals | Modal design (new conversation, tone editor), command-palette feel |
| **Telegram** | Familiar chat bubble patterns, left/right alignment by role | Message bubble layout, timestamp placement, avatar positioning |
| **GitHub Copilot** | AI suggestion UX — inline, ranked, dismissible | Suggestion card design, accept/reject flow, confidence scoring |

### Visual DNA

- **Dark-first:** Primary background is deep slate (#0F172A), never white
- **Accent-driven:** Indigo (#6366F1) as the single primary accent, with semantic colors for status
- **Glass-morphism:** Modals use `backdrop-filter: blur(12px)` with semi-transparent backgrounds
- **Micro-animations:** Subtle transitions (150-300ms) on hover, focus, and state changes
- **Information density:** Optimized for power users who want to see more data, not less

---

## 4. Design System

### 4.1 Color Palette

#### Core Colors

| Token | Hex | Tailwind | Usage |
|-------|-----|----------|-------|
| `bg-primary` | `#0F172A` | slate-900 | Main application background |
| `bg-surface` | `#1E293B` | slate-800 | Panel backgrounds, sidebar |
| `bg-card` | `#334155` | slate-700 | Cards, input fields, hover states |
| `accent-primary` | `#6366F1` | indigo-500 | Primary actions, selected items, links |
| `accent-success` | `#22C55E` | green-500 | Positive states, outgoing messages, confirmations |
| `accent-warning` | `#F59E0B` | amber-500 | Warnings, pending states, caution indicators |
| `accent-danger` | `#EF4444` | red-500 | Destructive actions, errors, critical alerts |
| `text-primary` | `#F8FAFC` | slate-50 | Main body text, headings |
| `text-secondary` | `#94A3B8` | slate-400 | Secondary text, labels, metadata |
| `text-muted` | `#64748B` | slate-500 | Muted/disabled text, placeholders |

#### Tone Colors (Pills & Badges)

Each conversation tone maps to a distinct, accessible color:

| Tone | Color | Hex | Tailwind |
|------|-------|-----|----------|
| Professional | Blue | `#3B82F6` | blue-500 |
| Casual | Green | `#22C55E` | green-500 |
| Flirty | Pink | `#EC4899` | pink-500 |
| Persuasive | Violet | `#8B5CF6` | violet-500 |
| Empathetic | Cyan | `#06B6D4` | cyan-500 |
| Humorous | Amber | `#F59E0B` | amber-500 |
| Assertive | Red | `#EF4444` | red-500 |
| Intellectual | Indigo | `#6366F1` | indigo-500 |

### 4.2 Typography

| Element | Font Family | Size | Weight | Line Height | Letter Spacing |
|---------|-------------|------|--------|-------------|----------------|
| Heading 1 | Inter | 24px (1.5rem) | 700 (Bold) | 1.3 | -0.025em |
| Heading 2 | Inter | 20px (1.25rem) | 600 (Semibold) | 1.35 | -0.02em |
| Heading 3 | Inter | 18px (1.125rem) | 600 (Semibold) | 1.4 | -0.015em |
| Body | Inter | 14px (0.875rem) | 400 (Regular) | 1.5 | 0 |
| Small | Inter | 13px (0.8125rem) | 400 (Regular) | 1.5 | 0 |
| Code / Prompt | JetBrains Mono | 13px (0.8125rem) | 400 (Regular) | 1.6 | 0 |
| Caption | Inter | 12px (0.75rem) | 400 (Regular) | 1.5 | 0.01em |

**Font Loading Strategy:**

```css
/* Primary: Inter (system-font fallback) */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Monospace: JetBrains Mono (code fallback) */
font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace;
```

### 4.3 Spacing System

Based on a **4px grid system** for consistent, harmonious spacing:

| Token | Value | Common Usage |
|-------|-------|-------------|
| `space-1` | 4px | Inline element gaps, icon padding |
| `space-2` | 8px | Tight component padding, badge padding |
| `space-3` | 12px | Input padding, small card padding |
| `space-4` | 16px | Standard card padding, section gaps |
| `space-5` | 20px | Panel padding |
| `space-6` | 24px | Section spacing |
| `space-8` | 32px | Large section gaps |
| `space-10` | 40px | Page-level spacing |
| `space-12` | 48px | Major section dividers |
| `space-16` | 64px | Page margins, hero spacing |

### 4.4 Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `radius-sm` | 6px | Badges, pills, small buttons |
| `radius-md` | 8px | Cards, inputs, standard buttons |
| `radius-lg` | 12px | Modals, panels, large cards |
| `radius-xl` | 16px | Full-width containers, image wrappers |
| `radius-full` | 9999px | Circular avatars, round toggles |

### 4.5 Shadows

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-subtle` | `0 1px 3px rgba(0, 0, 0, 0.3)` | Cards at rest, input fields |
| `shadow-elevated` | `0 4px 12px rgba(0, 0, 0, 0.4)` | Hovered cards, dropdowns, popovers |
| `shadow-modal` | `0 8px 32px rgba(0, 0, 0, 0.6)` | Modals, dialogs |
| `shadow-glow` | `0 0 20px rgba(99, 102, 241, 0.15)` | Active/focused suggestion cards |

### 4.6 Transitions

| Token | Value | Usage |
|-------|-------|-------|
| `transition-fast` | `150ms ease-out` | Hover states, color changes |
| `transition-normal` | `200ms ease-out` | Panel slides, opacity changes |
| `transition-slow` | `300ms ease-in-out` | Modal open/close, layout shifts |
| `transition-spring` | `400ms cubic-bezier(0.34, 1.56, 0.64, 1)` | Scale-in animations, bouncy effects |

---

## 5. Screen Inventory

### Screen 1: Dashboard (Main View)

> **Route:** `/` — The primary application screen.

```
┌─────────────────┬────────────────────────────┬───────────────────┐
│  🔍 Search      │  Alice Johnson        ···  │  Tone: [Prof ▼]   │
│─────────────────│────────────────────────────│  ─────────────────│
│  + New Chat     │                            │  Goal:            │
│─────────────────│  ┌──────────────┐          │  [Close deal...] │
│                 │  │ Hey, are you  │          │  ─────────────────│
│ ▸ Alice Johnson │  │ free Tuesday? │          │  ☐ Auto-reply     │
│   Deal closing  │  └──────────────┘          │  ─────────────────│
│   2m ago        │              ┌────────────┐│                   │
│                 │              │ Let me check││  Suggestion 1     │
│   Bob Smith     │              │ my calendar ││  ████████░░ 82%   │
│   Project sync  │              └────────────┘│  ████████░░ 79%   │
│   1h ago        │                            │  [Copy] [Edit] 👍│
│                 │  ┌──────────────┐          │                   │
│   Team Chat     │  │ Great, what  │          │  Suggestion 2     │
│   Standup       │  │ time works?  │          │  ███████░░░ 74%   │
│   3h ago        │  └──────────────┘          │  ██████░░░░ 68%   │
│                 │                            │  [Copy] [Edit] 👍│
│                 │──────────────────────────── │                   │
│                 │  [Type message...] 📷 [▶]  │  Suggestion 3     │
│  ⚙ Settings    │                            │  ...               │
└─────────────────┴────────────────────────────┴───────────────────┘
```

**Key Elements:**

| Element | Details |
|---------|---------|
| Sidebar | Conversation list with search bar, "New Chat" button, settings link. Active conversation highlighted with indigo left-border accent. |
| Conversation Cards | Title, preview text (truncated), tone badge (colored pill), relative timestamp, unread indicator. |
| Chat Window | Scrollable message history. Incoming messages: left-aligned, `bg-card` (#334155) background. Outgoing messages: right-aligned, `accent-primary` (#6366F1) background. |
| Message Input Bar | Text input field, screenshot upload button (camera icon), "Generate" button (primary indigo). |
| Suggestion Panel | Tone selector (horizontal pills), goal input (textarea), auto-reply toggle, vertically stacked suggestion cards. |
| Suggestion Cards | Reply text preview, tone-match score bar, goal-alignment score bar, copy button, edit button, thumbs-up/thumbs-down feedback. |

### Screen 2: New Conversation Modal

> **Trigger:** Click "New Chat" button in sidebar.

```
┌──────────────────────────────────────────┐
│           ╔══════════════════╗            │
│           ║  New Conversation ║            │
│           ║                  ║            │
│           ║  Title           ║            │
│           ║  [____________]  ║            │
│           ║                  ║            │
│           ║  Goal            ║            │
│           ║  [____________]  ║            │
│           ║  [____________]  ║            │
│           ║                  ║            │
│           ║  Tone Profile    ║            │
│           ║  [Professional▼] ║            │
│           ║                  ║            │
│           ║  ☐ Content Filter║            │
│           ║                  ║            │
│           ║  [Cancel] [Create]║           │
│           ╚══════════════════╝            │
└──────────────────────────────────────────┘
```

**Key Elements:**

- **Overlay:** Glass-morphism backdrop (`backdrop-filter: blur(12px)`, `bg: rgba(15, 23, 42, 0.7)`)
- **Fields:** Title (text input), Goal (textarea, 3 rows), Tone Profile (dropdown with colored pill preview), Content Filter (toggle switch)
- **Actions:** "Cancel" (ghost button), "Create Conversation" (primary indigo button)
- **Animation:** Scale-in from 95% to 100% with `transition-spring`

### Screen 3: Suggestion Detail / Edit

> **Trigger:** Click "Edit" on a suggestion card.

**Key Elements:**

- Expanded card takes full width of the suggestion panel
- Editable textarea pre-filled with suggestion text (uses `JetBrains Mono` font)
- Score breakdown displayed as labeled progress bars:
  - Tone Match: percentage bar with color
  - Goal Alignment: percentage bar with color
  - Naturalness: percentage bar with color
- **Actions:** Copy (secondary button), Send (primary button, visible only if auto-reply is enabled), Cancel (ghost button)

### Screen 4: Screenshot Upload

> **Trigger:** Click camera icon in the message input bar.

```
┌────────────────────────────────────┐
│                                    │
│    ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐     │
│    │                         │     │
│    │   📷  Drop screenshot   │     │
│    │       here or click     │     │
│    │       to upload         │     │
│    │                         │     │
│    └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘     │
│                                    │
│    ████████████░░░░ 67% OCR...     │
│                                    │
│    Preview:                        │
│    ┌──────────┐                    │
│    │ Hey!     │                    │
│    └──────────┘                    │
│               ┌──────────────┐     │
│               │ Hi! What's up│     │
│               └──────────────┘     │
│                                    │
│    [Re-upload] [Cancel] [Confirm]  │
└────────────────────────────────────┘
```

**Key Elements:**

- **Drop Zone:** Dashed border (`2px dashed` using `text-muted` color), camera icon centered, descriptive text
- **Active State:** Border changes to indigo when file is dragged over
- **Progress Bar:** Horizontal bar showing OCR extraction progress
- **Preview:** Parsed messages displayed as chat bubbles (left/right aligned based on detected sender role)
- **Editable:** Users can click any parsed bubble to correct OCR text
- **Actions:** Re-upload (secondary), Cancel (ghost), Confirm (primary indigo)

### Screen 5: Tone Profile Manager

> **Route:** `/tone-profiles`

**Key Elements:**

- **Grid Layout:** Responsive card grid (3 columns on xl, 2 on md, 1 on sm)
- **Profile Card:** Name (heading), description (body text), color badge matching tone, hover lift effect
- **Card Actions:** Edit (pencil icon), Duplicate (copy icon), Delete (trash icon, danger color on hover)
- **Create Card:** Dashed border card with `+` icon and "Create New Profile" text
- **Empty State:** Illustration with "No custom profiles yet" message

### Screen 6: Tone Profile Editor (Modal)

> **Trigger:** Click "Edit" on a profile card or "Create New Profile."

**Key Elements:**

| Field | Type | Details |
|-------|------|---------|
| Name | Text input | Profile display name |
| Description | Text input | Brief description of the tone |
| System Prompt | Textarea (large) | `JetBrains Mono` font, syntax-highlighted, 10+ rows |
| Temperature | Slider | Range 0.0–2.0, step 0.1, live value display |
| Top-P | Slider | Range 0.0–1.0, step 0.05, live value display |
| Max Tokens | Number input | Default 512, range 64–4096 |
| Custom Instructions | Textarea | Additional behavioral instructions |
| Content Filters | Toggle switches | Per-filter configuration (profanity, sensitivity, etc.) |
| Preview Pane | Read-only panel | Sample output using current settings |

### Screen 7: Settings Page

> **Route:** `/settings`

**Section Layout:**

| Section | Contents |
|---------|----------|
| **AI Model Configuration** | Provider selector (vLLM / Ollama dropdown), Base URL (text input), Model Name (text input), Connection Test button with status indicator (green checkmark / red X) |
| **Default Preferences** | Default tone profile (dropdown), Default suggestion count (number input, 1–10), Default auto-reply toggle |
| **Content Filters** | Global filter rules — toggle switches for each filter category, severity levels |
| **System Status** | Health indicators — API status badge, Database status badge, AI Model connectivity badge. Each shows green (healthy), amber (degraded), or red (down). |

### Screen 8: Conversation Settings (Drawer)

> **Trigger:** Click `···` menu on the conversation header.

**Key Elements:**

- **Animation:** Slides in from right edge, 360px width, overlays suggestion panel
- **Backdrop:** Semi-transparent dark overlay on remaining content
- **Sections:**
  - Current Goal (editable textarea with "Update" button)
  - Tone Profile selector (dropdown)
  - Auto-reply toggle
  - Content Filter overrides (toggle switches)
  - Export Conversation (button, exports as JSON or plain text)
  - Archive Conversation (secondary button)
  - Delete Conversation (danger button with confirmation dialog)

### Screen 9: Loading / Generating State

> **Context:** Displayed in the suggestion panel during AI generation.

```
┌───────────────────┐
│  Tone: [Prof ▼]   │
│  ─────────────────│
│  Goal: [...]      │
│  ─────────────────│
│                   │
│  ┌───────────────┐│
│  │ ░░░░░░░░░░░░░ ││  ← skeleton shimmer
│  │ ░░░░░░░░░     ││
│  │ ░░░░░ ░░░░░░  ││
│  └───────────────┘│
│                   │
│  ┌───────────────┐│
│  │ ░░░░░░░░░░░   ││
│  │ ░░░░░░░       ││
│  │ ░░░░░░░░░░    ││
│  └───────────────┘│
│                   │
│  Generating...●●● │
│                   │
│  Analyzing → [██░]│
│  Generating       │
│  Ranking          │
└───────────────────┘
```

**Key Elements:**

- **Skeleton Placeholders:** Card-shaped shimmer blocks in suggestion panel matching suggestion card dimensions
- **Shimmer Animation:** Left-to-right gradient sweep (`@keyframes shimmer`), 1.5s infinite loop
- **Status Text:** "Generating suggestions..." with pulsing dot animation (3 dots, sequential opacity)
- **Multi-step Progress:** When applicable, shows pipeline stages: Analyzing → Generating → Ranking, with the active step highlighted

### Screen 10: Mobile View

> **Breakpoint:** `<768px`

```
┌─────────────────────┐
│  ChatAssistance   ☰  │
│─────────────────────│
│                     │
│  (Active panel      │
│   content fills     │
│   full viewport)    │
│                     │
│                     │
│                     │
│                     │
│                     │
│─────────────────────│
│  💬    📝    ✨    │
│ Chats  Chat  Suggest│
└─────────────────────┘
        ⊕  ← FAB
```

**Key Elements:**

- **Navigation:** Bottom tab bar with three tabs — Conversations, Chat, Suggestions
- **Layout:** Single panel fills the viewport; panels stack vertically
- **Gestures:** Horizontal swipe to navigate between panels (left/right)
- **FAB:** Floating action button (bottom-right, above tab bar) for "New Conversation"
- **Header:** Simplified app bar with title and hamburger menu

---

## 6. User Journey Maps

### Journey 1: First Message → Suggestion

> **Persona:** New user, first time opening the app.
> **Goal:** Get a helpful reply suggestion for an incoming message.

| Step | Action | UI Response | Emotional State |
|------|--------|-------------|-----------------|
| 1 | User opens the app | Empty state with welcome illustration and "Start your first conversation" CTA | Curious, slightly uncertain |
| 2 | Clicks "New Conversation" | Glass-morphism modal slides in with form fields | Engaged |
| 3 | Fills title, sets goal, selects tone "Professional" | Tone pill highlights in blue; form validates in real-time | Focused, building confidence |
| 4 | Clicks "Create Conversation" | Modal closes; new conversation appears in sidebar (active); empty chat window with instructional placeholder | Anticipation |
| 5 | Types/pastes incoming message and clicks "Generate Replies" | Message appears as incoming bubble (left); suggestion panel shows shimmer loading state | Expectation |
| 6 | Suggestions stream in (3-5 ranked options) | Cards animate in sequentially; score bars fill progressively | Impressed, empowered |
| 7 | Reads suggestions, clicks "Copy" on preferred option | Button changes to "Copied! ✓" (green) for 2 seconds; toast slides in from top-right | Satisfied, confident |

### Journey 2: Screenshot OCR Flow

> **Persona:** User who wants to import a conversation from a messaging app screenshot.
> **Goal:** Extract messages from an image and get AI suggestions.

| Step | Action | UI Response | Emotional State |
|------|--------|-------------|-----------------|
| 1 | Clicks camera icon in message input bar | Drop zone expands with dashed border and upload instructions | Ready |
| 2 | Drags screenshot onto drop zone | Border turns indigo; icon animates; "Drop to upload" text appears | Smooth, effortless |
| 3 | Drops file | Progress bar appears showing OCR processing percentage | Patience, curiosity |
| 4 | OCR completes | Parsed messages appear as preview bubbles (left/right aligned by detected role) | Impressed by accuracy |
| 5 | Reviews parsed text; clicks a bubble to correct minor OCR error | Inline edit mode activates for that bubble | In control |
| 6 | Clicks "Confirm" | Messages are added to conversation thread; suggestion panel begins generating | Satisfied |
| 7 | AI generates contextual suggestions based on full parsed thread | Suggestion cards appear with score bars | Empowered |

### Journey 3: Goal-Directed Conversation

> **Persona:** Power user managing a multi-exchange negotiation.
> **Goal:** Steer a conversation toward a specific outcome over multiple messages.

| Step | Action | UI Response | Emotional State |
|------|--------|-------------|-----------------|
| 1 | Sets goal: "Close the consulting deal by next week" | Goal appears in suggestion panel; goal-alignment scoring activates | Strategic, focused |
| 2 | Adds first incoming message | Message appears; AI factors goal into suggestion generation | Intentional |
| 3 | Reviews suggestions — top option has 85% goal alignment | Goal-alignment bar prominently displayed; high-scoring suggestions ranked first | Confident in AI guidance |
| 4 | Copies and sends reply; adds next incoming message | Conversation builds; context grows; AI uses full thread history | Engaged in the process |
| 5 | Over multiple exchanges, suggestions progressively incorporate closing language | Score bars show increasing goal alignment; suggestion text naturally steers toward deal closure | Trust in the system grows |
| 6 | Final reply suggestion directly addresses timeline and commitment | Top suggestion: "I'm excited to move forward — let's finalize the details this Thursday. I'll send over the contract." | Mission accomplished |

---

## 7. Component Strategy

### 7.1 Atomic Components (Design Primitives)

| Component | Variants | Sizes | Key Props |
|-----------|----------|-------|-----------|
| **Button** | `primary`, `secondary`, `ghost`, `danger` | `sm` (28px), `md` (36px), `lg` (44px) | `label`, `icon`, `loading`, `disabled` |
| **Input** | `text`, `textarea` | — | `label`, `placeholder`, `error`, `helperText` |
| **Badge / Pill** | `filled`, `outlined` | `sm`, `md` | `label`, `color`, `icon` |
| **Toggle Switch** | `default`, `labeled` | `sm`, `md` | `checked`, `label`, `disabled` |
| **Slider** | `continuous`, `stepped` | — | `min`, `max`, `step`, `value`, `label`, `showValue` |
| **Tooltip** | `top`, `bottom`, `left`, `right` | — | `content`, `delay` |
| **Avatar / Icon Circle** | `image`, `initials`, `icon` | `sm` (24px), `md` (32px), `lg` (40px) | `src`, `name`, `fallbackIcon` |

### 7.2 Molecular Components (Composed Elements)

#### MessageBubble

```
Props: content, timestamp, role ('incoming' | 'outgoing'), sentimentBadge?, isEditable?

┌─────────────────────┐
│  Message content     │
│  goes here and can   │
│  span multiple lines │
│───────────────────── │
│  10:42 AM  😊 Happy  │
└─────────────────────┘
```

- **Incoming:** Left-aligned, `bg-card` (#334155) background, `radius-lg`
- **Outgoing:** Right-aligned, `accent-primary` (#6366F1) background, `radius-lg`
- **Timestamp:** Bottom-right, `caption` typography, `text-muted` color
- **Sentiment Badge:** Optional, small pill indicating detected sentiment

#### SuggestionCard

```
Props: replyText, toneScore, goalScore, onCopy, onEdit, onRate

┌────────────────────────────┐
│  "I'd love to schedule a   │
│  call this Thursday to      │
│  finalize the details."     │
│                             │
│  Tone Match   ████████░░ 82%│
│  Goal Align   ████████░░ 79%│
│                             │
│  [Copy] [Edit]    👍 👎    │
└────────────────────────────┘
```

- **Reply Text:** `body` typography, `text-primary` color
- **Score Bars:** Horizontal bar with label, percentage fill, numeric value
- **Hover State:** Card lifts with `shadow-elevated`, subtle indigo glow (`shadow-glow`)
- **Actions:** Copy (secondary button), Edit (ghost button), Thumbs up/down (icon buttons)

#### ConversationCard

```
Props: title, preview, toneBadge, timestamp, isActive, unreadCount?

┌────────────────────────────┐
│ ▎ Alice Johnson            │
│ ▎ Let me check my cal...   │
│ ▎ 🔵 Professional    2m ago│
└────────────────────────────┘
```

- **Active State:** Indigo left border (3px), `bg-card` background
- **Inactive State:** No border, transparent background, hover shows `bg-card`
- **Tone Badge:** Colored pill matching tone color from palette
- **Unread Indicator:** Small indigo dot on the right edge

#### ToneSelector

```
Props: tones[], selectedTone, onSelect

[ Professional ] [ Casual ] [ Flirty ] [ Persuasive ] ...
     ↑ active
```

- Horizontal scrollable row of colored pills
- Active pill: filled background with white text
- Inactive pill: outlined, `text-secondary` color

#### GoalInput

```
Props: value, onSet, placeholder

┌──────────────────────────┐
│  Close the consulting    │
│  deal by next week       │
│──────────────────────────│
│                    [Set] │
└──────────────────────────┘
```

- Textarea with "Set" action button
- Shows current goal in read-only mode; click to edit

#### ScoreBar

```
Props: label, value (0-100), color?

Tone Match   ████████░░ 82%
```

- Label (`small` typography), horizontal bar (8px height, `radius-full`), percentage value
- Bar fill color derives from score: ≥80 green, 60-79 amber, <60 red

### 7.3 Organism Components (Complex Assemblies)

#### ChatWindow

- Scrollable container of `MessageBubble` components
- Auto-scrolls to latest message on new additions
- **Empty State:** Centered illustration with "Start by adding a message" text
- **Scroll:** Custom styled scrollbar (thin, `bg-card` track, `text-muted` thumb)

#### SuggestionPanel

- Fixed 360px width, collapsible via toggle button in header
- **Sections (top to bottom):**
  1. Panel header with "Suggestions" title and collapse toggle
  2. `ToneSelector` (horizontal pills)
  3. `GoalInput` (textarea)
  4. Auto-reply toggle switch
  5. Divider
  6. Vertical list of `SuggestionCard` components
- **Collapsed State:** 48px width with expand icon; chat window fills freed space

#### Sidebar

- Fixed 280px width
- **Sections (top to bottom):**
  1. App logo / title
  2. Search input (with magnifying glass icon)
  3. "New Chat" button (full width, primary)
  4. Scrollable list of `ConversationCard` components
  5. Settings link (bottom, fixed position)

#### MessageInput

- Full-width bar at bottom of chat window
- Text input (flexible width), screenshot button (camera icon, ghost button), "Generate" button (primary, right side)
- **States:** Default, focused (indigo border), generating (button shows spinner)

#### ToneProfileEditor

- Modal form containing all tone profile fields
- Two-column layout on desktop (fields left, preview right)
- Responsive to single column on smaller viewports

### 7.4 Page Templates

| Template | Structure | Used By |
|----------|-----------|---------|
| **DashboardPage** | 3-panel `AppShell` (Sidebar + ChatWindow + SuggestionPanel) | Main view (`/`) |
| **SettingsPage** | Single-column with grouped sections, max-width 720px | Settings (`/settings`) |
| **ToneProfilesPage** | Card grid with modal editor overlay | Tone profiles (`/tone-profiles`) |

---

## 8. Interaction Patterns

### Micro-interactions

| Interaction | Behavior | Timing |
|-------------|----------|--------|
| **Card Hover** | Suggestion cards translate Y -2px with `shadow-elevated` and subtle `shadow-glow` | `transition-fast` (150ms) |
| **Active Selection** | Active conversation in sidebar shows indigo left border (3px) and `bg-card` background | `transition-fast` (150ms) |
| **Loading / Skeleton** | Shimmer effect (left-to-right gradient sweep) on placeholder cards in suggestion panel | 1.5s infinite loop |
| **Streaming Text** | Suggestions appear token-by-token (typewriter effect) as they are generated by the AI | Real-time, ~30 tokens/sec |
| **Copy Confirmation** | Button text changes from "Copy" to "Copied! ✓" with green color; reverts after 2 seconds | 2s auto-revert |
| **Drag-and-Drop** | Upload zone border changes from `text-muted` dashed to `accent-primary` dashed when file is dragged over | `transition-fast` (150ms) |
| **Toast Notification** | Slides in from top-right corner; auto-dismisses after 3 seconds; manual dismiss via X button | 300ms slide-in, 3s display |
| **Modal Open/Close** | Glass-morphism backdrop fades in; modal scales from 95% to 100% with spring easing | `transition-spring` (400ms) |
| **Panel Collapse** | Smooth width transition from 360px to 48px; content cross-fades; toggle icon rotates | `transition-slow` (300ms) |

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + N` | New conversation |
| `Ctrl/Cmd + G` | Generate suggestions |
| `Ctrl/Cmd + 1/2/3` | Copy suggestion 1, 2, or 3 |
| `Ctrl/Cmd + K` | Focus search |
| `Ctrl/Cmd + ,` | Open settings |
| `Escape` | Close modal / drawer |
| `↑ / ↓` | Navigate conversation list |
| `Enter` | Open selected conversation |

---

## 9. Responsive Strategy

### Breakpoint Definitions

| Breakpoint | Range | Layout Mode | Columns |
|-----------|-------|-------------|---------|
| `xl` | ≥1280px | Full 3-panel layout | Sidebar (280px) + Chat (flex) + Suggestions (360px) |
| `lg` | 1024–1279px | 3-panel, compressed suggestion panel | Sidebar (280px) + Chat (flex) + Suggestions (300px) |
| `md` | 768–1023px | 2-panel with collapsible sidebar | Sidebar (overlay) + Chat (flex) + Suggestions (collapsed by default) |
| `sm` | <768px | Single panel with tab navigation | Full-width active panel + bottom tab bar |

### Layout Behavior by Breakpoint

#### ≥1280px (Desktop — Full)

- All three panels visible simultaneously
- Suggestion panel at full 360px width
- Sidebar always visible at 280px
- Optimal experience — all information visible at once

#### 768–1279px (Tablet / Small Desktop)

- Sidebar becomes collapsible (hamburger toggle in header)
- When sidebar is open, it overlays as a left drawer with backdrop
- Suggestion panel collapses to icon strip (48px) by default; expandable on click
- Chat window takes maximum available width

#### <768px (Mobile)

- Bottom tab navigation replaces sidebar
- Three tabs: **Conversations** (list view), **Chat** (message thread), **Suggestions** (suggestion panel)
- Each tab renders its panel full-width and full-height
- Swipe left/right gestures to navigate between adjacent tabs
- Floating Action Button (FAB) for "New Conversation" positioned above tab bar
- Header simplifies to app title + overflow menu

### Responsive Component Adaptations

| Component | Desktop | Tablet | Mobile |
|-----------|---------|--------|--------|
| Sidebar | Fixed 280px column | Overlay drawer | Conversations tab |
| Chat Window | Flexible center column | Full width (minus collapsed suggestion) | Chat tab, full width |
| Suggestion Panel | Fixed 360px column | Collapsed 48px icon strip | Suggestions tab, full width |
| Modals | Centered, max-width 520px | Centered, max-width 480px | Full-screen sheet (slides up from bottom) |
| Tone Selector | Horizontal scroll | Horizontal scroll | Wrapping grid |
| Settings Page | 720px centered column | Full width with padding | Full width, minimal padding |

---

## 10. Accessibility

### Compliance Target

**WCAG 2.1 Level AA** — all interactive elements, content, and workflows must meet AA criteria.

### Color & Contrast

| Pair | Foreground | Background | Ratio | Status |
|------|-----------|-----------|-------|--------|
| Primary text on bg-primary | `#F8FAFC` | `#0F172A` | **15.4:1** | ✅ AAA |
| Secondary text on bg-primary | `#94A3B8` | `#0F172A` | **6.2:1** | ✅ AA |
| Muted text on bg-surface | `#64748B` | `#1E293B` | **4.6:1** | ✅ AA |
| Primary text on accent-primary | `#F8FAFC` | `#6366F1` | **5.1:1** | ✅ AA |
| Accent-primary on bg-primary | `#6366F1` | `#0F172A` | **3.0:1** | ✅ AA (large text / UI components) |

### Keyboard Navigation

- All interactive elements are reachable via `Tab` / `Shift+Tab`
- Focus order follows logical reading order: Sidebar → Chat → Suggestions
- Custom components (sliders, toggles, cards) implement proper `role` and `tabindex`
- Focus trap is active when modals and drawers are open
- `Escape` closes any overlay (modal, drawer, dropdown)

### ARIA Implementation

| Component | ARIA Attributes |
|-----------|----------------|
| Sidebar | `role="navigation"`, `aria-label="Conversation list"` |
| Chat Window | `role="log"`, `aria-live="polite"`, `aria-label="Message history"` |
| Message Bubbles | `role="article"`, `aria-label="[Role] message at [timestamp]"` |
| Suggestion Cards | `role="article"`, `aria-label="Suggestion [N]: [preview text]"` |
| Score Bars | `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"` |
| Modals | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` |
| Toast Notifications | `role="alert"`, `aria-live="assertive"` |
| Toggle Switches | `role="switch"`, `aria-checked` |
| Sliders | `role="slider"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-label` |

### Focus Indicators

- **Default:** 2px solid `accent-primary` (#6366F1) outline with 2px offset
- **High Contrast Mode:** 3px solid white outline
- **Never suppressed:** `:focus-visible` is always styled; `:focus:not(:focus-visible)` removes outline only for mouse clicks

### Screen Reader Considerations

- Suggestion cards announce: rank, preview text, tone score, goal score
- Loading states announce: "Generating suggestions, please wait"
- Copy action announces: "Suggestion copied to clipboard"
- New messages in chat announce via `aria-live="polite"` region
- Panel collapse/expand announces state change

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

- Shimmer animations are replaced with static skeleton placeholders
- Typewriter streaming effect becomes instant text display
- Modal transitions become instant show/hide
- Toast notifications appear without slide animation

### Additional Accessibility Features

- **Text Resizing:** UI remains functional at up to 200% browser zoom
- **Touch Targets:** All interactive elements meet 44×44px minimum touch target on mobile
- **Error States:** Form errors are announced by screen readers and indicated with both color and icon (not color alone)
- **Link Purpose:** All links and buttons have descriptive text or `aria-label`

---

*This UX Design Specification documents the existing ChatAssistance interface as built. It serves as the source of truth for the design system, component architecture, interaction patterns, and accessibility requirements.*
