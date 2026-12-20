const imageModules = import.meta.glob(
  '/Images/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' }
);

function formatTitleFromFilename(filePath) {
  const base = filePath.split('/').pop() || '';
  const withoutExt = base.replace(/\.[^.]+$/, '');
  return withoutExt.replace(/\s+\(\d+\)$/, '').trim();
}

function naturalCompare(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

export const graphicSubsectionDefs = [
  {
    slug: 'artist',
    title: 'Artist',
    subtitle: 'Club Nights, Artist Lineups & Music Event Creatives',
    description:
      'High-energy nightlife posters, artist spotlight flyers, and event announcement visuals.',
    folderMatchers: ['artist', 'artists'],
    fallbackCover: '/media/images/graphic-poster.jpg',
  },
  {
    slug: 'salon',
    title: 'Salon',
    subtitle: 'Beauty Brand Carousels, Studio Promos & Identity Layouts',
    description:
      'Editorial salon campaign creatives, studio service lookbooks, and cohesive social media visuals.',
    folderMatchers: ['salon', 'saloon'],
    fallbackCover: '/media/images/graphic-identity.jpg',
  },
  {
    slug: 'sports',
    title: 'Sports',
    subtitle: 'Athletic Campaigns, Matchday Graphics & Apparel Creatives',
    description:
      'Dynamic sports promotional graphics, campaign posters, and performance-driven visual layouts.',
    folderMatchers: ['sports', 'sport'],
    fallbackCover: '/media/images/graphic-social.jpg',
  },
  {
    slug: 'jewellery',
    title: 'Jewellery',
    subtitle: 'Luxury Brand Design, Product Showcases & Festive Creatives',
    description:
      'Refined jewellery brand creatives crafted for editorial feeds, festive launches, and print collateral.',
    folderMatchers: ['jewellery', 'jewelry'],
    fallbackCover: '/media/images/service-commercial.jpg',
  },
  {
    slug: 'real-estate',
    title: 'Real Estate',
    subtitle: 'B2B Social Designs, Property Visuals & Stat Infographics',
    description:
      'Clean architectural B2B social media creatives, real estate stat posts, and property marketing assets.',
    folderMatchers: ['real estate', 'real state', 'stat'],
    fallbackCover: '/media/images/service-creative-direction.jpg',
  },
];

export const graphicSubsections = graphicSubsectionDefs.map((def, defIdx) => {
  const matchedEntries = Object.entries(imageModules)
    .filter(([filePath]) => {
      const parts = filePath.split('/').filter(Boolean);
      // Expecting ['Images', '<FolderName>', '<Filename>']
      const folder = (parts[1] || '').trim().toLowerCase();
      return def.folderMatchers.some((token) => folder.includes(token));
    })
    .sort(([a], [b]) => naturalCompare(a, b));

  const items = matchedEntries.map(([filePath, url], idx) => ({
    id: `gd-${def.slug}-${idx + 1}`,
    index: String(idx + 1).padStart(2, '0'),
    title: formatTitleFromFilename(filePath),
    category: `Graphic Design · ${def.title}`,
    categorySlug: 'graphic-design',
    subSlug: def.slug,
    subType: def.title,
    mediaType: 'image',
    thumbnail: url,
    format: 'Graphic Design',
    setting: `${def.title} Collection`,
    summary: `${def.title} graphic design creative from the Kahani Wale archive.`,
    directionNotes: def.description,
    deliverables: ['Digital Creative', 'Social & Print Ready'],
  }));

  return {
    ...def,
    index: String(defIdx + 1).padStart(2, '0'),
    coverImage: items[0]?.thumbnail || def.fallbackCover,
    items,
  };
});
