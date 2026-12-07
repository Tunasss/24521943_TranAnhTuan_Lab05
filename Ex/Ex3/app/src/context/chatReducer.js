export const ROOMS = [
  {
    id: 'community-appeal-hub',
    name: 'Community Appeal Hub',
    description: 'Telemetry verification and public appeal discussion',
  },
  {
    id: 'tactical-review',
    name: 'Tactical Review Room',
    description: 'Frame sync benchmarks and live analysis notes',
  },
];

export const initialChatState = {
  roomId: ROOMS[0].id,
  messages: [],
  user: null,
  statusMessage: 'Ready',
};

export function chatReducer(state, action) {
  switch (action.type) {
    case 'SET_ROOM':
      return {
        ...state,
        roomId: action.payload,
        messages: [],
        statusMessage: `Switched to room-${action.payload}`,
      };
    case 'SET_MESSAGES': {
      const seen = new Set();
      const merged = [];
      for (const msg of [...(action.payload || []), ...state.messages]) {
        if (msg && msg._id && !seen.has(msg._id)) {
          seen.add(msg._id);
          merged.push(msg);
        }
      }
      return {
        ...state,
        messages: merged,
      };
    }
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
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };
    case 'SET_STATUS':
      return {
        ...state,
        statusMessage: action.payload,
      };
    default:
      return state;
  }
}
