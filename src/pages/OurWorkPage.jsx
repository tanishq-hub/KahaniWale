import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Film,
  Play,
} from 'lucide-react';
import { portfolioCategories, portfolioItems } from '../data/portfolio';
import { graphicSubsections } from '../data/graphicSubsections';
import { useScrollReveal } from '../hooks/useScrollReveal';
import MediaMarquee from '../components/MediaMarquee';
import MediaModal from '../components/MediaModal';
import ClosingSection from '../components/ClosingSection';
import './OurWorkPage.css';

function getMarqueeConfig(collectionSlug, subSlug) {
  if (collectionSlug === 'dhandal-graphics' && subSlug) {
    if (subSlug === 'artist') return { aspectRatio: '9 / 16', objectFit: 'cover' };
    if (subSlug === 'sports' || subSlug === 'jewellery') {
      return { aspectRatio: '4 / 5', objectFit: 'cover' };
    }
    if (subSlug === 'real-estate') return { aspectRatio: '1 / 1', objectFit: 'cover' };
    if (subSlug === 'salon') return { aspectRatio: '16 / 10', objectFit: 'contain' };
  }
  return { aspectRatio: '9 / 16', objectFit: 'cover' };
}

export default function OurWorkPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramSlug = searchParams.get('collection') || searchParams.get('category');
  const paramSub = searchParams.get('sub');

  const activeCategory = useMemo(() => {
    if (!paramSlug) return null;
    return (
      portfolioCategories.find(
        (c) =>
          c.slug === paramSlug ||
          (Array.isArray(c.legacySlugs) && c.legacySlugs.includes(paramSlug))
      ) || null
    );
  }, [paramSlug]);

  const isGraphicDesign = activeCategory?.slug === 'dhandal-graphics';

  const activeSubsection = useMemo(() => {
    if (!isGraphicDesign || !paramSub) return null;
    return graphicSubsections.find((s) => s.slug === paramSub) || null;
  }, [isGraphicDesign, paramSub]);

  const showGraphicSubsections = isGraphicDesign && !activeSubsection;

  const [expandedId, setExpandedId] = useState(null);
  const [modalIndex, setModalIndex] = useState(null);

  const totalGraphicWorks = useMemo(
    () => graphicSubsections.reduce((sum, sub) => sum + sub.items.length, 0),
    []
  );

  const dhandalStudioItems = useMemo(
    () => portfolioItems.filter((item) => item.categorySlug === 'dhandal-graphics'),
    []
  );

  const categoryItems = useMemo(() => {
    if (!activeCategory || isGraphicDesign) return [];
    return portfolioItems.filter((item) => item.categorySlug === activeCategory.slug);
  }, [activeCategory, isGraphicDesign]);

  const activeItems = activeSubsection ? activeSubsection.items : categoryItems;
  const modalSourceItems = showGraphicSubsections ? dhandalStudioItems : activeItems;

  useScrollReveal(
    `work-${activeCategory ? activeCategory.slug : 'collections'}-${
      activeSubsection ? activeSubsection.slug : 'root'
    }`
  );

  const openCategory = (slug) => {
    setExpandedId(null);
    setModalIndex(null);
    setSearchParams({ collection: slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSubsection = (subSlug) => {
    setExpandedId(null);
    setModalIndex(null);
    setSearchParams({ collection: 'dhandal-graphics', sub: subSlug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToGraphicDesign = () => {
    setExpandedId(null);
    setModalIndex(null);
    setSearchParams({ collection: 'dhandal-graphics' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToCategories = () => {
    setExpandedId(null);
    setModalIndex(null);
    setSearchParams({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleDetails = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="kw-page-enter">
      {/* PAGE HEADER */}
      <section className="kw-work-hero kw-surface-dark">
        <div className="kw-grain-overlay" aria-hidden="true" />
        <div className="kw-container kw-work-hero__inner">
          {activeSubsection ? (
            <>
              <div className="kw-hero-nav-row">
                <button
                  type="button"
                  onClick={backToGraphicDesign}
                  className="kw-back-btn"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>Back to Dhandal Graphics</span>
                </button>
                <button
                  type="button"
                  onClick={backToCategories}
                  className="kw-back-btn"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>Back to Services</span>
                </button>
              </div>
              <span className="kw-eyebrow">
                Dhandal Graphics &middot;{' '}
                {String(activeSubsection.items.length).padStart(2, '0')} Selected
                Works
              </span>
              <h1 className="kw-display-xl kw-work-hero__title">
                {activeSubsection.title} <em className="kw-em">Designs</em>
              </h1>
              <p className="kw-lead kw-work-hero__lead">
                {activeSubsection.description}
              </p>
            </>
          ) : showGraphicSubsections ? (
            <>
              <button
                type="button"
                onClick={backToCategories}
                className="kw-back-btn"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Back to Services</span>
              </button>
              <span className="kw-eyebrow">
                {String(graphicSubsections.length).padStart(2, '0')}{' '}
                Sub-Collections &middot; {totalGraphicWorks + dhandalStudioItems.length} Works
              </span>
              <h1 className="kw-display-xl kw-work-hero__title">
                {activeCategory.titlePrefix}{' '}
                <em className="kw-em">{activeCategory.titleEmphasis}</em>
              </h1>
              <p className="kw-lead kw-work-hero__lead">
                Explore graphic design archives across Artist, Salon, Sports,
                Jewellery, and Real Estate verticals alongside bespoke brand identities.
              </p>
            </>
          ) : activeCategory ? (
            <>
              <button
                type="button"
                onClick={backToCategories}
                className="kw-back-btn"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Back to Services</span>
              </button>
              <span className="kw-eyebrow">
                {String(categoryItems.length).padStart(2, '0')} Selected Works
              </span>
              <h1 className="kw-display-xl kw-work-hero__title">
                {activeCategory.titlePrefix}{' '}
                <em className="kw-em">{activeCategory.titleEmphasis}</em>
              </h1>
              <p className="kw-lead kw-work-hero__lead">
                {activeCategory.description}
              </p>
            </>
          ) : (
            <>
              <span className="kw-eyebrow">Selected Collections</span>
              <h1 className="kw-display-xl kw-work-hero__title">
                <em className="kw-em">Services</em>
              </h1>
              <p className="kw-lead kw-work-hero__lead">
                Select a Kahani Wale collection below to explore its films,
                photographs, reels, and graphic design systems.
              </p>
            </>
          )}
        </div>
      </section>

      {/* COLLECTION GRID OR DEDICATED HORIZONTAL MARQUEE GALLERY */}
      <section className="kw-section kw-surface-ivory kw-work-archive">
        {!activeCategory ? (
          <div className="kw-container">
            <div className="kw-cat-grid kw-cat-grid--collections">
              {portfolioCategories.map((cat, idx) => {
                const count =
                  cat.slug === 'dhandal-graphics'
                    ? totalGraphicWorks + dhandalStudioItems.length
                    : portfolioItems.filter((item) => item.categorySlug === cat.slug)
                        .length;
                const badgeText =
                  cat.slug === 'dhandal-graphics'
                    ? `0${idx + 1} · ${graphicSubsections.length} Sub-collections · ${count} Works`
                    : `0${idx + 1} · ${String(count).padStart(2, '0')} Works`;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => openCategory(cat.slug)}
                    className="kw-cat-card kw-card-hover"
                    style={{ '--item-delay': `${idx * 45}ms` }}
                  >
                    <div className="kw-image-reveal kw-cat-card__media">
                      <img
                        src={cat.coverImage}
                        alt={cat.title}
                        loading="lazy"
                      />
                      <div className="kw-cat-card__scrim" />
                      <span className="kw-mono-meta kw-cat-card__index">
                        {badgeText}
                      </span>
                    </div>

                    <div className="kw-cat-card__body">
                      <div className="kw-cat-card__title-row">
                        <h2 className="kw-cat-card__title">{cat.title}</h2>
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </div>
                      <p className="kw-cat-card__scope">{cat.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : showGraphicSubsections ? (
          <div>
            <div className="kw-container">
              <div key="graphic-subsections" className="kw-cat-grid">
                {graphicSubsections.map((sub, idx) => (
                  <button
                    key={sub.slug}
                    type="button"
                    onClick={() => openSubsection(sub.slug)}
                    className="kw-cat-card kw-card-hover"
                    style={{ '--item-delay': `${idx * 45}ms` }}
                  >
                    <div className="kw-image-reveal kw-cat-card__media kw-cat-card__media--contain">
                      <img
                        src={sub.coverImage}
                        alt={sub.title}
                        loading="lazy"
                      />
                      <div className="kw-cat-card__scrim kw-cat-card__scrim--subtle" />
                      <span className="kw-mono-meta kw-cat-card__index">
                        {sub.index} &middot; {String(sub.items.length).padStart(2, '0')}{' '}
                        Works
                      </span>
                    </div>

                    <div className="kw-cat-card__body">
                      <div className="kw-cat-card__title-row">
                        <h2 className="kw-cat-card__title">{sub.title}</h2>
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </div>
                      <p className="kw-cat-card__scope">{sub.subtitle}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {dhandalStudioItems.length > 0 && (
              <div className="kw-work-studio-band">
                <div className="kw-container kw-work-studio-band__head">
                  <span className="kw-eyebrow">Studio Systems</span>
                  <h2 className="kw-display-md kw-work-studio-band__title">
                    Identity &amp; Print <em className="kw-em">Highlights</em>
                  </h2>
                </div>
                <MediaMarquee
                  items={dhandalStudioItems}
                  aspectRatio="9 / 16"
                  direction="ltr"
                  speed={38}
                  surface="light"
                  ariaLabel="Dhandal Graphics studio identity and print highlights"
                  onItemClick={(_, idx) => setModalIndex(idx)}
                />
              </div>
            )}

            <div className="kw-container">
              <div className="kw-work-bottom-back">
                <button
                  type="button"
                  onClick={backToCategories}
                  className="kw-btn kw-btn-outline-dark"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>Back to Services</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          (() => {
            const marqueeCfg = getMarqueeConfig(
              activeCategory.slug,
              activeSubsection?.slug
            );
            return (
              <div key={`${activeCategory.slug}-${activeSubsection?.slug || 'root'}`}>
                <MediaMarquee
                  items={activeItems}
                  aspectRatio={marqueeCfg.aspectRatio}
                  objectFit={marqueeCfg.objectFit}
                  direction="ltr"
                  speed={40}
                  surface="light"
                  ariaLabel={`${activeSubsection ? activeSubsection.title : activeCategory.title} gallery`}
                  onItemClick={(_, idx) => setModalIndex(idx)}
                />

                <div className="kw-container">
                  <div className="kw-work-index">
                    {activeItems.map((item, idx) => {
                      const isExpanded = expandedId === item.id;
                      return (
                        <article key={item.id} className="kw-work-index__item">
                          <div className="kw-work-index__row">
                            <button
                              type="button"
                              className="kw-work-index__title-btn"
                              onClick={() => setModalIndex(idx)}
                            >
                              <span className="kw-mono-meta kw-work-index__num">
                                {item.index || String(idx + 1).padStart(2, '0')}
                              </span>
                              <span className="kw-work-index__name">
                                {item.title}
                              </span>
                              {item.mediaType === 'video' && (
                                <span className="kw-work-index__film">
                                  <Play size={11} fill="currentColor" aria-hidden="true" />
                                  <span>Film</span>
                                </span>
                              )}
                            </button>

                            <div className="kw-work-index__actions">
                              <button
                                type="button"
                                className="kw-work-item__expand-btn"
                                aria-expanded={isExpanded}
                                aria-controls={`details-${item.id}`}
                                onClick={() => toggleDetails(item.id)}
                              >
                                <span className="kw-mono-meta">
                                  {isExpanded ? 'Close' : 'Details'}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp size={15} aria-hidden="true" />
                                ) : (
                                  <ChevronDown size={15} aria-hidden="true" />
                                )}
                              </button>

                              <button
                                type="button"
                                className="kw-work-item__open-full"
                                onClick={() => setModalIndex(idx)}
                                aria-label={`Open ${item.title} lightbox`}
                              >
                                {item.mediaType === 'video' ? (
                                  <Film size={15} aria-hidden="true" />
                                ) : (
                                  <ArrowUpRight size={15} aria-hidden="true" />
                                )}
                                <span>Open Lightbox</span>
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div
                              id={`details-${item.id}`}
                              className="kw-work-item__details"
                            >
                              <p className="kw-work-item__summary">
                                {item.summary}
                              </p>
                              <div className="kw-work-item__meta-block">
                                <span className="kw-mono-meta kw-work-item__label">
                                  Direction Notes
                                </span>
                                <p>{item.directionNotes}</p>
                              </div>
                              <div className="kw-work-item__meta-block">
                                <span className="kw-mono-meta kw-work-item__label">
                                  Setting &amp; Deliverables
                                </span>
                                <p>
                                  {item.setting} &mdash;{' '}
                                  {item.deliverables.join(' · ')}
                                </p>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>

                  <div className="kw-work-bottom-back">
                    {activeSubsection && (
                      <button
                        type="button"
                        onClick={backToGraphicDesign}
                        className="kw-btn kw-btn-outline-dark"
                      >
                        <ArrowLeft size={16} aria-hidden="true" />
                        <span>Back to Dhandal Graphics</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={backToCategories}
                      className="kw-btn kw-btn-outline-dark"
                    >
                      <ArrowLeft size={16} aria-hidden="true" />
                      <span>Back to Services</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })()
        )}
      </section>

      <ClosingSection />

      <MediaModal
        items={modalSourceItems}
        activeIndex={modalIndex}
        onClose={() => setModalIndex(null)}
        onSelectIndex={setModalIndex}
      />
    </div>
  );
}
