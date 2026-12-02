import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMotionPreferences } from '../../hooks';
import EditorialFrame from '../editorial/EditorialFrame';
import './TestimonialsSlider.css';

/**
 * Smooth editorial testimonial slider displaying couple photo and quote,
 * supporting touch swipe on phones, keyboard arrows, and Prev/Next controls.
 */
export default function TestimonialsSlider({ testimonials = [] }) {
  const { prefersReducedMotion, isTouchDevice } = useMotionPreferences();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const touchStartRef = useRef({ x: 0, y: 0, active: false });

  const count = testimonials.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const current = count > 0 ? testimonials[safeIndex] : null;

  const goTo = useCallback(
    (nextIndex) => {
      if (count <= 1) return;
      const wrapped = ((nextIndex % count) + count) % count;
      setDirection(nextIndex > safeIndex ? 1 : -1);
      setActiveIndex(wrapped);
    },
    [count, safeIndex]
  );

  const goNext = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);
  const goPrev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);

  const handleTouchStart = (event) => {
    if (event.touches.length !== 1) return;
    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
      active: true,
    };
  };

  const handleTouchEnd = (event) => {
    const start = touchStartRef.current;
    if (!start.active || event.changedTouches.length === 0) return;
    start.active = false;

    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    }
  };

  if (!current) return null;

  const slideVariants = prefersReducedMotion
    ? {
        enter: { opacity: 1, x: 0 },
        center: { opacity: 1, x: 0 },
        exit: { opacity: 1, x: 0 },
      }
    : {
        enter: (dir) => ({
          opacity: 0,
          x: isTouchDevice ? dir * 24 : dir * 40,
        }),
        center: {
          opacity: 1,
          x: 0,
          transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
        },
        exit: (dir) => ({
          opacity: 0,
          x: isTouchDevice ? dir * -24 : dir * -40,
          transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
        }),
      };

  return (
    <div
      className="testimonial-slider"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Couple testimonials"
    >
      <div className="testimonial-slider__viewport">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.figure
            key={current.id || safeIndex}
            className="testimonial-slide"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
          >
            <div className="testimonial-slide__photo">
              <EditorialFrame
                src={current.imageUrl}
                alt={current.imageAlt || `${current.author || 'Couple'} wedding portrait`}
                plateLabel={`Note ${String(safeIndex + 1).padStart(2, '0')}`}
                caption={current.author}
                aspect="portrait"
                tone="linen"
                animateReveal={false}
              />
            </div>

            <div className="testimonial-slide__content">
              <span className="testimonial-slide__index">
                {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <blockquote className="testimonial-slide__quote">
                &ldquo;{current.quote}&rdquo;
              </blockquote>
              <figcaption className="testimonial-slide__caption">
                <span className="testimonial-slide__author">{current.author}</span>
                {current.detail && (
                  <span className="testimonial-slide__detail">{current.detail}</span>
                )}
              </figcaption>
            </div>
          </motion.figure>
        </AnimatePresence>
      </div>

      {count > 1 && (
        <div className="testimonial-slider__controls">
          <div className="testimonial-slider__arrows">
            <button
              type="button"
              className="testimonial-slider__arrow"
              onClick={goPrev}
              aria-label="Previous testimonial"
            >
              &larr;
            </button>
            <button
              type="button"
              className="testimonial-slider__arrow"
              onClick={goNext}
              aria-label="Next testimonial"
            >
              &rarr;
            </button>
          </div>

          <div className="testimonial-slider__dots" role="tablist" aria-label="Select testimonial">
            {testimonials.map((item, idx) => (
              <button
                key={item.id || idx}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-label={`Show note from ${item.author}`}
                className={`testimonial-slider__dot ${
                  idx === safeIndex ? 'testimonial-slider__dot--active' : ''
                }`}
                onClick={() => goTo(idx)}
              />
            ))}
          </div>

          <p className="testimonial-slider__hint">
            {isTouchDevice ? 'Swipe for next note' : 'Use arrows or click dots'}
          </p>
        </div>
      )}
    </div>
  );
}
