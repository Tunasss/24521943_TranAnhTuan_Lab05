export function EvidenceCard({ clip }) {
  const statusLabel =
    clip.fps >= 59.4 ? 'Nominal' : clip.fps >= 55 ? 'Marginal' : 'Desync';

  return (
    <article className="evidence-card" aria-labelledby={`clip-title-${clip._id}`}>
      <div className="card-header">
        <span className="player-tag">{clip.tag}</span>
        <span className="stage-tag">{clip.stage}</span>
      </div>
      <h3 id={`clip-title-${clip._id}`} className="card-title">
        {clip.title}
      </h3>
      <dl className="telemetry-list">
        <div className="telemetry-item">
          <dt>FPS</dt>
          <dd>{clip.fps.toFixed(1)}</dd>
        </div>
        <div className="telemetry-item">
          <dt>Recoil</dt>
          <dd>{clip.verticalRecoilDeg.toFixed(1)} deg</dd>
        </div>
        <div className="telemetry-item">
          <dt>Sync Offset</dt>
          <dd>{clip.syncOffsetMs} ms</dd>
        </div>
        <div className="telemetry-item">
          <dt>Status</dt>
          <dd>{statusLabel}</dd>
        </div>
      </dl>
    </article>
  );
}
