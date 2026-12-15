import { useEffect, useRef, useState } from 'react';
import { RecoilTelemetryHud } from './RecoilTelemetryHud';

export function ReelCard({ reel, onEndorse, endorseState }) {
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const target = cardRef.current;
    const video = videoRef.current;
    if (!target || !video || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.75) {
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
            }
          } else {
            video.pause();
            setIsPlaying(false);
          }
        }
      },
      { threshold: 0.75 }
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  function handleTogglePlayback() {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (video.paused) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(true);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  return (
    <article
      ref={cardRef}
      className="reel-card"
      aria-labelledby={`reel-title-${reel._id}`}
    >
      <div className="reel-media-frame">
        <video
          ref={videoRef}
          className="reel-video"
          src={reel.videoUrl}
          muted
          loop
          playsInline
          aria-label={`Illustrative telemetry clip for ${reel.player}`}
        />

        <div className="reel-overlay">
          <div className="reel-meta">
            <span className="pill-tag">{reel.player}</span>
            <span className="pill-tag pill-stage">{reel.stage}</span>
            <span className="pill-tag pill-neutral">Community-submitted, unverified</span>
          </div>

          <h2 id={`reel-title-${reel._id}`} className="reel-title">
            {reel.title}
          </h2>

          <RecoilTelemetryHud
            fps={reel.fps}
            verticalRecoilDeg={reel.verticalRecoilDeg}
            syncOffsetMs={reel.syncOffsetMs}
          />

          <div className="reel-actions">
            <button
              type="button"
              className="action-btn"
              aria-pressed={isPlaying}
              onClick={handleTogglePlayback}
            >
              {isPlaying ? 'Pause video' : 'Play video'}
            </button>

            {onEndorse && (
              <button
                type="button"
                className="action-btn action-endorse"
                disabled={endorseState?.submitting}
                onClick={() => onEndorse(reel._id)}
              >
                Endorse ({reel.endorsements})
              </button>
            )}
          </div>

          {endorseState?.statusMessage && (
            <p role="status" className="endorse-status">
              {endorseState.statusMessage}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default ReelCard;
