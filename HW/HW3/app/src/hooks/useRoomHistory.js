import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '';

export function useRoomHistory(roomId, user, dispatch) {
  const [status, setStatus] = useState({ loadedKey: '', error: '' });
  const requestKey = roomId && user ? `${roomId}:${user.uid || 'auth'}` : '';

  useEffect(() => {
    if (!requestKey) {
      return undefined;
    }

    const controller = new AbortController();

    async function loadHistory() {
      try {
        const token = typeof user.getIdToken === 'function' ? await user.getIdToken() : '';
        const res = await fetch(
          `${API_BASE}/api/messages?roomId=${encodeURIComponent(roomId)}`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            signal: controller.signal,
          }
        );

        if (!res.ok) {
          throw new Error(`Unable to load chat history (HTTP ${res.status}).`);
        }

        const data = await res.json();
        if (!controller.signal.aborted) {
          dispatch({ type: 'SET_HISTORY', payload: data });
          setStatus({ loadedKey: requestKey, error: '' });
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        if (!controller.signal.aborted) {
          setStatus({
            loadedKey: requestKey,
            error: err instanceof Error ? err.message : 'Failed to load history.',
          });
        }
      }
    }

    loadHistory();
    return () => {
      controller.abort();
    };
  }, [requestKey, roomId, user, dispatch]);

  const loading = Boolean(requestKey) && status.loadedKey !== requestKey;
  const error = status.loadedKey === requestKey ? status.error : '';

  return { loading, error };
}

export default useRoomHistory;
