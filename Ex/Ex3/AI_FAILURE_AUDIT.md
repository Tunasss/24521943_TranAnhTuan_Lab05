# AI Failure Audit - Ex3: Real-Time Streams, Firebase v10 Auth, and WebMCP Consent

- **Student:** Tran Anh Tuan (ID: 24521943)
- **Exercise:** Lab 05 - Ex3 (Exercises 2.1, 2.2, 3.1, and 3.2, Sprint 3)
- **Compliance:** Plain English, structured headings, verifiable diffs

## Audit Entry 1: The Reactive Loop WebSocket Leak (Slide 29 Hallucination 01)

### Prompt Used

> Write a React hook that subscribes to a Pusher room channel and appends incoming messages to state.

### Broken AI or Legacy Code

```jsx
useEffect(() => {
  const pusher = new Pusher('hardcoded-live-key', { cluster: 'ap1' });
  const channel = pusher.subscribe(`room-${roomId}`);
  channel.bind('new-message', (data) => {
    setMessages([...messages, data]);
  });
}, [roomId, messages]); // Causes reconnect on every incoming message and leaks sockets
```

### Root Cause

1. Including `messages` in the `useEffect` dependency array forces the effect to re-run on every single incoming chat frame.
2. Without a return teardown calling `channel.unbind_all()`, `pusher.unsubscribe()`, and `pusher.disconnect()`, every message leaves an orphaned WebSocket open, causing exponential duplicate listeners and memory leaks.
3. Hardcoding the Pusher key violates secret-isolation hygiene.
4. Slide 26 used event name `'new-message'` while Slides 13 and 14 used `'chat-message'`, causing silent message drops if server and client diverge.

### Verified Manual Fix

Implemented `app/src/hooks/useRealtimeRoom.js` using `useChatDispatch()`, restricting the socket effect dependency array strictly to `[roomId, dispatch]`, reading `import.meta.env.VITE_PUSHER_KEY` and `VITE_PUSHER_CLUSTER`, unifying the event name to `'chat-message'` across server (`changeStream.js`) and client (`useRealtimeRoom.js`), and executing `channel.unbind_all()`, `pusher.unsubscribe(channelName)`, and `pusher.disconnect()` in cleanup. Verified in `app/src/ex3.test.jsx` across 25 incoming messages (exactly 1 socket instance) and room switching.

## Audit Entry 2: Deprecated Firebase v8 Namespaces (Slide 29 Hallucination 02)

### Prompt Used

> Set up Firebase Google Sign-In in React using the Firebase SDK.

### Broken AI or Legacy Code

```js
import firebase from 'firebase/app';
import 'firebase/auth';

firebase.initializeApp(config);
const auth = firebase.auth();
const provider = new firebase.auth.GoogleAuthProvider();
```

### Root Cause

Firebase v10+ removed the default namespace compatibility API in standard modular entrypoints. Importing `firebase.auth()` fails at runtime under Firebase v13 installed in this project and defeats tree-shaking.

### Verified Manual Fix

Implemented `app/src/lib/firebase.js` strictly with modular functional imports (`initializeApp`, `getApps` from `firebase/app`; `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`, `onAuthStateChanged` from `firebase/auth`) reading values exclusively from `import.meta.env.VITE_FIREBASE_*`.

## Audit Entry 3: Unguarded Autonomous WebMCP Mutation (Slide 29 Hallucination 05)

### Prompt Used

> Register a WebMCP tool named sendSupportMessage that posts a message to /api/messages.

### Broken AI or Legacy Code

```js
navigator.modelContext.registerTool({
  name: 'sendSupportMessage',
  readOnlyHint: false,
  execute: async ({ roomId, message }) => {
    return fetch('/api/messages', {
      method: 'POST',
      body: JSON.stringify({ roomId, text: message }),
    });
  },
});
```

### Root Cause

1. Executing a state-mutating network request directly without awaiting `client.requestUserInteraction()` allows prompt-injected browser agents to post unauthorized public messages silently.
2. Omitting input validation allows empty or oversized payloads, and omitting `unregisterTool('sendSupportMessage')` leaves stale tool registrations after unmount.

### Verified Manual Fix

Implemented `app/src/hooks/useWebMcpChatTools.js` with `validateSupportMessageInput`, mandatory `await client.requestUserInteraction(...)` prior to `fetch()`, throwing `'Action canceled by user'` with zero network requests upon refusal, and calling `navigator.modelContext.unregisterTool('sendSupportMessage')` on unmount. Verified both rejection and approval paths in `app/src/ex3.test.jsx`.

## Audit Entry 4: History Fetch Overwriting Live WebSocket Messages and React 19 Ref Render Write

### Prompt Used

> Load room history via fetch on roomId change and keep hook options in a ref inside useRealtimeRoom.

### Broken AI or Legacy Code

```js
// In chatReducer.js
case 'SET_MESSAGES':
  return { ...state, messages: action.payload }; // Wipes messages already pushed via Pusher

// In useRealtimeRoom.js
const optionsRef = useRef(options);
optionsRef.current = options; // Triggers React 19 oxlint react(refs) warning during render
```

### Root Cause

1. Replacing `state.messages` outright when the async `GET /api/messages/:roomId` resolves discards any real-time `'chat-message'` events that arrived before the HTTP response completed.
2. Mutating `.current` on a `useRef` during render violates React 19 Compiler / `oxlint` `react(refs)` rules.

### Verified Manual Fix

1. Updated `SET_MESSAGES` in `app/src/context/chatReducer.js` to merge fetched history with existing `state.messages` deduplicated by `_id`.
2. Moved `optionsRef.current` and `configRef.current` synchronization inside dedicated `useEffect` hooks in `useRealtimeRoom.js` and `useWebMcpChatTools.js`. Re-ran `npm run lint` (0 warnings, 0 errors) and `npm test` (all tests green).
