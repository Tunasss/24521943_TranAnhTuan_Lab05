import { LogIn, LogOut, Menu, Send, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useChatDispatch, useChatState } from '../context/chatContext';
import { ROOMS } from '../context/chatReducer';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom';
import {
  getCurrentIdToken,
  isFirebaseConfigured,
  signInWithGoogle,
  signOutUser,
  subscribeToAuthState,
} from '../lib/firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';

export function ChatWorkspace({ apiBaseUrl = API_BASE_URL, realtimeOptions }) {
  const { roomId, messages, user, statusMessage } = useChatState();
  const dispatch = useChatDispatch();
  const [draft, setDraft] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useRealtimeRoom(roomId, realtimeOptions);

  useEffect(() => {
    return subscribeToAuthState((firebaseUser) => {
      if (firebaseUser) {
        dispatch({
          type: 'SET_USER',
          payload: {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email || 'Signed-in User',
          },
        });
      } else {
        dispatch({ type: 'SET_USER', payload: null });
      }
    });
  }, [dispatch]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHistory() {
      try {
        const res = await fetch(`${apiBaseUrl}/api/messages/${roomId}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data)) {
          dispatch({ type: 'SET_MESSAGES', payload: data });
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          dispatch({
            type: 'SET_STATUS',
            payload: `API offline for room-${roomId} (start Ex3 server to persist messages)`,
          });
        }
      }
    }

    loadHistory();
    return () => controller.abort();
  }, [apiBaseUrl, roomId, dispatch]);

  const handleAuthAction = async () => {
    try {
      if (user) {
        await signOutUser();
        dispatch({ type: 'SET_STATUS', payload: 'Signed out' });
      } else {
        await signInWithGoogle();
        dispatch({ type: 'SET_STATUS', payload: 'Signed in with Google' });
      }
    } catch (err) {
      dispatch({ type: 'SET_STATUS', payload: err.message || 'Authentication failed' });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    setSubmitting(true);
    try {
      const token = await getCurrentIdToken();
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${apiBaseUrl}/api/messages`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          roomId,
          text: trimmed,
          role: 'member',
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `HTTP ${response.status}`);
      }

      const saved = await response.json();
      dispatch({ type: 'APPEND_MESSAGE', payload: saved });
      setDraft('');
      dispatch({ type: 'SET_STATUS', payload: `Message sent to room-${roomId}` });
    } catch (err) {
      dispatch({ type: 'SET_STATUS', payload: err.message || 'Failed to send message' });
    } finally {
      setSubmitting(false);
    }
  };

  const activeRoom = ROOMS.find((room) => room.id === roomId) || ROOMS[0];

  return (
    <div className="chat-shell">
      <a href="#chat-main" className="skip-link">
        Skip to chat workspace
      </a>

      <header className="chat-topbar">
        <div className="topbar-title-group">
          <button
            type="button"
            className="drawer-toggle"
            aria-expanded={drawerOpen}
            aria-controls="room-drawer"
            aria-label="Toggle rooms drawer"
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <Menu size={18} aria-hidden="true" />
            <span>Rooms</span>
          </button>
          <h1>Real-Time Agentic Chat Workspace</h1>
        </div>

        <div className="topbar-actions">
          <span className="auth-badge">
            {user
              ? `Signed in: ${user.name}`
              : isFirebaseConfigured
                ? 'Guest (Sign in to post)'
                : 'Firebase unconfigured (see app/.env.example)'}
          </span>
          <button type="button" className="auth-btn" onClick={handleAuthAction}>
            {user ? <LogOut size={16} aria-hidden="true" /> : <LogIn size={16} aria-hidden="true" />}
            <span>{user ? 'Sign Out' : 'Google Sign In'}</span>
          </button>
        </div>
      </header>

      <div className="chat-workspace-container">
        <aside
          id="room-drawer"
          className="chat-drawer"
          data-open={drawerOpen}
          aria-label="Chat rooms"
        >
          <h2>Channels</h2>
          <ul className="room-list">
            {ROOMS.map((room) => (
              <li key={room.id}>
                <button
                  type="button"
                  className={room.id === roomId ? 'room-btn active' : 'room-btn'}
                  aria-current={room.id === roomId ? 'true' : undefined}
                  onClick={() => {
                    dispatch({ type: 'SET_ROOM', payload: room.id });
                    setDrawerOpen(false);
                  }}
                >
                  <strong>{room.name}</strong>
                  <span className="room-desc">{room.description}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <main id="chat-main" className="chat-main" tabIndex={-1}>
          <div className="status-bar" role="status" aria-live="polite">
            <span>
              <ShieldCheck size={16} aria-hidden="true" /> Active channel: {activeRoom.name} (room-
              {roomId})
            </span>
            <span>{statusMessage}</span>
          </div>

          <section
            className="message-feed"
            aria-label="Live room messages"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.length === 0 ? (
              <p className="empty-state">
                No messages in this room yet. Messages pushed over Pusher appear here automatically.
              </p>
            ) : (
              messages.map((msg) => (
                <article key={msg._id} className="chat-bubble">
                  <div className="bubble-meta">
                    <strong>{msg.senderName || 'Verified User'}</strong>
                    <span>{msg.role || 'member'}</span>
                  </div>
                  <p className="bubble-text">{msg.text}</p>
                </article>
              ))
            )}
          </section>

          <form className="chat-form" onSubmit={handleSubmit}>
            <label htmlFor="chat-message-input" className="sr-only">
              Write a message for {activeRoom.name}
            </label>
            <input
              id="chat-message-input"
              type="text"
              className="chat-input"
              maxLength={500}
              placeholder={`Post to ${activeRoom.name}...`}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button
              type="submit"
              className="chat-send-btn"
              disabled={submitting || !draft.trim()}
              aria-label="Send message"
            >
              <Send size={16} aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
