# Code Contract Reference - HW1

This contract maps every Lab 05 Slide 19 and Slide 30 architectural requirement for HW1 to its exact implementation location.

| Contract item | Where implemented |
| :--- | :--- |
| `EvidenceReel` Mongoose 8 schema (`player` enum `['Himass','TanVuu']`, telemetry numbers, `endorsements >= 0`, timestamps) | `HW/HW1/server/models/EvidenceReel.js` (`evidenceReelSchema`, `EvidenceReel`) |
| `AppealSignature` schema with compound unique index `{ reelId: 1, voterHash: 1 }` | `HW/HW1/server/models/AppealSignature.js` (`appealSignatureSchema.index(...)`) |
| Idempotent endorsement endpoints (`PATCH /api/v2/reels/:id/endorse` and `POST /api/v2/reels/:id/signatures`) | `HW/HW1/server/routes/reels.js` (`handleIdempotentEndorse`) |
| Input guards (`isValidObjectId`, UUID `X-Voter-Id`, `EvidenceReel.exists` -> 400/404) | `HW/HW1/server/routes/reels.js` (`UUID_REGEX`, `handleIdempotentEndorse`) |
| Privacy-preserving `voterHash` via HMAC-SHA256 (`VOTER_HASH_SECRET`, no raw IP stored) | `HW/HW1/server/routes/reels.js` (`computeVoterHash`) |
| Atomic `$inc` with `11000` -> `409` duplicate guard and compensating signature rollback | `HW/HW1/server/routes/reels.js` (`AppealSignature.create`, `findByIdAndUpdate`, `deleteOne` rollback) |
| Index readiness gate (`await AppealSignature.init()` before `app.listen`) | `HW/HW1/server/server.js` (`startServer`) |
| Concurrency stress verification (20 identical -> 1x200 + 19x409; 30 distinct -> +30; DB count match) | `HW/HW1/server/scripts/stress-idempotent.js`, `HW/HW1/server/server.test.js` |
| Pure telemetry badge helper `getBadgeState(fps)` (`NOMINAL`, `MARGINAL`, `DESYNC`) with unit tests | `HW/HW1/app/src/utils/telemetry.js`, `HW/HW1/app/src/utils/telemetry.test.js` |
| Single abortable fetch `useEffect` + derived `visibleReels` via `useMemo` | `HW/HW1/app/src/App.jsx` (`loadReels`, `visibleReels`) |
| Lazy `localStorage` UUID initialization with `try/catch` | `HW/HW1/app/src/utils/voterId.js` (`getOrCreateVoterId`) |
| Vertical `100dvh` snap-scrolling feed + `IntersectionObserver({ threshold: 0.75 })` playback | `HW/HW1/app/src/components/ReelCard.jsx`, `HW/HW1/app/src/App.css` |
| Non-color-only `RecoilTelemetryHud` (WCAG 1.4.1, without undefined `calcZoneDelta`) | `HW/HW1/app/src/components/RecoilTelemetryHud.jsx`, `HW/HW1/app/src/App.css` |
| Pauseable CSS `translate3d` ticker with `prefers-reduced-motion` halt (WCAG 2.2.2) | `HW/HW1/app/src/components/NewsTicker.jsx`, `HW/HW1/app/src/App.css` |
| Endorse button sending `X-Voter-Id` and rendering `409` `"Already endorsed"` in `role="status"` | `HW/HW1/app/src/App.jsx` (`handleEndorse`), `HW/HW1/app/src/components/ReelCard.jsx` |

## Security Limitation Note

`X-Voter-Id` is generated on the client (`localStorage` UUID) and combined with `req.ip` through server-side HMAC-SHA256 (`VOTER_HASH_SECRET`). This stops accidental double-clicks, concurrent duplicate submissions, and normal repeat endorsements without storing raw IP addresses, but a determined user can clear browser storage or spoof headers. Production deployments requiring hard identity enforcement should replace `X-Voter-Id` with a server-verified Firebase Auth `uid`.
