import { useEffect, useState } from 'react';
import { ReelCard } from './components/ReelCard';
import { FALLBACK_REELS } from './data/fallbackReels';
import './styles/Reels.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export function App({ apiBaseUrl = API_BASE_URL }) {
  const [reels, setReels] = useState(FALLBACK_REELS);
  const [statusMessage, setStatusMessage] = useState('Loading telemetry reels...');
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReels() {
      try {
        const response = await fetch(`${apiBaseUrl}/api/v2/reels`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setReels(data);
          setStatusMessage(`Connected to API (${data.length} reels loaded)`);
        } else {
          setStatusMessage('Connected to API (no seeded reels found; displaying local samples)');
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        setStatusMessage('Offline preview mode (start Ex2 server for MongoDB persistence)');
      }
    }

    loadReels();
    return () => controller.abort();
  }, [apiBaseUrl]);

  const handleEndorse = async (reelId) => {
    setPendingId(reelId);
    try {
      const response = await fetch(`${apiBaseUrl}/api/v2/reels/${reelId}/endorse`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `Endorse failed with HTTP ${response.status}`);
      }

      const updatedReel = await response.json();
      setReels((prev) =>
        prev.map((item) =>
          item._id === updatedReel._id
            ? { ...item, endorsements: updatedReel.endorsements }
            : item
        )
      );
      setStatusMessage(`Endorsed "${updatedReel.title}" (${updatedReel.endorsements} total)`);
    } catch (err) {
      setStatusMessage(err.message || 'Unable to endorse reel');
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="reels-app">
      <header className="reels-banner">
        <h1>60fps Telemetry Reels Feed</h1>
        <p className="reels-status" role="status" aria-live="polite">
          {statusMessage}
        </p>
      </header>

      <main className="reels-feed" aria-label="Vertical video reels">
        {reels.map((reel) => (
          <ReelCard
            key={reel._id}
            reel={reel}
            onEndorse={handleEndorse}
            isEndorsing={pendingId === reel._id}
          />
        ))}
      </main>
    </div>
  );
}

export default App;
