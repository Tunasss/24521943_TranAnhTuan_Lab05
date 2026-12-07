# AI Failure Audit - Ex1: Pure useReducer, Split Context, and Derived Pagination

- **Student:** Tran Anh Tuan (ID: 24521943)
- **Exercise:** Lab 05 - Ex1 (Exercises 0.1 and 0.2, Sprint 1)
- **Compliance:** Plain English, structured headings, verifiable diffs

## Audit Entry 1: Secondary useEffect Pagination Slicing Anti-Pattern

### Prompt Used

> Write an EvidenceGrid component that filters clips by tag and paginates them with 6 items per page.

### Broken AI or Legacy Code

```jsx
const [visibleClips, setVisibleClips] = useState('');

useEffect(() => {
  const filtered = clips.filter((clip) => !filterTag || clip.tag === filterTag);
  const start = (currentPage - 1) * pageSize;
  setVisibleClips(filtered.slice(start, start + pageSize));
}, [clips, filterTag, currentPage, pageSize]);
```

### Root Cause

1. Initializing an array state as an empty string (`useState('')`) causes `.map()` runtime crashes on the first render pass.
2. Storing derived pagination slices in local state synchronized via `useEffect` triggers an unnecessary extra render cascade on every page or filter change, violating the Lab 05 Zero-useEffect Law (Slide 8 and Slide 22).

### Verified Manual Fix

Deleted the secondary `useState` and `useEffect` hooks entirely in `app/src/components/EvidenceGrid.jsx`, deriving `filteredClips` and `paginatedClips` purely during render via `useMemo` and keying items with `key={clip._id}`. Confirmed `grep -n "useEffect" src/components/EvidenceGrid.jsx` returns 0 matches.

## Audit Entry 2: Side Effects Placed Inside Reducer and Monolithic Context Re-Renders

### Prompt Used

> Create an appReducer with TOGGLE_THEME and a ThemeToggle button that reads theme from context.

### Broken AI or Legacy Code

```jsx
function appReducer(state, action) {
  if (action.type === 'TOGGLE_THEME') {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme; // Side effect inside reducer
    return { ...state, theme: nextTheme };
  }
  return state;
}

function ThemeToggle() {
  const { state, dispatch } = useAppContext(); // Subscribes to entire monolithic state
  return <button onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>{state.theme}</button>;
}
```

### Root Cause

1. Mutating `document.documentElement.dataset.theme` inside `appReducer` breaks reducer purity; in React 19 `StrictMode`, reducers run twice to detect impure mutations.
2. Reading from a monolithic context causes `ThemeToggle` to re-render whenever unrelated state fields such as `currentPage` or `filterTag` update.

### Verified Manual Fix

1. Kept `appReducer` strictly pure in `app/src/context/appReducer.js` and synchronized `document.documentElement.dataset.theme` inside a single `useEffect([state.theme])` in `app/src/context/AppProvider.jsx`.
2. Split contexts into `AppStateContext` and `AppDispatchContext` (`app/src/context/appContext.js`). `Header` passes the primitive `theme` string prop into `React.memo(ThemeToggle)`, which consumes only `useAppDispatch()`.
3. Verified via automated render-isolation test in `app/src/ex1.test.jsx` that `ThemeToggle` executes 0 additional renders on page shift.

## Audit Entry 3: Fast Refresh Lint Warning From Mixed Context and Component Exports

### Prompt Used

> Export AppStateContext, AppDispatchContext, AppProvider, useAppState, and useAppDispatch from src/context/AppProvider.jsx.

### Broken AI or Legacy Code

```jsx
// All exported from a single .jsx component file
export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);
export function AppProvider({ children }) { /* ... */ }
export function useAppState() { /* ... */ }
export function useAppDispatch() { /* ... */ }
```

### Root Cause

`oxlint` (`react/only-export-components`) flagged 4 warnings because exporting non-component functions and context objects from the same file as a React component breaks Vite Fast Refresh HMR boundaries.

### Verified Manual Fix

Extracted `AppStateContext`, `AppDispatchContext`, `useAppState`, and `useAppDispatch` into `app/src/context/appContext.js` while keeping `AppProvider` in `app/src/context/AppProvider.jsx`. Re-ran `npm run lint` and confirmed `0 warnings and 0 errors`.
