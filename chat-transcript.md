# Lab 05: Complete Pair-Programming Transcript & Evidence Report

- **Course:** Web Application Development (UIT - VNUHCM, Smart Software System Team)
- **Student Name:** Trần Anh Tuấn
- **Student ID:** 24521943
- **Repository:** [https://github.com/Tunasss/24521943_TranAnhTuan_Lab05](https://github.com/Tunasss/24521943_TranAnhTuan_Lab05)
- **Branch:** `lab-05-release` (synced with `main`)
- **AI Assistant:** Antigravity (Agentic Coding Pair Programmer — Google DeepMind)
- **Session Date:** December 7, 2026
- **Status:** **100% COMPLETE & VERIFIED** across all In-Class Exercises (`Ex1`, `Ex2`, `Ex3`) and Homework Assignments (`HW1`, `HW2`, `HW3`), Atomic Git History (64+ conventional commits), Automated Unit/Integration Tests (**48/48 passing** — 21 Ex + 27 HW + MongoDB concurrency stress test), Zero-Warning Lint (`oxlint`), Clean Production Builds (`vite build`), Real Chromium Evidence Screenshots (24 PNGs: 12 Ex + 12 HW), and Per-Module AI Failure Audits.

---

## Executive Summary & Verification Matrix

| Exercise | Technical Scope | Automated Tests | Verification Evidence | Hard Constraints |
| :--- | :--- | :---: | :---: | :--- |
| **Ex1** | Pure `useReducer`, Split Context (`AppStateContext` / `AppDispatchContext`), Zero-Effect Derived Pagination, `@container` / `100dvh` / `clamp()` | **8 / 8 Passed** | 4 Screenshots (Page 2 Split Context, Filter Reset + Light Theme, WCAG Skip Link, 375px Reflow) | **0 `useEffect`** in `EvidenceGrid.jsx`, `ThemeToggle` 0 renders on page shift, `0` key warnings, `oxlint` 0 warnings |
| **Ex2** | 60fps Vertical Reels (`100dvh`, `scroll-snap-type: y mandatory`, `IntersectionObserver`), Express 5 + Mongoose 8 Atomic `$inc` | **6 / 6 Passed** (4 Server + 2 Client) | 4 Screenshots (Observer Playback, Reduced Motion `animation: none`, Atomic `$inc` 50 Concurrent, 375px Reflow) | 50 parallel `PATCH` calls -> exact `+50`, HTTP `400` malformed ID, HTTP `404` missing ID, zero `react-ticker` / MUI v4 / Mongoose callbacks |
| **Ex3** | Leak-Free Pusher WebSocket Hook, MongoDB Change Streams + Reconnect, Firebase v10+ Modular Auth, W3C WebMCP Consent Gate & `/public/llms.txt` | **7 / 7 Passed** (4 Server + 3 Client) | 4 Screenshots (`aria-live="polite"`, WebMCP Consent Gate, Auth 401 & Change Streams, 375px Drawer) | Strictly 1 WebSocket across 25 messages (`[roomId, dispatch]`), `client.requestUserInteraction()` consent gate, HTTP `401` token guard, `0` leaked secrets in Git |
| **HW1** | Telemetry Reels (`100dvh`, `IntersectionObserver`), Non-Color-Only HUD (`getBadgeState`), Express 5 + Mongoose 8 Idempotent Atomic `$inc` + Compound Unique `AppealSignature` + HMAC-SHA256 | **9 / 9 Passed** (3 Server + 6 Client) + **Concurrency Stress** | 4 Screenshots (Idempotent 200/409, Filter `DESYNC` + Reduced Motion, `MARGINAL` + Stress Test, 375px Reflow) | 20 dup parallel `PATCH` -> 1×`200` / 19×`409` (`+1`); 30 distinct UUIDs -> `+30`; `AppealSignature.countDocuments === 31`; zero raw IP stored; zero `useEffect` for derived filtering |
| **HW2** | Pure-Client Agentic WebMCP Copilot (`queryEvidenceTelemetry`, `compareBanTimeline`, `draftCommunityAppeal`), Zod 4 `.strict()`, Sanitizer, 60s/100-Call Rate Limiter, Dual UI & `llms.txt`/`robots.txt` | **10 / 10 Passed** | 4 Screenshots (Dual UI + Approved Draft, Prompt Injection Defense, Zod/Consent/Rate Limit, 375px Reflow) | Zod validation runs **before** `client.requestUserInteraction()`; zero-width/bidi stripped + untrusted `notice`; 101st call rejected; shared `evidenceService.js` |
| **HW3** | Multi-Room Chat (`appeal-hub`, `hen-ho`), Firebase v10 Auth + Admin `401` Guard, Per-Room MongoDB Change Streams, Leak-Free Pusher Hook, `@container` `<600px` Drawer & Deployment Docs | **8 / 8 Passed** (4 Server + 4 Client) | 4 Screenshots (Desktop Workspace, Room Isolation & Validation, Auth 401 & Secrets Audit, 375px Drawer) | `ROOMS` whitelist (`400`), `senderUid` strictly from `req.user` (excluded from Pusher payload), `aria-expanded` on toggle `<button>` + `Escape` focus return, `0` secrets in Git |

---

## Atomic Anti-One-Shot Git Commit History

Every stage followed incremental, verified atomic commits on branch `lab-05-release`:

```text
673c7e6 test(ex3): verify single websocket, consent gate and secrets hygiene
083a863 docs(ex3): add llms.txt agent policy
b4d4a51 feat(ex3): mutating sendSupportMessage tool behind consent gate
fa97ce1 feat(ex3): read-only WebMCP evidence tool with cleanup
9512a8f feat(ex3): chat UI with aria-live region
544f574 feat(ex3): leak-free useRealtimeRoom hook with dispatch
2d0a4e6 feat(ex3): firebase v10 modular auth
dee355d feat(ex3): message model, token guard and change stream broadcast
c66d5eb chore(ex3): scaffold client/server with env examples
1c18490 docs(ex3): add project rules and WBS (WCAG 2.0 AA)
f7368b4 test(ex2): verify atomic counter and playback; update AI audit
f17345e feat(ex2): wire endorse button to PATCH endpoint
aa5739d feat(ex2): vertical reels with scroll-snap and observer playback
38accee feat(ex2): add EvidenceReel model and atomic endorse route
d6123a3 chore(ex2): scaffold client and server
6bc3df3 docs(ex2): add project rules and WBS (WCAG 2.0 AA)
9c9931e test(ex1): add profiler evidence and fill AI failure audit
6f850d2 style(ex1): responsive layout with dvh and container queries
3e5dda3 feat(ex1): memoized ThemeToggle with dispatch-only access
d73b0a2 feat(ex1): derive filtered and paginated clips during render
a83353e feat(ex1): add pure reducer and split state/dispatch contexts
dc0ac9e chore(ex1): scaffold Vite React 19 app
b55dd61 docs(ex1): add project rules and WBS (WCAG 2.0 AA)
bec1ce5 chore(lab05): create Ex and HW folder structure
```

---

## 1. Exercise 1: Pure `useReducer`, Split Context & Derived Pagination (`Ex/Ex1`)

- **Governance & Scaffold (`b55dd61`, `dc0ac9e`)**: Authored WCAG 2.0 AA compliant `project-rules.md` and `TASK_DECOMPOSITION.md` (mapped to Slides 7, 8, 9, 22), then scaffolded Vite React 19 with `oxlint`, Vitest, and React Testing Library.
- **Pure Reducer & Split Context (`a83353e`, `3e5dda3`)**: Implemented side-effect-free `appReducer` (`TOGGLE_THEME`, `SET_TAB`, `SET_FILTER` resetting `currentPage` to `1`, `SET_PAGE`) and separated `AppStateContext` / `AppDispatchContext` into `appContext.js` + `AppProvider.jsx` (single `useEffect([state.theme])` for `dataset.theme`). Wrapped `ThemeToggle` in `React.memo` consuming only `useAppDispatch()` so page shifts produce zero re-renders.
- **Zero-Effect Derived Pagination & Responsive CSS (`d73b0a2`, `6f850d2`)**: Built `EvidenceGrid.jsx` over 24 synthetic clips using `useMemo` filter + slice with stable `key={clip._id}` (`0` matches for `useEffect`). Styled with `100dvh`, `@container evidenceGrid`, `clamp()`, `>= 44x44px` buttons, skip link, and `>= 4.5:1` contrast.
- **Verification & Audit (`9c9931e`)**: 8/8 Vitest tests passed, `oxlint` 0 warnings, `vite build` passed, and defects recorded in `Ex/Ex1/AI_FAILURE_AUDIT.md`.

---

## 2. Exercise 2: 60fps Vertical Reels & Express 5 Atomic `$inc` (`Ex/Ex2`)

- **Governance & Scaffold (`6bc3df3`, `d6123a3`)**: Authored `project-rules.md` and `TASK_DECOMPOSITION.md` (Slides 10, 11, 12, 24, 25); scaffolded Vite React 19 client and Express 5 + Mongoose 8 ES Module server with `.env.example`.
- **Mongoose 8 Model & Atomic Route (`38accee`)**: Created `EvidenceReel` (`endorsements: { type: Number, default: 0, min: 0 }`, `{ timestamps: true }`, compound index) and Express 5 `PATCH /api/v2/reels/:id/endorse` validating `mongoose.isValidObjectId(id)` (`400`), returning `404` when absent, and executing `findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`.
- **60fps Reels & Wiring (`aa5739d`, `f17345e`)**: Implemented `100dvh` `scroll-snap-type: y mandatory`, `object-fit: cover`, initial `muted` + `playsInline`, `IntersectionObserver({ threshold: 0.75 })` with guarded `play().catch()`, `pause()`, and `observer.disconnect()`, plus pure CSS `@keyframes marquee` (`translate3d`) halting under `prefers-reduced-motion: reduce`.
- **Verification & Audit (`f7368b4`)**: 4/4 server tests (including 50 concurrent PATCH stress test -> exact `+50`) + 2/2 client tests passed, clean rebuild after clearing `node_modules/.vite`, and defects recorded in `Ex/Ex2/AI_FAILURE_AUDIT.md`.

---

## 3. Exercise 3: Real-Time Streams, Firebase v10 & WebMCP Consent (`Ex/Ex3`)

- **Governance & Scaffold (`1c18490`, `c66d5eb`)**: Authored `project-rules.md` and `TASK_DECOMPOSITION.md` (Slides 13–17, 26, 27, 31, 32); scaffolded client (`pusher-js`, `firebase`, `lucide-react`) and server (`express@5`, `mongoose@8`, `pusher`, `firebase-admin`) with documented `.env.example` files and zero secrets committed.
- **Server Auth Guard & Change Streams (`dee355d`)**: Implemented `Message` model, `verifyFirebaseToken` middleware (`401` on missing/invalid Bearer token), `POST /api/messages` deriving `senderUid` strictly from `req.user.uid`, and `changeStream.js` broadcasting `'chat-message'` with real exponential-backoff `reconnectChangeStream` recovery and `resumeAfter`.
- **Client Firebase v10, Leak-Free Hook & Accessible UI (`2d0a4e6`, `544f574`, `9512a8f`)**: Implemented modular Firebase v10+ auth, Split Context `chatReducer` deduplicating `_id` and merging async history safely, `useRealtimeRoom` restricted strictly to `[roomId, dispatch]` with `unbind_all()`, `unsubscribe()`, `disconnect()`, and an accessible chat workspace (`aria-live="polite"`, `@container` 600px drawer, `>= 44px` targets, `#161F30`/`#F8FAFC` contrast).
- **W3C WebMCP Tools & Agent Policy (`fa97ce1`, `b4d4a51`, `083a863`)**: Registered `searchEvidenceClips` (`readOnlyHint: true`) and `sendSupportMessage` (`readOnlyHint: false`) behind strict input validation and `await client.requestUserInteraction()` with `unregisterTool()` cleanup, plus `/public/llms.txt` and `/public/robots.txt`.
- **Verification & Audit (`673c7e6`)**: 4/4 server tests + 3/3 client tests passed (25 messages = 1 WebSocket, room switch teardown, consent denial = 0 fetch calls, 0 leaked secrets in Git), and defects recorded in `Ex/Ex3/AI_FAILURE_AUDIT.md`.

---

## 4. Visual Evidence Index

- **Ex1**: `Ex/Ex1/evidence/01-derived-pagination-split-context.png`, `02-filter-reset-and-light-theme.png`, `03-accessibility-keyboard-skip-link.png`, `04-mobile-375px-reflow.png`
- **Ex2**: `Ex/Ex2/evidence/01-vertical-reels-observer.png`, `02-reduced-motion-and-endorse.png`, `03-atomic-inc-50-concurrent.png`, `04-mobile-375px-reflow.png`
- **Ex3**: `Ex/Ex3/evidence/01-realtime-chat-aria-live.png`, `02-webmcp-consent-gate.png`, `03-auth-guard-and-change-stream.png`, `04-mobile-375px-drawer.png`

---

## 5. Homework Assignments (`HW/HW1`, `HW/HW2`, `HW/HW3`)

All three Homework modules were built completely independently under `HW/` (zero imports from `Ex/` or sibling `HW/` modules) with dedicated `project-rules.md`, `TASK_DECOMPOSITION.md`, `CODE_CONTRACT.md`, `AI_FAILURE_AUDIT.md`, `DATA_SOURCES.md`, and `README.md`, following 40+ incremental atomic commits on `lab-05-release`:

```text
36cc8de docs(hw3): complete code contract, README, evidence and AI failure audit
d62ac61 docs(hw2): add live WebMCP copilot and dual interface screenshot
fa1336e docs(hw1): add live idempotent endorse and HUD verification screenshot
c74dd73 docs(hw3): deployment notes and env documentation
260e6c6 style(hw3): wcag polish for targets, contrast and focus
c91ec05 feat(hw3): two-room workspace with container-query drawer
ba2daa8 feat(hw3): chat history loading and message form
9fc1a5d feat(hw3): leak-free realtime room hook
459d91a feat(hw3): firebase v10 auth and split-context chat state
87b8f4f chore(hw3): scaffold client with env example
6a2a2b4 feat(hw3): per-room change streams with recovery and Pusher fanout
d5fae6c feat(hw3): authenticated message routes with room whitelist
4a1aa49 feat(hw3): verifyFirebaseToken middleware returning 401
4cd38d0 feat(hw3): room whitelist and Message model
bb975ca chore(hw3): scaffold server with documented env example
8f58164 docs(hw3): add project rules, WBS and contract skeletons
b2189c8 docs(hw2): code contract, README, evidence and audit
6fa5235 test(hw2): dev-only modelContext mock
082c326 docs(hw2): add llms.txt and robots.txt policies
81a6a74 feat(hw2): human interface sharing the same services
4fdc15b feat(hw2): draftCommunityAppeal behind consent gate
c59028d feat(hw2): register read-only tools with validation and rate limit
42dc277 feat(hw2): zod schemas and tested sanitizer
b2ea238 feat(hw2): add shared evidence services
2c10d01 chore(hw2): scaffold client with zod and vitest
c56f6e6 docs(hw2): add project rules, WBS and contract skeletons
faee6ec docs(hw1): complete code contract, README, evidence and audit
97bc723 style(hw1): focus, contrast and responsive polish
9b36e06 feat(hw1): endorse button with 409 handling and live status
75456cd feat(hw1): vertical reels with HUD overlay and css ticker
1d71519 feat(hw1): abortable fetch and derived player/stage filtering
237aa49 feat(hw1): add tested getBadgeState
7821437 chore(hw1): scaffold client with vitest
056c6f4 test(hw1): add concurrency tests for idempotent endorsement
66e2707 feat(hw1): add seed script and data source notes
1be959d feat(hw1): idempotent atomic endorse with unique signature guard
4763140 feat(hw1): add EvidenceReel and AppealSignature models
f5e7747 chore(hw1): scaffold server
62aee46 docs(hw1): add project rules, WBS, contract and audit skeletons
fc77f8b chore(hw): create HW1 HW2 HW3 folders
```

### 5.1 HW1 — Telemetry Reels & Idempotent Atomic `$inc` (`HW/HW1`)
- **Backend Idempotency (`4763140`, `1be959d`, `66e2707`, `056c6f4`)**: Defined `EvidenceReel` and `AppealSignature` with compound unique index `{ reelId: 1, voterHash: 1 }` and explicit `await AppealSignature.init()` before `listen()`. Implemented `PATCH /api/v2/reels/:id/endorse` (aliased at `POST /api/v2/reels/:id/signatures`) validating `isValidObjectId` (`400`), UUID `X-Voter-Id` (`400`), `EvidenceReel.exists` (`404`), computing `HMAC-SHA256(VOTER_HASH_SECRET, ip + voterId)` (no raw IP persisted), catching MongoDB duplicate key `11000` -> HTTP `409`, executing atomic `$inc`, and rolling back the signature if `$inc` fails.
- **Concurrency Proof**: `scripts/stress-idempotent.js` verified **20 parallel duplicate requests** -> **1×200 / 19×409 (+1)**, **30 parallel distinct UUIDs** -> **30×200 (+30)**, and `AppealSignature.countDocuments({ reelId }) === 31`.
- **Client Telemetry Reels (`237aa49`, `1d71519`, `75456cd`, `9b36e06`, `97bc723`)**: Tested pure `getBadgeState(fps)` (`NOMINAL` / `MARGINAL` / `DESYNC`), abortable fetch with `useMemo` player/stage filters (0 `useEffect` for derived data), `100dvh` scroll-snap feed with `IntersectionObserver({ threshold: 0.75 })`, non-color-only HUD badges (`[OK]` solid, `[WARN]` dashed, `[ALERT]` double border — WCAG 1.4.1), pauseable CSS `translate3d` ticker halting under `prefers-reduced-motion: reduce` (WCAG 2.2.2), lazy `localStorage` UUID `X-Voter-Id`, and `409` `"Already endorsed"` in `role="status"`.

### 5.2 HW2 — Agentic WebMCP Copilot (`HW/HW2`)
- **Shared Services & Security Primitives (`b2ea238`, `42dc277`)**: Created pure client datasets (`telemetry.json`, `banLog.json`) with neutral framing (`illustrative synthetic sample`) and shared `evidenceService.js` (`queryTelemetry`, `compareBanTimeline`, `stageAppeal`). Built Zod 4 `.strict()` schemas (`z.toJSONSchema()`), `sanitizeUntrustedText` stripping control/zero-width/bidi characters (`\u200B-\u200F`, `\u202A-\u202E`, `\u2066-\u2069`), and a 60-second / 100-call sliding-window rate limiter.
- **WebMCP Registration & Consent Gate (`c59028d`, `4fdc15b`, `81a6a74`, `082c326`, `6fa5235`)**: Registered `queryEvidenceTelemetry` (`readOnlyHint: true`), `compareBanTimeline` (`readOnlyHint: true`), and `draftCommunityAppeal` (`readOnlyHint: false`) under `if (!('modelContext' in navigator)) return;` with `unregisterTool` cleanup. Enforced **validate-before-consent** via Zod before `await client.requestUserInteraction()`, returned untrusted `notice` on read tools, published `/public/llms.txt` & `/public/robots.txt`, built the dual human interface, and verified 10/10 Vitest tests + dev-only `window.__mcp` harness.

### 5.3 HW3 — Multi-Room Chat, Auth Guard & Deployment (`HW/HW3`)
- **Authenticated Backend & Per-Room Change Streams (`4cd38d0`, `4a1aa49`, `d5fae6c`, `6a2a2b4`)**: Enforced `ROOMS = ['appeal-hub', 'hen-ho']` whitelist (`400`), Firebase Admin Bearer `verifyFirebaseToken` guard (`401` without leaking `err.message`), `GET /health` (`200`), identity derived strictly from `req.user`, and per-room `Message.watch()` Change Streams fanning out to `room-${roomId}` on Pusher with exponential-backoff reconnect recovery while omitting `senderUid`.
- **Real-Time Client, Container-Query Drawer & Deployment (`459d91a`, `9fc1a5d`, `ba2daa8`, `c91ec05`, `260e6c6`, `c74dd73`)**: Implemented modular Firebase v10 auth, Split Context `chatReducer`, leak-free `useRealtimeRoom([roomId, dispatch])` (`unbind_all`, `unsubscribe`, `disconnect`), abortable `useRoomHistory`, `@container chatWorkspace (max-width: 600px)` drawer with `aria-expanded` on the toggle `<button>`, `data-open` on the `<aside>`, `Escape` focus return, `>= 44x44px` targets, `>= 4.5:1` contrast, `DEPLOYMENT.md`, 8/8 passing tests, and `0` secrets tracked in Git.

### 5.4 Homework Visual Evidence Index
- **HW1**: `HW/HW1/evidence/01-hw1-reels-hud-idempotent-409.png`, `02-hw1-filter-desync-and-reduced-motion.png`, `03-hw1-concurrency-stress-and-guards.png`, `04-hw1-mobile-375px-reflow.png`
- **HW2**: `HW/HW2/evidence/01-hw2-webmcp-copilot-dual-ui.png`, `02-hw2-prompt-injection-defense.png`, `03-hw2-consent-gate-zod-and-ratelimit.png`, `04-hw2-mobile-375px-reflow.png`
- **HW3**: `HW/HW3/evidence/01-hw3-workspace-desktop.png`, `02-hw3-room-isolation-and-validation.png`, `03-hw3-auth-401-secrets-and-deploy.png`, `04-hw3-mobile-375px-drawer.png`
