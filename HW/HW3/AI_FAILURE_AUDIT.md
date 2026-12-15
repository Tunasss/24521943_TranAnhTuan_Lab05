# AI Failure Audit - HW3: Multi-Room Chat, Auth Guard and Deployment

- **Student:** Tran Anh Tuan (ID: 24521943)
- **Homework:** Lab 05 - HW3 (Slides 21 and 32)
- **Compliance:** Plain English, verifiable technical findings (15% grade weight)

## Audit Entry 1: Slide 32 ARIA Violation — Placing `aria-expanded` on the Drawer Instead of the Toggle Button

### Prompt
> Review Lab 05 Slide 32 responsive drawer markup for WCAG 2.0 AA (4.1.2 Name, Role, Value) compliance before building `ChatWorkspace.jsx`.

### Faulty output
```jsx
// Slide 32 places aria-expanded directly on the <aside> drawer container
<aside className="room-drawer" aria-expanded={drawerOpen}>
  <RoomList />
</aside>
```

### Root cause
According to WAI-ARIA 1.2 and WCAG 4.1.2, `aria-expanded` is only valid on the controlling interactive trigger (such as the Rooms `<button>`), not on the controlled `<aside>` region itself. Placing `aria-expanded` on `<aside>` fails axe/Lighthouse ARIA validation (`aria-allowed-attr`).

### Fix applied
Placed `aria-expanded={drawerOpen}` and `aria-controls="room-drawer-panel"` on the Rooms toggle `<button>`, controlled visibility via `data-open={drawerOpen ? 'true' : 'false'}` on `<aside id="room-drawer-panel">`, and bound `Escape` to close the drawer and return focus directly to the toggle button ref.

## Audit Entry 2: Slide WebSocket Leak — Including `messages` in `useRealtimeRoom` Dependencies

### Prompt
> Audit a real-time Pusher subscription hook that reconnects whenever messages update.

### Faulty output
```js
useEffect(() => {
  const pusher = new Pusher(key, { cluster });
  const channel = pusher.subscribe(`room-${roomId}`);
  channel.bind('chat-message', (msg) => dispatch({ type: 'APPEND_MESSAGE', payload: msg }));
  return () => pusher.disconnect();
}, [roomId, messages]); // Triggers full reconnect on every single incoming message!
```

### Root cause
Adding `messages` to the `useEffect` dependency array tears down and opens a brand-new WebSocket connection on every message received or sent, exhausting Pusher connection quotas and losing messages during reconnect windows. Also omitting `channel.unbind_all()` and `pusher.unsubscribe(...)` leaves stale listeners attached.

### Fix applied
Restricted `useRealtimeRoom` dependencies strictly to `[roomId, dispatch]` (leveraging `useReducer`'s referentially stable `dispatch`) and performed full cleanup (`channel.unbind_all()`, `pusher.unsubscribe(channelName)`, `pusher.disconnect()`). Verified via Vitest that receiving 20 messages keeps strictly 1 WebSocket connection open.

## Audit Entry 3: Synchronous `setState` Inside Early-Return `useEffect` Branch Flagged by `oxlint`

### Prompt
> Implement `useRoomHistory` to fetch authenticated room messages with `AbortController` and reset loading/error when unauthenticated.

### Faulty output
```js
useEffect(() => {
  if (!roomId || !user) {
    setLoading(false); // Triggered react(set-state-in-effect) lint warning
    setError('');
    return undefined;
  }
  // ...
}, [roomId, user, dispatch]);
```

### Root cause
`oxlint` (`react/set-state-in-effect`) flagged synchronous `setLoading(false)` inside the effect body because it forces a redundant cascading render when `user` is `null` instead of deriving the idle state directly during render.

### Fix applied
Stored `{ loadedKey, error }` updated only inside asynchronous fetch completion callbacks, and derived `loading = Boolean(requestKey) && status.loadedKey !== requestKey` synchronously during render. Re-ran `npm run lint` and confirmed `0 warnings and 0 errors`.

