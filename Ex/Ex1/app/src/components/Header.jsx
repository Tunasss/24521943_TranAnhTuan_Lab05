import { useAppDispatch, useAppState } from '../context/AppProvider';
import { ThemeToggle } from './ThemeToggle';

const TABS = [
  { id: 'evidence', label: 'Evidence Grid' },
  { id: 'overview', label: 'Architecture Notes' },
];

export function Header() {
  const { theme, activeTab } = useAppState();
  const dispatch = useAppDispatch();

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand-block">
          <h1>Telemetry Evidence Dashboard</h1>
          <p className="brand-subtitle">
            Pure useReducer, Split Context, and Zero-Effect Derived Pagination
          </p>
        </div>

        <div className="header-controls">
          <nav className="tab-nav" aria-label="Dashboard sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeTab === tab.id ? 'tab-btn active' : 'tab-btn'}
                aria-current={activeTab === tab.id ? 'page' : undefined}
                onClick={() => dispatch({ type: 'SET_TAB', payload: tab.id })}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <ThemeToggle theme={theme} />
        </div>
      </div>
    </header>
  );
}
