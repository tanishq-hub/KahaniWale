import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './FaqAccordion.css';

export default function FaqAccordion({ items = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!items.length) return null;

  const total = items.length;
  const current = items[activeIndex] || items[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      className="kw-section kw-surface-dark kw-faq"
      aria-labelledby="home-faq-heading"
    >
      <div className="kw-grain-overlay" aria-hidden="true" />
      <div className="kw-container kw-faq__layout">
        <header className="kw-faq__intro" data-reveal>
          <span className="kw-eyebrow">Questions &amp; Answers</span>
          <h2 id="home-faq-heading" className="kw-display-lg kw-faq__title">
            Frequently Asked <em className="kw-em">Questions</em>
          </h2>
          <p className="kw-faq__note">
            Browse essential details on our workflow, services, retainers, and
            collaboration process.
          </p>
        </header>

        <div className="kw-faq__stage" data-reveal>
          <div className="kw-faq__bar">
            <span className="kw-mono-meta kw-faq__counter" aria-live="polite">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(total).padStart(2, '0')}
            </span>

            <div className="kw-faq__controls">
              <button
                type="button"
                className="kw-faq__arrow-btn"
                onClick={handlePrev}
                aria-label="Previous question"
              >
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="kw-faq__arrow-btn"
                onClick={handleNext}
                aria-label="Next question"
              >
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div key={current.id} className="kw-faq__card">
            <h3 className="kw-faq__question">{current.question}</h3>
            <p className="kw-faq__answer">{current.answer}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
