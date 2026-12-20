import { useEffect, useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import './Preloader.css';

const HERO_AND_FEATURED_PRELOADS = [
  '/media/images/hero-cinema.jpg',
  '/media/images/graphic-identity.jpg',
  '/media/images/service-cinematography.jpg',
  '/media/images/service-photography.jpg',
  '/media/images/service-brand-campaigns.jpg',
  '/media/images/service-wedding.jpg',
];

export default function Preloader() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem('kw_preloader_seen') !== '1';
  });
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    HERO_AND_FEATURED_PRELOADS.forEach((src) => {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = src;
    });

    if (!visible) return;

    // 180ms deep teal hold + ~1100ms fade-in + ~700ms hold, then 700ms transition reveal (~2.68s total)
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
      sessionStorage.setItem('kw_preloader_seen', '1');
    }, 1980);

    const doneTimer = window.setTimeout(() => {
      setVisible(false);
    }, 2680);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`kw-preloader ${exiting ? 'kw-preloader--exit' : ''}`}
      aria-hidden="true"
    >
      <div className="kw-preloader__stage">
        <div className="kw-preloader__logo-wrap">
          <img
            src={siteConfig.brand.logoSrc}
            alt="Kahani Wale"
            className="kw-preloader__logo"
            decoding="sync"
            fetchPriority="high"
          />
        </div>
      </div>
    </div>
  );
}
