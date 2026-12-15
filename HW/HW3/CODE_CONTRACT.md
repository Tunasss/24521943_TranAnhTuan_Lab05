# Code Contract Reference - HW3

| Contract item | Where implemented |
| :--- | :--- |
| Token guard (`verifyFirebaseToken`, Bearer check, `verifyIdToken`, `401` without leaking `err.message`) | `HW/HW3/server/middleware/verifyFirebaseToken.js` (`createVerifyFirebaseToken`), tested in `HW/HW3/server/server.test.js` |
| Room whitelist (`ROOMS = ['appeal-hub', 'hen-ho']`, `400` on unknown room) | `HW/HW3/server/rooms.js`, `HW/HW3/server/models/Message.js`, `HW/HW3/server/app.js` |
| Server-derived identity (`senderUid` and `senderName` strictly from `req.user`) | `HW/HW3/server/app.js` (`POST /api/messages`), tested in `HW/HW3/server/server.test.js` |
| Public health check (`GET /health` -> `200` without auth) | `HW/HW3/server/app.js` |
| Per-room MongoDB Change Streams with reconnect recovery and Pusher fanout (excluding `senderUid`) | `HW/HW3/server/changeStream.js` (`startPerRoomChangeStreams`, `buildBroadcastPayload`), `HW/HW3/server/server.test.js` |
| Leak-free `useRealtimeRoom` hook (`[roomId, dispatch]` deps, `unbind_all`, `unsubscribe`, `disconnect`) | `HW/HW3/app/src/hooks/useRealtimeRoom.js`, tested in `HW/HW3/app/src/hw3.test.jsx` |
| Firebase v10 modular auth (`initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`, `onAuthStateChanged`) | `HW/HW3/app/src/lib/firebase.js` |
| Split-context chat state (`SET_USER`, `SET_ROOM`, `SET_HISTORY`, deduplicating `APPEND_MESSAGE`) | `HW/HW3/app/src/context/chatReducer.js`, `chatContext.js`, `ChatProvider.jsx` |
| Abortable history loader and accessible text-only message form | `HW/HW3/app/src/hooks/useRoomHistory.js`, `MessageList.jsx`, `MessageForm.jsx` |
| Container-query drawer (`@container chatWorkspace (max-width: 600px)`, `aria-expanded` on button, `data-open` on drawer, `Escape` focus return) | `HW/HW3/app/src/components/ChatWorkspace.jsx`, `RoomList.jsx`, `App.css`, `hw3.test.jsx` |
| WCAG 2.0 AA & lab usability (`role="log"`, `aria-live="polite"`, `>= 4.5:1` contrast, `:focus-visible`, `44px` buttons) | `HW/HW3/app/src/index.css`, `HW/HW3/app/src/App.css`, `MessageList.jsx` |
| Secrets hygiene (`.env.example` templates, zero `.env`/`serviceAccount*.json` in Git) | `HW/HW3/.gitignore`, `HW/HW3/server/.env.example`, `HW/HW3/app/.env.example` |
| Deployment & cold-start documentation (Atlas, Render/Vercel, CORS, Firebase Authorized domains) | `HW/HW3/DEPLOYMENT.md`, `HW/HW3/README.md` |
