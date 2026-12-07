import { useAppState } from './context/appContext';
import { AppProvider } from './context/AppProvider';
import { EvidenceGrid } from './components/EvidenceGrid';
import { Header } from './components/Header';
import './App.css';

function ArchitectureNotes() {
  return (
    <section className="notes-section" aria-labelledby="notes-heading">
      <h2 id="notes-heading">Sprint 1 Architecture Notes</h2>
      <ul className="notes-list">
        <li>
          <strong>Pure Reducer:</strong> All state transitions occur in <code>appReducer</code>{' '}
          without DOM mutations, storage calls, or network side effects.
        </li>
        <li>
          <strong>Split Context:</strong> <code>AppStateContext</code> and{' '}
          <code>AppDispatchContext</code> isolate state reads from dispatch consumers so memoized
          controls like <code>ThemeToggle</code> skip renders when pagination changes.
        </li>
        <li>
          <strong>Zero-Effect Pagination:</strong> Filtering and slicing are computed during render
          with <code>useMemo</code> using stable <code>clip._id</code> keys.
        </li>
      </ul>
    </section>
  );
}

function DashboardShell() {
  const { activeTab } = useAppState();

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="app-main" tabIndex={-1}>
        {activeTab === 'evidence' ? <EvidenceGrid /> : <ArchitectureNotes />}
      </main>
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <DashboardShell />
    </AppProvider>
  );
}

export default App;
