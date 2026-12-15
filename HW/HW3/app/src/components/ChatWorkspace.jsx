import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppState } from '../context/chatContext';
import { ROOMS } from '../context/chatReducer';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom';
import { useRoomHistory } from '../hooks/useRoomHistory';
import {
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
} from '../lib/firebase';
import { MessageForm } from './MessageForm';
import { MessageList } from './MessageList';
import { RoomList } from './RoomList';

export function ChatWorkspace() {
  const { user, roomId, messages } = useAppState();
  const dispatch = useAppDispatch();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [authError, setAuthError] = useState('');
  const toggleBtnRef = useRef(null);

  useEffect(() => {
    return subscribeAuthState((firebaseUser) => {
      dispatch({ type: 'SET_USER', payload: firebaseUser });
    });
  }, [dispatch]);

  useRealtimeRoom(roomId, dispatch);
  const { loading, error: historyError } = useRoomHistory(roomId, user, dispatch);

  useEffect(() => {
    if (!drawerOpen) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        toggleBtnRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawerOpen]);

  const activeRoom = ROOMS.find((r) => r.id === roomId) || ROOMS[0];

  function handleSelectRoom(nextRoomId) {
    dispatch({ type: 'SET_ROOM', payload: nextRoomId });
    if (drawerOpen) {
      setDrawerOpen(false);
      toggleBtnRef.current?.focus();
    }
  }

  async function handleSignIn() {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  }

  async function handleSignOut() {
    setAuthError('');
    try {
      await signOutUser();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-out failed.');
    }
  }

  return (
    <div className="chat-workspace-shell">
      <a href="#chat-main" className="skip-link">
        Skip to chat stream
      </a>

      <header className="workspace-header">
        <div className="header-left">
          <button
            ref={toggleBtnRef}
            type="button"
            className="drawer-toggle-btn"
            aria-expanded={drawerOpen}
            aria-controls="room-drawer-panel"
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            Rooms
          </button>
          <div>
            <h1>{activeRoom.label}</h1>
            <p className="workspace-subtitle">Room ID: {activeRoom.id}</p>
          </div>
        </div>

        <div className="auth-controls">
          {user ? (
            <>
              <span className="user-badge">{user.displayName || user.email || 'Signed in'}</span>
              <button type="button" className="auth-btn" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <button type="button" className="auth-btn auth-primary" onClick={handleSignIn}>
              Sign in with Google
            </button>
          )}
        </div>
      </header>

      {authError && (
        <p role="alert" className="auth-error">
          <strong>Auth Error:</strong> {authError}
        </p>
      )}

      <div className="chat-workspace">
        <div className="workspace-layout">
          <aside
            id="room-drawer-panel"
            className="room-drawer"
            data-open={drawerOpen ? 'true' : 'false'}
            aria-label="Room navigation drawer"
          >
            <RoomList activeRoomId={roomId} onSelectRoom={handleSelectRoom} />
          </aside>

          <main id="chat-main" tabIndex={-1} className="chat-main">
            <MessageList
              messages={messages}
              loading={loading}
              error={historyError}
              roomLabel={activeRoom.label}
            />
            <MessageForm
              roomId={roomId}
              roomLabel={activeRoom.label}
              user={user}
              onSent={(created) => dispatch({ type: 'APPEND_MESSAGE', payload: created })}
            />
          </main>
        </div>
      </div>
    </div>
  );
}

export default ChatWorkspace;
