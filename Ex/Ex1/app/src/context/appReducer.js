export const initialAppState = {
  theme: 'dark',
  activeTab: 'evidence',
  filterTag: '',
  currentPage: 1,
  pageSize: 6,
};

export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return {
        ...state,
        theme: state.theme === 'dark' ? 'light' : 'dark',
      };
    case 'SET_TAB':
      return {
        ...state,
        activeTab: action.payload,
      };
    case 'SET_FILTER':
      return {
        ...state,
        filterTag: action.payload,
        currentPage: 1,
      };
    case 'SET_PAGE': {
      const nextPage = Math.max(1, Number(action.payload) || 1);
      return {
        ...state,
        currentPage: nextPage,
      };
    }
    default:
      return state;
  }
}
