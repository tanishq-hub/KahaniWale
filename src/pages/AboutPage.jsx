import { useState } from 'react';
import { aboutData } from '../data/about';
import { useScrollReveal } from '../hooks/useScrollReveal';
import MediaMarquee from '../components/MediaMarquee';
import MediaModal from '../components/MediaModal';
import ClosingSection from '../components/ClosingSection';
import './AboutPage.css';

export default function AboutPage() {
  useScrollReveal('about');
  const { collectiveIntro, story, drivesUs, behindCreativity } = aboutData;
  const [modalIndex, setModalIndex] = useState(null);

  return (
    <div className="kw-page-enter">
      {/* 1. WE ARE KAHANI WALE */}
      <section className="kw-about-intro kw-surface-dark">
        <div className="kw-grain-overlay" aria-hidden="true" />
        <div className="kw-container kw-about-intro__grid">
          <div className="kw-about-intro__copy">
            <span className="kw-eyebrow">{collectiveIntro.eyebrow}</span>
            <h1 className="kw-display-xl kw-about-intro__title">
              {collectiveIntro.titlePrefix}{' '}
              <em className="kw-em">{collectiveIntro.titleEmphasis}</em>
            </h1>
            <p className="kw-lead kw-about-intro__lead">
              {collectiveIntro.lead}
            </p>
            <span className="kw-mono-meta kw-about-intro__tag">
              {collectiveIntro.pillarsTag}
            </span>
          </div>

          <div className="kw-image-reveal kw-about-intro__media">
            <img
              src={collectiveIntro.heroImage}
              alt={collectiveIntro.heroImageAlt}
            />
          </div>
        </div>
      </section>

      {/* 2. OUR STORY */}
      <section className="kw-section kw-about-band kw-surface-ivory">
        <div className="kw-container kw-about-story">
          <div className="kw-image-reveal kw-about-story__media" data-reveal>
            <img
              src={story.image}
              alt={story.imageAlt}
              loading="lazy"
            />
          </div>

          <div className="kw-about-story__copy" data-reveal>
            <span className="kw-eyebrow">{story.eyebrow}</span>
            <h2 className="kw-display-lg kw-about-story__title">
              {story.titlePrefix}{' '}
              <em className="kw-em">{story.titleEmphasis}</em>
            </h2>
            <p className="kw-about-story__sub">{story.subheadline}</p>
            <p className="kw-about-story__lead">{story.lead}</p>
            <div className="kw-about-story__paragraphs">
              {story.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHAT DRIVES US */}
      <section className="kw-section kw-about-band kw-surface-dark">
        <div className="kw-grain-overlay" aria-hidden="true" />
        <div className="kw-container">
          <header className="kw-about-head kw-about-head--dark" data-reveal>
            <div>
              <span className="kw-eyebrow">{drivesUs.eyebrow}</span>
              <h2 className="kw-display-lg kw-about-head__title">
                {drivesUs.titlePrefix}{' '}
                <em className="kw-em">{drivesUs.titleEmphasis}</em>
              </h2>
            </div>
            <p className="kw-about-head__note kw-about-head__note--light">
              {drivesUs.note}
            </p>
          </header>

          <div className="kw-drives-grid">
            {drivesUs.values.map((item) => (
              <article key={item.index} className="kw-drives-item" data-reveal>
                <div className="kw-drives-item__top">
                  <span className="kw-mono-meta kw-drives-item__num">
                    {item.index}
                  </span>
                  <h3 className="kw-drives-item__title">{item.title}</h3>
                </div>
                <p className="kw-drives-item__desc">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. BEHIND THE CREATIVITY — INFINITE MARQUEE */}
      <section className="kw-section kw-about-band kw-surface-ivory kw-about-bts">
        <div className="kw-container">
          <header className="kw-about-head" data-reveal>
            <div>
              <span className="kw-eyebrow">{behindCreativity.eyebrow}</span>
              <h2 className="kw-display-lg kw-about-head__title">
                {behindCreativity.titlePrefix}{' '}
                <em className="kw-em">{behindCreativity.titleEmphasis}</em>
              </h2>
            </div>
            <p className="kw-about-head__note">{behindCreativity.note}</p>
          </header>
        </div>

        <MediaMarquee
          items={behindCreativity.items}
          aspectRatio="9 / 16"
          direction="ltr"
          speed={38}
          surface="light"
          ariaLabel="Kahani Wale behind the creativity showcase"
          onItemClick={(_, idx) => setModalIndex(idx)}
        />
      </section>

      {/* MINIMAL CONTACT US CTA */}
      <ClosingSection />

      <MediaModal
        items={behindCreativity.items}
        activeIndex={modalIndex}
        onClose={() => setModalIndex(null)}
        onSelectIndex={setModalIndex}
      />
    </div>
  );
}
