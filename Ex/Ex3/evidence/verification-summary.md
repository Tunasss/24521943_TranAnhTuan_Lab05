# Ex3 Verification Summary

## Automated Command Results

| Check | Command | Result |
| :--- | :--- | :--- |
| Server Auth and Change Stream Tests | `Ex/Ex3/server`: `npm test` (`vitest run`) | Passed (4/4 tests) |
| Client Linter | `Ex/Ex3/app`: `npm run lint` (`oxlint`) | Passed (0 warnings, 0 errors across 15 files) |
| Client WebSocket and WebMCP Tests | `Ex/Ex3/app`: `npm test` (`vitest run`) | Passed (3/3 tests) |
| Client Production Build | `Ex/Ex3/app`: `npm run build` (`vite build`) | Passed (2234 modules transformed) |

## Verified Sprint 3 Invariants

1. **Single WebSocket Reuse**: Sending 25 incoming `'chat-message'` events plus 1 duplicate `_id` created exactly 1 Pusher client instance (`instances.length === 1`) and rendered 25 deduplicated messages.
2. **Clean Room Switching and Unmount Teardown**: Switching from `community-appeal-hub` to `tactical-review` executed `unbind_all()`, `unsubscribe('room-community-appeal-hub')`, and `disconnect()` on the old socket before opening 1 new socket.
3. **Firebase v10+ Auth Guard**: `POST /api/messages` returned HTTP `401` on missing or invalid Bearer tokens and derived `senderUid` strictly from `req.user.uid`, ignoring spoofed body values.
4. **MongoDB Change Stream Recovery**: Simulated `'error'` closed the broken stream, triggered `reconnectChangeStream` with exponential backoff and `resumeAfter` token, and resumed broadcasting `'chat-message'` events.
5. **WebMCP Lifecycle and Consent Gate**:
   - `searchEvidenceClips` registered with `readOnlyHint: true` and unregistered on unmount.
   - `sendSupportMessage` registered with `readOnlyHint: false`, rejected invalid inputs, aborted with zero `fetch` calls when `client.requestUserInteraction()` denied consent, and posted only after explicit approval.
   - Note on experimental browser support: Because W3C `navigator.modelContext` is an experimental browser API that may require flags in Chrome, `src/lib/webmcpMock.js` provides an optional local test harness toggled from the UI for verification in standard browsers.
6. **Accessible Chat UI**: Message log uses `aria-live="polite"`, `@container` query toggles the drawer at `600px` with `aria-expanded`, buttons meet `>= 44px` touch target size, and chat bubbles use `#161F30` background with `#F8FAFC` text (`> 15:1` contrast).
