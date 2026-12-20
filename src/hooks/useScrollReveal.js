import { useEffect } from 'react';

export function useScrollReveal(dependencyKey = '') {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!elements.length) return;

    const revealVisibleOrPassed = () => {
      const vh = window.innerHeight || 900;
      elements.forEach((el) => {
        if (el.getAttribute('data-reveal') === 'visible') return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 220) {
          el.setAttribute('data-reveal', 'visible');
        }
      });
    };

    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.setAttribute('data-reveal', 'visible'));
      return;
    }

    revealVisibleOrPassed();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top <= (window.innerHeight || 900) + 220
          ) {
            entry.target.setAttribute('data-reveal', 'visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.01,
        rootMargin: '220px 0px 220px 0px',
      }
    );

    elements.forEach((el) => {
      if (el.getAttribute('data-reveal') !== 'visible') {
        observer.observe(el);
      }
    });

    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
    window.addEventListener('resize', revealVisibleOrPassed, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', revealVisibleOrPassed);
      window.removeEventListener('resize', revealVisibleOrPassed);
    };
  }, [dependencyKey]);
}
