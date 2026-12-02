import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks';
import './PlaceholderPage.css';

export default function PlaceholderPage({
  title,
  eyebrow,
  index,
  description,
  isNotFound = false,
}) {
  useDocumentMeta({
    title: isNotFound
      ? 'Page Not Found (404) — KahaniWale'
      : title === 'Home'
        ? 'KahaniWale — Story-Based Wedding Photography'
        : `${title} — KahaniWale`,
    description:
      description ||
      'KahaniWale by Prince Sharma — wedding stories photographed like chapters in a book.',
    noindex: isNotFound,
  });

  return (
    <section className="placeholder" aria-labelledby="page-title">
      <div className="container placeholder__inner">
        <div className="placeholder__layout">
          <div className="placeholder__left">
            <div className="placeholder__meta">
              {index && <span className="placeholder__index">{index}</span>}
              <span className="placeholder__eyebrow">{eyebrow}</span>
            </div>

            <h1 id="page-title" className="placeholder__title">
              {title}
            </h1>
          </div>

          <div className="placeholder__right">
            <p className="placeholder__description">{description}</p>

            <div className="placeholder__actions">
              {isNotFound ? (
                <>
                  <Link to="/" className="placeholder__cta">
                    Back to Home
                  </Link>
                  <Link to="/wedding-stories" className="placeholder__link">
                    Wedding Stories &rarr;
                  </Link>
                  <Link to="/portfolio" className="placeholder__link">
                    Portfolio &rarr;
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/wedding-stories" className="placeholder__cta">
                    Read Wedding Stories
                  </Link>
                  <Link to="/" className="placeholder__link">
                    Back Home &rarr;
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
