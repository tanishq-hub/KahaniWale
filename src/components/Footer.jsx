import { Link } from 'react-router-dom';
import logoMarkWebp from '../assets/kahaniwale-logo.webp';
import logoMarkPng from '../assets/kahaniwale-logo-sm.png';
import { NAV_ROUTES } from '../data/routes';
import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__grid">
          <div className="footer__brand">
            <Link to="/" className="footer__logo">
              <picture className="footer__logo-picture">
                <source srcSet={logoMarkWebp} type="image/webp" />
                <img
                  src={logoMarkPng}
                  alt=""
                  className="footer__logo-mark"
                  width="48"
                  height="48"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <span className="footer__logo-text">
                <span className="footer__logo-title">KahaniWale</span>
                <span className="footer__logo-sub">By Prince Sharma · Wedding Stories</span>
              </span>
            </Link>
            <p className="footer__tagline">
              We like slow mornings, unposed laughter, and photos that still feel honest twenty years from now.
            </p>
          </div>

          <div className="footer__nav-group">
            <h2 className="footer__heading">Pages</h2>
            <ul className="footer__nav-list">
              {NAV_ROUTES.map((route) => (
                <li key={route.path}>
                  <Link to={route.path} className="footer__link">
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__contact-group">
            <h2 className="footer__heading">Say hello</h2>
            <ul className="footer__contact-list">
              <li>
                <Link to="/contact" className="footer__link">
                  2026–27 bookings open
                </Link>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/kahaniwale.co/"
                  target="_blank"
                  rel="noreferrer"
                  className="footer__link"
                >
                  Instagram · @kahaniwale.co
                </a>
              </li>
              <li>
                <a href="mailto:hello@kahaniwale.com" className="footer__link">
                  hello@kahaniwale.com
                </a>
              </li>
              <li>
                <span className="footer__meta">Based in India, happy to travel</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            &copy; {currentYear} KahaniWale · Prince Sharma. Made with patience.
          </p>
        </div>
      </div>
    </footer>
  );
}
