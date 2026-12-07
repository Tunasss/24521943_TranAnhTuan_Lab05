# Task Decomposition (WBS) - Ex2: 60fps Vertical Reels and Express 5 Atomic $inc

This work breakdown structure maps Lab 05 Slides 10, 11, 12, 24, and 25 to atomic deliverables for Exercise 2.

## 1. Setup

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1.1 | Author Ex2 project rules and WBS | `Ex/Ex2/project-rules.md`, `Ex/Ex2/TASK_DECOMPOSITION.md` | Rules cover 7 required sections; WBS maps Slides 10, 11, 24, and 25 to testable outcomes in plain English | 1.3.1 Info and Relationships | Done |
| 1.2 | Scaffold React 19 client and Express 5 server | `Ex/Ex2/app/`, `Ex/Ex2/server/package.json`, `Ex/Ex2/server/.env.example` | Client uses Vite React 19; server uses Express 5, Mongoose 8, CORS, dotenv, and `"type": "module"`; `.env` is gitignored | 3.1.1 Language of Page | Pending |

## 2. Implementation

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2.1 | Create Mongoose 8 `EvidenceReel` model and seed script | `server/models/EvidenceReel.js`, `server/seed.js` | Numeric `endorsements` with `default: 0` and `min: 0`, `{ timestamps: true }`, compound index `{ createdAt: -1, endorsements: -1 }`, and 5 synthetic reels | 1.3.1 Info and Relationships | Pending |
| 2.2 | Implement Express 5 GET and atomic PATCH routes | `server/routes/reels.js`, `server/app.js`, `server/server.js` | Validates ObjectId (HTTP `400`), handles missing ID (HTTP `404`), and uses `findByIdAndUpdate` with `{ $inc: { endorsements: 1 } }` | 3.3.1 Error Identification | Pending |
| 2.3 | Build vertical scroll-snap Reels UI and IntersectionObserver | `app/src/components/ReelCard.jsx`, `app/src/styles/Reels.css` | `100dvh` container with `scroll-snap-type: y mandatory`, `object-fit: cover`, initial `muted` and `playsInline`, `IntersectionObserver({ threshold: 0.75 })` with guarded `play().catch()`, `pause()`, `disconnect()`, and CSS `translate3d` marquee with `prefers-reduced-motion` | 2.2.2 Pause, Stop, Hide, 4.1.2 Name, Role, Value | Pending |
| 2.4 | Wire frontend endorse button and AbortController fetch | `app/src/App.jsx`, `app/src/data/fallbackReels.js` | Fetches reels with `AbortController`, invokes `PATCH /api/v2/reels/:id/endorse`, and updates counter from server response | 4.1.2 Name, Role, Value | Pending |

## 3. Test

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 3.1 | Verify atomic concurrency, 400/404 handling, and playback controls | `server/reels.test.js`, `app/src/ex2.test.jsx`, `Ex/Ex2/evidence/verification-summary.md` | 50 parallel PATCH calls increment endorsements by exactly 50; invalid ID returns 400; missing ID returns 404; lint, tests, and clean Vite build pass | 2.1.1 Keyboard, 2.2.2 Pause, Stop, Hide | Pending |

## 4. Docs

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 4.1 | Complete Ex2 AI failure audit and finalize WBS | `Ex/Ex2/AI_FAILURE_AUDIT.md`, updated `Ex/Ex2/TASK_DECOMPOSITION.md` | Documents Mongoose callback error, dead UI libraries (`react-ticker`, MUI v4), and read-modify-save race condition with verified fixes | 1.3.1 Info and Relationships | Pending |
