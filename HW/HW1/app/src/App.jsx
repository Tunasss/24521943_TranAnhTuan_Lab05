import { useEffect, useMemo, useState } from 'react';
import { NewsTicker } from './components/NewsTicker';
import { ReelCard } from './components/ReelCard';
import { getOrCreateVoterId } from './utils/voterId';
import './App.css';

const PLAYERS = [
  { label: 'All Players', value: 'all' },
  { label: 'Himass', value: 'Himass' },
  { label: 'TanVuu', value: 'TanVuu' },
];

export function App() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [player, setPlayer] = useState('all');
  const [stage, setStage] = useState('all');
  const [voterId] = useState(() => getOrCreateVoterId());
  const [endorseMap, setEndorseMap] = useState({});

  async function handleEndorse(reelId) {
    setEndorseMap((prev) => ({
      ...prev,
      [reelId]: { submitting: true, statusMessage: '' },
    }));

    try {
      const res = await fetch(`/api/v2/reels/${encodeURIComponent(reelId)}/endorse`, {
        method: 'PATCH',
        headers: { 'X-Voter-Id': voterId },
      });

      if (res.status === 409) {
        setEndorseMap((prev) => ({
          ...prev,
          [reelId]: { submitting: false, statusMessage: 'Already endorsed' },
        }));
        return;
      }

      if (!res.ok) {
        let message = `Unable to endorse (HTTP ${res.status})`;
        try {
          const errBody = await res.json();
          if (errBody?.error) {
            message = errBody.error;
          }
        } catch {
          // Keep default message
        }
        setEndorseMap((prev) => ({
          ...prev,
          [reelId]: { submitting: false, statusMessage: message },
        }));
        return;
      }

      const updatedReel = await res.json();
      setReels((prev) =>
        prev.map((item) =>
          item._id === reelId
            ? { ...item, endorsements: updatedReel.endorsements }
            : item
        )
      );
      setEndorseMap((prev) => ({
        ...prev,
        [reelId]: { submitting: false, statusMessage: 'Endorsement recorded.' },
      }));
    } catch {
      setEndorseMap((prev) => ({
        ...prev,
        [reelId]: {
          submitting: false,
          statusMessage: 'Network error while sending endorsement.',
        },
      }));
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadReels() {
      setLoading(true);
      setFetchError('');
      try {
        const res = await fetch('/api/v2/reels', { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Failed to load reels (HTTP ${res.status})`);
        }
        const data = await res.json();
        if (!controller.signal.aborted) {
          setReels(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        if (!controller.signal.aborted) {
          setFetchError(err instanceof Error ? err.message : 'Unable to fetch reels.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadReels();
    return () => {
      controller.abort();
    };
  }, []);

  const stages = useMemo(() => {
    const unique = Array.from(new Set(reels.map((r) => r.stage)));
    return ['all', ...unique];
  }, [reels]);

  const visibleReels = useMemo(() => {
    return reels.filter((reel) => {
      const matchPlayer = player === 'all' || reel.player === player;
      const matchStage = stage === 'all' || reel.stage === stage;
      return matchPlayer && matchStage;
    });
  }, [reels, player, stage]);

  return (
    <div className="hw1-shell" data-voter-ready={Boolean(voterId)}>
      <a href="#reels-feed" className="skip-link">
        Skip to reels feed
      </a>
      <header className="top-bar">
        <div className="brand">
          <h1>Telemetry Reels Feed</h1>
          <p className="neutral-banner">
            Community-submitted, unverified illustrative telemetry samples.
          </p>
        </div>

        <div className="filter-controls">
          <div className="filter-group" role="group" aria-label="Filter by player">
            {PLAYERS.map((item) => (
              <button
                key={item.value}
                type="button"
                className={player === item.value ? 'filter-btn active' : 'filter-btn'}
                aria-pressed={player === item.value}
                onClick={() => setPlayer(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="filter-group" role="group" aria-label="Filter by stage">
            {stages.map((item) => (
              <button
                key={item}
                type="button"
                className={stage === item ? 'filter-btn active' : 'filter-btn'}
                aria-pressed={stage === item}
                onClick={() => setStage(item)}
              >
                {item === 'all' ? 'All Stages' : item}
              </button>
            ))}
          </div>
        </div>
      </header>

      <NewsTicker />

      <main id="reels-feed" tabIndex={-1} className="reels-feed">
        {loading && (
          <p role="status" className="feed-status">
            Loading telemetry reels...
          </p>
        )}
        {fetchError && (
          <p role="alert" className="feed-error">
            {fetchError}
          </p>
        )}
        {!loading &&
          !fetchError &&
          visibleReels.map((reel) => (
            <ReelCard
              key={reel._id}
              reel={reel}
              onEndorse={handleEndorse}
              endorseState={endorseMap[reel._id]}
            />
          ))}
      </main>
    </div>
  );
}

export default App;
