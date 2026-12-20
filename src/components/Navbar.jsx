import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import './Navbar.css';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const [openForPath, setOpenForPath] = useState(null);
  const mobileOpen = openForPath === pathname;

  const toggleMobile = () => {
    setOpenForPath((prev) => (prev === pathname ? null : pathname));
  };

  const closeMobile = () => setOpenForPath(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpenForPath(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const primaryLinks = siteConfig.navigation.filter((item) => !item.isCta);
  const ctaLink = siteConfig.navigation.find((item) => item.isCta);

  return (
    <>
      <header
        className={`kw-header ${scrolled ? 'kw-header--scrolled' : ''} ${
          pathname === '/' && !scrolled ? 'kw-header--over-hero' : ''
        }`}
      >
        <div className="kw-container kw-header__inner">
          <Link to="/" className="kw-brand" aria-label="Kahani Wale — Home">
            <span className="kw-brand__emblem">
              <img
                src={siteConfig.brand.logoSrc}
                alt="Kahani Wale logo"
                className="kw-brand__logo"
              />
            </span>
            <span className="kw-brand__text">
              <span className="kw-brand__name">{siteConfig.brand.name}</span>
              <span className="kw-brand__tag">{siteConfig.brand.tagline}</span>
            </span>
          </Link>

          <nav className="kw-nav" aria-label="Primary Navigation">
            <ul className="kw-nav__list">
              {primaryLinks.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `kw-nav__link ${isActive ? 'kw-nav__link--active' : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="kw-header__actions">
            {ctaLink && (
              <NavLink
                to={ctaLink.path}
                className={({ isActive }) =>
                  `kw-nav-cta ${isActive ? 'kw-nav-cta--active' : ''}`
                }
              >
                <span>{ctaLink.label}</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </NavLink>
            )}

            <button
              type="button"
              className="kw-menu-toggle"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="kw-mobile-drawer"
              onClick={toggleMobile}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="kw-mobile-drawer"
        className={`kw-mobile-drawer ${mobileOpen ? 'kw-mobile-drawer--open' : ''}`}
        aria-hidden={!mobileOpen}
      >
        <div className="kw-mobile-drawer__inner kw-container">
          <span className="kw-eyebrow">Navigation</span>
          <nav aria-label="Mobile Navigation">
            <ul className="kw-mobile-drawer__list">
              {siteConfig.navigation.map((item, idx) => (
                <li
                  key={item.path}
                  className="kw-mobile-drawer__item"
                  style={{ '--stagger': `${idx * 60}ms` }}
                >
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `kw-mobile-drawer__link ${
                        item.isCta ? 'kw-mobile-drawer__link--cta' : ''
                      } ${isActive ? 'kw-mobile-drawer__link--active' : ''}`
                    }
                    onClick={closeMobile}
                  >
                    <span className="kw-mono-meta kw-mobile-drawer__num">
                      0{idx + 1}
                    </span>
                    <span className="kw-mobile-drawer__label">{item.label}</span>
                    <ArrowUpRight size={22} aria-hidden="true" />
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="kw-mobile-drawer__meta">
            <a href={`mailto:${siteConfig.contact.email}`} className="kw-mono-meta">
              {siteConfig.contact.email}
            </a>
            <a href={siteConfig.contact.phoneHref} className="kw-mono-meta">
              {siteConfig.contact.phone}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
