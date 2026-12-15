# Code Contract Reference - HW1

This contract maps every Lab 05 Slide 19 and Slide 30 architectural requirement for HW1 to its exact implementation location.

| Contract item | Where implemented |
| :--- | :--- |
| `EvidenceReel` Mongoose 8 schema (`player` enum, telemetry numbers, `endorsements >= 0`, timestamps) | Pending (`server/models/EvidenceReel.js`) |
| `AppealSignature` schema with compound unique index `{ reelId: 1, voterHash: 1 }` | Pending (`server/models/AppealSignature.js`) |
| Idempotent endorsement endpoints (`PATCH /api/v2/reels/:id/endorse` and `POST /api/v2/reels/:id/signatures`) | Pending (`server/routes/reels.js`) |
| Input guards (`isValidObjectId`, UUID `X-Voter-Id`, `EvidenceReel.exists` -> 400/404) | Pending (`server/routes/reels.js`) |
| Privacy-preserving `voterHash` via HMAC-SHA256 (`VOTER_HASH_SECRET`, no raw IP stored) | Pending (`server/routes/reels.js`) |
| Atomic `$inc` with `11000` -> `409` duplicate guard and compensating signature rollback | Pending (`server/routes/reels.js`) |
| Index readiness gate (`await AppealSignature.init()` before `app.listen`) | Pending (`server/server.js`) |
| Pure telemetry badge helper `getBadgeState(fps)` (`NOMINAL`, `MARGINAL`, `DESYNC`) with unit tests | Pending (`app/src/utils/telemetry.js`, `telemetry.test.js`) |
| Single abortable fetch `useEffect` + derived `visibleReels` via `useMemo` | Pending (`app/src/App.jsx`) |
| Vertical `100dvh` snap-scrolling feed + `IntersectionObserver({ threshold: 0.75 })` playback | Pending (`app/src/components/ReelCard.jsx`, `app/src/App.css`) |
| Non-color-only `RecoilTelemetryHud` (WCAG 1.4.1, without undefined `calcZoneDelta`) | Pending (`app/src/components/RecoilTelemetryHud.jsx`) |
| Pauseable CSS `translate3d` ticker with `prefers-reduced-motion` halt (WCAG 2.2.2) | Pending (`app/src/components/NewsTicker.jsx`, `app/src/App.css`) |
| Security limitation disclosure (`X-Voter-Id` client-generated UUID limitation) | Documented below and in `README.md` |

## Security Limitation Note

`X-Voter-Id` is generated on the client (`localStorage` UUID) and combined with `req.ip` through server-side HMAC-SHA256 (`VOTER_HASH_SECRET`). This stops accidental double-clicks, concurrent duplicate submissions, and normal repeat endorsements without storing raw IP addresses, but a determined user can clear browser storage or spoof headers. Production deployments requiring hard identity enforcement should replace `X-Voter-Id` with a server-verified Firebase Auth `uid`.
