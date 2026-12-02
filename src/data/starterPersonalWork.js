import { normalizeMediaUrl, pickField } from '../utils/sheetFields';
import { slugifyStory } from './starterStories';

/**
 * Starter Personal Work projects shown when Google Sheets isn't configured yet.
 * Covers non-wedding documentary essays, street notes, and quiet travel series.
 */
export const STARTER_PERSONAL_PROJECTS = [
  {
    id: 'pw-01',
    slug: 'five-am-ghats',
    projectNumber: 'Essay 01',
    title: 'Five A.M. on the Steps',
    year: '2025',
    location: 'Varanasi',
    description:
      'A week of walking before sunrise with one 35mm lens — tea stalls opening, boatmen untying ropes, and mist lifting off stone steps.',
    coverUrl: '',
    photos: [
      { title: 'Steam off the brass kettle', caption: 'First chai on Dashashwamedh before the bells start.', imageUrl: '' },
      { title: 'Oars stacked on wet stone', caption: 'Waiting for the river fog to clear enough to row across.', imageUrl: '' },
      { title: 'Old shop shutter going up', caption: 'Sunlight hitting only the top half of the narrow lane.', imageUrl: '' },
    ],
  },
  {
    id: 'pw-02',
    slug: 'monsoon-trains',
    projectNumber: 'Essay 02',
    title: 'Konkan in the Rain',
    year: '2024',
    location: 'Konkan Coast',
    description:
      'Slow local trains, wet platform benches, and green hills rolling past fogged-up window glass.',
    coverUrl: '',
    photos: [
      { title: 'Platform shelter at Ratnagiri', caption: 'Ten-minute halt while rain hammered the tin awning.', imageUrl: '' },
      { title: 'Window seat toward Goa', caption: 'Condensation wiped clean every few kilometres.', imageUrl: '' },
      { title: 'Red earth road after the downpour', caption: 'Evening quiet once the last local passed.', imageUrl: '' },
    ],
  },
  {
    id: 'pw-03',
    slug: 'sunday-house',
    projectNumber: 'Essay 03',
    title: 'Sundays at Home',
    year: '2024',
    location: 'Delhi',
    description:
      'Small frames from family afternoons — newspaper pages on the verandah table, mangoes in a steel bucket, and afternoon naps.',
    coverUrl: '',
    photos: [
      { title: 'Verandah light at noon', caption: 'Ceiling fan shadow across the tiled floor.', imageUrl: '' },
      { title: 'Grandfather’s reading glasses', caption: 'Left beside an unfinished crossword and cold tea.', imageUrl: '' },
      { title: 'Rooftop laundry at five', caption: 'Breeze picking up right before sunset.', imageUrl: '' },
    ],
  },
];

export function buildPersonalProjects(workData, personalPhotosData = []) {
  if (!Array.isArray(workData) || workData.length === 0) {
    return STARTER_PERSONAL_PROJECTS;
  }

  const photosList = Array.isArray(personalPhotosData) ? personalPhotosData : [];
  const usedSlugs = new Set();

  return workData.map((row, index) => {
    const rawId = pickField(row, ['id', 'project_id', 'slug'], `pw-${index + 1}`);
    const title = pickField(
      row,
      ['title', 'project', 'project_name', 'name', 'series'],
      `Project ${index + 1}`
    );
    const baseSlug =
      slugifyStory(pickField(row, ['slug'])) ||
      slugifyStory(title) ||
      slugifyStory(rawId) ||
      `project-${index + 1}`;
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    usedSlugs.add(slug);

    const description = pickField(row, [
      'description',
      'short_description',
      'summary',
      'excerpt',
      'note',
      'story',
    ]);
    const location = pickField(row, ['location', 'place', 'city']);
    const year = pickField(row, ['year', 'date', 'season']);
    const coverUrl = normalizeMediaUrl(
      pickField(row, ['cover_image', 'image', 'image_url', 'photo', 'thumbnail', 'url'])
    );
    const coverAlt =
      pickField(row, ['cover_alt', 'alt', 'alt_text', 'image_alt', 'photo_alt']) ||
      [title, location, year].filter(Boolean).join(' — ');

    const matchingPhotos = photosList
      .filter((photo) => {
        const ref = pickField(photo, [
          'project_id',
          'project',
          'work_id',
          'series',
          'slug',
          'title',
        ]);
        if (!ref) return false;
        const refLower = ref.toLowerCase();
        return (
          refLower === rawId.toLowerCase() ||
          refLower === slug.toLowerCase() ||
          refLower === title.toLowerCase()
        );
      })
      .map((photo, pIdx) => {
        const photoTitle = pickField(photo, ['title', 'caption', 'name'], `Frame ${pIdx + 1}`);
        return {
          title: photoTitle,
          caption: pickField(photo, ['caption', 'note', 'description', 'story']),
          imageUrl: normalizeMediaUrl(
            pickField(photo, ['image', 'image_url', 'photo', 'photo_url', 'url', 'src'])
          ),
          alt:
            pickField(photo, ['alt', 'alt_text', 'image_alt', 'photo_alt']) ||
            `${title} — ${photoTitle}`,
        };
      })
      .filter((item) => Boolean(item.imageUrl || item.title || item.caption));

    const photos =
      matchingPhotos.length > 0
        ? matchingPhotos
        : coverUrl
          ? [{ title, caption: description, imageUrl: coverUrl }]
          : [];

    return {
      id: rawId,
      slug,
      projectNumber: `Essay ${String(index + 1).padStart(2, '0')}`,
      title,
      location,
      year,
      description,
      coverUrl,
      coverAlt,
      photos,
    };
  });
}
