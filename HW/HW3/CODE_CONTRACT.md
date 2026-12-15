# Code Contract Reference - HW3

| Contract item | Where implemented |
| :--- | :--- |
| Token guard (`verifyFirebaseToken`, Bearer check, `verifyIdToken`, `401` without leaking `err.message`) | Pending (`server/middleware/verifyFirebaseToken.js`) |
| Room whitelist (`ROOMS = ['appeal-hub', 'hen-ho']`, `400` on unknown room) | Pending (`server/rooms.js`, `server/models/Message.js`, `server/app.js`) |
| Server-derived identity (`senderUid` and `senderName` strictly from `req.user`) | Pending (`server/app.js`) |
| Public health check (`GET /health` -> `200` without auth) | Pending (`server/app.js`) |
| Per-room MongoDB Change Streams with reconnect recovery and Pusher fanout (excluding `senderUid`) | Pending (`server/changeStream.js`) |
| Leak-free `useRealtimeRoom` hook (`[roomId, dispatch]` deps, `unbind_all`, `unsubscribe`, `disconnect`) | Pending (`app/src/hooks/useRealtimeRoom.js`) |
| Firebase v10 modular auth (`initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`, `onAuthStateChanged`) | Pending (`app/src/lib/firebase.js`) |
| Split-context chat state (`SET_USER`, `SET_ROOM`, `SET_HISTORY`, deduplicating `APPEND_MESSAGE`) | Pending (`app/src/context/chatReducer.js`, `chatContext.js`, `ChatProvider.jsx`) |
| Container-query drawer (`@container chatWorkspace (max-width: 600px)`, `aria-expanded` on button, `data-open` on drawer, `Escape` focus return) | Pending (`app/src/components/ChatWorkspace.jsx`, `RoomList.jsx`, `App.css`) |
| WCAG 2.0 AA & lab usability (`role="log"`, `aria-live="polite"`, `>= 4.5:1` contrast, `:focus-visible`, `44px` buttons) | Pending (`app/src/index.css`, `app/src/App.css`, `ChatWorkspace.jsx`) |
| Secrets hygiene (`.env.example` templates, zero `.env`/`serviceAccount*.json` in Git) | Pending (`HW3/.gitignore`, `server/.env.example`, `app/.env.example`) |
| Deployment & cold-start documentation (Atlas, Render/Vercel, CORS, Firebase Authorized domains) | Pending (`HW3/DEPLOYMENT.md`, `HW3/README.md`) |
