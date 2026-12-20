import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import './TestimonialCarousel.css';

export default function TestimonialCarousel({ testimonials = [] }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const hasItems = Array.isArray(testimonials) && testimonials.length > 0;

  const scrollByStep = (dir) => {
    if (!hasItems || !trackRef.current) return;
    const next = Math.max(0, Math.min(testimonials.length - 1, activeIndex + dir));
    setActiveIndex(next);
    const slide = trackRef.current.children[next];
    if (slide) {
      slide.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }
  };

  return (
    <section
      className="kw-section kw-surface-sand kw-testimonials"
      aria-labelledby="home-testimonials-heading"
    >
      <div className="kw-container">
        <header className="kw-home-head kw-testimonials__head" data-reveal>
          <div>
            <span className="kw-eyebrow">Client Perspectives</span>
            <h2 id="home-testimonials-heading" className="kw-display-lg kw-home-head__title">
              Client <em className="kw-em">Stories</em>
            </h2>
          </div>

          {hasItems && testimonials.length > 1 && (
            <div className="kw-testimonials__controls" aria-label="Testimonial carousel controls">
              <button
                type="button"
                className="kw-testimonials__btn"
                onClick={() => scrollByStep(-1)}
                disabled={activeIndex === 0}
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <span className="kw-mono-meta kw-testimonials__counter">
                {String(activeIndex + 1).padStart(2, '0')} / {String(testimonials.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="kw-testimonials__btn"
                onClick={() => scrollByStep(1)}
                disabled={activeIndex >= testimonials.length - 1}
                aria-label="Next testimonial"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </header>

        {hasItems ? (
          <div
            ref={trackRef}
            className="kw-testimonials__track"
            role="region"
            aria-label="Client testimonials carousel"
          >
            {testimonials.map((item, idx) => (
              <figure key={item.id || idx} className="kw-testimonial-slide">
                <Quote size={18} strokeWidth={1.5} className="kw-testimonial-slide__icon" aria-hidden="true" />
                <blockquote className="kw-testimonial-slide__quote">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="kw-testimonial-slide__meta">
                  <span className="kw-testimonial-slide__name">{item.clientName}</span>
                  {item.companyName && (
                    <span className="kw-mono-meta kw-testimonial-slide__company">
                      {item.companyName}
                    </span>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="kw-testimonials__empty" data-reveal>
            <Quote size={18} strokeWidth={1.5} className="kw-testimonial-slide__icon" aria-hidden="true" />
            <p className="kw-testimonials__empty-copy">
              Verified client testimonials will be published here as completed project reviews are approved — we never fabricate names or feedback.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
