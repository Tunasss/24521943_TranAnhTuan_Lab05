# Ex2 Verification Summary

## Automated Command Results

| Check | Command | Result |
| :--- | :--- | :--- |
| Server Schema and Concurrency Tests | `Ex/Ex2/server`: `npm test` (`vitest run`) | Passed (4/4 tests; 50 concurrent PATCH calls -> exact +50) |
| Client Linter | `Ex/Ex2/app`: `npm run lint` (`oxlint`) | Passed (0 warnings, 0 errors across 7 files) |
| Client Playback and Endorse Tests | `Ex/Ex2/app`: `npm test` (`vitest run`) | Passed (2/2 tests) |
| Clean Production Build | Removed `node_modules/.vite`, ran `npm run build` | Passed (19 modules transformed, 0 warnings) |

## Verified Sprint 2 Invariants

1. **Mongoose 8 Schema**: Numeric `endorsements` (`default: 0`, `min: 0`), `{ timestamps: true }`, compound index `{ createdAt: -1, endorsements: -1 }`.
2. **Express 5 Atomic `$inc`**: Malformed ObjectId returns HTTP `400`, missing valid ObjectId returns HTTP `404`, and 50 parallel PATCH calls increment `endorsements` by exactly `50`.
3. **Viewport Playback**: `IntersectionObserver({ threshold: 0.75 })` plays entering reel, pauses exiting reel, starts video muted with `playsInline`, and calls `observer.disconnect()` on unmount.
4. **WCAG Motion and Controls**: Pure CSS `translate3d` marquee halts under `@media (prefers-reduced-motion: reduce)`; all controls are native `<button>` elements (`>= 44px`) with `aria-pressed` and `aria-label`.
