import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import ResponsiveImage from './ResponsiveImage';
import './ParallaxCover.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-scrubbed vertical parallax frame for Personal Work cover images.
 * Animates only GPU-accelerated transform, disables under prefers-reduced-motion.
 */
export default function ParallaxCover({
  src,
  alt = '',
  plateLabel = 'Essay',
  caption = '',
  tone = 'linen',
  aspect = 'wide',
  eager = false,
  className = '',
}) {
  const containerRef = useRef(null);
  const mediaRef = useRef(null);
  const { prefersReducedMotion, isTouchDevice } = useMotionPreferences();

  useEffect(() => {
    const container = containerRef.current;
    const media = mediaRef.current;
    if (!container || !media) return undefined;

    if (prefersReducedMotion) {
      gsap.set(media, { yPercent: 0, scale: 1 });
      return undefined;
    }

    const travel = isTouchDevice ? 4 : 9;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        media,
        { yPercent: -travel, scale: 1.14 },
        {
          yPercent: travel,
          scale: 1.14,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.2,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, isTouchDevice]);

  return (
    <div
      ref={containerRef}
      className={`parallax-cover parallax-cover--${aspect} ${className}`.trim()}
    >
      <div ref={mediaRef} className="parallax-cover__inner">
        {src ? (
          <ResponsiveImage
            src={src}
            alt={alt}
            sizes="(max-width: 767px) 100vw, 75vw"
            eager={eager}
            className="parallax-cover__img"
          />
        ) : (
          <div
            className={`parallax-cover__plate parallax-cover__plate--${tone}`}
            aria-hidden="true"
          >
            <div className="parallax-cover__plate-border">
              <span className="parallax-cover__plate-label">{plateLabel}</span>
              <svg
                className="parallax-cover__plate-mark"
                viewBox="0 0 120 80"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="1"
                  y="1"
                  width="118"
                  height="78"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeOpacity="0.32"
                />
                <path
                  d="M12 62L42 34L64 52L82 38L108 62"
                  stroke="currentColor"
                  strokeWidth="1.15"
                  strokeOpacity="0.52"
                />
                <circle
                  cx="84"
                  cy="24"
                  r="6"
                  stroke="currentColor"
                  strokeWidth="1.15"
                  strokeOpacity="0.52"
                />
              </svg>
              {caption && (
                <span className="parallax-cover__plate-caption">{caption}</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
