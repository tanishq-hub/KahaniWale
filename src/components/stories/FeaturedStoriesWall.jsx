import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import EditorialFrame from '../editorial/EditorialFrame';
import { useSceneCapability } from '../../hooks';
import './FeaturedStoriesWall.css';

const LazyWall3D = lazy(() => import('./FeaturedStoriesWall3D'));

class WallErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function FeaturedSliderFallback({ stories }) {
  const trackRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const scrollToSlide = (nextIdx) => {
    const track = trackRef.current;
    if (!track || !stories.length) return;
    const clamped = Math.max(0, Math.min(stories.length - 1, nextIdx));
    const slide = track.children[clamped];
    if (slide) {
      slide.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      setActiveIdx(clamped);
    }
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || !track.children.length) return;
    const slideWidth = track.children[0].getBoundingClientRect().width || 1;
    const idx = Math.round(track.scrollLeft / slideWidth);
    setActiveIdx(Math.max(0, Math.min(stories.length - 1, idx)));
  };

  return (
    <div className="wall-fallback">
      <div
        ref={trackRef}
        className="wall-fallback__track"
        onScroll={handleScroll}
        role="region"
        aria-label="Featured wedding stories slider"
      >
        {stories.map((story) => (
          <article key={story.id} className="wall-fallback__slide">
            <Link to={`/wedding-stories/${story.slug}`} className="wall-fallback__card">
              <EditorialFrame
                src={story.coverUrl || story.chapters?.[0]?.imageUrl}
                alt={story.title}
                plateLabel={story.bookNumber}
                caption={story.location || story.dateLabel}
                aspect="portrait"
                tone="linen"
              />
              <div className="wall-fallback__caption">
                <p className="wall-fallback__meta">
                  {[story.bookNumber, story.location].filter(Boolean).join(' · ')}
                </p>
                <h3 className="wall-fallback__title">{story.title}</h3>
              </div>
            </Link>
          </article>
        ))}
      </div>

      {stories.length > 1 && (
        <div className="wall-fallback__controls">
          <button
            type="button"
            className="wall-nav-btn"
            onClick={() => scrollToSlide(activeIdx - 1)}
            disabled={activeIdx <= 0}
            aria-label="Previous featured story"
          >
            &larr;
          </button>
          <span className="wall-counter">
            {String(activeIdx + 1).padStart(2, '0')} / {String(stories.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="wall-nav-btn"
            onClick={() => scrollToSlide(activeIdx + 1)}
            disabled={activeIdx >= stories.length - 1}
            aria-label="Next featured story"
          >
            &rarr;
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Featured Stories 3D curved photo-wall (drag / swipe enabled)
 * with automatic 2D scroll-snap slider fallback on weak phones or reduced motion.
 */
export default function FeaturedStoriesWall({ stories, onSelectStory }) {
  const sectionRef = useRef(null);
  const { canRender3D, isTouchDevice } = useSceneCapability();
  const [isInView, setIsInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    const target = sectionRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  if (!Array.isArray(stories) || stories.length === 0) {
    return null;
  }

  const fallbackNode = <FeaturedSliderFallback stories={stories} />;
  const isActive = isInView && !isTabHidden;

  return (
    <section
      ref={sectionRef}
      className="featured-wall"
      aria-labelledby="featured-wall-heading"
    >
      <div className="container featured-wall__header">
        <div>
          <p className="featured-wall__kicker">Featured Volumes</p>
          <h2 id="featured-wall-heading" className="featured-wall__title">
            The Curved Wall
          </h2>
        </div>
        <p className="featured-wall__hint">
          {canRender3D
            ? isTouchDevice
              ? 'Swipe across the wall or tap any frame to open'
              : 'Drag across the curved wall or click any frame to open'
            : 'Swipe across featured stories'}
        </p>
      </div>

      {!canRender3D ? (
        <div className="container">{fallbackNode}</div>
      ) : (
        <WallErrorBoundary fallback={<div className="container">{fallbackNode}</div>}>
          <Suspense fallback={<div className="container">{fallbackNode}</div>}>
            <LazyWall3D
              stories={stories}
              isActive={isActive}
              isTouchDevice={isTouchDevice}
              onSelectStory={onSelectStory}
            />
          </Suspense>
        </WallErrorBoundary>
      )}
    </section>
  );
}
