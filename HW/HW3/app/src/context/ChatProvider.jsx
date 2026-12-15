import { useReducer } from 'react';
import { AppDispatchContext, AppStateContext } from './chatContext';
import { chatReducer, initialChatState } from './chatReducer';

export function ChatProvider({ children, initialState = initialChatState }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

export default ChatProvider;
