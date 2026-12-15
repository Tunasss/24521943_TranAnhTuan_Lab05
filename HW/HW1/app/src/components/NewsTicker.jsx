import { useState } from 'react';

const TICKER_ITEMS = [
  'Community-submitted, unverified telemetry archive demo.',
  'FPS threshold guide: NOMINAL >= 59.4, MARGINAL >= 55.0, DESYNC < 55.0.',
  'Idempotent atomic endorsement guard active via HMAC-SHA256 voter hash.',
  'No verified ruling or factual allegation is asserted by this sample interface.',
];

export function NewsTicker() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="ticker-bar" role="region" aria-label="Telemetry status ticker">
      <button
        type="button"
        className="ticker-toggle-btn"
        aria-pressed={paused}
        onClick={() => setPaused((prev) => !prev)}
      >
        {paused ? 'Resume ticker' : 'Pause ticker'}
      </button>

      <div className="ticker-viewport">
        <div className={paused ? 'ticker-track ticker-paused' : 'ticker-track'}>
          {TICKER_ITEMS.map((text, index) => (
            <span key={index} className="ticker-item">
              {text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default NewsTicker;
