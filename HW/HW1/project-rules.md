# Project Rules - HW1: Telemetry Reels and Idempotent Atomic Endorsement

## 1. Purpose and Scope

This specification governs Homework 1 (`HW/HW1`) of Web Application Development Lab 05.

HW1 delivers an independent full-stack telemetry reels platform consisting of a vertical snap-scrolling reels feed, a recoil telemetry HUD, a pauseable CSS news ticker, and an Express 5 plus Mongoose 8 idempotent atomic endorsement API. HW1 is completely self-contained and does not import code or assets from `Ex/` or from `HW2`/`HW3`.

All community telemetry clips in this application are labeled neutrally as community-submitted, unverified illustrative data. The platform makes no factual judgment or accusation regarding any real player.

## 2. Accessibility Target (WCAG 2.0 Level AA)

HW1 targets WCAG 2.0 Level AA conformance across the following criteria:

- **1.1.1 Non-text Content**: Provide descriptive text labels and `aria-label` attributes for media controls, HUD badges, and icon indicators.
- **1.4.1 Use of Color**: Never convey HUD badge status (`NOMINAL`, `MARGINAL`, `DESYNC`) by color alone; pair every state with explicit text and distinct border or symbol styling.
- **1.4.3 Contrast (Minimum)**: Maintain at least a `4.5:1` contrast ratio for normal text and HUD overlays against their backgrounds.
- **2.1.1 Keyboard**: Operate every filter button, play/pause toggle, ticker toggle, and endorse button via `Tab`, `Enter`, and `Space`.
- **2.2.2 Pause, Stop, Hide**: Provide a visible Pause ticker `<button>` with `aria-pressed` and stop ticker animation automatically under `@media (prefers-reduced-motion: reduce)`.
- **2.4.7 Focus Visible**: Render a clear `3px` `:focus-visible` outline on every interactive element.
- **4.1.2 Name, Role, Value**: Use native `<button>` controls, `aria-pressed` on toggle and filter controls, and `role="status"` live announcements for endorsement responses including `409` duplicate notifications.

## 3. What AI May Do

- Explain MongoDB compound unique indexes (`{ reelId: 1, voterHash: 1 }`), duplicate key error code `11000`, and compensating rollbacks.
- Explain HMAC-SHA256 voter hashing and why secret-keyed hashing protects against IP reversal compared to plain SHA-256.
- Review Mongoose 8 schemas, Express 5 routes, React 19 hooks, and CSS snap-scrolling rules for correctness.
- Suggest Vitest unit tests, concurrent stress-test scenarios, and WCAG 2.0 AA accessibility improvements.
- Diagnose linter, test, and build errors with clear root-cause explanations.

## 4. What AI Must Not Do

- Must not fabricate real-world case claims, allegations, or unverified event dates as facts.
- Must not implement endorsement counting using read-modify-save (`reel.endorsements += 1; await reel.save()`).
- Must not store raw client IP addresses in MongoDB or logs.
- Must not use legacy Mongoose callback syntax; use `async`/`await` promises only.
- Must not install deprecated or banned UI packages such as `react-ticker` or MUI v4 (`@material-ui/core`).
- Must not generate the entire HW1 project in a single unverified prompt without incremental commits and tests.

## 5. Human Responsibilities

- Verify all source disclosures in `DATA_SOURCES.md` and keep UI wording strictly neutral (`community-submitted, unverified`).
- Run the concurrent backend stress test (`20` duplicate requests and `30` distinct voter requests) and verify MongoDB signature counts match endorsement increments.
- Execute `npm test`, `npm run lint`, `npm run build`, and `grep -rn "useEffect" src` before committing.
- Inspect single-active-video playback, reduced-motion ticker halt, keyboard navigation, and accessibility contrast manually.
- Record all real AI mistakes or reference-code defects in `AI_FAILURE_AUDIT.md`.

## 6. Code Standards

- Implement `getBadgeState(fps)` as a pure deterministic function tested with Vitest before UI integration.
- Derive `visibleReels` with `useMemo`; never use `useEffect` or secondary `useState` to store filtered arrays.
- Clean up `IntersectionObserver` via `observer.disconnect()` and cancel in-flight fetches via `AbortController.abort()` on unmount.
- Guard `video.play()` with `.catch(...)` and configure `<video muted loop playsInline>`.
- Size interactive controls to at least `44px` by `44px` as a lab usability convention.
- Call `await AppealSignature.init()` before starting the HTTP server so compound unique indexes exist prior to concurrent traffic.

## 7. Commit and Audit Rules

- Use small atomic Conventional Commits (`docs(hw1):`, `chore(hw1):`, `feat(hw1):`, `style(hw1):`, `test(hw1):`).
- Never commit `.env` files or secrets; keep `.env.example` free of real credentials.
- Track task completion in `TASK_DECOMPOSITION.md` and map every slide 30 requirement in `CODE_CONTRACT.md`.
- Log every observed AI or specification defect in `AI_FAILURE_AUDIT.md`.
