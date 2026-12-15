import { useId, useState } from 'react';
import { sanitizeUntrustedText } from '../agent/sanitize';
import { appealSchema } from '../agent/schemas';
import { stageAppeal } from '../services/evidenceService';

export function AppealComposer({ selectedReelId, telemetry, timeline }) {
  const messageId = useId();
  const errorId = `${messageId}-error`;
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setStatus('');

    const verifiedData = {
      ...(telemetry
        ? {
            fps: telemetry.fps,
            verticalRecoilDeg: telemetry.verticalRecoilDeg,
            syncOffsetMs: telemetry.syncOffsetMs,
          }
        : {}),
      ...(timeline
        ? {
            deltaSeconds: timeline.deltaSeconds,
            summary: timeline.summary,
          }
        : {}),
    };

    const sanitized = sanitizeUntrustedText(message, 500);
    const parsed = appealSchema.safeParse({
      reelId: selectedReelId,
      verifiedData,
      message: sanitized,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please enter a valid appeal draft message.');
      return;
    }

    setError('');
    stageAppeal(parsed.data, 'human-staged');
    setMessage('');
    setStatus(`Draft staged for ${selectedReelId}.`);
  }

  return (
    <section className="panel-card" aria-labelledby="composer-heading">
      <h2 id="composer-heading">Appeal Draft Composer</h2>
      <form onSubmit={handleSubmit} noValidate className="composer-form">
        <div className="field-row">
          <label htmlFor={messageId}>Draft Note for {selectedReelId} (1-500 chars)</label>
          <textarea
            id={messageId}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : undefined}
            placeholder="Summarize neutral telemetry observations for review..."
            className="text-control"
          />
        </div>

        {error && (
          <p id={errorId} role="alert" className="alert-box">
            <strong>Error:</strong> {error}
          </p>
        )}

        {status && (
          <p role="status" className="status-box">
            {status}
          </p>
        )}

        <button type="submit" className="primary-btn">
          Stage draft
        </button>
      </form>
    </section>
  );
}

export default AppealComposer;
