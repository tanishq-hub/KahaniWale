import { getResponsiveImageSources } from '../../utils/sheetFields';

/**
 * Renders a responsive <picture> with AVIF/WebP sources (when supported by CDN),
 * lazy loading by default, async decoding, and high fetch priority for eager hero frames.
 */
export default function ResponsiveImage({
  src,
  alt = '',
  className = '',
  sizes = '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw',
  eager = false,
  onLoad,
  onError,
  draggable,
}) {
  const {
    src: resolvedSrc,
    avifSrcSet,
    webpSrcSet,
    fallbackSrcSet,
  } = getResponsiveImageSources(src);

  if (!resolvedSrc) return null;

  const imgEl = (
    <img
      src={resolvedSrc}
      srcSet={fallbackSrcSet}
      sizes={fallbackSrcSet ? sizes : undefined}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      onLoad={onLoad}
      onError={onError}
      draggable={draggable}
    />
  );

  if (!avifSrcSet && !webpSrcSet) {
    return imgEl;
  }

  return (
    <picture className="responsive-picture">
      {avifSrcSet && <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />}
      {webpSrcSet && <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />}
      {imgEl}
    </picture>
  );
}
