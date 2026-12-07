import { useContext } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { ThemeToggle } from './components/ThemeToggle';
import * as appContext from './context/appContext';
import { AppProvider } from './context/AppProvider';
import { appReducer, initialAppState } from './context/appReducer';

describe('Ex1: Pure appReducer', () => {
  it('toggles theme without mutating prior state', () => {
    const prev = Object.freeze({ ...initialAppState });
    const next = appReducer(prev, { type: 'TOGGLE_THEME' });
    expect(next.theme).toBe('light');
    expect(prev.theme).toBe('dark');
  });

  it('resets currentPage to 1 when SET_FILTER is dispatched', () => {
    const pageThree = { ...initialAppState, currentPage: 3 };
    const filtered = appReducer(pageThree, { type: 'SET_FILTER', payload: 'Himass' });
    expect(filtered.filterTag).toBe('Himass');
    expect(filtered.currentPage).toBe(1);
  });

  it('clamps SET_PAGE to at least 1', () => {
    const next = appReducer(initialAppState, { type: 'SET_PAGE', payload: 0 });
    expect(next.currentPage).toBe(1);
  });
});

describe('Ex1: Split Context Guards', () => {
  it('throws when useAppState is used outside AppProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenConsumer() {
      appContext.useAppState();
      return null;
    }
    expect(() => render(<BrokenConsumer />)).toThrow(/useAppState must be used within an AppProvider/);
    spy.mockRestore();
  });

  it('throws when useAppDispatch is used outside AppProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenDispatcher() {
      appContext.useAppDispatch();
      return null;
    }
    expect(() => render(<BrokenDispatcher />)).toThrow(
      /useAppDispatch must be used within an AppProvider/
    );
    spy.mockRestore();
  });
});

describe('Ex1: Derived Pagination and Split Context Render Isolation', () => {
  it('does not re-render ThemeToggle when shifting pages', async () => {
    const user = userEvent.setup();
    const dispatchHookSpy = vi.spyOn(appContext, 'useAppDispatch');

    function HeaderHost() {
      const { theme, currentPage } = appContext.useAppState();
      const rawDispatch = useContext(appContext.AppDispatchContext);
      return (
        <div>
          <ThemeToggle theme={theme} />
          <p data-testid="page-indicator">Page {currentPage}</p>
          <button
            type="button"
            onClick={() => rawDispatch({ type: 'SET_PAGE', payload: currentPage + 1 })}
          >
            Next Page
          </button>
        </div>
      );
    }

    render(
      <AppProvider>
        <HeaderHost />
      </AppProvider>
    );

    // Mount renders ThemeToggle once
    expect(dispatchHookSpy).toHaveBeenCalledTimes(1);

    // Shifting page re-renders HeaderHost, but React.memo skips ThemeToggle because theme prop and dispatch are unchanged
    await user.click(screen.getByRole('button', { name: 'Next Page' }));
    expect(screen.getByTestId('page-indicator')).toHaveTextContent('Page 2');
    expect(dispatchHookSpy).toHaveBeenCalledTimes(1);

    // Toggling theme updates theme prop, so ThemeToggle renders once more and updates dataset.theme
    await user.click(screen.getByRole('button', { name: /switch to light theme/i }));
    expect(dispatchHookSpy).toHaveBeenCalledTimes(2);
    expect(document.documentElement.dataset.theme).toBe('light');

    dispatchHookSpy.mockRestore();
  });

  it('resets pagination to page 1 when switching player filter and produces zero key warnings', async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Go to page 3' }));
    expect(screen.getByRole('button', { name: 'Go to page 3' })).toHaveAttribute(
      'aria-current',
      'page'
    );

    await user.click(screen.getByRole('button', { name: 'Himass' }));
    expect(screen.getByRole('button', { name: 'Go to page 1' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByText(/Showing 6 of 12 clips/i)).toBeInTheDocument();

    const keyWarnings = errorSpy.mock.calls.filter((args) =>
      String(args[0]).toLowerCase().includes('key')
    );
    expect(keyWarnings).toHaveLength(0);
    errorSpy.mockRestore();
  });

  it('supports keyboard activation on filter and theme controls', async () => {
    const user = userEvent.setup();
    render(<App />);

    const themeBtn = screen.getByRole('button', { name: /switch to light theme/i });
    themeBtn.focus();
    await user.keyboard('{Enter}');
    expect(themeBtn).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
