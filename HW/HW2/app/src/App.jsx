import { useMemo, useState } from 'react';
import { useWebMcpTools } from './agent/useWebMcpTools';
import { AppealComposer } from './components/AppealComposer';
import { BanTimelinePanel } from './components/BanTimelinePanel';
import { StagedAppeals } from './components/StagedAppeals';
import { TelemetryPanel } from './components/TelemetryPanel';
import {
  compareBanTimeline,
  listReelIds,
  queryTelemetry,
} from './services/evidenceService';
import './App.css';

export function App() {
  useWebMcpTools();

  const reelIds = useMemo(() => listReelIds(), []);
  const [selectedReelId, setSelectedReelId] = useState(reelIds[0] || '');

  const telemetry = useMemo(() => queryTelemetry(selectedReelId), [selectedReelId]);
  const timeline = useMemo(() => compareBanTimeline(selectedReelId), [selectedReelId]);

  return (
    <div className="hw2-shell">
      <a href="#copilot-main" className="skip-link">
        Skip to workspace
      </a>

      <header className="hw2-header">
        <h1>Agentic WebMCP Copilot</h1>
        <p className="hw2-subtitle">
          Dual human &amp; WebMCP interface sharing one validated service layer. Illustrative
          sample data only (community-submitted, unverified).
        </p>
      </header>

      <main id="copilot-main" tabIndex={-1} className="hw2-grid">
        <TelemetryPanel
          reelIds={reelIds}
          selectedReelId={selectedReelId}
          onSelectReel={setSelectedReelId}
          telemetry={telemetry}
        />
        <BanTimelinePanel timeline={timeline} />
        <AppealComposer
          selectedReelId={selectedReelId}
          telemetry={telemetry}
          timeline={timeline}
        />
        <StagedAppeals />
      </main>
    </div>
  );
}

export default App;
