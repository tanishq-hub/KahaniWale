import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import logoMarkWebp from '../assets/kahaniwale-logo.webp';
import logoMarkPng from '../assets/kahaniwale-logo-sm.png';
import { NAV_ROUTES } from '../data/routes';
import { useSmoothScroll } from './motion';
import './Navbar.css';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();
  const toggleBtnRef = useRef(null);
  const { stopScroll, startScroll } = useSmoothScroll();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      startScroll();
      return;
    }

    document.body.style.overflow = 'hidden';
    stopScroll();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.body.style.overflow = '';
      startScroll();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen, stopScroll, startScroll]);

  return (
    <header className={`navbar ${isOpen ? 'navbar--open' : ''}`}>
      <div className="container navbar__inner">
        <NavLink to="/" className="navbar__brand" aria-label="KahaniWale — Home">
          <picture className="navbar__logo-picture">
            <source srcSet={logoMarkWebp} type="image/webp" />
            <img
              src={logoMarkPng}
              alt=""
              className="navbar__logo-mark"
              width="42"
              height="42"
              decoding="async"
            />
          </picture>
          <span className="navbar__brand-text">
            <span className="navbar__brand-name">KahaniWale</span>
            <span className="navbar__brand-sub">Wedding Stories</span>
          </span>
        </NavLink>

        {/* Desktop horizontal navigation */}
        <nav className="navbar__desktop" aria-label="Primary navigation">
          <ul className="navbar__desktop-list">
            {NAV_ROUTES.map((route) => (
              <li key={route.path}>
                <NavLink
                  to={route.path}
                  end={route.path === '/'}
                  className={({ isActive }) =>
                    `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                  }
                >
                  {route.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Mobile menu toggle (44px+ tap target) */}
        <button
          ref={toggleBtnRef}
          type="button"
          className="navbar__toggle"
          aria-expanded={isOpen}
          aria-controls="mobile-nav-overlay"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span className="navbar__toggle-box" aria-hidden="true">
            <span className="navbar__toggle-line navbar__toggle-line--top" />
            <span className="navbar__toggle-line navbar__toggle-line--mid" />
            <span className="navbar__toggle-line navbar__toggle-line--bot" />
          </span>
        </button>
      </div>

      {/* Full-screen 100dvh deep-green mobile navigation */}
      <div
        id="mobile-nav-overlay"
        className={`navbar__overlay ${isOpen ? 'navbar__overlay--visible' : ''}`}
        aria-hidden={!isOpen}
        inert={!isOpen ? '' : undefined}
      >
        <div className="container navbar__overlay-inner">
          <nav className="navbar__mobile-nav" aria-label="Mobile navigation">
            <p className="navbar__overlay-kicker">Table of Contents</p>
            <ul className="navbar__mobile-list">
              {NAV_ROUTES.map((route, idx) => (
                <li
                  key={route.path}
                  className="navbar__mobile-item"
                  style={{ '--stagger-index': idx }}
                >
                  <NavLink
                    to={route.path}
                    end={route.path === '/'}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                    }
                  >
                    <span className="navbar__mobile-index">{route.index}</span>
                    <span className="navbar__mobile-label">{route.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="navbar__overlay-footer">
            <span className="navbar__overlay-rule" aria-hidden="true" />
            <p className="navbar__overlay-caption">
              KahaniWale · Quietly told wedding stories
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
