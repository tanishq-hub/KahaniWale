import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Film, Image as ImageIcon, Info, X } from 'lucide-react';
import './MediaModal.css';

export default function MediaModal({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}) {
  const [detailsForIndex, setDetailsForIndex] = useState(null);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const currentItem = isOpen ? items[activeIndex] : null;
  const showDetails = isOpen && detailsForIndex === activeIndex;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
      if (e.key === 'ArrowRight') {
        onSelectIndex((activeIndex + 1) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, items.length, onClose, onSelectIndex]);

  if (!isOpen || !currentItem) return null;

  const handlePrev = () => {
    onSelectIndex((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    onSelectIndex((activeIndex + 1) % items.length);
  };

  return createPortal(
    <div
      className="kw-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${currentItem.title} preview`}
    >
      <div className="kw-modal__backdrop" onClick={onClose} />

      <div className="kw-modal__shell">
        <header className="kw-modal__topbar">
          <div className="kw-modal__meta-left">
            <span className="kw-mono-meta kw-modal__counter">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(items.length).padStart(2, '0')}
            </span>
            <span className="kw-mono-meta kw-modal__cat">
              {currentItem.mediaType === 'video' ? (
                <Film size={13} aria-hidden="true" />
              ) : (
                <ImageIcon size={13} aria-hidden="true" />
              )}
              <span>{currentItem.category}</span>
            </span>
          </div>

          <div className="kw-modal__controls">
            <button
              type="button"
              className={`kw-modal__action-btn ${
                showDetails ? 'kw-modal__action-btn--active' : ''
              }`}
              onClick={() =>
                setDetailsForIndex((prev) =>
                  prev === activeIndex ? null : activeIndex
                )
              }
              aria-expanded={showDetails}
            >
              <Info size={15} aria-hidden="true" />
              <span>{showDetails ? 'Hide Notes' : 'Project Notes'}</span>
            </button>

            <button
              type="button"
              className="kw-modal__close"
              onClick={onClose}
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="kw-modal__stage">
          <button
            type="button"
            className="kw-modal__nav kw-modal__nav--prev"
            onClick={handlePrev}
            aria-label="Previous project"
          >
            <ChevronLeft size={24} />
          </button>

          <div className="kw-modal__media-wrap">
            {currentItem.mediaType === 'video' && (currentItem.videoSources?.full || currentItem.videoSrc) ? (
              <video
                key={currentItem.id}
                src={currentItem.videoSources?.full || currentItem.videoSrc}
                poster={currentItem.thumbnail}
                controls
                autoPlay
                playsInline
                preload="auto"
                className="kw-modal__video"
              />
            ) : (
              <img
                key={currentItem.id}
                src={currentItem.thumbnail}
                alt={currentItem.title}
                className="kw-modal__image"
              />
            )}
          </div>

          <button
            type="button"
            className="kw-modal__nav kw-modal__nav--next"
            onClick={handleNext}
            aria-label="Next project"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <footer className="kw-modal__footer">
          <div>
            <h3 className="kw-modal__title">{currentItem.title}</h3>
            <p className="kw-mono-meta kw-modal__format">
              {currentItem.format} &middot; {currentItem.setting}
            </p>
          </div>

          {showDetails && (
            <div className="kw-modal__details">
              <p className="kw-modal__summary">{currentItem.summary}</p>
              <div className="kw-modal__detail-grid">
                <div>
                  <span className="kw-mono-meta kw-modal__detail-label">
                    Creative Direction
                  </span>
                  <p>{currentItem.directionNotes}</p>
                </div>
                <div>
                  <span className="kw-mono-meta kw-modal__detail-label">
                    Deliverables
                  </span>
                  <ul className="kw-modal__deliverables">
                    {currentItem.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </footer>
      </div>
    </div>,
    document.body
  );
}
