import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '';

export function useRoomHistory(roomId, user, dispatch) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!roomId || !user) {
      setLoading(false);
      setError('');
      return undefined;
    }

    const controller = new AbortController();

    async function loadHistory() {
      setLoading(true);
      setError('');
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
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Failed to load history.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadHistory();
    return () => {
      controller.abort();
    };
  }, [roomId, user, dispatch]);

  return { loading, error };
}

export default useRoomHistory;
