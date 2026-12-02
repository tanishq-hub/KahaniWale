import { ImageReveal } from '../motion';
import ResponsiveImage from './ResponsiveImage';
import './EditorialFrame.css';

/**
 * Renders a photograph inside the signature folio sheet reveal,
 * or a clean matte archival specimen plate when no image URL is provided yet.
 */
export default function EditorialFrame({
  src,
  alt = '',
  plateLabel = 'Plate 01',
  caption = '',
  tone = 'linen',
  aspect = 'portrait',
  className = '',
  revealDelay = 0,
  eager = false,
  animateReveal = true,
  sizes = '(max-width: 639px) 100vw, (max-width: 1023px) 60vw, 45vw',
}) {
  const mediaContent = src ? (
    <ResponsiveImage
      src={src}
      alt={alt}
      sizes={sizes}
      eager={eager}
      className="editorial-frame__img"
    />
  ) : (
    <div
      className={`editorial-frame__plate editorial-frame__plate--${tone}`}
      aria-hidden="true"
    >
      <div className="editorial-frame__plate-inner">
        <span className="editorial-frame__plate-index">{plateLabel}</span>
        <svg
          className="editorial-frame__plate-mark"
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
          <span className="editorial-frame__plate-caption">{caption}</span>
        )}
      </div>
    </div>
  );

  return (
    <div className={`editorial-frame editorial-frame--${aspect} ${className}`.trim()}>
      {animateReveal ? (
        <ImageReveal className="editorial-frame__reveal" delay={revealDelay}>
          {mediaContent}
        </ImageReveal>
      ) : (
        <div className="editorial-frame__reveal">{mediaContent}</div>
      )}
    </div>
  );
}
