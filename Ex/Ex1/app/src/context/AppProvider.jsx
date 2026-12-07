import { useEffect, useReducer } from 'react';
import { AppDispatchContext, AppStateContext } from './appContext';
import { appReducer, initialAppState } from './appReducer';

export function AppProvider({ children, initialState = initialAppState }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}
