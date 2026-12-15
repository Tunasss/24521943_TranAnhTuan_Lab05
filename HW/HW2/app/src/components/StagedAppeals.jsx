import { useEffect, useState } from 'react';
import {
  discardAppeal,
  getStagedAppeals,
  subscribeStagedAppeals,
} from '../services/evidenceService';

export function StagedAppeals() {
  const [drafts, setDrafts] = useState(() => getStagedAppeals());

  useEffect(() => {
    return subscribeStagedAppeals(setDrafts);
  }, []);

  return (
    <section className="panel-card" aria-labelledby="staged-heading">
      <h2 id="staged-heading">Staged Appeals ({drafts.length})</h2>
      {drafts.length === 0 ? (
        <p className="muted-copy">
          No drafts staged yet. Drafts created by the human form or approved via WebMCP appear here.
        </p>
      ) : (
        <ul className="draft-list">
          {drafts.map((draft) => (
            <li key={draft.draftId} className="draft-item">
              <div className="draft-header">
                <span className="draft-badge">{draft.status}</span>
                <span className="source-badge">{draft.source}</span>
                <span className="reel-badge">{draft.reelId}</span>
              </div>
              <p className="draft-message">{draft.message}</p>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => discardAppeal(draft.draftId)}
              >
                Discard
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default StagedAppeals;
