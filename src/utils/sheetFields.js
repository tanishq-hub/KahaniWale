/**
 * Case-insensitive lookup for the first non-empty field matching candidate column names.
 */
export function pickField(row, candidates, fallback = '') {
  if (!row || typeof row !== 'object') return fallback;

  const entries = Object.entries(row);
  for (const candidate of candidates) {
    const target = candidate.toLowerCase();
    const match = entries.find(([key]) => key.trim().toLowerCase() === target);
    if (match && match[1] !== undefined && match[1] !== null) {
      const value = String(match[1]).trim();
      if (value.length > 0) return value;
    }
  }

  return fallback;
}

export function isTruthyField(value) {
  if (typeof value === 'boolean') return value;
  const normalized = String(value ?? '').trim().toLowerCase();
  return ['true', 'yes', '1', 'y', 'featured'].includes(normalized);
}

/**
 * Returns true when an error came from missing Google Sheets env credentials
 * so pages can render starter editorial content gracefully until configured.
 */
export function isSheetsUnconfiguredError(error) {
  const msg = String(error?.message ?? '').toLowerCase();
  return msg.includes('not configured') || msg.includes('credentials');
}

/**
 * Normalizes common Google Drive share links into direct image URLs while leaving
 * standard HTTPS image URLs untouched.
 */
export function normalizeMediaUrl(url) {
  const clean = String(url ?? '').trim();
  if (!clean) return '';

  const driveFileMatch = clean.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`;
  }

  const driveOpenMatch = clean.match(/drive\.google\.com\/open\?id=([^&]+)/i);
  if (driveOpenMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveOpenMatch[1]}`;
  }

  return clean;
}

const RESPONSIVE_WIDTHS = [480, 960, 1440, 1920];

function buildGoogleLh3Url(baseUrl, width, formatSuffix = '') {
  const stripped = baseUrl.replace(/=[^/?#]+$/, '');
  return `${stripped}=w${width}${formatSuffix}`;
}

function buildCloudinaryUrl(baseUrl, width, format = 'auto') {
  return baseUrl.replace(
    /\/image\/upload\/([^/]+\/)?/,
    `/image/upload/f_${format},q_auto,w_${width},c_limit/`
  );
}

/**
 * Generates responsive srcset strings (WebP/AVIF where supported by CDN,
 * plus fallback srcset) for Google Drive (lh3), Cloudinary, and standard URLs.
 */
export function getResponsiveImageSources(rawUrl) {
  const src = normalizeMediaUrl(rawUrl);
  if (!src) {
    return { src: '', fallbackSrcSet: undefined, webpSrcSet: undefined, avifSrcSet: undefined };
  }

  if (/^https:\/\/lh3\.googleusercontent\.com\/d\/[^/]+/i.test(src)) {
    const webpSrcSet = RESPONSIVE_WIDTHS.map(
      (w) => `${buildGoogleLh3Url(src, w, '-rw')} ${w}w`
    ).join(', ');
    const fallbackSrcSet = RESPONSIVE_WIDTHS.map(
      (w) => `${buildGoogleLh3Url(src, w, '')} ${w}w`
    ).join(', ');
    return {
      src: buildGoogleLh3Url(src, 1200, ''),
      webpSrcSet,
      avifSrcSet: undefined,
      fallbackSrcSet,
    };
  }

  if (/res\.cloudinary\.com\/[^/]+\/image\/upload\//i.test(src)) {
    const avifSrcSet = RESPONSIVE_WIDTHS.map(
      (w) => `${buildCloudinaryUrl(src, w, 'avif')} ${w}w`
    ).join(', ');
    const webpSrcSet = RESPONSIVE_WIDTHS.map(
      (w) => `${buildCloudinaryUrl(src, w, 'webp')} ${w}w`
    ).join(', ');
    const fallbackSrcSet = RESPONSIVE_WIDTHS.map(
      (w) => `${buildCloudinaryUrl(src, w, 'auto')} ${w}w`
    ).join(', ');
    return {
      src: buildCloudinaryUrl(src, 1200, 'auto'),
      avifSrcSet,
      webpSrcSet,
      fallbackSrcSet,
    };
  }

  return {
    src,
    avifSrcSet: undefined,
    webpSrcSet: undefined,
    fallbackSrcSet: undefined,
  };
}
