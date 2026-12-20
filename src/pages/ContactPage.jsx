import { useState } from 'react';
import {
  ArrowUpRight,
  Mail,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { contactStripItems } from '../data/homeGallery';
import { useScrollReveal } from '../hooks/useScrollReveal';
import SocialIcon from '../components/SocialIcon';
import MediaMarquee from '../components/MediaMarquee';
import MediaModal from '../components/MediaModal';
import './ContactPage.css';

export default function ContactPage() {
  useScrollReveal('contact');
  const { contact } = siteConfig;
  const [modalIndex, setModalIndex] = useState(null);

  return (
    <div className="kw-page-enter">
      {/* HEADER */}
      <section className="kw-contact-hero kw-surface-dark">
        <div className="kw-grain-overlay" aria-hidden="true" />
        <div className="kw-container kw-contact-hero__grid">
          <div className="kw-contact-hero__main">
            <span className="kw-eyebrow">Contact Us</span>
            <h1 className="kw-display-xl kw-contact-hero__title">
              Got a <em className="kw-em">Story</em> to Tell?
            </h1>
            <ul className="kw-contact-hero__prompts">
              <li>A brand to build?</li>
              <li>An idea to bring to life?</li>
              <li>An event worth remembering?</li>
            </ul>
            <div className="kw-contact-hero__support">
              <p>Whatever it is, we&apos;re listening.</p>
              <p className="kw-contact-hero__support-strong">
                Let&apos;s make something happen.
              </p>
            </div>
          </div>

          <div className="kw-contact-hero__aside">
            <a
              href={contact.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="kw-btn kw-btn-primary kw-contact-hero__btn"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </a>
            <div className="kw-contact-hero__quick">
              <p>
                <span>Email:</span> {contact.email}
              </p>
              {contact.socials[0] && (
                <p>
                  <span>Instagram:</span> {contact.socials[0].handle}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* DIRECT CONTACT CHANNELS */}
      <section className="kw-section kw-surface-ivory">
        <div className="kw-container">
          <div className="kw-contact-channels" data-reveal>
            <div className="kw-contact-card">
              <span className="kw-mono-meta kw-contact-card__label">Email</span>
              <a
                href={`mailto:${contact.email}`}
                className="kw-contact-card__value"
              >
                <Mail size={19} aria-hidden="true" />
                <span>{contact.email}</span>
              </a>
              <p className="kw-contact-card__note">{contact.emailNote}</p>
            </div>

            <div className="kw-contact-card">
              <span className="kw-mono-meta kw-contact-card__label">
                Contact Number
              </span>
              <a href={contact.phoneHref} className="kw-contact-card__value">
                <Phone size={19} aria-hidden="true" />
                <span>{contact.phone}</span>
              </a>
              <p className="kw-contact-card__note">{contact.phoneNote}</p>
            </div>

            <div className="kw-contact-card">
              <span className="kw-mono-meta kw-contact-card__label">
                Direct Messaging
              </span>
              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="kw-btn kw-btn-primary kw-contact-whatsapp"
              >
                <span className="kw-contact-whatsapp__inner">
                  <MessageCircle size={17} aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <p className="kw-contact-card__note">
                Fastest response for project briefs and availability checks.
              </p>
            </div>

            <div className="kw-contact-card">
              <span className="kw-mono-meta kw-contact-card__label">
                Instagram
              </span>
              <div className="kw-contact-socials">
                {contact.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="kw-contact-card__value"
                  >
                    <SocialIcon name={social.label} size={19} />
                    <span>{social.handle}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                ))}
              </div>
              <p className="kw-contact-card__note">
                Latest reels, behind-the-scenes frames, and campaign launches.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SUPPORTING STUDIO MEDIA STRIP */}
      <section className="kw-section kw-surface-dark kw-contact-strip">
        <div className="kw-grain-overlay" aria-hidden="true" />
        <div className="kw-container kw-contact-strip__head" data-reveal>
          <span className="kw-eyebrow">Studio Atmosphere</span>
          <h2 className="kw-display-md kw-contact-strip__title">
            Inside Kahani <em className="kw-em">Wale</em>
          </h2>
        </div>

        <MediaMarquee
          items={contactStripItems}
          aspectRatio="9 / 16"
          direction="ltr"
          speed={32}
          surface="dark"
          ariaLabel="Supporting Kahani Wale studio production strip"
          onItemClick={(_, idx) => setModalIndex(idx)}
        />
      </section>

      <MediaModal
        items={contactStripItems}
        activeIndex={modalIndex}
        onClose={() => setModalIndex(null)}
        onSelectIndex={setModalIndex}
      />
    </div>
  );
}
