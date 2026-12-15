import { getBadgeState } from '../utils/telemetry';

const BADGE_META = {
  NOMINAL: { symbol: '[OK]', className: 'badge-nominal' },
  MARGINAL: { symbol: '[WARN]', className: 'badge-marginal' },
  DESYNC: { symbol: '[ALERT]', className: 'badge-desync' },
};

export function RecoilTelemetryHud({ fps, verticalRecoilDeg, syncOffsetMs }) {
  const state = getBadgeState(fps);
  const meta = BADGE_META[state];

  return (
    <aside className="telemetry-hud" aria-label="Recoil telemetry summary">
      <div className={`telemetry-badge ${meta.className}`}>
        <span className="badge-symbol" aria-hidden="true">
          {meta.symbol}
        </span>
        <span>{state}</span>
      </div>

      <dl className="hud-metrics">
        <div className="hud-metric">
          <dt>FPS</dt>
          <dd>{Number(fps).toFixed(1)}</dd>
        </div>
        <div className="hud-metric">
          <dt>Vertical Recoil</dt>
          <dd>{Number(verticalRecoilDeg).toFixed(1)} deg</dd>
        </div>
        <div className="hud-metric">
          <dt>Sync Offset</dt>
          <dd>{Number(syncOffsetMs)} ms</dd>
        </div>
      </dl>
    </aside>
  );
}

export default RecoilTelemetryHud;
