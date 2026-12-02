import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import EditorialFrame from '../components/editorial/EditorialFrame';
import { TextReveal } from '../components/motion';
import { LOCAL_PHOTOS } from '../data/localPhotos';
import { STARTER_COPY, buildStoryBooks } from '../data/starterStories';
import {
  useDocumentMeta,
  useSettings,
  useStories,
  useStoryPhotos,
  useTestimonials,
} from '../hooks';
import {
  isSheetsUnconfiguredError,
  isTruthyField,
  normalizeMediaUrl,
  pickField,
} from '../utils/sheetFields';
import './HomePage.css';

export default function HomePage() {
  const { settingsMap } = useSettings();
  const {
    data: storiesData,
    loading: storiesLoading,
    error: storiesError,
    refetch: refetchStories,
  } = useStories();
  const { data: storyPhotosData } = useStoryPhotos();
  const {
    data: testimonialsData,
    loading: testimonialsLoading,
    error: testimonialsError,
    refetch: refetchTestimonials,
  } = useTestimonials();

  const brandName = pickField(
    settingsMap,
    ['photographer_name', 'brand_name', 'studio_name', 'name', 'site_title', 'title'],
    STARTER_COPY.brandName
  );
  const heroHeadline = pickField(
    settingsMap,
    ['hero_headline', 'headline', 'hero_title'],
    STARTER_COPY.heroHeadline
  );
  const heroIntro = pickField(
    settingsMap,
    ['tagline', 'hero_tagline', 'subtitle', 'bio_short', 'description'],
    STARTER_COPY.heroIntro
  );
  const heroEyebrow = pickField(
    settingsMap,
    ['hero_eyebrow', 'eyebrow', 'location', 'based_in'],
    STARTER_COPY.eyebrow
  );
  const heroPrimaryUrl =
    normalizeMediaUrl(
      pickField(settingsMap, ['hero_image', 'hero_bg', 'cover_image', 'banner_image', 'hero_photo'])
    ) || LOCAL_PHOTOS.heroMain;
  const heroPrimaryAlt = pickField(
    settingsMap,
    ['hero_image_alt', 'hero_alt', 'cover_alt'],
    'KahaniWale wedding photograph'
  );
  const heroSecondaryUrl =
    normalizeMediaUrl(
      pickField(settingsMap, ['hero_inset_image', 'camera_fallback_image', 'hero_camera_image'])
    ) || LOCAL_PHOTOS.heroInset;
  const heroSecondaryAlt = pickField(
    settingsMap,
    ['hero_inset_alt', 'inset_alt'],
    'Wedding celebration detail photograph'
  );
  const ownerImageUrl =
    normalizeMediaUrl(
      pickField(settingsMap, ['owner_image', 'photographer_image', 'founder_image', 'portrait'])
    ) || LOCAL_PHOTOS.ownerPortrait;
  const ownerImageAlt = pickField(
    settingsMap,
    ['owner_image_alt', 'photographer_alt', 'owner_alt'],
    'Prince Sharma — Founder of KahaniWale'
  );
  const shareImage =
    normalizeMediaUrl(pickField(settingsMap, ['og_image', 'share_image'])) ||
    heroPrimaryUrl ||
    '/og-image.png';

  useDocumentMeta({
    title: brandName ? `${brandName} — Story-Based Wedding Photography` : 'KahaniWale',
    description: heroIntro,
    image: shareImage,
  });

  const showStarterStories =
    (!storiesLoading && isSheetsUnconfiguredError(storiesError)) ||
    (!storiesLoading && !storiesError && (!storiesData || storiesData.length === 0));

  const featuredBooks = useMemo(() => {
    if (showStarterStories) {
      return buildStoryBooks([], []);
    }
    const allBooks = buildStoryBooks(storiesData, storyPhotosData);
    const explicitlyFeatured = allBooks.filter((book) => book.featured);
    const pool = explicitlyFeatured.length > 0 ? explicitlyFeatured : allBooks;
    return pool.slice(0, 3);
  }, [showStarterStories, storiesData, storyPhotosData]);

  const showStarterTestimonial =
    (!testimonialsLoading && isSheetsUnconfiguredError(testimonialsError)) ||
    (!testimonialsLoading &&
      !testimonialsError &&
      (!testimonialsData || testimonialsData.length === 0));

  const featuredTestimonial = useMemo(() => {
    if (showStarterTestimonial) {
      return {
        quote: STARTER_COPY.testimonialQuote,
        author: STARTER_COPY.testimonialAuthor,
        detail: STARTER_COPY.testimonialDetail,
        imageUrl: '',
      };
    }
    if (!Array.isArray(testimonialsData) || testimonialsData.length === 0) {
      return null;
    }
    const item =
      testimonialsData.find((entry) =>
        isTruthyField(pickField(entry, ['featured', 'is_featured', 'highlight']))
      ) || testimonialsData[0];

    return {
      quote: pickField(
        item,
        ['quote', 'testimonial', 'review', 'message', 'text', 'story'],
        STARTER_COPY.testimonialQuote
      ),
      author: pickField(
        item,
        ['couple', 'couple_name', 'client_name', 'name', 'author'],
        STARTER_COPY.testimonialAuthor
      ),
      detail: pickField(item, ['location', 'wedding', 'event', 'date']),
      imageUrl: normalizeMediaUrl(pickField(item, ['image', 'photo', 'cover_image'])),
      imageAlt: pickField(item, ['alt', 'alt_text', 'image_alt', 'photo_alt']),
    };
  }, [showStarterTestimonial, testimonialsData]);

  const leadBook = featuredBooks[0];
  const secondBook = featuredBooks[1];
  const thirdBook = featuredBooks[2];

  return (
    <div className="home">
      {/* ================================================================
          1. Asymmetric Editorial Hero (White canvas, overlapping plates)
         ================================================================ */}
      <section className="hero" aria-labelledby="hero-heading">
        <div className="container hero__layout">
          <div className="hero__copy">
            <TextReveal as="p" className="hero__eyebrow">
              {heroEyebrow}
            </TextReveal>

            <TextReveal as="h1" id="hero-heading" className="hero__title" delay={0.05}>
              {heroHeadline}
            </TextReveal>

            <TextReveal as="p" className="hero__intro" delay={0.1}>
              {heroIntro}
            </TextReveal>

            <div className="hero__actions">
              <Link to="/wedding-stories" className="hero__btn hero__btn--solid">
                Read the stories
              </Link>
              <Link to="/portfolio" className="hero__btn hero__btn--text">
                Browse frames &rarr;
              </Link>
            </div>
          </div>

          <div className="hero__collage">
            <div className="hero__plate-main">
              <EditorialFrame
                src={heroPrimaryUrl}
                alt={heroPrimaryAlt}
                plateLabel="Plate I"
                caption="Morning light before the guests arrive"
                aspect="portrait"
                tone="linen"
                eager
              />
              <div className="hero__overlap-note">
                <p className="hero__overlap-text">
                  Real moments, sequenced in order so nothing feels cut out of place.
                </p>
              </div>
            </div>

            <div className="hero__plate-inset">
              <EditorialFrame
                src={heroSecondaryUrl}
                alt={heroSecondaryAlt}
                plateLabel="Plate II"
                caption="Quiet hands, loud room"
                aspect="square"
                tone="green"
                revealDelay={0.12}
                eager
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          2. Prologue Note + Owner Portrait (Warm Off-White band)
         ================================================================ */}
      <section className="prologue" aria-labelledby="prologue-heading">
        <div className="container prologue__layout">
          <p id="prologue-heading" className="prologue__label">
            {STARTER_COPY.prologueLabel}
          </p>
          <div className="prologue__body">
            <TextReveal as="p" className="prologue__statement">
              {STARTER_COPY.prologueText}
            </TextReveal>
            <Link to="/our-story" className="prologue__link">
              Meet Prince Sharma &amp; how we work &rarr;
            </Link>
          </div>
          <div className="prologue__owner">
            <EditorialFrame
              src={ownerImageUrl}
              alt={ownerImageAlt}
              plateLabel="Prince Sharma"
              caption="Founder · Behind the lens"
              aspect="portrait"
              tone="paper"
            />
          </div>
        </div>
      </section>

      {/* ================================================================
          3. Featured Wedding Books (Varied Chapter Spreads on White)
         ================================================================ */}
      <section className="books-section" aria-labelledby="books-heading">
        <div className="container">
          <div className="books-section__top">
            <div className="books-section__heading-group">
              <p className="books-section__kicker">Selected Volumes</p>
              <h2 id="books-heading" className="books-section__title">
                Recent weddings, told in chapters
              </h2>
            </div>
            <Link to="/wedding-stories" className="books-section__all-link">
              Open all books &rarr;
            </Link>
          </div>

          {storiesLoading && (
            <div className="books-skeleton" aria-busy="true" aria-label="Loading stories">
              <div className="books-skeleton__block" />
              <div className="books-skeleton__block books-skeleton__block--short" />
            </div>
          )}

          {!storiesLoading && storiesError && !showStarterStories && (
            <div className="sheet-feedback" role="alert">
              <p className="sheet-feedback__message">
                Couldn&rsquo;t load stories right now: {storiesError.message}
              </p>
              <button type="button" className="sheet-feedback__btn" onClick={refetchStories}>
                Try again
              </button>
            </div>
          )}

          {!storiesLoading && featuredBooks.length > 0 && (
            <div className="books-editorial">
              {/* --- Book 01: Image Left + Deep-Green Overlapping Panel Right --- */}
              {leadBook && (
                <article className="book-spread book-spread--deep">
                  <div className="book-spread__deep-media">
                    <EditorialFrame
                      src={leadBook.coverUrl || leadBook.chapters?.[0]?.imageUrl}
                      alt={leadBook.coverAlt || leadBook.title}
                      plateLabel={leadBook.bookNumber}
                      caption={leadBook.chapters?.[0]?.title}
                      aspect="landscape"
                      tone="linen"
                    />
                  </div>

                  <div className="book-spread__deep-panel">
                    <p className="book-spread__meta book-spread__meta--light">
                      {[leadBook.bookNumber, leadBook.location, leadBook.date]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <h3 className="book-spread__title book-spread__title--light">
                      {leadBook.title}
                    </h3>
                    {leadBook.preface && (
                      <p className="book-spread__preface book-spread__preface--light">
                        {leadBook.preface}
                      </p>
                    )}

                    <ol className="book-chapters__list book-chapters__list--light">
                      {leadBook.chapters.slice(0, 3).map((chapter, idx) => (
                        <li key={idx} className="book-chapters__item book-chapters__item--light">
                          <span className="book-chapters__num">{chapter.numeral}</span>
                          <span className="book-chapters__name">{chapter.title}</span>
                        </li>
                      ))}
                    </ol>

                    <Link
                      to={`/wedding-stories/${leadBook.slug}`}
                      className="book-spread__read-link book-spread__read-link--light"
                    >
                      Read {leadBook.title}&rsquo;s book &rarr;
                    </Link>
                  </div>
                </article>
              )}

              {/* --- Book 02: Asymmetric Margin Copy + Tall Portrait Photo --- */}
              {secondBook && (
                <article className="book-spread book-spread--offset">
                  <div className="book-spread__offset-text">
                    <p className="book-spread__meta">
                      {[secondBook.bookNumber, secondBook.location, secondBook.date]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <h3 className="book-spread__title">{secondBook.title}</h3>
                    {secondBook.preface && (
                      <p className="book-spread__preface">{secondBook.preface}</p>
                    )}

                    <ol className="book-chapters__list book-chapters__list--compact">
                      {secondBook.chapters.slice(0, 3).map((chapter, idx) => (
                        <li key={idx} className="book-chapters__item">
                          <span className="book-chapters__num">{chapter.numeral}</span>
                          <span className="book-chapters__name">{chapter.title}</span>
                        </li>
                      ))}
                    </ol>

                    <Link
                      to={`/wedding-stories/${secondBook.slug}`}
                      className="book-spread__read-link"
                    >
                      Open chapters &rarr;
                    </Link>
                  </div>

                  <div className="book-spread__offset-media">
                    <EditorialFrame
                      src={secondBook.coverUrl || secondBook.chapters?.[0]?.imageUrl}
                      alt={secondBook.coverAlt || secondBook.title}
                      plateLabel={secondBook.bookNumber}
                      caption={secondBook.chapters?.[1]?.title || secondBook.chapters?.[0]?.title}
                      aspect="portrait"
                      tone="paper"
                      revealDelay={0.08}
                    />
                  </div>
                </article>
              )}

              {/* --- Book 03: Deep-Green Accent Panel Overlapping Portrait Frame --- */}
              {thirdBook && (
                <article className="book-spread book-spread--deep">
                  <div className="book-spread__deep-media">
                    <EditorialFrame
                      src={thirdBook.coverUrl || thirdBook.chapters?.[0]?.imageUrl}
                      alt={thirdBook.coverAlt || thirdBook.title}
                      plateLabel={thirdBook.bookNumber}
                      caption={thirdBook.chapters?.[0]?.title}
                      aspect="tall"
                      tone="linen"
                      revealDelay={0.08}
                    />
                  </div>

                  <div className="book-spread__deep-panel">
                    <p className="book-spread__meta book-spread__meta--light">
                      {[thirdBook.bookNumber, thirdBook.location, thirdBook.date]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <h3 className="book-spread__title book-spread__title--light">
                      {thirdBook.title}
                    </h3>
                    {thirdBook.preface && (
                      <p className="book-spread__preface book-spread__preface--light">
                        {thirdBook.preface}
                      </p>
                    )}

                    <ol className="book-chapters__list book-chapters__list--light">
                      {thirdBook.chapters.slice(0, 3).map((chapter, idx) => (
                        <li key={idx} className="book-chapters__item book-chapters__item--light">
                          <span className="book-chapters__num">{chapter.numeral}</span>
                          <span className="book-chapters__name">{chapter.title}</span>
                        </li>
                      ))}
                    </ol>

                    <Link
                      to={`/wedding-stories/${thirdBook.slug}`}
                      className="book-spread__read-link book-spread__read-link--light"
                    >
                      Read this story &rarr;
                    </Link>
                  </div>
                </article>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          4. Dark Deep-Green Section — Couple Words (Asymmetric Spread)
         ================================================================ */}
      <section className="couple-note-section" aria-labelledby="couple-note-heading">
        <div className="container couple-note__layout">
          <div className="couple-note__main">
            <p id="couple-note-heading" className="couple-note__kicker">
              A note left in the margin
            </p>

            {testimonialsLoading && (
              <div className="books-skeleton__block books-skeleton__block--short" aria-busy="true" />
            )}

            {!testimonialsLoading && testimonialsError && !showStarterTestimonial && (
              <div className="sheet-feedback sheet-feedback--dark" role="alert">
                <p className="sheet-feedback__message">
                  Couldn&rsquo;t load notes: {testimonialsError.message}
                </p>
                <button
                  type="button"
                  className="sheet-feedback__btn"
                  onClick={refetchTestimonials}
                >
                  Try again
                </button>
              </div>
            )}

            {!testimonialsLoading && featuredTestimonial && (
              <figure className="couple-note__figure">
                <blockquote className="couple-note__quote">
                  &ldquo;{featuredTestimonial.quote}&rdquo;
                </blockquote>
                <figcaption className="couple-note__caption">
                  <span className="couple-note__author">{featuredTestimonial.author}</span>
                  {featuredTestimonial.detail && (
                    <span className="couple-note__detail">{featuredTestimonial.detail}</span>
                  )}
                </figcaption>
              </figure>
            )}
          </div>

          <div className="couple-note__aside">
            <EditorialFrame
              src={featuredTestimonial?.imageUrl}
              alt={
                featuredTestimonial?.imageAlt ||
                `${featuredTestimonial?.author || 'Couple'} wedding portrait`
              }
              plateLabel="Marginalia"
              caption="After the crowds left"
              aspect="square"
              tone="green"
            />
            <Link to="/our-story#notes" className="couple-note__more">
              More letters from couples &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================
          5. Closing Conversation Band (Warm Off-White)
         ================================================================ */}
      <section className="closing-invite" aria-labelledby="closing-heading">
        <div className="container closing-invite__layout">
          <div className="closing-invite__copy">
            <p className="closing-invite__kicker">2026–27 Bookings Open</p>
            <h2 id="closing-heading" className="closing-invite__title">
              Getting married somewhere quiet, loud, or far away?
            </h2>
          </div>

          <div className="closing-invite__action-col">
            <p className="closing-invite__text">
              Tell us your dates and what the weekend feels like to you. Even rough plans are fine to start — or drop a DM on Instagram.
            </p>
            <div className="closing-invite__actions">
              <Link to="/contact" className="closing-invite__btn">
                Say hello
              </Link>
              <a
                href="https://www.instagram.com/kahaniwale.co/"
                target="_blank"
                rel="noreferrer"
                className="closing-invite__ig"
              >
                @kahaniwale.co &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
