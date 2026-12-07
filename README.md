# Lab 05: Pure Reducer Architecture, Short-Video Reels, Real-Time and Agentic Web

- **Student:** Tran Anh Tuan (ID: `24521943`)
- **Course:** Web Application Development (UIT - VNUHCM, Smart Software System Team)
- **Branch:** `lab-05-release`

## Repository Structure

| Folder | Lab 05 Slide Mapping | Focus |
| :--- | :--- | :--- |
| `Ex/Ex1` | Exercises 0.1 and 0.2 (Sprint 1) | Pure `useReducer`, Split Context (`AppStateContext` / `AppDispatchContext`), zero-effect derived pagination, responsive container queries |
| `Ex/Ex2` | Exercises 1.1 and 1.2 (Sprint 2) | 60fps vertical Reels (`100dvh`, `scroll-snap-type: y mandatory`, `IntersectionObserver`), Express 5 and Mongoose 8 atomic `$inc` endorsement API |
| `Ex/Ex3` | Exercises 2.1, 2.2, 3.1, and 3.2 (Sprint 3) | Leak-free Pusher WebSocket hook, MongoDB Change Streams with reconnect, Firebase v10+ modular authentication, W3C WebMCP tools with human-in-the-loop consent gate, and `llms.txt` |
| `HW/` | Take-home capstones placeholder | Reserved for Homework 1 to 3 |

## Mandatory Governance Artifacts

Each exercise folder (`Ex/Ex1`, `Ex/Ex2`, `Ex/Ex3`) contains:

1. `project-rules.md` — Engineering rules, AI boundaries, and WCAG 2.0 Level AA targets.
2. `TASK_DECOMPOSITION.md` — Work Breakdown Structure (WBS) with acceptance criteria and WCAG criteria.
3. `AI_FAILURE_AUDIT.md` — Documented AI and legacy anti-pattern audit log with prompts, broken snippets, root causes, and verified fixes.
4. `evidence/` — Automated test logs, profiler verification, and audit check outputs.

## Security Hygiene

- No real `.env` files or Firebase service account JSON files are committed.
- Every server and client requiring runtime keys provides a documented `.env.example`.
