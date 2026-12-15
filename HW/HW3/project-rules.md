# Project Rules - HW3: Multi-Room Chat, Auth Guard and Deployment

## 1. Purpose and Scope

This specification governs Homework 3 (`HW/HW3`) of Web Application Development Lab 05.

HW3 is a completely standalone full-stack integration application implementing a two-room real-time chat workspace (`appeal-hub` — "Community Appeal Hub" and `hen-ho` — "Hen Ho Nhung Khong Yeu"), Firebase v10+ modular Google authentication on the client, Firebase Admin Bearer token verification on the Express 5 server, room-whitelisted MongoDB Change Streams fanning out to Pusher channels without leaking `senderUid`, a container-query responsive drawer below `600px`, and production deployment documentation. HW3 does not import code from `Ex/` or from `HW1`/`HW2`.

## 2. Accessibility Target (WCAG 2.0 Level AA)

HW3 targets WCAG 2.0 Level AA conformance (and Lighthouse Accessibility >= 95):

- **1.3.1 Info and Relationships**: Use semantic landmarks (`<header>`, `<aside>`, `<main>`), explicit `<label htmlFor>` pairings, and `role="log"` with `aria-live="polite"` for incoming chat messages.
- **1.4.3 Contrast (Minimum)**: Maintain >= `4.5:1` contrast ratio between text, message bubbles, buttons, and backgrounds.
- **2.1.1 Keyboard**: Operate room switching, drawer toggle, `Escape` drawer dismissal (returning focus to the toggle button), sign-in/out, and message submission strictly by keyboard.
- **2.4.7 Focus Visible**: Render clear `3px` `:focus-visible` outlines on every interactive control.
- **3.3.1 Error Identification**: Announce validation failures and network/auth errors inside `role="alert"` regions.
- **3.3.2 Labels or Instructions**: Provide visible labels and message length constraints (1 to 500 characters) for the chat composer.
- **4.1.2 Name, Role, Value**: Place `aria-expanded` and `aria-controls` on the Rooms toggle `<button>` (not on the drawer element itself), use `data-open="true|false"` on the drawer container, and mark active rooms with `aria-current="true"` or `aria-pressed`.

## 3. What AI May Do

- Review the `useRealtimeRoom` hook to verify `[roomId, dispatch]` dependencies and full cleanup (`unbind_all`, `unsubscribe`, `disconnect`).
- Review the `verifyFirebaseToken` Express middleware and room-whitelist enforcement.
- Explain deployment configurations across MongoDB Atlas, Render/Railway, Vercel/Netlify, CORS, and Firebase Authorized domains.
- Suggest Vitest and Supertest test cases for 401 auth guards, 400 invalid rooms, per-room stream isolation, and drawer keyboard behavior.

## 4. What AI Must Not Do

- Must not paste, hardcode, or log real API keys, Pusher secrets, MongoDB credentials, or Firebase private keys.
- Must not commit `.env` or `serviceAccount*.json` files into Git.
- Must not include `messages` in `useRealtimeRoom`'s `useEffect` dependency array.
- Must not use legacy Firebase v8 compat syntax (`firebase.auth()`).
- Must not bypass `verifyFirebaseToken` on `/api/messages` or trust `senderUid`/`senderName` from `req.body`.

## 5. Human Responsibilities

- Configure external cloud accounts (MongoDB Atlas, Pusher, Firebase Console, Render/Vercel) manually using environment variables outside Git.
- Run secret-scanning checks (`git ls-files` and `git log -p`) before every push.
- Verify real-time cross-browser delivery, single WebSocket reuse across 20 messages, 401/400 curl checks, `< 600px` drawer Escape focus return, and Lighthouse >= 95.
- Log all real AI mistakes or slide defects in `AI_FAILURE_AUDIT.md` (15% grade weight).

## 6. Code Standards

- Restrict `useRealtimeRoom` dependencies strictly to `[roomId, dispatch]` and execute `unbind_all()`, `unsubscribe()`, and `disconnect()` on room change or unmount.
- Enforce server-side `ROOMS = ['appeal-hub', 'hen-ho']` whitelist on Mongoose schema, HTTP routes, and per-room Change Streams.
- Never call `pusher.trigger` inside `POST /api/messages`; let the MongoDB Change Stream perform fanout and strip `senderUid` from broadcast payloads.
- Render message content as plain text only (never `dangerouslySetInnerHTML`).
- Size interactive controls to at least `44px` by `44px` as a lab usability convention.

## 7. Commit and Audit Rules

- Commit incrementally with small Conventional Commits (`docs(hw3):`, `chore(hw3):`, `feat(hw3):`, `style(hw3):`, `test(hw3):`).
- Verify `git ls-files | grep -E "\.env$|serviceAccount"` returns empty before pushing.
- Record all real AI failures in `AI_FAILURE_AUDIT.md` and complete the 2-column `CODE_CONTRACT.md`.
