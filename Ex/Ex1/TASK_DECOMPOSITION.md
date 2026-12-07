# Task Decomposition (WBS) - Ex1: Pure useReducer, Split Context, and Derived Pagination

This work breakdown structure maps Lab 05 Slides 7, 8, 9, and 22 to atomic engineering deliverables for Exercise 1.

## 1. Setup

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1.1 | Author Ex1 project rules and WBS | `Ex/Ex1/project-rules.md`, `Ex/Ex1/TASK_DECOMPOSITION.md` | Rules follow 7-section structure; WBS includes acceptance criteria and WCAG mapping; plain English without color or emoji meaning | 1.3.1 Info and Relationships | Done |
| 1.2 | Scaffold Vite React 19 application | `Ex/Ex1/app/package.json`, `Ex/Ex1/app/vite.config.js`, `Ex/Ex1/app/index.html` | Vite dev server, linter, Vitest test runner, and production build execute without errors | 3.1.1 Language of Page | Done |

## 2. Implementation

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2.1 | Implement pure `appReducer` | `app/src/context/appReducer.js` | Handles `TOGGLE_THEME`, `SET_TAB`, `SET_FILTER`, and `SET_PAGE` with zero side effects or mutation; `SET_FILTER` resets `currentPage` to `1` | 3.2.2 On Input | Done |
| 2.2 | Implement Split Context provider and hooks | `app/src/context/appContext.js`, `app/src/context/AppProvider.jsx` | Separates `AppStateContext` and `AppDispatchContext`; `useAppState()` and `useAppDispatch()` throw outside provider; single `useEffect` syncs `dataset.theme` | 4.1.2 Name, Role, Value | Done |
| 2.3 | Create synthetic clip dataset and derived `EvidenceGrid` | `app/src/data/clips.js`, `app/src/components/EvidenceGrid.jsx`, `app/src/components/EvidenceCard.jsx` | Contains 24 synthetic clips (`_id`, `title`, `tag`); uses `useMemo` for filter and slice; zero `useEffect` in `EvidenceGrid.jsx`; uses `key={clip._id}`; pagination buttons are at least `44px` by `44px` with `aria-label` and `aria-current="page"` | 2.1.1 Keyboard, 4.1.2 Name, Role, Value | Done |
| 2.4 | Implement memoized `ThemeToggle` and `Header` | `app/src/components/ThemeToggle.jsx`, `app/src/components/Header.jsx` | `Header` passes `theme` string prop to `React.memo(ThemeToggle)`; `ThemeToggle` calls only `useAppDispatch()`, includes visible text and `aria-pressed`, and skips renders on page change | 4.1.2 Name, Role, Value | Done |
| 2.5 | Apply responsive container queries and WCAG styling | `app/src/index.css`, `app/src/App.css`, `app/src/App.jsx` | Uses `100dvh`, `@container`, and `clamp()`; no rigid `800px` container; zero horizontal overflow at `375px`; contrast ratio at least `4.5:1`; visible focus outlines and skip link | 1.4.3 Contrast (Minimum), 2.4.1 Bypass Blocks, 2.4.7 Focus Visible | Done |

## 3. Test

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 3.1 | Run automated unit, render-isolation, and accessibility tests | `app/src/ex1.test.jsx`, `Ex/Ex1/evidence/verification-summary.md` | `npm run lint` and `npm run build` pass; `grep -n "useEffect" src/components/EvidenceGrid.jsx` returns zero matches; automated render test confirms `ThemeToggle` skips render on page shift; filter switch resets to page 1 | 2.1.1 Keyboard, 4.1.2 Name, Role, Value | Done |

## 4. Docs

| ID | Task | Deliverable | Acceptance criteria | WCAG 2.0 criterion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 4.1 | Complete AI failure audit and mark WBS done | `Ex/Ex1/AI_FAILURE_AUDIT.md`, updated `Ex/Ex1/TASK_DECOMPOSITION.md` | Every audit entry documents prompt, broken code, root cause, and verified manual fix in English | 1.3.1 Info and Relationships | Done |
