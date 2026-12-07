import { useReducer } from 'react';
import { ChatDispatchContext, ChatStateContext } from './chatContext';
import { chatReducer, initialChatState } from './chatReducer';

export function ChatProvider({ children, initialState = initialChatState }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  return (
    <ChatStateContext.Provider value={state}>
      <ChatDispatchContext.Provider value={dispatch}>
        {children}
      </ChatDispatchContext.Provider>
    </ChatStateContext.Provider>
  );
}
