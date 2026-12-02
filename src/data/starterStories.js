import { isTruthyField, normalizeMediaUrl, pickField } from '../utils/sheetFields';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export const STARTER_COPY = {
  brandName: 'KahaniWale',
  eyebrow: 'KahaniWale · By Prince Sharma',
  heroHeadline: 'We photograph weddings like chapters in a book.',
  heroIntro:
    'Less posing, more of the stuff you actually want to remember — the quiet cup of tea at 6 a.m., the cousin who cries before the vows, and the mess on the dance floor after midnight.',
  prologueLabel: 'Prologue',
  prologueText:
    'Every wedding already has its own pace. We mostly stay out of the way, pay attention to the small moments, and put them together so the whole weekend reads like a story.',
  testimonialQuote:
    'Opening our album felt like reading a letter from our favourite weekend. You caught the tiny glances we missed while everything was happening.',
  testimonialAuthor: 'Meera & Kabir',
  testimonialDetail: 'Three days in Jaipur',
};

export function slugifyStory(value) {
  return String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Conversational starter wedding books used when Google Sheets is not wired up yet.
 * Edit titles, locations, dates, and chapter notes here anytime.
 */
export const STARTER_BOOKS = [
  {
    id: 'book-01',
    slug: 'meera-and-kabir',
    bookNumber: 'Book 01',
    title: 'Meera & Kabir',
    location: 'Jaipur',
    date: '2025-12-14',
    dateLabel: 'December 2025',
    featured: true,
    preface:
      'Three sunlit days in an old courtyard house where nobody checked the clock once.',
    coverUrl: '',
    chapters: [
      {
        numeral: 'Chapter I',
        title: 'Tea before the house woke up',
        note: 'Quiet verandah light, bangles laid out on a bedsheet, and Kabir practicing his speech twice.',
        imageUrl: '',
      },
      {
        numeral: 'Chapter II',
        title: 'Four corners of the courtyard',
        note: 'Marigolds overhead, a sudden gust of wind during the pheras, and both moms holding hands.',
        imageUrl: '',
      },
      {
        numeral: 'Chapter III',
        title: 'Shoes off by midnight',
        note: 'Warm parathas after the DJ packed up and a room full of cousins still laughing.',
        imageUrl: '',
      },
    ],
  },
  {
    id: 'book-02',
    slug: 'ananya-and-dev',
    bookNumber: 'Book 02',
    title: 'Ananya & Dev',
    location: 'Alibaug',
    date: '2025-08-22',
    dateLabel: 'August 2025',
    featured: true,
    preface:
      'A monsoon wedding under tin roofs, loud rain, and green everywhere you looked.',
    coverUrl: '',
    chapters: [
      {
        numeral: 'Chapter I',
        title: 'Rain on the verandah roof',
        note: 'Everyone squeezed indoors with umbrellas, chai cups, and mehendi drying slowly.',
        imageUrl: '',
      },
      {
        numeral: 'Chapter II',
        title: 'Her grandmother’s bangles',
        note: 'Five minutes of complete quiet in the bedroom before walking down the stairs.',
        imageUrl: '',
      },
      {
        numeral: 'Chapter III',
        title: 'Salt air and the last song',
        note: 'Wet hems, barefoot dancing, and Dev’s friends refusing to leave the stage.',
        imageUrl: '',
      },
    ],
  },
  {
    id: 'book-03',
    slug: 'rhea-and-samar',
    bookNumber: 'Book 03',
    title: 'Rhea & Samar',
    location: 'Udaipur',
    date: '2025-10-18',
    dateLabel: 'October 2025',
    featured: true,
    preface:
      'Small guest list, long dinners by the water, and zero stage lighting.',
    coverUrl: '',
    chapters: [
      {
        numeral: 'Chapter I',
        title: 'Half an hour by the lake',
        note: 'Just the two of them sitting on stone steps before the first guests arrived.',
        imageUrl: '',
      },
      {
        numeral: 'Chapter II',
        title: 'The pheras ran late',
        note: 'Warm evening turned deep blue, candles came out, and nobody minded a bit.',
        imageUrl: '',
      },
      {
        numeral: 'Chapter III',
        title: 'One long table under trees',
        note: 'Handwritten place cards, speeches that went off-script, and tired happy faces.',
        imageUrl: '',
      },
    ],
  },
  {
    id: 'book-04',
    slug: 'tara-and-rohan',
    bookNumber: 'Book 04',
    title: 'Tara & Rohan',
    location: 'Dehradun',
    date: '2024-11-09',
    dateLabel: 'November 2024',
    featured: true,
    preface:
      'Morning mist in an orchard, woollen shawls over saris, and an afternoon tea ceremony.',
    coverUrl: '',
    chapters: [
      {
        numeral: 'Chapter I',
        title: 'Fog in the litchi trees',
        note: 'Early warm-up around a brass sigri while the mandap dried in the sun.',
        imageUrl: '',
      },
      {
        numeral: 'Chapter II',
        title: 'A quiet walk down the lawn',
        note: 'Both families singing an old folk song instead of a DJ track.',
        imageUrl: '',
      },
      {
        numeral: 'Chapter III',
        title: 'Bonfire stories at 11 p.m.',
        note: 'Blankets, acoustic guitar, and nobody rushing for the exit.',
        imageUrl: '',
      },
    ],
  },
];

function parseDelimitedChapters(rawText) {
  if (!rawText) return [];
  return String(rawText)
    .split(/\r?\n|\||;/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, idx) => ({
      numeral: `Chapter ${ROMAN_NUMERALS[idx] || idx + 1}`,
      title: line,
      note: '',
      imageUrl: '',
    }));
}

export function getStorySortTimestamp(book, fallbackIndex = 0) {
  const raw = String(book?.date || book?.dateLabel || '').trim();
  if (raw) {
    const parsed = Date.parse(raw);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
    const yearMatch = raw.match(/(19|20)\d{2}/);
    if (yearMatch) {
      return Date.UTC(Number(yearMatch[0]), 0, 1) + fallbackIndex;
    }
  }
  return fallbackIndex;
}

/**
 * Converts Google Sheets `stories` and `story photos` rows into book objects
 * with slugs, chapter titles, and sort metadata. Falls back to STARTER_BOOKS when empty.
 */
export function buildStoryBooks(storiesData, storyPhotosData = []) {
  if (!Array.isArray(storiesData) || storiesData.length === 0) {
    return STARTER_BOOKS;
  }

  const photosList = Array.isArray(storyPhotosData) ? storyPhotosData : [];
  const usedSlugs = new Set();

  return storiesData.map((story, index) => {
    const rawId = pickField(story, ['id', 'story_id'], `book-${index + 1}`);
    const title = pickField(
      story,
      ['title', 'couple', 'couple_name', 'name'],
      `Story ${index + 1}`
    );
    const baseSlug =
      slugifyStory(pickField(story, ['slug'])) ||
      slugifyStory(title) ||
      slugifyStory(rawId) ||
      `story-${index + 1}`;
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    usedSlugs.add(slug);

    const location = pickField(story, ['location', 'venue', 'city', 'place']);
    const date = pickField(story, ['date', 'wedding_date', 'created_at', 'year', 'season', 'month']);
    const dateLabel = pickField(story, ['date_label', 'season', 'date', 'year', 'month']);
    const preface = pickField(story, ['excerpt', 'summary', 'description', 'story', 'preface']);
    const coverUrl = normalizeMediaUrl(
      pickField(story, ['cover_image', 'image', 'image_url', 'photo', 'thumbnail'])
    );
    const coverAlt =
      pickField(story, ['cover_alt', 'alt', 'alt_text', 'image_alt', 'photo_alt']) ||
      [title, location, dateLabel].filter(Boolean).join(' — ');
    const featured = isTruthyField(pickField(story, ['featured', 'is_featured', 'highlight']));

    const matchingPhotos = photosList.filter((photo) => {
      const ref = pickField(photo, ['story_id', 'story', 'couple', 'slug', 'title']);
      if (!ref) return false;
      const refLower = ref.toLowerCase();
      return (
        refLower === rawId.toLowerCase() ||
        refLower === slug.toLowerCase() ||
        refLower === title.toLowerCase()
      );
    });

    let chapters = [];
    if (matchingPhotos.length > 0) {
      chapters = matchingPhotos.map((photo, chIdx) => {
        const chapterTitle = pickField(
          photo,
          ['chapter_title', 'title', 'event', 'caption'],
          `Frame ${chIdx + 1}`
        );
        return {
          numeral:
            pickField(photo, ['chapter', 'chapter_number']) ||
            `Chapter ${ROMAN_NUMERALS[chIdx] || chIdx + 1}`,
          title: chapterTitle,
          note: pickField(photo, ['note', 'description', 'story', 'caption']),
          imageUrl: normalizeMediaUrl(
            pickField(photo, ['image', 'image_url', 'photo', 'photo_url', 'url'])
          ),
          alt:
            pickField(photo, ['alt', 'alt_text', 'image_alt', 'photo_alt']) ||
            `${title} — ${chapterTitle}`,
        };
      });
    } else {
      const explicitChapters = parseDelimitedChapters(
        pickField(story, ['chapters', 'chapter_titles', 'chapter_title', 'chapter'])
      );
      chapters =
        explicitChapters.length > 0
          ? explicitChapters
          : [
              {
                numeral: 'Chapter I',
                title: pickField(story, ['chapter_1'], 'Morning quiet'),
                note: '',
                imageUrl: coverUrl,
              },
              {
                numeral: 'Chapter II',
                title: pickField(story, ['chapter_2'], 'The ceremony'),
                note: '',
                imageUrl: '',
              },
              {
                numeral: 'Chapter III',
                title: pickField(story, ['chapter_3'], 'After dark'),
                note: '',
                imageUrl: '',
              },
            ];
    }

    return {
      id: rawId,
      slug,
      sheetOrder: index,
      bookNumber: `Book ${String(index + 1).padStart(2, '0')}`,
      title,
      location,
      date,
      dateLabel,
      preface,
      coverUrl,
      coverAlt,
      featured,
      chapters,
    };
  });
}

export const STARTER_FILMS = [
  {
    id: 'film-01',
    storyRef: 'meera-and-kabir',
    filmNumber: 'Film 01',
    title: 'Meera & Kabir — Jaipur',
    location: 'Jaipur',
    duration: '6 min',
    note: 'Morning chatter in the courtyard, her dad’s toast before dinner, and the live dhol in the rain.',
    videoUrl: '',
    thumbnailUrl: '',
  },
  {
    id: 'film-02',
    storyRef: 'ananya-and-dev',
    filmNumber: 'Film 02',
    title: 'Ananya & Dev — Alibaug',
    location: 'Alibaug',
    duration: '5 min',
    note: 'Monsoon rain on tin roofs, quiet vows, and cousins refusing to turn off the speakers.',
    videoUrl: '',
    thumbnailUrl: '',
  },
];

export function buildWeddingFilms(filmsData) {
  if (!Array.isArray(filmsData) || filmsData.length === 0) {
    return STARTER_FILMS;
  }

  return filmsData.map((film, idx) => {
    const filmTitle = pickField(
      film,
      ['title', 'couple', 'couple_name', 'name'],
      `Wedding Film ${idx + 1}`
    );
    return {
      id: pickField(film, ['id', 'slug'], `film-${idx + 1}`),
      storyRef: pickField(film, ['story_id', 'story', 'slug', 'couple', 'title']),
      filmNumber: `Film ${String(idx + 1).padStart(2, '0')}`,
      title: filmTitle,
      location: pickField(film, ['location', 'venue', 'city', 'place']),
      duration: pickField(film, ['duration', 'length', 'runtime', 'year', 'date']),
      note: pickField(film, ['note', 'description', 'summary', 'excerpt', 'story']),
      videoUrl: pickField(film, ['video_url', 'film_url', 'youtube_url', 'vimeo_url', 'url', 'link']),
      thumbnailUrl: normalizeMediaUrl(
        pickField(film, ['thumbnail', 'cover_image', 'image', 'image_url', 'poster'])
      ),
      thumbnailAlt:
        pickField(film, ['alt', 'alt_text', 'image_alt', 'thumbnail_alt']) ||
        `${filmTitle} wedding film still`,
    };
  });
}
