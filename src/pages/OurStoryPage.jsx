import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import EditorialFrame from '../components/editorial/EditorialFrame';
import { TextReveal, useSmoothScroll } from '../components/motion';
import TestimonialsSlider from '../components/testimonials/TestimonialsSlider';
import { LOCAL_PHOTOS } from '../data/localPhotos';
import { buildJourneyMilestones } from '../data/starterJourney';
import {
  useAwards,
  useDocumentMeta,
  useJourney,
  useSceneCapability,
  useSettings,
  useTestimonials,
} from '../hooks';
import {
  isSheetsUnconfiguredError,
  normalizeMediaUrl,
  pickField,
} from '../utils/sheetFields';
import './OurStoryPage.css';

gsap.registerPlugin(ScrollTrigger);

const LazyFilmStrip3D = lazy(() =>
  import('../components/journey/JourneyFilmStrip3D')
);

class StripErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const DEFAULT_STYLE_TAGS = ['Candid', 'Cinematic', 'Traditional'];

const STARTER_AWARDS = [
  {
    id: 'aw-01',
    year: '2025',
    title: 'WedSutra Photography Feature',
    detail: 'Jaipur Courtyard Wedding Story',
  },
  {
    id: 'aw-02',
    year: '2024',
    title: 'Sony Alpha Community Spotlight',
    detail: 'Documentary Wedding Series',
  },
  {
    id: 'aw-03',
    year: '2024',
    title: 'Fearless Photographers Collection',
    detail: 'Honest Moments Citation',
  },
];

const STARTER_TESTIMONIALS = [
  {
    id: 'note-01',
    quote:
      'Opening our gallery felt like reading a letter from our favourite weekend. You caught the tiny glances we missed while everything was happening.',
    author: 'Meera & Kabir',
    detail: 'Jaipur · Three days in winter',
    imageUrl: '',
  },
  {
    id: 'note-02',
    quote:
      'Half our guests thought Prince was just a close friend with a camera. Nobody felt awkward for a single minute.',
    author: 'Ananya & Dev',
    detail: 'Alibaug · Monsoon weekend',
    imageUrl: '',
  },
  {
    id: 'note-03',
    quote:
      'Every chapter still makes my parents tear up. Even the messy midnight photos look like they belong in a book.',
    author: 'Rhea & Samar',
    detail: 'Udaipur · Lakefront pheras',
    imageUrl: '',
  },
];

export default function OurStoryPage() {
  const { hash } = useLocation();
  const { lenis, refreshScrollTrigger } = useSmoothScroll();
  const { canRender3D, prefersReducedMotion } = useSceneCapability();

  const { settingsMap } = useSettings();
  const {
    data: journeyData,
    loading: journeyLoading,
    error: journeyError,
    refetch: refetchJourney,
  } = useJourney();
  const {
    data: testimonialsData,
    loading: testimonialsLoading,
    error: testimonialsError,
    refetch: refetchTestimonials,
  } = useTestimonials();
  const {
    data: awardsData,
    loading: awardsLoading,
    error: awardsError,
  } = useAwards();

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isStageInView, setIsStageInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const runwayRef = useRef(null);
  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(0);
  const mobileItemRefs = useRef([]);

  const ownerImageUrl =
    normalizeMediaUrl(
      pickField(settingsMap, ['owner_image', 'photographer_image', 'founder_image', 'portrait'])
    ) || LOCAL_PHOTOS.ownerPortrait;
  const ownerImageAlt = pickField(
    settingsMap,
    ['owner_image_alt', 'photographer_alt', 'owner_alt'],
    'Prince Sharma — Founder of KahaniWale'
  );

  useDocumentMeta({
    title: 'Our Story — Prince Sharma · KahaniWale',
    description:
      'Meet Prince Sharma, explore KahaniWale’s journey year by year, awards & features, and notes from couples.',
    image: ownerImageUrl || '/og-image.png',
  });

  useEffect(() => {
    if (hash === '#notes' || hash === '#timeline') {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [hash]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mql = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event) => setIsDesktop(event.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const ownerBio = pickField(
    settingsMap,
    ['about_bio', 'bio', 'founder_bio', 'about_text'],
    'KahaniWale started with a simple irritation: too many wedding galleries feel like a checklist of posed group shots instead of how the weekend actually felt.'
  );

  const styleTags = useMemo(() => {
    const rawTags = pickField(settingsMap, ['style_tags', 'styles', 'photography_styles']);
    if (!rawTags) return DEFAULT_STYLE_TAGS;
    const parsed = rawTags
      .split(/[,|/]/)
      .map((tag) => tag.trim())
      .filter(Boolean);
    return parsed.length > 0 ? parsed : DEFAULT_STYLE_TAGS;
  }, [settingsMap]);

  const showStarterAwards =
    (!awardsLoading && isSheetsUnconfiguredError(awardsError)) ||
    (!awardsLoading && !awardsError && (!Array.isArray(awardsData) || awardsData.length === 0));

  const awards = useMemo(() => {
    if (showStarterAwards) return STARTER_AWARDS;
    if (!Array.isArray(awardsData)) return [];
    return awardsData
      .map((row, idx) => ({
        id: pickField(row, ['id'], `award-${idx + 1}`),
        year: pickField(row, ['year', 'date']),
        title: pickField(row, ['title', 'award', 'feature', 'publication', 'name'], `Feature ${idx + 1}`),
        detail: pickField(row, ['detail', 'description', 'note', 'publication', 'category']),
      }))
      .filter((item) => Boolean(item.title));
  }, [showStarterAwards, awardsData]);

  const showStarterMilestones =
    (!journeyLoading && isSheetsUnconfiguredError(journeyError)) ||
    (!journeyLoading && !journeyError && (!Array.isArray(journeyData) || journeyData.length === 0));

  const milestones = useMemo(() => {
    if (showStarterMilestones) {
      return buildJourneyMilestones([]);
    }
    return buildJourneyMilestones(journeyData);
  }, [showStarterMilestones, journeyData]);

  const showStarterTestimonials =
    (!testimonialsLoading && isSheetsUnconfiguredError(testimonialsError)) ||
    (!testimonialsLoading &&
      !testimonialsError &&
      (!Array.isArray(testimonialsData) || testimonialsData.length === 0));

  const testimonials = useMemo(() => {
    if (showStarterTestimonials) {
      return STARTER_TESTIMONIALS;
    }
    if (!Array.isArray(testimonialsData)) return [];
    return testimonialsData
      .map((item, idx) => ({
        id: pickField(item, ['id'], `note-${idx + 1}`),
        quote: pickField(item, ['quote', 'testimonial', 'review', 'message', 'text', 'story']),
        author: pickField(
          item,
          ['couple', 'couple_name', 'client_name', 'name', 'author'],
          `Couple ${idx + 1}`
        ),
        detail: pickField(item, ['location', 'wedding', 'event', 'date']),
        imageUrl: normalizeMediaUrl(
          pickField(item, ['image', 'photo', 'photo_url', 'couple_photo', 'cover_image'])
        ),
        imageAlt: pickField(item, ['alt', 'alt_text', 'image_alt', 'photo_alt']),
      }))
      .filter((item) => Boolean(item.quote));
  }, [showStarterTestimonials, testimonialsData]);

  // Desktop horizontal sticky-runway ScrollTrigger scrub timeline
  useEffect(() => {
    const runwayEl = runwayRef.current;
    const stageEl = stageRef.current;
    const trackEl = trackRef.current;

    if (!isDesktop || prefersReducedMotion || journeyLoading || !milestones.length) {
      if (runwayEl) runwayEl.style.height = '';
      return undefined;
    }
    if (!runwayEl || !stageEl || !trackEl) return undefined;

    const getScrollDistance = () =>
      Math.max(0, trackEl.scrollWidth - stageEl.clientWidth);

    const syncRunwayHeight = () => {
      const distance = Math.max(getScrollDistance(), 600);
      runwayEl.style.height = `calc(100dvh + ${distance}px)`;
    };

    syncRunwayHeight();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        trackEl,
        { x: 0 },
        {
          x: () => -getScrollDistance(),
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: runwayEl,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.65,
            invalidateOnRefresh: true,
            onToggle: (self) => setIsStageInView(self.isActive),
            onUpdate: (self) => {
              progressRef.current = self.progress;
              const nextIdx = Math.round(
                self.progress * Math.max(0, milestones.length - 1)
              );
              setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
            },
          },
        }
      );
    }, runwayRef);

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncRunwayHeight();
        refreshScrollTrigger();
      });
      resizeObserver.observe(trackEl);
      resizeObserver.observe(stageEl);
    }

    refreshScrollTrigger();

    return () => {
      resizeObserver?.disconnect();
      ctx.revert();
      runwayEl.style.height = '';
    };
  }, [isDesktop, prefersReducedMotion, journeyLoading, milestones.length, refreshScrollTrigger]);

  // Mobile vertical timeline IntersectionObserver for active year highlight
  useEffect(() => {
    if (isDesktop || journeyLoading || !milestones.length) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-milestone-index'));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
    );

    mobileItemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isDesktop, journeyLoading, milestones.length]);

  const handleJumpToYear = (index) => {
    setActiveIndex(index);

    const runwayEl = runwayRef.current;
    if (isDesktop && !prefersReducedMotion && runwayEl && milestones.length > 1) {
      const runwayTop = runwayEl.getBoundingClientRect().top + window.scrollY;
      const scrollRange = Math.max(1, runwayEl.offsetHeight - window.innerHeight);
      const ratio = index / (milestones.length - 1);
      const targetY = runwayTop + scrollRange * ratio;
      if (lenis) {
        lenis.scrollTo(targetY);
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      return;
    }

    const mobileEl = mobileItemRefs.current[index];
    if (mobileEl) {
      mobileEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const show3DFilmStrip = isDesktop && canRender3D && !prefersReducedMotion;
  const is3DActive = isStageInView && !isTabHidden;

  return (
    <div className="our-story-page">
      {/* ================================================================
          1. Founder & Studio Story (White Canvas)
         ================================================================ */}
      <section className="story-about" aria-labelledby="our-story-heading">
        <div className="container">
          <header className="story-about__header">
            <TextReveal as="p" className="story-about__kicker">
              05 · Prince Sharma · KahaniWale
            </TextReveal>
            <TextReveal as="h1" id="our-story-heading" className="story-about__title" delay={0.05}>
              Our Story
            </TextReveal>
          </header>

          <div className="story-about__grid">
            <div className="story-about__portrait">
              <EditorialFrame
                src={ownerImageUrl}
                alt={ownerImageAlt}
                plateLabel="Prince Sharma"
                caption="Founder · Photographer"
                aspect="portrait"
                tone="linen"
                eager
              />
            </div>

            <div className="story-about__copy">
              <p className="story-about__lead">{ownerBio}</p>
              <p className="story-about__text">
                Led by <strong>Prince Sharma</strong>, we shoot on compact Sony mirrorless bodies with quiet primes so we can stay close without making anyone feel like they&rsquo;re on a film set.
              </p>
              <p className="story-about__text">
                We sequence every wedding like a small book — the early morning nerves, the chaotic afternoon lunch, the stillness after the pheras — so twenty years from now you remember how the room sounded, not just what you wore.
              </p>

              <ul className="story-about__tags" aria-label="Photography styles">
                {styleTags.map((tag) => (
                  <li key={tag} className="story-about__tag">
                    {tag}
                  </li>
                ))}
              </ul>

              <div className="story-about__actions">
                <a href="#timeline" className="story-about__btn">
                  Walk the timeline &darr;
                </a>
                <Link to="/contact" className="story-about__link">
                  Check 2026–27 dates &rarr;
                </Link>
              </div>
            </div>
          </div>

          {!awardsLoading && awards.length > 0 && (
            <div className="story-awards" aria-labelledby="awards-heading">
              <p id="awards-heading" className="story-awards__kicker">
                Awards &amp; Features
              </p>
              <ul className="story-awards__list">
                {awards.map((award) => (
                  <li key={award.id} className="story-awards__item">
                    {award.year && <span className="story-awards__year">{award.year}</span>}
                    <span className="story-awards__title">{award.title}</span>
                    {award.detail && (
                      <span className="story-awards__detail">{award.detail}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          2. The Journey Timeline (Deep Green Horizontal Scroll / Mobile Vertical)
         ================================================================ */}
      <div id="timeline">
        {journeyLoading && (
          <section className="container our-story-feedback-wrap" aria-busy="true" aria-label="Loading timeline">
            <div className="our-story-skeleton" />
          </section>
        )}

        {!journeyLoading && journeyError && !showStarterMilestones && (
          <section className="container our-story-feedback-wrap">
            <div className="our-story-feedback" role="alert">
              <p>Couldn&rsquo;t load journey timeline: {journeyError.message}</p>
              <button type="button" className="our-story-feedback__btn" onClick={refetchJourney}>
                Try again
              </button>
            </div>
          </section>
        )}

        {!journeyLoading && milestones.length > 0 && (
          <>
            {isDesktop ? (
              <div ref={runwayRef} className="journey-runway">
                <section
                  className="journey-horizontal"
                  aria-label="Interactive horizontal journey timeline"
                >
                {show3DFilmStrip && (
                  <StripErrorBoundary>
                    <Suspense fallback={null}>
                      <LazyFilmStrip3D
                        progressRef={progressRef}
                        milestoneCount={milestones.length}
                        isActive={is3DActive}
                      />
                    </Suspense>
                  </StripErrorBoundary>
                )}

                <div className="container journey-rail">
                  <div className="journey-rail__years" role="tablist" aria-label="Jump to year">
                    {milestones.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`journey-rail__year-btn ${
                            isActive ? 'journey-rail__year-btn--active' : ''
                          }`}
                          onClick={() => handleJumpToYear(idx)}
                        >
                          {item.year}
                        </button>
                      );
                    })}
                  </div>
                  <p className="journey-rail__hint">
                    {prefersReducedMotion
                      ? 'Select a year above'
                      : 'Scroll to move along the timeline'}
                  </p>
                </div>

                <div
                  ref={stageRef}
                  className={`journey-stage ${
                    prefersReducedMotion ? 'journey-stage--static' : ''
                  }`}
                >
                  <div ref={trackRef} className="journey-track">
                    {milestones.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <article
                          key={item.id}
                          className={`journey-card ${
                            isActive ? 'journey-card--active' : ''
                          }`}
                        >
                          <div className="journey-card__film-header">
                            <span
                              className={`journey-card__year ${
                                isActive ? 'journey-card__year--active' : ''
                              }`}
                            >
                              {item.year}
                            </span>
                            <span className="journey-card__frame-code">
                              Frame {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>

                          <div className="journey-card__media">
                            <EditorialFrame
                              src={item.photoUrl}
                              alt={item.photoAlt || `${item.year} — ${item.title}`}
                              plateLabel={item.year}
                              caption={item.title}
                              aspect="landscape"
                              tone={isActive ? 'paper' : 'linen'}
                              animateReveal={false}
                            />
                          </div>

                          <div className="journey-card__body">
                            <h2 className="journey-card__title">{item.title}</h2>
                            {item.subtitle && (
                              <p className="journey-card__subtitle">{item.subtitle}</p>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
                </section>
              </div>
            ) : (
              <section className="journey-vertical" aria-label="Vertical journey timeline">
                <div className="container">
                  <p className="journey-vertical__kicker">How we got here</p>
                  <ol className="journey-vertical__list">
                    {milestones.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <li
                          key={item.id}
                          ref={(el) => {
                            mobileItemRefs.current[idx] = el;
                          }}
                          data-milestone-index={idx}
                          className={`journey-v-item ${
                            isActive ? 'journey-v-item--active' : ''
                          }`}
                        >
                          <span className="journey-v-item__dot" aria-hidden="true" />
                          <div className="journey-v-item__content">
                            <span
                              className={`journey-v-item__year ${
                                isActive ? 'journey-v-item__year--active' : ''
                              }`}
                            >
                              {item.year}
                            </span>
                            <h2 className="journey-v-item__title">{item.title}</h2>
                            {item.subtitle && (
                              <p className="journey-v-item__subtitle">{item.subtitle}</p>
                            )}
                            <div className="journey-v-item__media">
                              <EditorialFrame
                                src={item.photoUrl}
                                alt={item.photoAlt || `${item.year} — ${item.title}`}
                                plateLabel={item.year}
                                caption={item.title}
                                aspect="landscape"
                                tone={isActive ? 'paper' : 'linen'}
                              />
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* ================================================================
          3. Couple Notes / Testimonials (Warm Off-White Band)
         ================================================================ */}
      <section id="notes" className="story-notes" aria-labelledby="story-notes-heading">
        <div className="container">
          <div className="story-notes__header">
            <div>
              <p className="story-notes__kicker">Marginalia</p>
              <h2 id="story-notes-heading" className="story-notes__title">
                Notes from couples
              </h2>
            </div>
            <p className="story-notes__sub">
              Messages people sent us after opening their wedding photos for the first time.
            </p>
          </div>

          {testimonialsLoading && (
            <div className="story-notes__skeleton" aria-busy="true" aria-label="Loading notes" />
          )}

          {!testimonialsLoading && testimonialsError && !showStarterTestimonials && (
            <div className="story-notes__feedback" role="alert">
              <p>Couldn&rsquo;t load couple notes: {testimonialsError.message}</p>
              <button
                type="button"
                className="story-notes__retry"
                onClick={refetchTestimonials}
              >
                Try again
              </button>
            </div>
          )}

          {!testimonialsLoading && testimonials.length > 0 && (
            <TestimonialsSlider testimonials={testimonials} />
          )}
        </div>
      </section>
    </div>
  );
}
