import { useEffect } from 'react';

const DEFAULT_META = {
  title: 'KahaniWale — Story-Based Wedding Photography',
  description:
    'KahaniWale by Prince Sharma — wedding stories photographed like chapters in a book.',
  image: '/og-image.png',
};

function upsertMetaTag(selector, attrName, attrValue, content) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Updates document title, meta description, Open Graph, and Twitter Card tags per route.
 */
export function useDocumentMeta({ title, description, image, noindex = false } = {}) {
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    const resolvedTitle = title || DEFAULT_META.title;
    const resolvedDescription = description || DEFAULT_META.description;
    const resolvedImageRaw = image || DEFAULT_META.image;
    const resolvedImage =
      typeof window !== 'undefined' && resolvedImageRaw.startsWith('/')
        ? `${window.location.origin}${resolvedImageRaw}`
        : resolvedImageRaw;

    document.title = resolvedTitle;

    upsertMetaTag('meta[name="description"]', 'name', 'description', resolvedDescription);
    upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', resolvedTitle);
    upsertMetaTag(
      'meta[property="og:description"]',
      'property',
      'og:description',
      resolvedDescription
    );
    upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', resolvedImage);
    if (typeof window !== 'undefined') {
      upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', window.location.href);
    }

    upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', resolvedTitle);
    upsertMetaTag(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      resolvedDescription
    );
    upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', resolvedImage);

    const robotsMeta = document.head.querySelector('meta[name="robots"]');
    if (noindex) {
      upsertMetaTag('meta[name="robots"]', 'name', 'robots', 'noindex, nofollow');
    } else if (robotsMeta) {
      robotsMeta.remove();
    }

    return undefined;
  }, [title, description, image, noindex]);
}
