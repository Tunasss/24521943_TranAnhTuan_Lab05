# Project Rules - Ex1: Pure useReducer, Split Context, and Derived Pagination

## 1. Purpose and Scope

This document defines the engineering standards and AI collaboration rules for Exercise 1 of Web Application Development Lab 05 (`Ex/Ex1`).

Exercise 1 covers Lab 05 Exercises 0.1 and 0.2 (Sprint 1): refactoring monolithic state and effect-driven pagination into a React 19 pure `useReducer`, split `AppStateContext` and `AppDispatchContext` providers, zero-effect derived pagination with `useMemo`, and responsive CSS using `100dvh`, `@container` queries, and `clamp()`.

All clip records used in this exercise are synthetic telemetry fixtures with generated titles, player tags (`Himass` or `TanVuu`), frame rates, and recoil numbers. No real personal allegations are stored in seed data.

## 2. Accessibility Target (WCAG 2.0 Level AA)

The application and all Markdown documentation in `Ex/Ex1` target WCAG 2.0 Level AA compliance:

- **1.3.1 Info and Relationships**: Use semantic landmarks (`<header>`, `<nav>`, `<main>`), sequential headings (`H1` to `H3`), and native `<button>` elements for actions.
- **1.4.3 Contrast (Minimum)**: Maintain a text-to-background contrast ratio of at least `4.5:1` for normal text and `3:1` for large text and interactive boundaries in both dark and light themes.
- **2.1.1 Keyboard**: Ensure every filter button, tab control, theme toggle, and pagination button operates cleanly using `Tab`, `Enter`, and `Space`.
- **2.4.1 Bypass Blocks**: Provide a visible-on-focus skip link to jump directly to the main content region.
- **2.4.7 Focus Visible**: Apply a clear `:focus-visible` outline (`2px` minimum) on all focusable controls.
- **4.1.2 Name, Role, Value**: Use `aria-pressed` on toggle buttons, `aria-current="page"` on the active page button, and descriptive `aria-label` attributes on pagination controls.
- **Touch Target Size**: Size all interactive controls to at least `44px` by `44px`.

## 3. What AI May Do

- Suggest a pure `appReducer(state, action)` structure with explicit action types and immutable state transitions.
- Explain how Split Context (`AppStateContext` and `AppDispatchContext`) interacts with `React.memo` and the React DevTools Profiler.
- Review `useMemo` derivation chains to confirm no redundant state or secondary `useEffect` hooks remain.
- Propose responsive CSS patterns using `100dvh`, `@container` queries, and `clamp()` without fixed pixel wrappers.
- Draft Vitest and React Testing Library unit tests for reducer purity, page resets, and Profiler render counts.
- Audit contrast ratios, semantic HTML structure, and keyboard focus order against WCAG 2.0 Level AA.

## 4. What AI Must Not Do

- Must not add `useEffect` or secondary `useState` hooks to filter or slice pagination arrays in `EvidenceGrid.jsx`.
- Must not install external state management libraries (such as Redux, Zustand, or MobX) when React `useReducer` and Context fulfill the requirement.
- Must not place side effects (`document`, `localStorage`, or `fetch`) inside `appReducer`.
- Must not use array indices as React `key` props when rendering clips.
- Must not create fixed `800px` layout wrappers that cause horizontal scrolling at `375px` viewport width.
- Must not generate the entire exercise in a single unverified batch without step-by-step commits and tests.

## 5. Human Responsibilities and Verification

The student remains responsible for verifying every step before committing:

1. Inspect `appReducer.js` to confirm pure transitions and verify `SET_FILTER` resets `currentPage` to `1`.
2. Confirm `grep -n "useEffect" src/components/EvidenceGrid.jsx` returns zero matches.
3. Verify via React Profiler tests and React DevTools Profiler that `ThemeToggle` does not re-render when changing pages.
4. Test keyboard-only navigation (`Tab`, `Enter`, `Space`) and inspect the layout at `375px` viewport width for zero horizontal overflow.
5. Run `npm run lint`, `npm test`, and `npm run build` before finalizing commits.
6. Log every detected AI or legacy anti-pattern in [Ex1 AI Failure Audit](./AI_FAILURE_AUDIT.md).

## 6. Code Standards

- Use React 19 functional components and ES Modules (`"type": "module"`).
- Export two contexts from `src/context/AppProvider.jsx`: `AppStateContext` and `AppDispatchContext`, paired with guarded hooks `useAppState()` and `useAppDispatch()`.
- Synchronize `document.documentElement.dataset.theme = state.theme` inside a single `useEffect([state.theme])` in `AppProvider.jsx`.
- Wrap `ThemeToggle` in `React.memo`, receive `theme` as a primitive string prop, consume only `useAppDispatch()`, and display visible text alongside `aria-pressed`.
- Keep all interactive CSS sizes responsive (`100dvh`, `@container`, `clamp()`) with zero horizontal overflow at `375px`.

## 7. Commit and Audit Rules

- Commit work in small, focused atomic commits following conventional prefixes (`docs(ex1):`, `chore(ex1):`, `feat(ex1):`, `style(ex1):`, `test(ex1):`).
- Never bundle unrelated features into a catch-all commit.
- Track all work items in [Ex1 Task Decomposition](./TASK_DECOMPOSITION.md).
- Record every defective AI output or legacy Lab 5 slide bug with prompt, broken snippet, root cause, and manual fix in [Ex1 AI Failure Audit](./AI_FAILURE_AUDIT.md).
