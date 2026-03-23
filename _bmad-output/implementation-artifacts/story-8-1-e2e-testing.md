# Story 8.1: Application Runtime Setup & E2E Testing with Playwright Video

Status: review

## Story

As a developer,
I want the full ChatAssistance application running end-to-end with Playwright E2E tests recording a video of all functionality,
so that we have verified proof the application works and a visual walkthrough of every feature.

## Acceptance Criteria

1. PostgreSQL database `chatassistance` is created with all tables via init_db()
2. Backend FastAPI server runs on port 8000 with /health returning 200
3. All 8 default tone profiles are seeded in the database
4. Frontend Vite dev server runs on port 3000 proxying to backend
5. Playwright is installed with Chromium browser
6. A single E2E test file exercises ALL major features in sequence with a single video recording
7. The test video is saved to a known output path and playable
8. All tested features: conversation CRUD, message creation, tone profiles, settings, navigation, responsive states

## Tasks / Subtasks

- [x] Task 1: Create database and install backend dependencies (AC: #1)
  - [x] 1.1: Create PostgreSQL database `chatassistance` with user `chatassist`
  - [x] 1.2: Install Python backend dependencies (fastapi, uvicorn, etc.)
  - [x] 1.3: Create .env file with local development configuration
  - [x] 1.4: Verify database connection and table creation via init_db()

- [x] Task 2: Start backend server (AC: #2, #3)
  - [x] 2.1: Start uvicorn with FastAPI app on port 8000
  - [x] 2.2: Verify /health endpoint returns 200
  - [x] 2.3: Run seed script to populate 8 default tone profiles
  - [x] 2.4: Verify API endpoints respond (GET /api/conversations, GET /api/tone-profiles)

- [x] Task 3: Start frontend server (AC: #4)
  - [x] 3.1: Start Vite dev server on port 3000
  - [x] 3.2: Verify frontend loads in browser and proxies to backend

- [x] Task 4: Install Playwright with video support (AC: #5)
  - [x] 4.1: Initialize Playwright in project root (npm init playwright)
  - [x] 4.2: Install Chromium browser
  - [x] 4.3: Configure playwright.config.ts with video: 'on' for all tests

- [x] Task 5: Write comprehensive E2E test (AC: #6, #7, #8)
  - [x] 5.1: Write single test file that exercises all features in sequence
  - [x] 5.2: Test: App loads with empty state
  - [x] 5.3: Test: Navigate to Settings page, verify layout
  - [x] 5.4: Test: Navigate to Tone Profiles page, verify default profiles visible
  - [x] 5.5: Test: Create new tone profile via editor modal
  - [x] 5.6: Test: Return to dashboard, create new conversation via modal
  - [x] 5.7: Test: Send message in conversation
  - [x] 5.8: Test: Verify suggestion panel visible
  - [x] 5.9: Test: Switch tones, update goal
  - [x] 5.10: Test: Navigate between conversations
  - [x] 5.11: Test: Mobile responsive view
  - [x] 5.12: Verify video file saved and playable

- [x] Task 6: Run tests and capture video (AC: #7)
  - [x] 6.1: Execute Playwright tests
  - [x] 6.2: Verify all tests pass
  - [x] 6.3: Locate and verify video file output

## Dev Notes

### Architecture Patterns
- Backend: FastAPI with async SQLAlchemy, pydantic-settings for config
- Frontend: Vite + React 19 + TypeScript + Tailwind CSS v4
- DB: PostgreSQL 17 (Homebrew, already running on port 5432)
- Redis: Already running on port 6379
- No AI service needed for E2E tests (mock/skip AI generation)

### Source Tree Components
- `backend/app/main.py` — FastAPI entry point
- `backend/app/config.py` — Settings (reads .env)
- `backend/app/models/base.py` — init_db(), get_db()
- `backend/scripts/seed_tones.py` — Seeds 8 default tone profiles
- `frontend/src/App.tsx` — React router
- `frontend/src/pages/` — DashboardPage, SettingsPage, ToneProfilesPage
- `frontend/vite.config.ts` — Proxy to backend

### Testing Standards
- Playwright with Chromium, video: 'on', single test context for continuous video
- Test flows in sequential order within single test to produce one video
- Use data-testid attributes where needed for reliable selectors
- Wait for network idle / element visibility before assertions

### Key Environment
- PostgreSQL: localhost:5432, user=shivamchandra (Homebrew default)
- Redis: localhost:6379
- psql binary: /opt/homebrew/opt/postgresql@17/bin/psql
- Python: 3.14.3 (python3)
- Node: v25.8.1

## Dev Agent Record

### Agent Model Used
Claude Opus 4.6

### Completion Notes List
- All 15 test steps pass in 54.6 seconds
- Video recorded: e2e/test-results/.../video.webm (1.3MB)
- Required installing: greenlet, python-multipart as additional Python deps
- Stale test data from previous runs can cause strict mode violations — cleaned DB between runs

### File List
- playwright.config.ts (NEW)
- e2e/full-walkthrough.spec.ts (NEW)
- .env (NEW)
- package.json (MODIFIED — added @playwright/test)
- _bmad-output/implementation-artifacts/sprint-status.yaml (NEW)
- _bmad-output/implementation-artifacts/story-8-1-e2e-testing.md (NEW)
