import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import './HandledClients.css';

export default function HandledClients() {
  const configured = siteConfig.handledClients || [];
  const slots =
    configured.length > 0
      ? configured
      : Array.from({ length: 8 }, (_, idx) => ({
          id: `client-${String(idx + 1).padStart(2, '0')}`,
          name: '',
          logoSrc: '',
        }));

  const hasAnyLogo = slots.some((item) => item.logoSrc || item.name);

  return (
    <section
      className="kw-section kw-surface-ivory kw-clients"
      aria-labelledby="handled-clients-heading"
    >
      <div className="kw-container kw-clients__inner" data-reveal>
        <header className="kw-clients__head">
          <h2 id="handled-clients-heading" className="kw-clients__title">
            Handled <em className="kw-em">Clients</em>
          </h2>
          {!hasAnyLogo && (
            <p className="kw-mono-meta kw-clients__hint">
              Configure 8 client logos in <code>src/config/siteConfig.js</code>
            </p>
          )}
        </header>

        <div className="kw-clients__grid">
          {slots.map((client, idx) => {
            const slotNumber = String(idx + 1).padStart(2, '0');
            if (client.logoSrc) {
              return (
                <div key={client.id || idx} className="kw-clients__item">
                  <img
                    src={client.logoSrc}
                    alt={client.name || `Client ${slotNumber}`}
                    loading="lazy"
                    className="kw-clients__logo"
                  />
                </div>
              );
            }
            if (client.name) {
              return (
                <div key={client.id || idx} className="kw-clients__item">
                  <span className="kw-clients__wordmark">{client.name}</span>
                </div>
              );
            }
            return (
              <div
                key={client.id || idx}
                className="kw-clients__item kw-clients__item--slot"
                aria-label={`Client Logo ${slotNumber} placeholder`}
              >
                <span className="kw-clients__slot-mark" aria-hidden="true" />
                <span className="kw-mono-meta kw-clients__slot-label">
                  Client Logo {slotNumber}
                </span>
              </div>
            );
          })}
        </div>

        <div className="kw-clients__footer">
          <Link to="/services" className="kw-clients__more">
            And More +
          </Link>
        </div>
      </div>
    </section>
  );
}
