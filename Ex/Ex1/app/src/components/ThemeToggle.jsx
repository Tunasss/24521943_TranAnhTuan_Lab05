import { memo } from 'react';
import { useAppDispatch } from '../context/AppProvider';

function ThemeToggleBase({ theme }) {
  const dispatch = useAppDispatch();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      {isDark ? 'Dark Theme' : 'Light Theme'}
    </button>
  );
}

export const ThemeToggle = memo(ThemeToggleBase);
ThemeToggle.displayName = 'ThemeToggle';
