# Project Rules - HW2: Agentic WebMCP Copilot

## 1. Purpose and Scope

This specification governs Homework 2 (`HW/HW2`) of Web Application Development Lab 05.

HW2 is a pure client-side React 19 application that registers three W3C WebMCP tools (`queryEvidenceTelemetry`, `compareBanTimeline`, `draftCommunityAppeal`), provides a parallel human interface backed by the exact same shared evidence services, enforces Zod validation, prompt-injection sanitization, rate limiting, and explicit human-in-the-loop consent, and publishes `/public/llms.txt` and `/public/robots.txt`. HW2 is completely independent of `Ex/` and of `HW1`/`HW3`.

All telemetry and ban-timeline records are illustrative synthetic JSON samples with neutral wording.

## 2. Accessibility Target (WCAG 2.0 Level AA)

HW2 targets WCAG 2.0 Level AA conformance across the following criteria:

- **1.3.1 Info and Relationships**: Use semantic landmarks (`<header>`, `<main>`, `<section>`), `<label htmlFor>` pairings, description lists (`<dl>`), and proper heading order.
- **1.4.3 Contrast (Minimum)**: Maintain a minimum `4.5:1` contrast ratio for all text and status badges.
- **2.1.1 Keyboard**: Operate every reel selector, panel action, form input, Stage Draft button, and Discard button via keyboard alone.
- **2.4.7 Focus Visible**: Provide a `3px` `:focus-visible` outline on all focusable elements.
- **3.3.1 Error Identification**: Identify invalid form inputs with `aria-invalid="true"` and `role="alert"` error messages.
- **3.3.2 Labels or Instructions**: Supply visible `<label>` elements and concise format constraints (such as character limits) for all form controls.
- **4.1.2 Name, Role, Value**: Expose accurate names, roles, and states (`aria-describedby`, `role="alert"`, `role="status"`, native `<button>` and `<select>`).

## 3. What AI May Do

- Review Zod validation schemas (`.strict()` object rules and regex patterns) and JSON Schema conversion.
- Review untrusted-text sanitization rules for zero-width, control, and bidirectional Unicode overrides.
- Explain prompt-injection attack surfaces and why read-only tools attach untrusted-data notices.
- Suggest Vitest test cases for schema rejection, rate limiting, consent cancellation, and injection defense.
- Explain linter, TypeScript/Zod, or Vitest failure messages.

## 4. What AI Must Not Do

- Must not register any mutating tool (`readOnlyHint: false`) without an explicit `await client.requestUserInteraction(...)` consent gate.
- Must not allow untrusted text or chat/telemetry content to invoke or control tool execution.
- Must not fabricate factual conclusions, cheating accusations, or legal findings about real people.
- Must not install unverified or nonexistent npm packages (such as a fictional `@webmcp/runtime` package) without verifying npm availability.
- Must not generate the entire HW2 project in a single unverified prompt without incremental commits and tests.

## 5. Human Responsibilities

- Personally review and approve or reject every consent dialog during manual and mock testing.
- Run the prompt-injection test suite and verify read-only tools sanitize untrusted payloads and attach the untrusted-content notice.
- Verify Zod validation rejects bad input before any consent prompt is shown.
- Run `npm test`, `npm run lint`, `npm run build`, and keyboard/accessibility verification before pushing.
- Record all real AI or slide-contract errors in `AI_FAILURE_AUDIT.md`.

## 6. Code Standards

- Route both human UI interactions and WebMCP tool executions through the exact same pure service module (`src/services/evidenceService.js`).
- Validate every tool input with Zod `.strict()` schemas before executing service logic or requesting user consent.
- Sanitize all untrusted strings via `sanitizeUntrustedText` (stripping control, zero-width, and bidi Unicode characters, collapsing whitespace, and capping at 500 characters).
- Enforce a 60-second sliding-window rate limit (100 calls/minute) on read-only tools matching `public/llms.txt`.
- Guard WebMCP registration behind `if (!('modelContext' in navigator)) return;` and call `unregisterTool` for all three tools in `useEffect` cleanup.
- Keep all interactive buttons at least `44px` by `44px` as a lab usability convention.

## 7. Commit and Audit Rules

- Commit incrementally using Conventional Commits (`docs(hw2):`, `chore(hw2):`, `feat(hw2):`, `test(hw2):`).
- Scan Git tracked files for secrets before every push.
- Document every Slide 20 and Slide 31 item in `CODE_CONTRACT.md` and every encountered defect in `AI_FAILURE_AUDIT.md`.
