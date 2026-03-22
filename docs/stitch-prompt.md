# Stitch Design Prompt for ChatAssistance UI

Use the prompt below in Stitch to generate the complete UI design.

---

Design a modern, dark-themed AI conversation assistant web application called "ChatAssistance".

**LAYOUT:**
- 3-panel responsive layout:
  - **LEFT SIDEBAR (280px)**: Conversation list with search bar at top, "New Conversation" button (accent color, full width), settings gear icon at bottom. Each conversation card shows: title (bold), last message preview (truncated, gray), colored tone badge pill (e.g., "Professional" in blue, "Casual" in green), and relative timestamp. Active conversation has accent-colored left border and slightly brighter background.
  - **CENTER PANEL (flexible width)**: Chat window displaying message bubbles in a scrollable container. Incoming messages are left-aligned with rounded gray bubbles. Outgoing/selected replies are right-aligned with accent-colored bubbles. Each incoming message has a small sentiment indicator dot (green=positive, gray=neutral, red=negative). At the bottom: message input area with a text field (placeholder: "Paste incoming message..."), a camera/image upload icon button, and a prominent "Generate Replies" button (accent color).
  - **RIGHT PANEL (360px, collapsible with toggle)**: Suggestion panel. Top section has: tone selector as horizontal scrollable colored pills, an editable goal text area, and an auto-reply toggle switch. Below: 3-5 AI-generated reply suggestion cards stacked vertically. Each card shows: reply text (14px), a horizontal "Tone Match" progress bar, a horizontal "Goal Alignment" progress bar, a "Copy" icon button, an "Edit" icon button, and thumbs up/down feedback icons. Cards have hover lift effect.

**COLOR SCHEME:**
- Dark mode primary background: #0F172A (slate-900)
- Surface/panels: #1E293B (slate-800)
- Cards: #334155 (slate-700)
- Accent/Primary: #6366F1 (indigo-500)
- Accent hover: #818CF8 (indigo-400)
- Success/positive: #22C55E (green-500)
- Warning: #F59E0B (amber-500)
- Error/negative: #EF4444 (red-500)
- Text primary: #F8FAFC (slate-50)
- Text secondary: #94A3B8 (slate-400)
- Border: #475569 (slate-600)
- Input background: #1E293B with 1px border of #475569

**TONE BADGE COLORS:**
- Professional = #3B82F6 (blue)
- Casual = #22C55E (green)
- Flirty = #EC4899 (pink)
- Persuasive = #F59E0B (amber)
- Empathetic = #8B5CF6 (violet)
- Humorous = #EAB308 (yellow)
- Assertive = #EF4444 (red)
- Intellectual = #06B6D4 (cyan)
- Custom = #A855F7 (purple)

**SCREENS TO DESIGN (design each as a separate page/artboard):**

1. **Main Dashboard** — The 3-panel layout described above with sample data showing a conversation in progress. Show 3 incoming messages and 2 outgoing. Right panel shows 4 suggestion cards with varying scores.

2. **New Conversation Modal** — Centered modal (500px wide) with glass-morphism backdrop. Fields: Title text input, Goal text area (3 lines), Tone dropdown selector, Content Filter section with toggle switches for different categories. "Create" and "Cancel" buttons at bottom.

3. **Screenshot Upload State** — Center panel shows a dashed-border drag-and-drop zone replacing the chat area, with a large camera icon and "Drop screenshot here or click to upload" text. Below: a progress bar showing "Processing OCR..." and then the extracted text in an editable text area with "Confirm" and "Edit & Retry" buttons.

4. **Tone Profile Manager** — Full page replacing center+right panels. Grid of tone profile cards (2 columns). Each card shows: name, color badge, description excerpt, temperature value, edit and delete icons. "Create New Profile" card with plus icon.

5. **Tone Profile Editor Modal** — Modal with fields: Name input, Description textarea, System Prompt textarea (monospace font, larger, 6 lines), Temperature slider (0 to 2, step 0.1, showing current value), Top-P slider, Max Tokens input, Custom Instructions textarea (4 lines). Preview section showing a sample prompt output. Save and Cancel buttons.

6. **Settings Page** — Full page with sections: "AI Model" (dropdown for model selection, API status indicator with green/red dot), "Defaults" (default tone selector, default number of suggestions slider 1-5), "Content Filters" (section with explanation text and customizable toggle rules), "Data" (export conversations button, clear history button with confirmation).

7. **Mobile Layout (375px width)** — Bottom tab bar with 3 tabs: Conversations (list icon), Chat (message icon), Suggestions (sparkle icon). Show the chat view active with message bubbles full width and suggestions as a swipeable bottom sheet.

8. **Empty State** — Dashboard with no conversations. Center panel shows a friendly illustration placeholder and "Start your first conversation" call-to-action button.

9. **Loading State** — Right panel showing 3 skeleton cards with shimmer animation placeholders where suggestion text and score bars would be.

10. **AI Generating State** — Right panel where the first suggestion card is being streamed (show partial text with a blinking cursor), and remaining cards show skeleton loading state.

**TYPOGRAPHY:**
- Headings: Inter, semi-bold, 18-24px
- Body/Messages: Inter, regular, 14px
- UI labels: Inter, medium, 13px
- Code/Prompts: JetBrains Mono, regular, 13px
- Line height: 1.5 for body, 1.3 for headings

**INTERACTIONS & MICRO-ANIMATIONS:**
- Suggestion cards: hover lifts card 2px with subtle box-shadow glow in accent color
- Copy button: transforms to checkmark with "Copied!" tooltip for 2 seconds
- New suggestions: slide in from right with staggered 100ms delay
- Screenshot upload zone: border pulses accent color on drag-over
- Auto-reply toggle: smooth slide animation with color change
- Tone pills: selected pill has filled background, others are outlined
- Message input: subtle accent border glow on focus

**DESIGN STYLE:**
- Modern, clean, minimal inspired by Linear, Raycast, and Arc browser
- Consistent 8px spacing grid
- Border radius: 8px for cards, 12px for modals, 20px for pills/badges
- Subtle shadows: 0 1px 3px rgba(0,0,0,0.3) for cards
- Glass-morphism: backdrop-blur(16px) + semi-transparent bg for modals
- No gradients except subtle ones on primary CTA buttons
- Icons: Lucide icon set, 20px default size, stroke-width 1.5
