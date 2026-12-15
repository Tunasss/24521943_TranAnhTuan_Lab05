export const ROOMS = [
  { id: 'appeal-hub', label: 'Community Appeal Hub' },
  { id: 'hen-ho', label: 'Hen Ho Nhung Khong Yeu' },
];

export const initialChatState = {
  user: null,
  roomId: 'appeal-hub',
  messages: [],
};

export function chatReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };
    case 'SET_ROOM':
      if (action.payload === state.roomId) {
        return state;
      }
      return {
        ...state,
        roomId: action.payload,
        messages: [],
      };
    case 'SET_HISTORY':
      return {
        ...state,
        messages: Array.isArray(action.payload) ? action.payload : [],
      };
    case 'APPEND_MESSAGE': {
      const incoming = action.payload;
      if (!incoming || !incoming._id) {
        return state;
      }
      if (state.messages.some((msg) => msg._id === incoming._id)) {
        return state;
      }
      return {
        ...state,
        messages: [...state.messages, incoming],
      };
    }
    default:
      return state;
  }
}
