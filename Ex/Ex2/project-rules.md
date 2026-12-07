# Project Rules - Ex2: 60fps Vertical Reels and Express 5 Atomic $inc

## 1. Purpose and Scope

This document defines the engineering standards and AI collaboration boundaries for Exercise 2 of Web Application Development Lab 05 (`Ex/Ex2`).

Exercise 2 covers Lab 05 Exercises 1.1 and 1.2 (Sprint 2): building a 60fps vertical short-video Reels feed with CSS `scroll-snap-type: y mandatory`, `IntersectionObserver` viewport playback lifecycle, GPU-accelerated pure CSS marquee with reduced-motion support, and an Express 5 plus Mongoose 8 REST API executing concurrency-safe atomic `$inc` endorsements.

All seeded reels use synthetic telemetry metadata (`title`, `videoUrl`, `fps`, `verticalRecoilDeg`, `endorsements`) and sample video assets.

## 2. Accessibility Target (WCAG 2.0 Level AA)

The application and all Markdown documentation in `Ex/Ex2` target WCAG 2.0 Level AA compliance:

- **1.3.1 Info and Relationships**: Use semantic landmarks, headings without skipped levels, and native `<button>` elements for play, mute, and endorse actions.
- **1.4.3 Contrast (Minimum)**: Maintain at least `4.5:1` text-to-background contrast on HUD overlays, ticker text, and buttons.
- **2.1.1 Keyboard**: Support keyboard navigation and activation across all reel playback and endorsement controls.
- **2.2.2 Pause, Stop, Hide**: Provide explicit play/pause toggle buttons and honor `@media (prefers-reduced-motion: reduce)` by disabling the CSS marquee animation.
- **2.4.7 Focus Visible**: Show clear `:focus-visible` outlines (`2px` minimum) on all interactive controls.
- **4.1.2 Name, Role, Value**: Set `aria-pressed` and descriptive `aria-label` attributes on play/pause, mute, and endorse buttons, with touch targets of at least `44px` by `44px`.

## 3. What AI May Do

- Explain CSS `scroll-snap-type: y mandatory`, `100dvh`, and `object-fit: cover` layout behavior for zero layout shift.
- Draft isolated `IntersectionObserver` hooks with `threshold: 0.75`, guarded `video.play().catch()`, offscreen `pause()`, and `observer.disconnect()`.
- Suggest Express 5 async route structures and Mongoose 8 atomic `$inc` update queries.
- Propose concurrent stress-test commands and Supertest/Vitest test cases for `400`, `404`, and parallel endorsement updates.
- Review CSS `@keyframes` marquee transforms (`translate3d`) and `prefers-reduced-motion` media queries.
- Audit contrast ratios, semantic HTML button usage, and ARIA state attributes.

## 4. What AI Must Not Do

- Must not use Mongoose callback APIs (`Model.findById(id, (err, doc) => ...)`) or deprecated connection flags (`useNewUrlParser`, `useUnifiedTopology`).
- Must not install unmaintained or deprecated packages such as `react-ticker` or Material-UI v4 (`@material-ui/core`).
- Must not implement endorsement increments using read-modify-save (`findById`, `doc.endorsements++`, `doc.save()`), which causes lost updates under concurrency.
- Must not omit `mongoose.isValidObjectId(id)` validation on `PATCH /api/v2/reels/:id/endorse`.
- Must not use `object-fit: fill` or start auto-playing videos unmuted without `playsInline`.
- Must not commit real `.env` files containing database credentials.

## 5. Human Responsibilities and Verification

The student remains responsible for verifying every layer before committing:

1. Confirm `PATCH /api/v2/reels/:id/endorse` returns `400` for malformed IDs, `404` for non-existent valid ObjectIds, and increments `endorsements` by exactly `50` across 50 parallel requests.
2. Confirm scrolling between reels plays only the active viewport video and pauses offscreen videos with full `observer.disconnect()` cleanup.
3. Confirm enabling `prefers-reduced-motion: reduce` halts the CSS marquee animation immediately.
4. Run `npm run lint`, `npm test`, and `npm run build` cleanly, including after clearing `node_modules/.vite`.
5. Record every legacy or AI defect in [Ex2 AI Failure Audit](./AI_FAILURE_AUDIT.md).

## 6. Code Standards

- Use ES Modules (`"type": "module"`) in both `app/` and `server/`.
- Define numeric `endorsements: { type: Number, default: 0, min: 0 }`, `fps`, and `verticalRecoilDeg` with `{ timestamps: true }` in `server/models/EvidenceReel.js`.
- Use `EvidenceReel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`.
- Initialize `<video>` with `muted` and `playsInline` so browser autoplay rules do not reject initial viewport playback.
- Fetch reel lists with `AbortController` cleanup on unmount and update endorsement counters from the server response payload.

## 7. Commit and Audit Rules

- Commit each stage atomically (`docs(ex2):`, `chore(ex2):`, `feat(ex2):`, `test(ex2):`).
- Track deliverables and WCAG checks in [Ex2 Task Decomposition](./TASK_DECOMPOSITION.md).
- Log AI and slide anti-patterns in [Ex2 AI Failure Audit](./AI_FAILURE_AUDIT.md).
