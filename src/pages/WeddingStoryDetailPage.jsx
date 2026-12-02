import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import EditorialFrame from '../components/editorial/EditorialFrame';
import { TextReveal, useSmoothScroll } from '../components/motion';
import Lightbox from '../components/portfolio/Lightbox';
import { buildStoryBooks, buildWeddingFilms } from '../data/starterStories';
import { useDocumentMeta, useFilms, useStories, useStoryPhotos } from '../hooks';
import { isSheetsUnconfiguredError } from '../utils/sheetFields';
import './WeddingStoryDetailPage.css';

const CHAPTER_ASPECTS = ['landscape', 'portrait', 'tall'];

export default function WeddingStoryDetailPage() {
  const { slug } = useParams();
  const { refreshScrollTrigger } = useSmoothScroll();

  const {
    data: storiesData,
    loading: storiesLoading,
    error: storiesError,
    refetch: refetchStories,
  } = useStories();
  const {
    data: storyPhotosData,
    loading: photosLoading,
    error: photosError,
    refetch: refetchPhotos,
  } = useStoryPhotos();
  const { data: filmsData, loading: filmsLoading, error: filmsError } = useFilms();

  const [lightboxIndex, setLightboxIndex] = useState(null);

  const showStarterBooks =
    (!storiesLoading && isSheetsUnconfiguredError(storiesError)) ||
    (!storiesLoading && !storiesError && (!storiesData || storiesData.length === 0));

  const books = useMemo(() => {
    if (showStarterBooks) {
      return buildStoryBooks([], []);
    }
    return buildStoryBooks(storiesData, storyPhotosData);
  }, [showStarterBooks, storiesData, storyPhotosData]);

  const currentIndex = useMemo(() => {
    if (!books.length) return -1;
    const matchIdx = books.findIndex(
      (b) => b.slug === slug || b.id.toLowerCase() === String(slug ?? '').toLowerCase()
    );
    return matchIdx >= 0 ? matchIdx : 0;
  }, [books, slug]);

  const book = currentIndex >= 0 ? books[currentIndex] : null;
  const nextBook =
    books.length > 1 ? books[(currentIndex + 1) % books.length] : null;

  const matchingFilm = useMemo(() => {
    if (!book) return null;
    const useStarterFilms =
      (!filmsLoading && isSheetsUnconfiguredError(filmsError)) ||
      (!filmsLoading && !filmsError && (!Array.isArray(filmsData) || filmsData.length === 0));
    const allFilms = useStarterFilms ? buildWeddingFilms([]) : buildWeddingFilms(filmsData);
    return (
      allFilms.find((film) => {
        const ref = String(film.storyRef || '').toLowerCase();
        if (!ref) return false;
        return (
          ref === book.slug.toLowerCase() ||
          ref === book.id.toLowerCase() ||
          ref === book.title.toLowerCase()
        );
      }) || null
    );
  }, [book, filmsData, filmsLoading, filmsError]);

  useDocumentMeta({
    title: book ? `${book.title} — Wedding Story — KahaniWale` : 'Wedding Story — KahaniWale',
    description:
      book?.preface ||
      'A wedding story photographed chapter by chapter by KahaniWale.',
    image: book?.coverUrl || book?.chapters?.[0]?.imageUrl || '/og-image.png',
  });

  useEffect(() => {
    setLightboxIndex(null);
  }, [book]);

  // Build lightbox items array (only chapters/photos with actual image URLs)
  const lightboxItems = useMemo(() => {
    if (!book) return [];
    return book.chapters
      .filter((ch) => Boolean(ch.imageUrl))
      .map((ch, idx) => ({
        id: `${book.id}-photo-${idx}`,
        imageUrl: ch.imageUrl,
        title: ch.title,
        category: `${book.title} · ${ch.numeral}`,
        alt: ch.alt || `${book.title} — ${ch.title}`,
      }));
  }, [book]);

  const imageToLightboxIndex = useMemo(() => {
    const map = new Map();
    let lbIdx = 0;
    if (!book) return map;
    book.chapters.forEach((ch, chIdx) => {
      if (ch.imageUrl) {
        map.set(chIdx, lbIdx);
        lbIdx += 1;
      }
    });
    return map;
  }, [book]);

  useEffect(() => {
    refreshScrollTrigger();
  }, [book?.id, book?.chapters?.length, refreshScrollTrigger]);

  const isLoading = storiesLoading || photosLoading;

  return (
    <article className="story-detail" aria-labelledby="story-detail-heading">
      <div className="container">
        <nav className="story-detail__breadcrumb" aria-label="Back to stories">
          <Link to="/wedding-stories" className="story-detail__back">
            &larr; All Wedding Stories
          </Link>
        </nav>

        {isLoading && (
          <div className="story-detail__skeleton" aria-busy="true" aria-label="Loading story">
            <div className="story-detail__skeleton-banner" />
          </div>
        )}

        {!isLoading && (storiesError || photosError) && !showStarterBooks && (
          <div className="story-detail__feedback" role="alert">
            <p>
              Couldn&rsquo;t load this wedding book:{' '}
              {storiesError?.message || photosError?.message}
            </p>
            <button
              type="button"
              className="story-detail__retry-btn"
              onClick={() => {
                refetchStories();
                refetchPhotos();
              }}
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && book && (
          <>
            <header className="story-detail__header">
              <div className="story-detail__header-copy">
                <TextReveal as="p" className="story-detail__meta">
                  {[book.bookNumber, book.location, book.dateLabel]
                    .filter(Boolean)
                    .join(' · ')}
                </TextReveal>
                <TextReveal as="h1" id="story-detail-heading" className="story-detail__title" delay={0.05}>
                  {book.title}
                </TextReveal>
                {book.preface && (
                  <p className="story-detail__preface">{book.preface}</p>
                )}
              </div>

              <div className="story-detail__cover">
                <EditorialFrame
                  src={book.coverUrl || book.chapters?.[0]?.imageUrl}
                  alt={book.coverAlt || book.title}
                  plateLabel={book.bookNumber}
                  caption={book.location || 'Cover Plate'}
                  aspect="landscape"
                  tone="green"
                  eager
                />
              </div>
            </header>

            <div className="story-detail__chapters">
              {book.chapters.map((chapter, idx) => {
                const lbIdx = imageToLightboxIndex.get(idx);
                const canOpenLightbox = typeof lbIdx === 'number';
                const aspect = CHAPTER_ASPECTS[idx % CHAPTER_ASPECTS.length];
                const isReversed = idx % 2 === 1;

                return (
                  <section
                    key={`${book.id}-ch-${idx}`}
                    className={`detail-chapter ${isReversed ? 'detail-chapter--reversed' : ''}`}
                  >
                    <div className="detail-chapter__media">
                      {canOpenLightbox ? (
                        <button
                          type="button"
                          className="detail-chapter__photo-btn"
                          onClick={() => setLightboxIndex(lbIdx)}
                          aria-label={`Open ${chapter.title || `photo ${idx + 1}`} in lightbox`}
                        >
                          <EditorialFrame
                            src={chapter.imageUrl}
                            alt={chapter.alt || `${book.title} — ${chapter.title}`}
                            plateLabel={chapter.numeral}
                            caption={chapter.title}
                            aspect={aspect}
                            tone={isReversed ? 'paper' : 'linen'}
                          />
                        </button>
                      ) : (
                        <EditorialFrame
                          src={chapter.imageUrl}
                          alt={chapter.alt || `${book.title} — ${chapter.title}`}
                          plateLabel={chapter.numeral}
                          caption={chapter.title}
                          aspect={aspect}
                          tone={isReversed ? 'paper' : 'linen'}
                        />
                      )}
                    </div>

                    <div className="detail-chapter__copy">
                      <p className="detail-chapter__numeral">{chapter.numeral}</p>
                      <h2 className="detail-chapter__title">{chapter.title}</h2>
                      {chapter.note && (
                        <p className="detail-chapter__note">{chapter.note}</p>
                      )}
                      {canOpenLightbox && (
                        <button
                          type="button"
                          className="detail-chapter__zoom-link"
                          onClick={() => setLightboxIndex(lbIdx)}
                        >
                          View full frame &rarr;
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>

            {matchingFilm && (
              <section className="story-detail__film" aria-labelledby="story-film-heading">
                <div className="story-detail__film-copy">
                  <p className="story-detail__film-kicker">Companion Film</p>
                  <h2 id="story-film-heading" className="story-detail__film-title">
                    {matchingFilm.title}
                  </h2>
                  {matchingFilm.note && (
                    <p className="story-detail__film-note">{matchingFilm.note}</p>
                  )}
                  {matchingFilm.videoUrl && (
                    <a
                      href={matchingFilm.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="story-detail__film-link"
                    >
                      Watch film &rarr;
                    </a>
                  )}
                </div>
                <div className="story-detail__film-media">
                  <EditorialFrame
                    src={matchingFilm.thumbnailUrl}
                    alt={matchingFilm.thumbnailAlt || matchingFilm.title}
                    plateLabel={matchingFilm.filmNumber}
                    caption={matchingFilm.duration || 'Film Reel'}
                    aspect="landscape"
                    tone="paper"
                  />
                </div>
              </section>
            )}

            {nextBook && (
              <footer className="story-detail__next">
                <div>
                  <p className="story-detail__next-kicker">Next Book</p>
                  <p className="story-detail__next-title">
                    {nextBook.bookNumber} — {nextBook.title}
                  </p>
                </div>
                <Link
                  to={`/wedding-stories/${nextBook.slug}`}
                  className="story-detail__next-btn"
                >
                  Turn to next story &rarr;
                </Link>
              </footer>
            )}
          </>
        )}
      </div>

      <Lightbox
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </article>
  );
}
