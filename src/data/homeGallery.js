import { graphicSubsections } from './graphicSubsections';
import { portfolioItems } from './portfolio';

const artistItems = graphicSubsections.find((s) => s.slug === 'artist')?.items || [];
const jewelleryItems = graphicSubsections.find((s) => s.slug === 'jewellery')?.items || [];
const sportsItems = graphicSubsections.find((s) => s.slug === 'sports')?.items || [];

const artistSample = artistItems[0];
const artistSampleAlt = artistItems[6] || artistItems[1];
const jewellerySample = jewelleryItems[0];
const sportsSample = sportsItems[0];

const courtyardWedding = portfolioItems.find((i) => i.id === 'courtyard-diyas-wedding');
const preWedding = portfolioItems.find((i) => i.id === 'blue-hour-terrace-prewedding');
const twilightCinema = portfolioItems.find((i) => i.id === 'twilight-ridge-film');
const soundstageFilm = portfolioItems.find((i) => i.id === 'soundstage-production-film');
const fieldOpticsReel = portfolioItems.find((i) => i.id === 'field-optics-reel');
const commercialReel = portfolioItems.find((i) => i.id === 'slate-amber-commercial');
const portraitStudy = portfolioItems.find((i) => i.id === 'chiaroscuro-portrait-series');
const brandCampaign = portfolioItems.find((i) => i.id === 'colonnade-brand-campaign');
const studioTubeContent = portfolioItems.find((i) => i.id === 'studio-tube-content');
const eventGala = portfolioItems.find((i) => i.id === 'after-hours-gala-event');

export const heroSlides = [
  {
    id: 'hero-slide-cinema',
    src: '/media/images/hero-cinema.jpg',
    alt: 'Cinematography crew filming on a mountain ridge at twilight',
    discipline: 'Cinematography & Direction',
    collection: 'Out of Syllabus',
  },
  {
    id: 'hero-slide-graphic-identity',
    src: '/media/images/graphic-identity.jpg',
    alt: 'Bespoke emblem, stationery, and brand identity system by Dhandal Graphics',
    discipline: 'Branding & Graphic Design',
    collection: 'Dhandal Graphics',
  },
  {
    id: 'hero-slide-commercial',
    src: '/media/images/service-brand-campaigns.jpg',
    alt: 'Editorial fashion and commercial brand campaign in warm architectural light',
    discipline: 'Creative Shoots & Strategy',
    collection: 'Nazariye',
  },
  {
    id: 'hero-slide-wedding',
    src: '/media/images/service-wedding.jpg',
    alt: 'Intimate dusk wedding ceremony framed by brass diyas and sandstone arches',
    discipline: 'Wedding Stories & Films',
    collection: 'Shaadi Vyah Ke Kisse',
  },
  {
    id: 'hero-slide-artist',
    src: artistSample?.thumbnail || '/media/images/graphic-poster.jpg',
    alt: 'Custom nightlife poster and visual campaign creative',
    discipline: 'Poster & Social Creatives',
    collection: 'Dhandal Graphics',
  },
  {
    id: 'hero-slide-product',
    src: '/media/images/service-commercial.jpg',
    alt: 'High-contrast luxury product still life on slate and amber lighting',
    discipline: 'Commercial Still Life',
    collection: 'Nazariye',
  },
];

/* 12 curated reels and featured works across all four agency collections */
export const homeMarqueeItems = [
  twilightCinema,
  artistSample,
  courtyardWedding,
  commercialReel,
  artistSampleAlt,
  portraitStudy,
  soundstageFilm,
  jewellerySample,
  brandCampaign,
  studioTubeContent,
  fieldOpticsReel,
  preWedding || sportsSample || eventGala,
].filter(Boolean);

export const homeFaqItems = [
  {
    id: 'faq-how-we-work',
    question: 'How do we work?',
    answer:
      'Every collaboration follows four clear stages: Discover, Conceptualise, Create, and Deliver. We begin by understanding your story and objectives, shape a clear visual direction and content plan, execute photography, filming, or design production, and deliver polished assets built for launch.',
  },
  {
    id: 'faq-services',
    question: 'What services does Kahani Wale provide?',
    answer:
      'Our work spans four core capabilities — CREATE (logo design, graphic design, reels & video production, motion graphics), MANAGE (social media management, Facebook & Instagram management, content calendars, content strategy), STRATEGISE (creative shoots, campaign planning, creative strategy), and GROW (digital advertising, Meta Ads, performance marketing).',
  },
  {
    id: 'faq-collaborate',
    question: 'How can I collaborate with Kahani Wale?',
    answer:
      'You can reach out directly through our Contact Us page via WhatsApp (+91 96193 67010), email at kahaniwale.co@gmail.com, or Instagram (@kahaniwale.co) with a brief note about your brand, event, or campaign timeline.',
  },
  {
    id: 'faq-customised',
    question: 'Do you provide customised creative solutions?',
    answer:
      'Yes. Rather than fixed templates, we build bespoke creative, production, and marketing scopes tailored to your brand personality, campaign goals, and platforms — from single-day shoots to multi-month retainers.',
  },
  {
    id: 'faq-social-monthly',
    question: 'Do you offer monthly social media management?',
    answer:
      'Yes. Under our Manage and Grow pillars, we handle ongoing monthly content strategy, structured content calendars, Facebook & Instagram management, reels production, and Meta Ads support.',
  },
  {
    id: 'faq-pricing',
    question: 'How can I enquire about pricing?',
    answer:
      'Because every creative project, shoot, and monthly retainer varies in scope, deliverables, and production requirements, we share custom proposals after an initial conversation. Write to kahaniwale.co@gmail.com or message us on WhatsApp to discuss your brief.',
  },
];

export const contactStripItems = [
  {
    id: 'studio-bts-01',
    title: 'Cinema Rig & Focus Prep',
    category: 'Production Studio',
    mediaType: 'image',
    thumbnail: '/media/images/bts-camera-rig.jpg',
    format: 'Studio & Location Prep',
    setting: 'Camera Department',
    summary: 'Precision manual cinema glass and focus preparation prior to rolling.',
    directionNotes: 'Calibrated optics and controlled lighting setups across location and studio shoots.',
    deliverables: ['Cinema Stills', 'Motion Production'],
  },
  {
    id: 'studio-bts-02',
    title: 'Finishing & Color Suite',
    category: 'Post-Production',
    mediaType: 'image',
    thumbnail: '/media/images/bts-color-suite.jpg',
    format: 'DaVinci Color Grading',
    setting: 'Editing & Color Room',
    summary: 'Tonal calibration and editorial finishing in Kahani Wale’s dedicated suite.',
    directionNotes: 'Uniform champagne-gold highlights and deep teal shadow discipline across reels and print.',
    deliverables: ['4K Master Delivery', 'Print Grade'],
  },
  {
    id: 'studio-bts-03',
    title: 'Direction Desk & Treatments',
    category: 'Creative Direction',
    mediaType: 'image',
    thumbnail: '/media/images/service-creative-direction.jpg',
    format: 'Visual Treatment',
    setting: 'Pre-Production',
    summary: 'Tactile references, film contact sheets, and tonal palettes mapped before every shoot.',
    directionNotes: 'Every frame starts as an intentional visual system before stepping on set.',
    deliverables: ['Mood Boards', 'Shot Architecture'],
  },
  {
    id: 'studio-bts-04',
    title: 'Twilight Film Reel Preview',
    category: 'Cinematography',
    mediaType: 'video',
    thumbnail: '/media/images/hero-cinema.jpg',
    videoSrc: '/media/videos/showreel-cinema.mp4',
    videoSources: {
      full: '/media/videos/showreel-cinema.mp4',
      hd720: '/media/videos/showreel-cinema-720p.mp4',
      q540: '/media/videos/showreel-cinema-540p.mp4',
      q360: '/media/videos/showreel-cinema-360p.mp4',
    },
    format: '24fps Anamorphic Study',
    setting: 'On Location',
    summary: 'Selected motion studies combining available dusk light and quiet movement.',
    directionNotes: 'Natural atmosphere captured without rushed camera choreography.',
    deliverables: ['Hero Film', 'Social Cutdowns'],
  },
  {
    id: 'studio-bts-05',
    title: 'Lighting Stage & Content Suite',
    category: 'Content Production',
    mediaType: 'image',
    thumbnail: '/media/images/service-content-creation.jpg',
    format: 'Modular Studio Stage',
    setting: 'Controlled Lighting',
    summary: 'Multi-format brand content captured with precision tube and key lighting.',
    directionNotes: 'Built to deliver cohesive portrait reels and print stills simultaneously.',
    deliverables: ['9:16 Reels', 'Editorial Stills'],
  },
];
