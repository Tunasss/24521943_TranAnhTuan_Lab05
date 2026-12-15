export function BanTimelinePanel({ timeline }) {
  return (
    <section className="panel-card" aria-labelledby="timeline-heading">
      <h2 id="timeline-heading">Ban Timeline Comparison</h2>
      {timeline ? (
        <dl className="metric-list">
          <dt>Reel ID</dt>
          <dd>{timeline.reelId}</dd>
          <dt>Clip Event Timestamp</dt>
          <dd>{timeline.clipEventTimestamp}</dd>
          <dt>Ban Log Timestamp</dt>
          <dd>{timeline.banTimestamp}</dd>
          <dt>Delta (Seconds)</dt>
          <dd>{timeline.deltaSeconds} s</dd>
          <dt>Neutral Comparison</dt>
          <dd>{timeline.summary}</dd>
          <dt>Source Classification</dt>
          <dd>{timeline.sourceLabel}</dd>
        </dl>
      ) : (
        <p role="status">No timeline record found for the selected reel.</p>
      )}
    </section>
  );
}

export default BanTimelinePanel;
