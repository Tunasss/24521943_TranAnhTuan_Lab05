import { useMemo } from 'react';
import { useAppDispatch, useAppState } from '../context/AppProvider';
import { EVIDENCE_CLIPS } from '../data/clips';
import { EvidenceCard } from './EvidenceCard';

const FILTER_OPTIONS = [
  { label: 'All Players', value: '' },
  { label: 'Himass', value: 'Himass' },
  { label: 'TanVuu', value: 'TanVuu' },
];

export function EvidenceGrid({ clips = EVIDENCE_CLIPS }) {
  const { filterTag, currentPage, pageSize } = useAppState();
  const dispatch = useAppDispatch();

  const filteredClips = useMemo(() => {
    if (!filterTag) {
      return clips;
    }
    return clips.filter((clip) => clip.tag === filterTag);
  }, [clips, filterTag]);

  const totalPages = Math.max(1, Math.ceil(filteredClips.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedClips = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return filteredClips.slice(startIdx, startIdx + pageSize);
  }, [filteredClips, safePage, pageSize]);

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, idx) => idx + 1),
    [totalPages]
  );

  return (
    <section className="evidence-section" aria-labelledby="evidence-heading">
      <div className="section-toolbar">
        <div>
          <h2 id="evidence-heading">Telemetry Clip Archive</h2>
          <p className="results-summary" aria-live="polite">
            Showing {paginatedClips.length} of {filteredClips.length} clips (Page {safePage} of{' '}
            {totalPages})
          </p>
        </div>

        <div className="filter-group" role="group" aria-label="Filter clips by player">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              className={filterTag === option.value ? 'filter-btn active' : 'filter-btn'}
              aria-pressed={filterTag === option.value}
              onClick={() => dispatch({ type: 'SET_FILTER', payload: option.value })}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="evidence-container">
        <div className="evidence-grid">
          {paginatedClips.map((clip) => (
            <EvidenceCard key={clip._id} clip={clip} />
          ))}
        </div>
      </div>

      <nav className="pagination-nav" aria-label="Clip pagination">
        <button
          type="button"
          className="page-btn"
          aria-label="Previous page"
          disabled={safePage <= 1}
          onClick={() => dispatch({ type: 'SET_PAGE', payload: safePage - 1 })}
        >
          Previous
        </button>

        <div className="page-numbers">
          {pageNumbers.map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              className={pageNum === safePage ? 'page-btn active' : 'page-btn'}
              aria-label={`Go to page ${pageNum}`}
              aria-current={pageNum === safePage ? 'page' : undefined}
              onClick={() => dispatch({ type: 'SET_PAGE', payload: pageNum })}
            >
              {pageNum}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="page-btn"
          aria-label="Next page"
          disabled={safePage >= totalPages}
          onClick={() => dispatch({ type: 'SET_PAGE', payload: safePage + 1 })}
        >
          Next
        </button>
      </nav>
    </section>
  );
}
