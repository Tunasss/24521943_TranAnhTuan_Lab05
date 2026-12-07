# Task Decomposition (WBS) - Ex3: Real-Time Streams, Firebase v10 Auth, and WebMCP Consent

This work breakdown structure maps Lab 05 Slides 13 to 17, 26, 27, 31, and 32 to atomic deliverables for Exercise 3.

## 1. Setup

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1.1 | Author Ex3 project rules and WBS | `Ex/Ex3/project-rules.md`, `Ex/Ex3/TASK_DECOMPOSITION.md` | Rules follow 7-section contract; WBS maps Slides 13 to 16, 26, and 27 in plain English without color or emoji meaning | 1.3.1 Info and Relationships | Done |
| 1.2 | Scaffold client and server with `.env.example` files | `Ex/Ex3/app/`, `Ex/Ex3/server/`, `.env.example` files | Client installs `pusher-js`, `firebase`, and `lucide-react`; server installs `express@5`, `mongoose@8`, `cors`, `dotenv`, `pusher`, `firebase-admin`; zero real `.env` or service account files tracked | 3.1.1 Language of Page | Pending |

## 2. Implementation

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2.1 | Implement Message model, Firebase token guard, and Change Stream broadcast | `server/models/Message.js`, `server/middleware/verifyFirebaseToken.js`, `server/changeStream.js`, `server/routes/messages.js`, `server/app.js`, `server/server.js` | Missing or invalid token returns HTTP `401`; `POST /api/messages` derives `senderUid` from `req.user`; Change Stream broadcasts `'chat-message'` and recovers on `'error'` via `reconnectChangeStream` | 3.3.1 Error Identification | Pending |
| 2.2 | Implement Firebase v10+ modular authentication client | `app/src/lib/firebase.js` | Uses modular `initializeApp`, `getAuth`, `GoogleAuthProvider`, and `signInWithPopup` with zero Firebase v8 namespace imports | 4.1.2 Name, Role, Value | Pending |
| 2.3 | Implement Split Context chat reducer and leak-free `useRealtimeRoom` | `app/src/context/chatReducer.js`, `app/src/context/chatContext.js`, `app/src/context/ChatProvider.jsx`, `app/src/hooks/useRealtimeRoom.js` | `APPEND_MESSAGE` deduplicates by `_id`; `useRealtimeRoom` depends strictly on `[roomId, dispatch]` (no `messages`), binds `'chat-message'`, and runs `unbind_all`, `unsubscribe`, and `disconnect` on cleanup | 4.1.2 Name, Role, Value | Pending |
| 2.4 | Build accessible multi-room chat UI with `@container` drawer | `app/src/components/ChatWorkspace.jsx`, `app/src/styles/ChatWorkspace.css`, `app/src/App.jsx` | Message list uses `aria-live="polite"`; `@container` query toggles drawer at `600px` with `aria-expanded`; buttons are at least `44px` by `44px`; chat bubbles exceed `4.5:1` contrast | 1.4.3 Contrast (Minimum), 2.1.1 Keyboard, 4.1.2 Name, Role, Value | Pending |
| 2.5 | Register read-only WebMCP evidence search tool | `app/src/hooks/useEvidenceMcp.js` | Checks `'modelContext' in navigator`, registers `searchEvidenceClips` with `readOnlyHint: true`, and calls `unregisterTool('searchEvidenceClips')` on unmount | 4.1.2 Name, Role, Value | Pending |
| 2.6 | Register mutating WebMCP chat tool behind consent gate | `app/src/hooks/useWebMcpChatTools.js`, `app/src/lib/webmcpMock.js` | Registers `sendSupportMessage` with `readOnlyHint: false`, validates non-empty bounded inputs, awaits `client.requestUserInteraction(...)`, aborts on refusal with zero network requests, and unregisters on unmount | 3.3.4 Error Prevention | Pending |
| 2.7 | Publish machine-readable agent policies | `app/public/llms.txt`, `app/public/robots.txt` | Documents endpoints, rate limits, read-only vs mutating tool rules, and mandatory human consent policy | 2.4.4 Link Purpose (In Context) | Pending |

## 3. Test

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 3.1 | Verify single WebSocket reuse, HTTP 401 guard, Change Stream reconnect, consent gate, and secret hygiene | `server/server.test.js`, `app/src/ex3.test.jsx`, `Ex/Ex3/evidence/verification-summary.md` | 25 messages keep exactly 1 socket; room switch tears down previous socket; 401 on missing/bad token; consent refusal makes 0 fetch calls; `git ls-files` and `git log -p` show 0 leaked secrets; lint and build pass | 2.1.1 Keyboard, 4.1.2 Name, Role, Value | Pending |

## 4. Docs

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 4.1 | Complete Ex3 AI failure audit and mark WBS done | `Ex/Ex3/AI_FAILURE_AUDIT.md`, updated `Ex/Ex3/TASK_DECOMPOSITION.md` | Logs WebSocket reactive loop, Firebase v8 namespace, unguarded WebMCP mutation, and slide event-name mismatch with root causes and verified fixes | 1.3.1 Info and Relationships | Pending |
