import { AidosService } from './types';

export const DEFAULT_AIDOS_SERVICES: AidosService[] = [
  // Paid Advertising
  {
    id: 'advertising-meta',
    category: 'Paid Advertising',
    name: 'Meta / Facebook / Instagram Ads Management',
    price: '₦250,000 / month (excludes ad budget)',
    description: 'Campaign strategy, audience research, ad creatives, daily optimisation, and performance reporting.'
  },
  {
    id: 'advertising-google',
    category: 'Paid Advertising',
    name: 'Google & YouTube Search/Display Ads',
    price: '₦300,000 / month (excludes ad budget)',
    description: 'Target high-intent search queries, local map placements, and video advertising campaigns.'
  },
  {
    id: 'advertising-tiktok',
    category: 'Paid Advertising',
    name: 'TikTok Ads Campaign Management',
    price: '₦250,000 / month (excludes ad budget)',
    description: 'Target Gen Z/Millennial demographics with high-engagement vertical video ad strategies.'
  },
  
  // Social Media Management
  {
    id: 'smm-build',
    category: 'Social Media Management',
    name: 'Build Package',
    price: '₦650,000 / month (₦550,000 for long-term contract)',
    description: 'Basic content creation, grid layout design, brand copy, and community management.'
  },
  {
    id: 'smm-grow',
    category: 'Social Media Management',
    name: 'Grow Package',
    price: '₦1,000,000 / month (₦850,000 for long-term contract)',
    description: 'Intermediate social media package featuring short-form video concepting, custom graphics, and reels.'
  },
  {
    id: 'smm-scale',
    category: 'Social Media Management',
    name: 'Scale Package',
    price: '₦1,200,000 / month (₦1,050,000 for long-term contract)',
    description: 'All-inclusive premium social engine: premium photography/videography, custom flyer designs, full SMM execution.'
  },

  // Studio Photography
  {
    id: 'studio-bliss',
    category: 'Studio Photography',
    name: 'Budget Bliss',
    price: '₦80,000',
    description: 'Starter studio session, standard editing and look/pose direction.'
  },
  {
    id: 'studio-charms',
    category: 'Studio Photography',
    name: 'Candid Charms',
    price: '₦150,000',
    description: 'Mid-tier interactive session with premium backdrop choices and soft-box lighting setup.'
  },
  {
    id: 'studio-galore',
    category: 'Studio Photography',
    name: 'Glamour Galore',
    price: '₦220,000',
    description: 'Full studio makeup session support, high-end commercial retouched photos.'
  },
  {
    id: 'studio-royale',
    category: 'Studio Photography',
    name: 'Memories Royale',
    price: '₦300,000',
    description: 'VIP group or individual studio photography session with print and digital deliverables.'
  },

  // Wedding Photography
  {
    id: 'wedding-elegance',
    category: 'Wedding Photography',
    name: 'Elite Elegance',
    price: '₦450,000',
    description: 'Essential wedding day visual coverage and rapid highlights package.'
  },
  {
    id: 'wedding-pkg1',
    category: 'Wedding Photography',
    name: 'Wedding Package 1',
    price: '₦700,000',
    description: 'Standard wedding day coverage with professional second shooter and photo album.'
  },
  {
    id: 'wedding-pkg2',
    category: 'Wedding Photography',
    name: 'Wedding Package 2',
    price: '₦1,100,000',
    description: 'Premium photography package with custom photo-book box and frame canvas.'
  },
  {
    id: 'wedding-pkg3',
    category: 'Wedding Photography',
    name: 'Wedding Package 3',
    price: '₦1,400,000',
    description: 'Luxury wedding coverage, pre-wedding integration, plus high-definition frames.'
  },
  {
    id: 'wedding-special',
    category: 'Wedding Photography',
    name: 'Special Experience',
    price: '₦1,500,000',
    description: 'Full-scale wedding production including luxury cinematics, multi-cam capture, and drone.'
  },

  // Pre-Wedding, Family and Portrait
  {
    id: 'portrait-prewedding',
    category: 'Pre-Wedding, Family and Portrait Photography',
    name: 'Pre-Wedding Shoot Outing',
    price: '₦250,000 - ₦450,000 Range',
    description: 'Conceptual outdoor shoots for couples, customized theme design.'
  },
  {
    id: 'portrait-family',
    category: 'Pre-Wedding, Family and Portrait Photography',
    name: 'Family Legacy Sessions',
    price: '₦180,000 - ₦300,000 Range',
    description: 'Warm, candid lifestyle session at home or on-location with immediate high-res outputs.'
  },
  {
    id: 'portrait-solo',
    category: 'Pre-Wedding, Family and Portrait Photography',
    name: 'Brand & Personal Portrait Session',
    price: '₦100,000 - ₦250,000 Range',
    description: 'Executive positioning headshots and creative personal branding photos.'
  },

  // Reels & Short-form video
  {
    id: 'video-tenbrand',
    category: 'Reels and Short-Form Video Production',
    name: 'Ten Brand Reels Production',
    price: 'Starting from ₦350,000',
    description: 'Full package of 10 high-quality edited vertical brand promotion clips.'
  },
  {
    id: 'video-bridal',
    category: 'Reels and Short-Form Video Production',
    name: 'Bridal Shower High-Key Reels',
    price: '₦300,000',
    description: 'Capture emotional and fun highlights of bridal celebration in trending styles.'
  },
  {
    id: 'video-babyshower',
    category: 'Reels and Short-Form Video Production',
    name: 'Baby Shower Reels Cover',
    price: '₦250,000',
    description: 'Charming edit capturing baby shower celebration moments.'
  },
  {
    id: 'video-corpevent',
    category: 'Reels and Short-Form Video Production',
    name: 'Corporate Event Dynamic Coverage',
    price: '₦450,000',
    description: 'Event highlights, speaker captures, attendee reels and testimonials.'
  },
  {
    id: 'video-storeopening',
    category: 'Reels and Short-Form Video Production',
    name: 'Store Opening & Launch Video',
    price: '₦180,000',
    description: 'Action-packed launch reel to drive grand-opening social buzz.'
  },
  {
    id: 'video-weddingreels',
    category: 'Reels and Short-Form Video Production',
    name: 'Wedding & Social Event Reels',
    price: '₦300,000 - ₦450,000 Range',
    description: 'Same-day edit or quick-turnaround viral wedding highlight reels.'
  },

  // Graphic Design
  {
    id: 'graphic-one',
    category: 'Social Media Graphic Design',
    name: 'One Professional Flyer',
    price: '₦20,000',
    description: 'Custom bespoke campaign or promotional social flyer.'
  },
  {
    id: 'graphic-five',
    category: 'Social Media Graphic Design',
    name: 'Five Flyers Pack',
    price: '₦90,000',
    description: 'Coordinated set of 5 social media promo templates/flyers.'
  },
  {
    id: 'graphic-ten',
    category: 'Social Media Graphic Design',
    name: 'Ten Flyers Pack',
    price: '₦160,000',
    description: 'Comprehensive 10 flyers visual suite for monthly promo campaigns.'
  },
  {
    id: 'graphic-twenty',
    category: 'Social Media Graphic Design',
    name: 'Twenty Flyers Heavy Pack',
    price: '₦300,000',
    description: 'Full 20 customized flyers suite for aggressive brand presence.'
  },

  // Branding & Creative Design
  {
    id: 'branding-identity',
    category: 'Branding and Creative Design',
    name: 'Comprehensive Brand Identity Suite',
    price: 'Custom quotation (Editable)',
    description: 'Logo design, brand templates, marketing collateral guidelines, and slide presentation design.'
  },

  // Website Design
  {
    id: 'website-dev',
    category: 'Website Design and Development',
    name: 'Business Website & SEO Package',
    price: 'Starting from ₦500,000',
    description: 'Custom responsive design, analytics, WhatsApp CTA integrations, search engine visibility.'
  },

  // Podcast Production
  {
    id: 'podcast-prod',
    category: 'Podcast Production',
    name: 'Premium Podcast Episode Production',
    price: 'Starting from ₦150,000 / episode',
    description: 'Recording support, audio mixing, multitrack noise reduction, custom promotional short clips creation.'
  },

  // Marketing Consultation
  {
    id: 'consultation-hour',
    category: 'Marketing Consultation',
    name: 'Deep Strategic Consultation Session',
    price: '₦50,000 / hour',
    description: 'Direct consultation on brand strategy, marketing roadmap, and current positioning audit.'
  }
];
