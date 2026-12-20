import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { agencyPillars } from '../data/services';
import { portfolioCategories } from '../data/portfolio';
import { heroSlides, homeFaqItems, homeMarqueeItems } from '../data/homeGallery';
import { clientLogoItems } from '../data/clients';
import { useScrollReveal } from '../hooks/useScrollReveal';
import MediaMarquee from '../components/MediaMarquee';
import MediaModal from '../components/MediaModal';
import TestimonialCarousel from '../components/TestimonialCarousel';
import FaqAccordion from '../components/FaqAccordion';
import './HomePage.css';

export default function HomePage() {
  useScrollReveal('home');

  const [activeSlide, setActiveSlide] = useState(0);
  const [modalIndex, setModalIndex] = useState(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || heroSlides.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4600);

    return () => window.clearInterval(timer);
  }, []);

  const scrollToServices = () => {
    const el = document.getElementById('our-services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const currentHero = heroSlides[activeSlide] || heroSlides[0];

  return (
    <div className="kw-page-enter">
      {/* 1. SPLIT-SCREEN EDITORIAL HERO */}
      <section className="kw-hero kw-surface-dark">
        <div className="kw-grain-overlay" aria-hidden="true" />
        <div className="kw-container kw-hero__grid">
          <div className="kw-hero__left">
            <span className="kw-eyebrow kw-hero__anim-1">
              Create &middot; Manage &middot; Strategise &middot; Grow
            </span>

            <h1 className="kw-display-xl kw-hero__title kw-hero__anim-2">
              Stories crafted
              <br />
              to be <em className="kw-em">felt,</em> built
              <br />
              to <em className="kw-em">grow.</em>
            </h1>

            <p className="kw-lead kw-hero__subtitle kw-hero__anim-3">
              Kahani Wale is a creative &amp; media agency uniting filmmaking,
              photography, graphic design, social stewardship, and performance
              campaigns under one studio vision.
            </p>

            <div className="kw-hero__actions kw-hero__anim-3">
              <Link to="/services" className="kw-btn kw-btn-primary">
                <span>Explore Services</span>
                <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={scrollToServices}
                className="kw-hero__scroll-cue"
                aria-label="Scroll to Our Services"
              >
                <span>Our Capabilities</span>
                <ArrowDown size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="kw-hero__right kw-hero__anim-2">
            <div className="kw-hero__visual-frame">
              {heroSlides.map((slide, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <img
                    key={slide.id}
                    src={slide.src}
                    alt={slide.alt}
                    className={`kw-hero__slide ${isActive ? 'kw-hero__slide--active' : ''}`}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    aria-hidden={!isActive}
                  />
                );
              })}
              <div className="kw-hero__visual-scrim" aria-hidden="true" />

              <div className="kw-hero__visual-caption">
                <div className="kw-hero__visual-meta">
                  <span className="kw-mono-meta kw-hero__visual-idx">
                    {String(activeSlide + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}
                  </span>
                  <span className="kw-hero__visual-label">
                    {currentHero?.discipline}
                  </span>
                </div>

                <div className="kw-hero__dots" role="tablist" aria-label="Hero showcase slides">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeSlide}
                      aria-label={`Show ${slide.discipline}`}
                      className={`kw-hero__dot ${idx === activeSlide ? 'kw-hero__dot--active' : ''}`}
                      onClick={() => setActiveSlide(idx)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR SERVICES — CREATE · MANAGE · STRATEGISE · GROW */}
      <section
        id="our-services"
        className="kw-section kw-surface-ivory kw-home-services"
        aria-labelledby="home-services-heading"
      >
        <div className="kw-container">
          <header className="kw-home-head" data-reveal>
            <div>
              <span className="kw-eyebrow">What We Do</span>
              <h2 id="home-services-heading" className="kw-display-lg kw-home-head__title">
                Our <em className="kw-em">Services</em>
              </h2>
            </div>

            <p className="kw-home-head__aside">
              Four core pillars combining production craft, channel stewardship, and campaign growth.
            </p>
          </header>

          <div className="kw-pillars-grid">
            {agencyPillars.map((pillar) => (
              <article key={pillar.id} className="kw-pillar-card" data-reveal>
                <div className="kw-image-reveal kw-pillar-card__media">
                  <img
                    src={pillar.image}
                    alt={pillar.imageAlt}
                    loading="lazy"
                  />
                </div>

                <div className="kw-pillar-card__head">
                  <span className="kw-mono-meta kw-pillar-card__num">
                    {pillar.index}
                  </span>
                  <h3 className="kw-pillar-card__title">{pillar.title}</h3>
                </div>

                <p className="kw-pillar-card__summary">{pillar.summary}</p>

                <ul className="kw-pillar-card__list">
                  {pillar.services.map((service) => (
                    <li key={service} className="kw-pillar-card__item">
                      {service}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHAT WE HAVE WORKED ON — COLLECTIONS + 12-ITEM MARQUEE */}
      <section
        id="featured-work"
        className="kw-section kw-surface-dark kw-home-work"
        aria-labelledby="home-work-heading"
      >
        <div className="kw-grain-overlay" aria-hidden="true" />
        <div className="kw-container">
          <header className="kw-home-head kw-home-head--dark" data-reveal>
            <div>
              <span className="kw-eyebrow">Selected Archive</span>
              <h2 id="home-work-heading" className="kw-display-lg kw-home-head__title">
                What We Have <em className="kw-em">Worked On</em>
              </h2>
            </div>

            <Link to="/services" className="kw-btn kw-btn-outline-light">
              <span>Explore Services</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </header>

          <nav
            className="kw-work-collections-strip"
            aria-label="Featured portfolio collections"
            data-reveal
          >
            {portfolioCategories.map((col, idx) => (
              <Link
                key={col.slug}
                to={`/services?collection=${col.slug}`}
                className="kw-collection-link"
              >
                <span className="kw-mono-meta kw-collection-link__idx">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="kw-collection-link__name">{col.title}</span>
                <ArrowUpRight size={15} className="kw-collection-link__arrow" aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>

        <MediaMarquee
          items={homeMarqueeItems}
          aspectRatio="9 / 16"
          direction="ltr"
          speed={42}
          surface="dark"
          ariaLabel="Featured films, photography, and graphic design"
          onItemClick={(_, idx) => setModalIndex(idx)}
        />
      </section>

      {/* 4. BRANDS & CLIENTS — COMPACT LOGO MARQUEE */}
      <section
        className="kw-section kw-surface-ivory kw-home-clients"
        aria-labelledby="home-clients-heading"
      >
        <div className="kw-container kw-home-clients__head" data-reveal>
          <span className="kw-eyebrow">Trusted Collaborations</span>
          <h2 id="home-clients-heading" className="kw-display-md kw-home-clients__title">
            Brands &amp; <em className="kw-em">Clients</em>
          </h2>
        </div>

        <MediaMarquee
          items={clientLogoItems}
          variant="logos"
          direction="ltr"
          speed={38}
          surface="light"
          showControls={false}
          ariaLabel="Brands and Clients logo strip"
        />
      </section>

      {/* 5. TESTIMONIALS — COMPACT HORIZONTAL CAROUSEL */}
      <TestimonialCarousel testimonials={siteConfig.testimonials} />

      {/* 6. FREQUENTLY ASKED QUESTIONS */}
      <FaqAccordion items={homeFaqItems} />

      {/* 7. MINIMAL CLOSING SECTION */}
      <section className="kw-section kw-surface-pine kw-home-closing">
        <div className="kw-grain-overlay" aria-hidden="true" />
        <div className="kw-container kw-home-closing__inner" data-reveal>
          <div className="kw-home-closing__copy">
            <span className="kw-eyebrow">Begin a Conversation</span>
            <h2 className="kw-display-lg kw-home-closing__title">
              Let&apos;s create something <em className="kw-em">meaningful.</em>
            </h2>
          </div>

          <Link to="/contact" className="kw-btn kw-btn-primary">
            <span>Contact Us</span>
            <ArrowUpRight size={16} strokeWidth={2.1} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <MediaModal
        items={homeMarqueeItems}
        activeIndex={modalIndex}
        onClose={() => setModalIndex(null)}
        onSelectIndex={setModalIndex}
      />
    </div>
  );
}
