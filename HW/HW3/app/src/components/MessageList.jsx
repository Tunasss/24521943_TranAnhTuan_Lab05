export function MessageList({ messages, loading, error, roomLabel }) {
  return (
    <div
      className="message-log"
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      aria-label={`${roomLabel} messages`}
    >
      {loading && (
        <p role="status" className="log-status">
          Loading messages...
        </p>
      )}
      {error && (
        <p role="alert" className="log-error">
          {error}
        </p>
      )}
      {!loading && !error && messages.length === 0 && (
        <p className="log-empty">No messages in {roomLabel} yet.</p>
      )}
      {messages.map((msg) => (
        <article key={msg._id} className="message-bubble">
          <header className="message-meta">
            <strong className="message-sender">{msg.senderName}</strong>
            <span className="message-role">{msg.role || 'member'}</span>
            {msg.createdAt && (
              <time className="message-time" dateTime={msg.createdAt}>
                {new Date(msg.createdAt).toLocaleTimeString()}
              </time>
            )}
          </header>
          {/* Plain text rendering only — prevents XSS */}
          <p className="message-text">{msg.text}</p>
        </article>
      ))}
    </div>
  );
}

export default MessageList;
