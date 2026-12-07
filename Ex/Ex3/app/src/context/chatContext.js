import { createContext, useContext } from 'react';

export const ChatStateContext = createContext(null);
export const ChatDispatchContext = createContext(null);

export function useChatState() {
  const ctx = useContext(ChatStateContext);
  if (ctx === null) {
    throw new Error('useChatState must be used within a ChatProvider');
  }
  return ctx;
}

export function useChatDispatch() {
  const ctx = useContext(ChatDispatchContext);
  if (ctx === null) {
    throw new Error('useChatDispatch must be used within a ChatProvider');
  }
  return ctx;
}
