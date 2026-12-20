import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import SocialIcon from './SocialIcon';
import './Footer.css';

export default function Footer() {
  const { brand, navigation, contact } = siteConfig;
  const instagram = contact.socials[0];

  return (
    <footer className="kw-footer kw-surface-abyss">
      <div className="kw-container kw-footer__wrap">
        <div className="kw-footer__main">
          <div className="kw-footer__brand-row">
            <Link to="/" className="kw-footer__brand" aria-label="Kahani Wale — Home">
              <span className="kw-footer__emblem">
                <img
                  src={brand.logoSrc}
                  alt="Kahani Wale logo"
                  className="kw-footer__logo"
                />
              </span>
              <span className="kw-footer__name">Kahani Wale&reg;</span>
            </Link>
            <p className="kw-footer__line">
              Good stories don&apos;t tell themselves. We do.
            </p>
          </div>

          <nav className="kw-footer__nav" aria-label="Footer Navigation">
            {navigation.map((item) => (
              <Link key={item.path} to={item.path} className="kw-footer__link">
                {item.label}
              </Link>
            ))}
            {instagram && (
              <a
                href={instagram.url}
                target="_blank"
                rel="noreferrer"
                className="kw-footer__ig"
                aria-label={`Instagram ${instagram.handle}`}
              >
                <SocialIcon name={instagram.label} size={14} />
                <span>{instagram.handle}</span>
              </a>
            )}
          </nav>
        </div>

        <div className="kw-footer__bottom">
          <p className="kw-footer__copy">
            &copy; Kahani Wale. All stories reserved.
          </p>
          <p className="kw-footer__agency">{brand.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
