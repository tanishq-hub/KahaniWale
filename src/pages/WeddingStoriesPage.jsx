import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EditorialFrame from '../components/editorial/EditorialFrame';
import { TextReveal } from '../components/motion';
import FeaturedStoriesWall from '../components/stories/FeaturedStoriesWall';
import { buildStoryBooks, buildWeddingFilms, getStorySortTimestamp } from '../data/starterStories';
import { useDocumentMeta, useFilms, useMotionPreferences, useStories, useStoryPhotos } from '../hooks';
import { isSheetsUnconfiguredError } from '../utils/sheetFields';
import './WeddingStoriesPage.css';

const CARD_ASPECTS = ['portrait', 'landscape', 'tall'];

function StoryTiltCard({ story, index, isTouchDevice, prefersReducedMotion }) {
  const cardRef = useRef(null);
  const [tiltStyle, setTiltStyle] = useState({});
  const [isPressed, setIsPressed] = useState(false);

  const aspect = CARD_ASPECTS[index % CARD_ASPECTS.length];
  const enableDesktopTilt = !isTouchDevice && !prefersReducedMotion;

  const handlePointerMove = useCallback(
    (event) => {
      if (!enableDesktopTilt || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const py = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      const rotateY = px * 8;
      const rotateX = -py * 8;
      setTiltStyle({
        transform: `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`,
      });
    },
    [enableDesktopTilt]
  );

  const handlePointerLeave = useCallback(() => {
    if (!enableDesktopTilt) return;
    setTiltStyle({
      transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    });
  }, [enableDesktopTilt]);

  const handleTouchStart = () => {
    if (isTouchDevice && !prefersReducedMotion) {
      setIsPressed(true);
    }
  };

  const handleTouchEnd = () => {
    if (isPressed) {
      setIsPressed(false);
    }
  };

  return (
    <article
      ref={cardRef}
      className={`story-tilt-card ${isPressed ? 'story-tilt-card--tapped' : ''}`}
      style={enableDesktopTilt ? tiltStyle : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <Link to={`/wedding-stories/${story.slug}`} className="story-tilt-card__link">
        <EditorialFrame
          src={story.coverUrl || story.chapters?.[0]?.imageUrl}
          alt={story.coverAlt || story.title}
          plateLabel={story.bookNumber}
          caption={story.chapters?.[0]?.title || story.location}
          aspect={aspect}
          tone={index % 2 === 0 ? 'linen' : 'paper'}
        />

        <div className="story-tilt-card__body">
          <div className="story-tilt-card__top-row">
            <span className="story-tilt-card__book">{story.bookNumber}</span>
            {story.dateLabel && (
              <span className="story-tilt-card__date">{story.dateLabel}</span>
            )}
          </div>
          <h3 className="story-tilt-card__title">{story.title}</h3>
          {story.location && (
            <p className="story-tilt-card__location">{story.location}</p>
          )}
          {story.chapters?.[0]?.title && (
            <p className="story-tilt-card__chapter">
              Ch. I &mdash; {story.chapters[0].title}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}

export default function WeddingStoriesPage() {
  const navigate = useNavigate();
  const { isTouchDevice, prefersReducedMotion } = useMotionPreferences();
  const {
    data: storiesData,
    loading: storiesLoading,
    error: storiesError,
    refetch: refetchStories,
  } = useStories();
  const { data: storyPhotosData } = useStoryPhotos();
  const {
    data: filmsData,
    loading: filmsLoading,
    error: filmsError,
  } = useFilms();

  const [sortOrder, setSortOrder] = useState('latest');

  useDocumentMeta({
    title: 'Wedding Stories & Films — KahaniWale',
    description:
      'Full weddings sequenced like chapters in a book, alongside documentary wedding films by KahaniWale.',
  });

  const showStarterBooks =
    (!storiesLoading && isSheetsUnconfiguredError(storiesError)) ||
    (!storiesLoading && !storiesError && (!storiesData || storiesData.length === 0));

  const showStarterFilms =
    (!filmsLoading && isSheetsUnconfiguredError(filmsError)) ||
    (!filmsLoading && !filmsError && (!Array.isArray(filmsData) || filmsData.length === 0));

  const films = useMemo(() => {
    if (showStarterFilms) {
      return buildWeddingFilms([]);
    }
    return buildWeddingFilms(filmsData);
  }, [showStarterFilms, filmsData]);

  const books = useMemo(() => {
    if (showStarterBooks) {
      return buildStoryBooks([], []);
    }
    return buildStoryBooks(storiesData, storyPhotosData);
  }, [showStarterBooks, storiesData, storyPhotosData]);

  const featuredBooks = useMemo(() => {
    const flagged = books.filter((book) => book.featured);
    return flagged.length > 0 ? flagged : books.slice(0, 4);
  }, [books]);

  const sortedBooks = useMemo(() => {
    const copy = [...books];
    copy.sort((a, b) => {
      const timeA = getStorySortTimestamp(a, a.sheetOrder ?? 0);
      const timeB = getStorySortTimestamp(b, b.sheetOrder ?? 0);
      return sortOrder === 'latest' ? timeB - timeA : timeA - timeB;
    });
    return copy;
  }, [books, sortOrder]);

  return (
    <div className="stories-listing">
      <section className="stories-listing__intro-band" aria-labelledby="stories-page-heading">
        <div className="container stories-listing__header">
          <div>
            <TextReveal as="p" className="stories-listing__kicker">
              03 · The Library
            </TextReveal>
            <TextReveal as="h1" id="stories-page-heading" className="stories-listing__title" delay={0.05}>
              Wedding Stories
            </TextReveal>
          </div>
          <p className="stories-listing__lead">
            Every wedding here is sequenced like a book — quiet morning chapters first, loud dance-floor pages last.
          </p>
        </div>
      </section>

      {!storiesLoading && featuredBooks.length > 0 && (
        <FeaturedStoriesWall
          stories={featuredBooks}
          onSelectStory={(story) => navigate(`/wedding-stories/${story.slug}`)}
        />
      )}

      <section className="stories-listing__catalog" aria-label="All wedding stories">
        <div className="container">
          <div className="stories-listing__toolbar">
            <p className="stories-listing__count">
              {sortedBooks.length} {sortedBooks.length === 1 ? 'Story' : 'Stories'}
            </p>

            <div className="stories-sort" role="group" aria-label="Sort wedding stories">
              <button
                type="button"
                className={`stories-sort__btn ${
                  sortOrder === 'latest' ? 'stories-sort__btn--active' : ''
                }`}
                aria-pressed={sortOrder === 'latest'}
                onClick={() => setSortOrder('latest')}
              >
                Latest First
              </button>
              <button
                type="button"
                className={`stories-sort__btn ${
                  sortOrder === 'oldest' ? 'stories-sort__btn--active' : ''
                }`}
                aria-pressed={sortOrder === 'oldest'}
                onClick={() => setSortOrder('oldest')}
              >
                Oldest First
              </button>
            </div>
          </div>

          {storiesLoading && (
            <div className="stories-listing__skeleton" aria-busy="true" aria-label="Loading stories">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="stories-listing__skeleton-card" />
              ))}
            </div>
          )}

          {!storiesLoading && storiesError && !showStarterBooks && (
            <div className="stories-listing__feedback" role="alert">
              <p>Couldn&rsquo;t load wedding stories right now: {storiesError.message}</p>
              <button
                type="button"
                className="stories-listing__retry-btn"
                onClick={refetchStories}
              >
                Try again
              </button>
            </div>
          )}

          {!storiesLoading && sortedBooks.length > 0 && (
            <div className="stories-listing__grid">
              {sortedBooks.map((story, idx) => (
                <StoryTiltCard
                  key={story.id}
                  story={story}
                  index={idx}
                  isTouchDevice={isTouchDevice}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          Wedding Films — Folded into Wedding Stories
         ================================================================ */}
      {!filmsLoading && films.length > 0 && (
        <section className="stories-films" aria-labelledby="stories-films-heading">
          <div className="container">
            <div className="stories-films__header">
              <div>
                <p className="stories-films__kicker">Moving Pictures</p>
                <h2 id="stories-films-heading" className="stories-films__title">
                  Wedding Films
                </h2>
              </div>
              <p className="stories-films__lead">
                Short films cut around real voices, background clatter, and songs that mattered to the weekend.
              </p>
            </div>

            <div className="stories-films__list">
              {films.map((film, idx) => (
                <article key={film.id} className="film-row">
                  <div className="film-row__media">
                    <EditorialFrame
                      src={film.thumbnailUrl}
                      alt={film.thumbnailAlt || film.title}
                      plateLabel={film.filmNumber}
                      caption={film.duration || film.location || 'Reel'}
                      aspect="landscape"
                      tone={idx % 2 === 0 ? 'linen' : 'paper'}
                    />
                  </div>

                  <div className="film-row__body">
                    <p className="film-row__meta">
                      {[film.filmNumber, film.location, film.duration]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <h3 className="film-row__title">{film.title}</h3>
                    {film.note && <p className="film-row__note">{film.note}</p>}
                    {film.videoUrl ? (
                      <a
                        href={film.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="film-row__link"
                      >
                        Watch film &rarr;
                      </a>
                    ) : (
                      <span className="film-row__placeholder-tag">
                        Film link ready for your sheet
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
