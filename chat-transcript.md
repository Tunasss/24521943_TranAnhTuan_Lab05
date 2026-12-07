# Lab 05: Complete Pair-Programming Transcript & Evidence Report

- **Course:** Web Application Development (UIT - VNUHCM, Smart Software System Team)
- **Student Name:** Trần Anh Tuấn
- **Student ID:** 24521943
- **Repository:** [https://github.com/Tunasss/24521943_TranAnhTuan_Lab05](https://github.com/Tunasss/24521943_TranAnhTuan_Lab05)
- **Branch:** `lab-05-release` (synced with `main`)
- **AI Assistant:** Antigravity (Agentic Coding Pair Programmer — Google DeepMind)
- **Session Date:** December 7, 2026
- **Status:** **100% COMPLETE & VERIFIED** across all In-Class Exercises (`Ex1`, `Ex2`, `Ex3`), Atomic Git History (24+ conventional commits), Automated Unit/Integration Tests (21/21 passing), Zero-Warning Lint (`oxlint`), Clean Production Builds (`vite build`), Real Chromium Evidence Screenshots (12 PNGs), and Per-Exercise AI Failure Audits.

---

## Executive Summary & Verification Matrix

| Exercise | Technical Scope | Automated Tests | Verification Evidence | Hard Constraints |
| :--- | :--- | :---: | :---: | :--- |
| **Ex1** | Pure `useReducer`, Split Context (`AppStateContext` / `AppDispatchContext`), Zero-Effect Derived Pagination, `@container` / `100dvh` / `clamp()` | **8 / 8 Passed** | 4 Screenshots (Page 2 Split Context, Filter Reset + Light Theme, WCAG Skip Link, 375px Reflow) | **0 `useEffect`** in `EvidenceGrid.jsx`, `ThemeToggle` 0 renders on page shift, `0` key warnings, `oxlint` 0 warnings |
| **Ex2** | 60fps Vertical Reels (`100dvh`, `scroll-snap-type: y mandatory`, `IntersectionObserver`), Express 5 + Mongoose 8 Atomic `$inc` | **6 / 6 Passed** (4 Server + 2 Client) | 4 Screenshots (Observer Playback, Reduced Motion `animation: none`, Atomic `$inc` 50 Concurrent, 375px Reflow) | 50 parallel `PATCH` calls -> exact `+50`, HTTP `400` malformed ID, HTTP `404` missing ID, zero `react-ticker` / MUI v4 / Mongoose callbacks |
| **Ex3** | Leak-Free Pusher WebSocket Hook, MongoDB Change Streams + Reconnect, Firebase v10+ Modular Auth, W3C WebMCP Consent Gate & `/public/llms.txt` | **7 / 7 Passed** (4 Server + 3 Client) | 4 Screenshots (`aria-live="polite"`, WebMCP Consent Gate, Auth 401 & Change Streams, 375px Drawer) | Strictly 1 WebSocket across 25 messages (`[roomId, dispatch]`), `client.requestUserInteraction()` consent gate, HTTP `401` token guard, `0` leaked secrets in Git |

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
