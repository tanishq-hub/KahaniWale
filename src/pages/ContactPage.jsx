import { useMemo, useRef, useState } from 'react';
import { TextReveal } from '../components/motion';
import { useDocumentMeta, useServices, useSettings } from '../hooks';
import { isSheetsUnconfiguredError, pickField } from '../utils/sheetFields';
import './ContactPage.css';

const STARTER_SERVICES = [
  {
    id: 'svc-01',
    number: '01',
    icon: 'camera',
    title: 'Intimate Weddings & Elopements',
    startingPrice: 'Starting at ₹85,000',
    scope: 'Single day · Up to 8 hours',
    note: 'Quiet coverage for smaller gatherings, home ceremonies, or court weddings with one lead photographer.',
  },
  {
    id: 'svc-02',
    number: '02',
    icon: 'calendar',
    title: 'Full Wedding Weekend',
    startingPrice: 'Starting at ₹1,65,000',
    scope: '2–3 days · Full photography team',
    note: 'Everything from early-morning haldi prep to the last song at night, sequenced into chapters.',
  },
  {
    id: 'svc-03',
    number: '03',
    icon: 'film',
    title: 'Wedding Film',
    startingPrice: 'Starting at ₹45,000',
    scope: 'Optional add-on · Documentary wedding film',
    note: 'A 5–7 minute documentary film cut around real voices.',
  },
];

function PackageIcon({ type }) {
  const key = String(type ?? '').toLowerCase();
  if (key.includes('film') || key.includes('video') || key.includes('cinema')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="3" y="5" width="14" height="14" rx="1.5" />
        <path d="M17 10l4-2.5v9L17 14" />
      </svg>
    );
  }
  if (key.includes('weekend') || key.includes('calendar') || key.includes('multi')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="1.5" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.4l1.4-2h5.4l1.4 2h2.4A1.5 1.5 0 0 1 20 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-10Z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </svg>
  );
}

export default function ContactPage() {
  const { settingsMap } = useSettings();
  const {
    data: servicesData,
    loading: servicesLoading,
    error: servicesError,
    refetch: refetchServices,
  } = useServices();

  const inquirySectionRef = useRef(null);
  const nameInputRef = useRef(null);

  const [formState, setFormState] = useState({
    names: '',
    email: '',
    datesAndCity: '',
    story: '',
  });
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useDocumentMeta({
    title: 'Services & Contact — KahaniWale',
    description:
      'Wedding photography & documentary film packages by KahaniWale. 2026–27 bookings open — enquire with your dates and city.',
  });

  const contactEmail = pickField(
    settingsMap,
    ['email', 'contact_email', 'studio_email'],
    'hello@kahaniwale.com'
  );
  const instagramHandle = pickField(
    settingsMap,
    ['instagram', 'instagram_handle'],
    '@kahaniwale.co'
  );
  const instagramUrl = pickField(
    settingsMap,
    ['instagram_url'],
    'https://www.instagram.com/kahaniwale.co/'
  );

  const showStarterServices =
    (!servicesLoading && isSheetsUnconfiguredError(servicesError)) ||
    (!servicesLoading &&
      !servicesError &&
      (!Array.isArray(servicesData) || servicesData.length === 0));

  const services = useMemo(() => {
    if (showStarterServices) {
      return STARTER_SERVICES;
    }
    if (!Array.isArray(servicesData)) return [];
    return servicesData.map((row, idx) => {
      const title = pickField(row, ['title', 'name', 'service', 'package'], `Package ${idx + 1}`);
      return {
        id: pickField(row, ['id'], `svc-${idx + 1}`),
        number: String(idx + 1).padStart(2, '0'),
        icon: pickField(row, ['icon', 'type', 'category'], title),
        title,
        startingPrice: pickField(row, ['starting_price', 'price', 'rate', 'cost']),
        scope: pickField(row, ['scope', 'duration', 'deliverables', 'summary']),
        note: pickField(row, ['description', 'note', 'details', 'story']),
      };
    });
  }, [showStarterServices, servicesData]);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (submittedNotice) setSubmittedNotice(false);
  };

  const handleCustomPackageClick = () => {
    setFormState((prev) => ({
      ...prev,
      story: prev.story || 'Custom Package Inquiry — tell us what days & events you have in mind:',
    }));
    inquirySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => nameInputRef.current?.focus(), 350);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const subject = encodeURIComponent(
      `KahaniWale Inquiry — ${formState.names || 'Wedding Dates'}`
    );
    const bodyLines = [
      `Names: ${formState.names || '-'}`,
      `Reply Email / Phone: ${formState.email || '-'}`,
      `Dates & City: ${formState.datesAndCity || '-'}`,
      '',
      formState.story || '',
    ];
    const body = encodeURIComponent(bodyLines.join('\n'));
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    setSubmittedNotice(true);
  };

  return (
    <div className="contact-page">
      {/* ================================================================
          1. Services & Packages (Warm Off-White)
         ================================================================ */}
      <section id="packages" className="services-band" aria-labelledby="services-contact-heading">
        <div className="container">
          <header className="services-band__header">
            <div>
              <TextReveal as="p" className="services-band__kicker">
                06 · 2026–27 Bookings Open
              </TextReveal>
              <TextReveal as="h1" id="services-contact-heading" className="services-band__title" delay={0.05}>
                Services &amp; Contact
              </TextReveal>
            </div>
            <p className="services-band__intro">
              We take on a small number of weddings each season so Prince Sharma and the team can stay involved from the first call to the final gallery.
            </p>
          </header>

          {servicesLoading && (
            <div className="services-band__skeleton" aria-busy="true" aria-label="Loading services" />
          )}

          {!servicesLoading && servicesError && !showStarterServices && (
            <div className="services-band__feedback" role="alert">
              <p>Couldn&rsquo;t load services right now: {servicesError.message}</p>
              <button
                type="button"
                className="services-band__retry"
                onClick={refetchServices}
              >
                Try again
              </button>
            </div>
          )}

          {!servicesLoading && services.length > 0 && (
            <>
              <div className="packages-grid" aria-label="Photography and film packages">
                {services.map((item) => (
                  <article key={item.id} className="package-card">
                    <div className="package-card__top">
                      <span className="package-card__icon">
                        <PackageIcon type={item.icon} />
                      </span>
                      <span className="package-card__num">{item.number}</span>
                    </div>

                    <h2 className="package-card__title">{item.title}</h2>
                    {item.startingPrice && (
                      <p className="package-card__price">{item.startingPrice}</p>
                    )}
                    {item.scope && <p className="package-card__scope">{item.scope}</p>}
                    {item.note && <p className="package-card__note">{item.note}</p>}
                  </article>
                ))}
              </div>

              <div className="packages-custom-cta">
                <p className="packages-custom-cta__text">
                  Planning a multi-city celebration or a quiet two-hour ceremony?
                </p>
                <button
                  type="button"
                  className="packages-custom-cta__btn"
                  onClick={handleCustomPackageClick}
                >
                  Enquire for Custom Package
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ================================================================
          2. Inquiry Form & Direct Contact (Crisp White)
         ================================================================ */}
      <section
        id="inquiry-form"
        ref={inquirySectionRef}
        className="inquiry-band"
        aria-labelledby="inquiry-heading"
      >
        <div className="container inquiry-band__grid">
          <div className="inquiry-band__info">
            <p className="inquiry-band__kicker">Write to us</p>
            <h2 id="inquiry-heading" className="inquiry-band__title">
              Tell us what your weekend looks like.
            </h2>
            <p className="inquiry-band__text">
              Even if you only know the month and city right now, drop us a note. We usually write back within a day or two.
            </p>

            <div className="inquiry-band__direct">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inquiry-band__ig-btn"
              >
                DM {instagramHandle} on Instagram
              </a>

              <a href={`mailto:${contactEmail}`} className="inquiry-band__email-link">
                {contactEmail} &rarr;
              </a>
            </div>
          </div>

          <form className="inquiry-form" onSubmit={handleSubmit}>
            <div className="inquiry-form__field">
              <label htmlFor="kw-names" className="inquiry-form__label">
                Your names
              </label>
              <input
                ref={nameInputRef}
                id="kw-names"
                name="names"
                type="text"
                required
                placeholder="e.g. Meera & Kabir"
                value={formState.names}
                onChange={handleFieldChange}
                className="inquiry-form__input"
              />
            </div>

            <div className="inquiry-form__field">
              <label htmlFor="kw-email" className="inquiry-form__label">
                Email or phone number
              </label>
              <input
                id="kw-email"
                name="email"
                type="text"
                required
                placeholder="Where should we reply?"
                value={formState.email}
                onChange={handleFieldChange}
                className="inquiry-form__input"
              />
            </div>

            <div className="inquiry-form__field">
              <label htmlFor="kw-dates" className="inquiry-form__label">
                Dates &amp; city
              </label>
              <input
                id="kw-dates"
                name="datesAndCity"
                type="text"
                placeholder="e.g. November 2026 · Jaipur"
                value={formState.datesAndCity}
                onChange={handleFieldChange}
                className="inquiry-form__input"
              />
            </div>

            <div className="inquiry-form__field">
              <label htmlFor="kw-story" className="inquiry-form__label">
                A little about the celebration
              </label>
              <textarea
                id="kw-story"
                name="story"
                rows={4}
                placeholder="What events are you planning, or what kind of mood are you hoping for?"
                value={formState.story}
                onChange={handleFieldChange}
                className="inquiry-form__input inquiry-form__textarea"
              />
            </div>

            <button type="submit" className="inquiry-form__submit">
              Open email draft &rarr;
            </button>

            {submittedNotice && (
              <p className="inquiry-form__status" role="status">
                Your email app should open with this note pre-filled for {contactEmail}. You can also message {instagramHandle} on Instagram anytime.
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
