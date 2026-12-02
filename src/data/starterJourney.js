import { normalizeMediaUrl, pickField } from '../utils/sheetFields';

export const STARTER_JOURNEY = [
  {
    id: 'yr-2019',
    year: '2019',
    title: 'First borrowed camera',
    subtitle: 'Started documenting college plays, bus rides, and family afternoons with a single 50mm lens.',
    photoUrl: '',
  },
  {
    id: 'yr-2021',
    year: '2021',
    title: 'Shooting a friend’s house wedding',
    subtitle: 'No stage, twenty guests on a terrace — realised how much better weddings feel without forced posing.',
    photoUrl: '',
  },
  {
    id: 'yr-2023',
    year: '2023',
    title: 'KahaniWale takes shape',
    subtitle: 'Began sequencing every wedding into chapters from early morning tea to midnight.',
    photoUrl: '',
  },
  {
    id: 'yr-2024',
    year: '2024',
    title: 'Across cities & monsoons',
    subtitle: 'Jaipur courtyards, Alibaug rainstorms, and quiet orchard mornings in Dehradun.',
    photoUrl: '',
  },
  {
    id: 'yr-2026',
    year: '2026',
    title: '2026–27 Season ahead',
    subtitle: 'Taking fewer weddings each year so Prince Sharma and the team can stay close to every story.',
    photoUrl: '',
  },
];

export function buildJourneyMilestones(journeyData) {
  if (!Array.isArray(journeyData) || journeyData.length === 0) {
    return STARTER_JOURNEY;
  }

  return journeyData
    .map((row, idx) => {
      const year = pickField(row, ['year', 'date', 'period', 'era'], String(2020 + idx));
      const title = pickField(row, ['title', 'milestone', 'heading', 'event'], `Chapter ${idx + 1}`);
      return {
        id: pickField(row, ['id'], `milestone-${idx + 1}`),
        year,
        title,
        subtitle: pickField(row, ['subtitle', 'description', 'summary', 'note', 'story']),
        photoUrl: normalizeMediaUrl(
          pickField(row, ['photo', 'image', 'image_url', 'photo_url', 'cover_image', 'url'])
        ),
        photoAlt:
          pickField(row, ['alt', 'alt_text', 'image_alt', 'photo_alt']) ||
          `${year} — ${title}`,
        sortIndex: idx,
      };
    })
    .sort((a, b) => {
      const yearA = parseInt(a.year, 10);
      const yearB = parseInt(b.year, 10);
      if (!Number.isNaN(yearA) && !Number.isNaN(yearB) && yearA !== yearB) {
        return yearA - yearB;
      }
      return a.sortIndex - b.sortIndex;
    });
}
