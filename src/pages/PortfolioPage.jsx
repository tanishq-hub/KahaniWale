import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Lightbox from '../components/portfolio/Lightbox';
import ResponsiveImage from '../components/editorial/ResponsiveImage';
import { TextReveal, useSmoothScroll } from '../components/motion';
import { useDocumentMeta, useMotionPreferences, usePortfolio } from '../hooks';
import {
  isSheetsUnconfiguredError,
  normalizeMediaUrl,
  pickField,
} from '../utils/sheetFields';
import './PortfolioPage.css';

const PRIMARY_CATEGORIES = [
  'All',
  'Weddings',
  'Pre-Wedding',
  'Engagement',
  'Haldi / Mehendi / Sangeet',
  'Candid',
  'Portraits',
];

const CATEGORY_ALIASES = {
  weddings: ['wedding', 'weddings'],
  'pre-wedding': ['pre-wedding', 'pre wedding', 'prewedding'],
  engagement: ['engagement', 'engagements', 'ring ceremony'],
  'haldi / mehendi / sangeet': [
    'haldi / mehendi / sangeet',
    'haldi/mehendi/sangeet',
    'haldi',
    'mehendi',
    'mehndi',
    'sangeet',
  ],
  candid: ['candid', 'candids'],
  portraits: ['portrait', 'portraits'],
};

const STARTER_PLATES = [
  { id: 'plate-1', title: 'Early tea in the verandah', category: 'Weddings', aspect: 'tall' },
  { id: 'plate-2', title: 'Marigolds & courtyard steps', category: 'Haldi / Mehendi / Sangeet', aspect: 'square' },
  { id: 'plate-3', title: 'Five minutes before the pheras', category: 'Candid', aspect: 'portrait' },
  { id: 'plate-4', title: 'Late sun on the terrace', category: 'Portraits', aspect: 'landscape' },
  { id: 'plate-5', title: 'Walking home down the lane', category: 'Pre-Wedding', aspect: 'portrait' },
  { id: 'plate-6', title: 'Ring exchange in the garden', category: 'Engagement', aspect: 'tall' },
];

function normalizeCategoryText(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function matchesCategoryFilter(photoCategory, activeFilter) {
  if (activeFilter === 'All') return true;
  const normalizedPhoto = normalizeCategoryText(photoCategory);
  if (!normalizedPhoto) return false;

  const normalizedFilter = normalizeCategoryText(activeFilter);
  if (normalizedPhoto === normalizedFilter) return true;

  const aliases = CATEGORY_ALIASES[normalizedFilter];
  if (!aliases) return false;
  return aliases.some(
    (alias) => normalizedPhoto === alias || normalizedPhoto.includes(alias)
  );
}

function useMasonryColumnCount() {
  const [columns, setColumns] = useState(() => {
    if (typeof window === 'undefined') return 2;
    if (window.innerWidth >= 1280) return 3;
    if (window.innerWidth >= 768) return 3;
    return 2;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleResize = () => {
      const next = window.innerWidth >= 768 ? 3 : 2;
      setColumns((prev) => (prev === next ? prev : next));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return columns;
}

function LazyMasonryCard({ item, index, onOpen, isTouchDevice, prefersReducedMotion }) {
  const [loaded, setLoaded] = useState(false);

  const cardVariants = prefersReducedMotion
    ? {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
      }
    : {
        initial: { opacity: 0, y: isTouchDevice ? 0 : 8 },
        animate: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.28,
            delay: Math.min(index * 0.02, 0.14),
            ease: [0.22, 1, 0.36, 1],
          },
        },
      };

  return (
    <motion.article
      className="masonry-card"
      variants={cardVariants}
      initial="initial"
      animate="animate"
    >
      <button
        type="button"
        className="masonry-card__button"
        onClick={() => onOpen(item.flatIndex)}
        aria-label={`Open ${item.title || 'portfolio photograph'} in lightbox`}
      >
        <div className={`masonry-card__media ${loaded ? 'masonry-card__media--loaded' : ''}`}>
          <ResponsiveImage
            src={item.imageUrl}
            alt={item.alt}
            sizes="(max-width: 767px) 50vw, 33vw"
            className="masonry-card__img"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
          />
        </div>
        {(item.title || item.category) && (
          <div className="masonry-card__caption">
            {item.title && <span className="masonry-card__title">{item.title}</span>}
            {item.category && <span className="masonry-card__category">{item.category}</span>}
          </div>
        )}
      </button>
    </motion.article>
  );
}

export default function PortfolioPage() {
  const { data, loading, error, refetch } = usePortfolio();
  const { prefersReducedMotion, isTouchDevice } = useMotionPreferences();
  const { refreshScrollTrigger } = useSmoothScroll();

  const [activeFilter, setActiveFilter] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const columnCount = useMasonryColumnCount();

  useDocumentMeta({
    title: 'Portfolio — KahaniWale',
    description:
      'Single frames from recent weddings photographed by KahaniWale — candid, ceremony, portrait, and pre-wedding moments.',
  });

  const showStarterPlates =
    (!loading && isSheetsUnconfiguredError(error)) ||
    (!loading && !error && (!Array.isArray(data) || data.length === 0));

  const photos = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data
      .map((row, idx) => {
        const imageUrl = normalizeMediaUrl(
          pickField(row, [
            'image',
            'image_url',
            'photo',
            'photo_url',
            'url',
            'src',
            'cover_image',
          ])
        );
        if (!imageUrl) return null;

        const title = pickField(row, ['title', 'couple', 'name', 'caption']);
        const category = pickField(row, ['category', 'type', 'tag']);
        const alt =
          pickField(row, ['alt', 'alt_text', 'image_alt', 'photo_alt']) ||
          [title, category].filter(Boolean).join(' — ') ||
          `Wedding photograph ${idx + 1}`;

        return {
          id: pickField(row, ['id']) || `${idx}-${imageUrl}`,
          imageUrl,
          title,
          category,
          alt,
        };
      })
      .filter(Boolean);
  }, [data]);

  const filterOptions = useMemo(() => {
    const extras = [];
    photos.forEach((photo) => {
      if (!photo.category) return;
      const alreadyCovered = PRIMARY_CATEGORIES.some(
        (primary) =>
          primary !== 'All' && matchesCategoryFilter(photo.category, primary)
      );
      if (
        !alreadyCovered &&
        !extras.some(
          (item) =>
            normalizeCategoryText(item) === normalizeCategoryText(photo.category)
        )
      ) {
        extras.push(photo.category);
      }
    });
    return [...PRIMARY_CATEGORIES, ...extras];
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    return photos
      .filter((photo) => matchesCategoryFilter(photo.category, activeFilter))
      .map((photo, flatIndex) => ({ ...photo, flatIndex }));
  }, [photos, activeFilter]);

  const filteredStarterPlates = useMemo(() => {
    return STARTER_PLATES.filter((plate) =>
      matchesCategoryFilter(plate.category, activeFilter)
    );
  }, [activeFilter]);

  const masonryColumns = useMemo(() => {
    const cols = Array.from({ length: columnCount }, () => []);
    filteredPhotos.forEach((photo, idx) => {
      cols[idx % columnCount].push(photo);
    });
    return cols;
  }, [filteredPhotos, columnCount]);

  useEffect(() => {
    refreshScrollTrigger();
  }, [activeFilter, columnCount, filteredPhotos.length, refreshScrollTrigger]);

  const handleFilterChange = (category) => {
    setLightboxIndex(null);
    setActiveFilter(category);
  };

  const gridTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: isTouchDevice ? 0.16 : 0.22, ease: [0.22, 1, 0.36, 1] };

  return (
    <section className="portfolio-page" aria-labelledby="portfolio-heading">
      <div className="container">
        <header className="portfolio-page__header">
          <div>
            <TextReveal as="p" className="portfolio-page__eyebrow">
              02 · Contact Sheet
            </TextReveal>
            <TextReveal as="h1" id="portfolio-heading" className="portfolio-page__title" delay={0.05}>
              Portfolio
            </TextReveal>
          </div>
          <p className="portfolio-page__intro">
            Single frames pulled from full wedding weekends — unscripted light, family noise, and quiet corners.
          </p>
        </header>

        <nav className="portfolio-filters" aria-label="Filter portfolio by category">
          <ul className="portfolio-filters__list">
            {filterOptions.map((category) => {
              const isActive = activeFilter === category;
              return (
                <li key={category}>
                  <button
                    type="button"
                    className={`portfolio-filter-btn ${
                      isActive ? 'portfolio-filter-btn--active' : ''
                    }`}
                    aria-pressed={isActive}
                    onClick={() => handleFilterChange(category)}
                  >
                    {category}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {loading && (
          <div className="portfolio-skeleton-grid" aria-busy="true" aria-label="Loading portfolio">
            {Array.from({ length: columnCount === 2 ? 4 : 6 }).map((_, idx) => (
              <div
                key={idx}
                className={`portfolio-skeleton-card ${
                  idx % 2 === 0 ? 'portfolio-skeleton-card--tall' : ''
                }`}
              />
            ))}
          </div>
        )}

        {!loading && error && !showStarterPlates && (
          <div className="portfolio-feedback" role="alert">
            <p className="portfolio-feedback__message">
              Couldn&rsquo;t load the portfolio right now: {error.message}
            </p>
            <button type="button" className="portfolio-feedback__btn" onClick={refetch}>
              Try again
            </button>
          </div>
        )}

        {!loading && showStarterPlates && (
          <div className="portfolio-starter-grid">
            {filteredStarterPlates.map((plate, idx) => (
              <figure
                key={plate.id}
                className={`starter-plate starter-plate--${plate.aspect} ${
                  idx % 2 === 1 ? 'starter-plate--green' : ''
                }`}
              >
                <div className="starter-plate__frame">
                  <span className="starter-plate__num">
                    Frame {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="starter-plate__cat">{plate.category}</span>
                </div>
                <figcaption className="starter-plate__caption">{plate.title}</figcaption>
              </figure>
            ))}
          </div>
        )}

        {!loading && !error && !showStarterPlates && filteredPhotos.length === 0 && (
          <div className="portfolio-feedback">
            <p className="portfolio-feedback__message">
              Nothing in &ldquo;{activeFilter}&rdquo; yet.
            </p>
            {activeFilter !== 'All' && (
              <button
                type="button"
                className="portfolio-feedback__btn"
                onClick={() => handleFilterChange('All')}
              >
                Show all frames
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredPhotos.length > 0 && (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${activeFilter}-${columnCount}`}
              className="masonry-grid"
              style={{ '--masonry-cols': columnCount }}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              transition={gridTransition}
            >
              {masonryColumns.map((columnItems, colIndex) => (
                <div key={colIndex} className="masonry-column">
                  {columnItems.map((item, itemIdx) => (
                    <LazyMasonryCard
                      key={item.id}
                      item={item}
                      index={colIndex + itemIdx * columnCount}
                      onOpen={setLightboxIndex}
                      isTouchDevice={isTouchDevice}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  ))}
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      <Lightbox
        items={filteredPhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </section>
  );
}
