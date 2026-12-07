import { useEffect, useRef, useState } from 'react';

export function ReelCard({ reel, onEndorse, isEndorsing = false }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const videoEl = videoRef.current;
        if (!videoEl) return;

        if (entry.isIntersecting) {
          const playPromise = videoEl.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise
              .then(() => {
                setIsPlaying(true);
              })
              .catch(() => {
                setIsPlaying(false);
              });
          } else {
            setIsPlaying(true);
          }
        } else {
          videoEl.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.75 }
    );

    observer.observe(containerEl);
    return () => observer.disconnect();
  }, []);

  const handleTogglePlayback = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (isPlaying) {
      videoEl.pause();
      setIsPlaying(false);
    } else {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(true);
      }
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const telemetryText = `${reel.title} | ${Number(reel.fps).toFixed(1)} FPS | Recoil ${Number(
    reel.verticalRecoilDeg
  ).toFixed(1)} deg`;

  return (
    <article
      ref={containerRef}
      className="reel-card"
      aria-labelledby={`reel-title-${reel._id}`}
    >
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={isMuted}
        playsInline
        loop
        preload="metadata"
      />

      <div className="reel-overlay">
        <div className="reel-meta">
          <h2 id={`reel-title-${reel._id}`} className="reel-title">
            {reel.title}
          </h2>
          <dl className="reel-metrics">
            <div>
              <dt>FPS</dt>
              <dd>{Number(reel.fps).toFixed(1)}</dd>
            </div>
            <div>
              <dt>Vertical Recoil</dt>
              <dd>{Number(reel.verticalRecoilDeg).toFixed(1)} deg</dd>
            </div>
            <div>
              <dt>Endorsements</dt>
              <dd data-testid={`endorse-count-${reel._id}`}>{reel.endorsements}</dd>
            </div>
          </dl>

          <div className="ticker-viewport" aria-label="Telemetry marquee">
            <div className="ticker-track">
              <span>{telemetryText}</span>
              <span aria-hidden="true">{telemetryText}</span>
            </div>
          </div>
        </div>

        <div className="reel-actions" role="group" aria-label={`Controls for ${reel.title}`}>
          <button
            type="button"
            className="reel-btn"
            aria-pressed={isPlaying}
            aria-label={isPlaying ? `Pause ${reel.title}` : `Play ${reel.title}`}
            onClick={handleTogglePlayback}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            className="reel-btn"
            aria-pressed={isMuted}
            aria-label={isMuted ? `Unmute ${reel.title}` : `Mute ${reel.title}`}
            onClick={handleToggleMute}
          >
            {isMuted ? 'Muted' : 'Sound On'}
          </button>

          <button
            type="button"
            className="reel-btn reel-btn-primary"
            aria-label={`Endorse ${reel.title} (${reel.endorsements} endorsements)`}
            aria-busy={isEndorsing}
            disabled={isEndorsing}
            onClick={() => onEndorse(reel._id)}
          >
            Endorse ({reel.endorsements})
          </button>
        </div>
      </div>
    </article>
  );
}
