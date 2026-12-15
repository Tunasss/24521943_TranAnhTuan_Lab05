import { useId, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '';

export function MessageForm({ roomId, roomLabel, user, onSent }) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();

    if (!user) {
      setError('Sign in with Google before posting messages.');
      return;
    }

    if (trimmed.length < 1) {
      setError('Message cannot be empty.');
      return;
    }

    if (trimmed.length > 500) {
      setError('Message must be at most 500 characters.');
      return;
    }

    setError('');
    setSending(true);
    try {
      const token = typeof user.getIdToken === 'function' ? await user.getIdToken() : '';
      const res = await fetch(`${API_BASE}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ roomId, text: trimmed }),
      });

      if (!res.ok) {
        let msg = `Failed to send message (HTTP ${res.status}).`;
        try {
          const body = await res.json();
          if (body?.error) {
            msg = body.error;
          }
        } catch {
          // Keep default message
        }
        throw new Error(msg);
      }

      const created = await res.json();
      setText('');
      if (typeof onSent === 'function') {
        onSent(created);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="message-form">
      <div className="form-field">
        <label htmlFor={inputId}>Message to {roomLabel} (1-500 chars)</label>
        <input
          id={inputId}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={!user || sending}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          placeholder={user ? 'Type a message...' : 'Sign in to join the conversation'}
          className="message-input"
        />
      </div>

      {error && (
        <p id={errorId} role="alert" className="form-error">
          <strong>Error:</strong> {error}
        </p>
      )}

      <button type="submit" className="send-btn" disabled={!user || sending}>
        {sending ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
}

export default MessageForm;
