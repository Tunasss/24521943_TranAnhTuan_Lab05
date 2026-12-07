# Project Rules - Ex3: Real-Time Streams, Firebase v10 Auth, and WebMCP Consent

## 1. Purpose and Scope

This document defines the engineering standards, security boundaries, and AI collaboration rules for Exercise 3 of Web Application Development Lab 05 (`Ex/Ex3`).

Exercise 3 covers Lab 05 Exercises 2.1, 2.2, 3.1, and 3.2 (Sprint 3): a leak-free Pusher WebSocket chat hook, MongoDB Change Streams with reconnect recovery, Firebase v10+ modular Google authentication paired with Express 5 Bearer token middleware, and W3C WebMCP browser agent tools (`searchEvidenceClips` read-only and `sendSupportMessage` mutating behind an explicit human-in-the-loop consent gate) documented by `/public/llms.txt`.

## 2. Accessibility Target (WCAG 2.0 Level AA)

The application and all Markdown documentation in `Ex/Ex3` target WCAG 2.0 Level AA compliance:

- **1.3.1 Info and Relationships**: Use semantic landmarks (`<header>`, `<aside>`, `<main>`), sequential headings (`H1` to `H3`), and labeled form inputs.
- **1.4.3 Contrast (Minimum)**: Maintain at least `4.5:1` contrast ratio between text and chat bubble backgrounds (`#161F30` with `#F8FAFC` text).
- **2.1.1 Keyboard**: Support full keyboard access across room switching, mobile drawer toggling, message submission, and WebMCP test controls.
- **2.4.7 Focus Visible**: Apply a clear `:focus-visible` ring on all focusable controls.
- **4.1.2 Name, Role, Value**: Set `aria-expanded` on the responsive room drawer toggle, `aria-live="polite"` on the incoming message log, and minimum `44px` by `44px` touch targets on buttons.

## 3. What AI May Do

- Review `useRealtimeRoom` effect dependencies and cleanup teardown (`unbind_all`, `unsubscribe`, `disconnect`).
- Explain MongoDB Change Streams pipelines, error recovery backoff, and Pusher channel fanout.
- Verify Firebase v10+ modular imports (`initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`) and Express 5 Bearer token middleware.
- Suggest strict input validation schemas and human-in-the-loop consent checks for WebMCP tools.
- Draft `/public/llms.txt` agent policy documentation and `/public/robots.txt` directives.
- Write Vitest and Supertest tests verifying single WebSocket reuse, HTTP `401` token guards, Change Stream reconnection, and consent rejection behavior.

## 4. What AI Must Not Do

- Must not hardcode Pusher keys, Pusher secrets, Firebase credentials, or MongoDB URIs anywhere in source code.
- Must not write any mutating WebMCP tool (`readOnlyHint: false`) without awaiting `client.requestUserInteraction(...)` prior to executing network requests.
- Must not include `messages` in the `useEffect` dependency array of `useRealtimeRoom.js`.
- Must not import or generate legacy Firebase v8 namespaced calls (`firebase.initializeApp()`, `firebase.auth()`).
- Must not commit `.env` files or Firebase Admin service account JSON files to Git.
- Must not install deprecated React 9 packages (`styled-components` or `phosphor-react`).

## 5. Human Responsibilities and Verification

The student remains responsible for verifying every security and lifecycle contract before committing:

1. Verify `useRealtimeRoom` maintains exactly 1 WebSocket connection across 20+ messages and cleanly tears down the previous socket when changing `roomId`.
2. Verify `POST /api/messages` returns HTTP `401` without a valid Firebase Bearer token and derives `senderUid` exclusively from `req.user`.
3. Verify Change Stream `'error'` triggers `reconnectChangeStream` recovery and resumes broadcasting `'chat-message'` events.
4. Verify denying consent in `sendSupportMessage` throws an error and dispatches zero network requests.
5. Verify `git ls-files` contains zero `.env` or service account files and `git log -p` contains zero secret leaks.
6. Log all AI hallucinations and slide defects in [Ex3 AI Failure Audit](./AI_FAILURE_AUDIT.md).

## 6. Code Standards

- Use consistent event name `'chat-message'` across server Change Stream broadcast and client Pusher channel listener.
- Read client keys strictly from `import.meta.env.VITE_*` and server secrets strictly from `process.env`.
- Deduplicate incoming messages by `_id` inside `APPEND_MESSAGE` and render list items with `key={message._id}`.
- Guard WebMCP tool registration with `'modelContext' in navigator` and call `navigator.modelContext.unregisterTool(...)` in every effect cleanup.
- Use CSS `@container` queries (`max-width: 600px`) for the adaptive chat drawer and `lucide-react` for UI icons.

## 7. Commit and Audit Rules

- Commit each subsystem separately (`docs(ex3):`, `chore(ex3):`, `feat(ex3):`, `test(ex3):`).
- Maintain task status in [Ex3 Task Decomposition](./TASK_DECOMPOSITION.md).
- Record every AI hallucination and engineering fix in [Ex3 AI Failure Audit](./AI_FAILURE_AUDIT.md).
