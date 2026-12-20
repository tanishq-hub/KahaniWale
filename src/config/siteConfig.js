/**
 * Central site configuration for Kahani Wale.
 * Replace placeholder contact details and Google Form embed URL with live production values.
 */
export const siteConfig = {
  brand: {
    name: 'Kahani Wale',
    tagline: 'Creative & Media Agency',
    logoSrc: '/brand/kahani-wale-logo.jpg',
    copyrightYear: 2026,
  },
  navigation: [
    { label: 'Home', path: '/' },
    { label: 'Services', path: '/services' },
    { label: 'About Us', path: '/about' },
    { label: 'Contact Us', path: '/contact', isCta: true },
  ],
  contact: {
    heading: 'Got a Story to Tell?',
    email: 'kahaniwale.co@gmail.com',
    emailDisplay: 'kahaniwale.co@gmail.com',
    isPlaceholderEmail: false,
    emailNote: 'Direct studio & commission inquiries',
    phone: '+91 96193 67010',
    phoneHref: 'tel:+919619367010',
    phoneNote: 'Call or WhatsApp during studio hours',
    whatsappNumber: '919619367010',
    whatsappUrl:
      'https://wa.me/919619367010?text=Hello%20Kahani%20Wale%2C%20I%20would%20like%20to%20discuss%20a%20creative%20project.',
    location: 'Studio Location — Available Upon Inquiry',
    locationDetail: 'On-location production across India & international destinations.',
    googleFormUrl: '',
    googleFormTitle: 'Kahani Wale Client Enquiry Form',
    socials: [
      {
        label: 'Instagram',
        handle: '@kahaniwale.co',
        url: 'https://instagram.com/kahaniwale.co',
      },
    ],
  },
  /**
   * Authentic client feedback only. Leave empty until verified client testimonials are supplied.
   * Each entry supports: { id, quote, clientName, companyName, projectType }
   */
  testimonials: [],
  /**
   * 8 configurable client logo holders (rendered 4 per row x 2 rows on desktop).
   * Fill in `name` and `logoSrc` (e.g. '/media/clients/logo-1.svg') for each slot.
   */
  handledClients: [
    { id: 'client-01', name: '', logoSrc: '' },
    { id: 'client-02', name: '', logoSrc: '' },
    { id: 'client-03', name: '', logoSrc: '' },
    { id: 'client-04', name: '', logoSrc: '' },
    { id: 'client-05', name: '', logoSrc: '' },
    { id: 'client-06', name: '', logoSrc: '' },
    { id: 'client-07', name: '', logoSrc: '' },
    { id: 'client-08', name: '', logoSrc: '' },
  ],
};
