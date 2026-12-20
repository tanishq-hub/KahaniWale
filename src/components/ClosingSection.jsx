import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import './ClosingSection.css';

export default function ClosingSection() {
  const { contact } = siteConfig;
  const instagram = contact.socials[0];

  return (
    <section className="kw-section kw-surface-pine kw-closing">
      <div className="kw-grain-overlay" aria-hidden="true" />
      <div className="kw-container kw-closing__inner" data-reveal>
        <div className="kw-closing__copy">
          <span className="kw-eyebrow">Contact Us</span>
          <h2 className="kw-display-lg kw-closing__title">
            Got a <em className="kw-em">Story</em> to Tell?
          </h2>

          <ul className="kw-closing__prompts">
            <li>A brand to build?</li>
            <li>An idea to bring to life?</li>
            <li>An event worth remembering?</li>
          </ul>

          <div className="kw-closing__support">
            <p>Whatever it is, we&apos;re listening.</p>
            <p className="kw-closing__support-strong">
              Let&apos;s make something happen.
            </p>
          </div>
        </div>

        <div className="kw-closing__right">
          <Link to="/contact" className="kw-btn kw-btn-primary kw-closing__btn">
            <span>Let&apos;s Talk</span>
            <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
          </Link>

          <div className="kw-closing__meta">
            <p className="kw-closing__meta-row">
              <span className="kw-closing__meta-key">Email:</span>{' '}
              {contact.isPlaceholderEmail ? (
                <Link to="/contact" className="kw-closing__meta-val">
                  {contact.emailDisplay}
                </Link>
              ) : (
                <a href={`mailto:${contact.email}`} className="kw-closing__meta-val">
                  {contact.email}
                </a>
              )}
            </p>
            {instagram && (
              <p className="kw-closing__meta-row">
                <span className="kw-closing__meta-key">{instagram.label}:</span>{' '}
                <a
                  href={instagram.url}
                  target="_blank"
                  rel="noreferrer"
                  className="kw-closing__meta-val"
                >
                  {instagram.handle}
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
