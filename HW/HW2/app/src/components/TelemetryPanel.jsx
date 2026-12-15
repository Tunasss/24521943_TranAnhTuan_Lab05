import { useId } from 'react';
import { sanitizeUntrustedText } from '../agent/sanitize';

export function TelemetryPanel({ reelIds, selectedReelId, onSelectReel, telemetry }) {
  const selectId = useId();

  return (
    <section className="panel-card" aria-labelledby="telemetry-heading">
      <h2 id="telemetry-heading">Telemetry Inspector</h2>
      <div className="field-row">
        <label htmlFor={selectId}>Select Illustrative Reel</label>
        <select
          id={selectId}
          value={selectedReelId}
          onChange={(e) => onSelectReel(e.target.value)}
          className="text-control"
        >
          {reelIds.map((id) => (
            <option key={id} value={id}>
              {id}
            </option>
          ))}
        </select>
      </div>

      {telemetry ? (
        <dl className="metric-list">
          <dt>Player</dt>
          <dd>{telemetry.player}</dd>
          <dt>Stage</dt>
          <dd>{telemetry.stage}</dd>
          <dt>FPS</dt>
          <dd>{telemetry.fps.toFixed(1)}</dd>
          <dt>Vertical Recoil</dt>
          <dd>{telemetry.verticalRecoilDeg.toFixed(1)} deg</dd>
          <dt>Sync Offset</dt>
          <dd>{telemetry.syncOffsetMs} ms</dd>
          <dt>Community Note (Untrusted)</dt>
          <dd>{sanitizeUntrustedText(telemetry.communityNote)}</dd>
        </dl>
      ) : (
        <p role="status">No telemetry found for the selected reel.</p>
      )}
    </section>
  );
}

export default TelemetryPanel;
