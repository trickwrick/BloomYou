import {
  BrandHighlight,
  CollectionItem,
  ProductItem,
  TestimonialItem,
} from '@/types';

export const COLLECTIONS: CollectionItem[] = [
  {
    id: 'scented-candles',
    title: 'Scented Candles',
    description:
      'Delicate botanical blends poured into frosted glass vessels for calm, lingering warmth.',
    image: '/images/collection-scented.jpg',
    href: '/collections/scented-candles',
  },
  {
    id: 'decorative-candles',
    title: 'Decorative Candles',
    description:
      'Sculptural silhouettes in soft ivory and pastel blue, crafted to elevate quiet corners.',
    image: '/images/collection-decorative.jpg',
    href: '/collections/decorative-candles',
  },
  {
    id: 'thoughtful-gifts',
    title: 'Thoughtful Gifts',
    description:
      'Curated keepsake boxes wrapped in silk ribbon for birthdays, housewarmings, and gentle gestures.',
    image: '/images/collection-gifts.jpg',
    href: '/collections/gift-sets',
  },
];

// Demo products for Phase 1 showcase — replace with verified client catalog
export const BESTSELLERS: ProductItem[] = [
  {
    id: 'demo-cloud-linen',
    name: 'Cloud & White Linen',
    scentNotes: 'Demo · Cotton blossom, bergamot, soft musk',
    pricePlaceholder: 'Rs. 38.00 (Demo)',
    compareAtPlaceholder: 'Rs. 46.00',
    image: '/images/product-1.jpg',
    gallery: [
      '/images/product-1.jpg',
      '/images/collection-scented.jpg',
      '/images/hero-candles.jpg',
    ],
    sku: 'BY-CL-001 (Demo)',
    collection: 'Scented Candles',
    description:
      'Hand-poured into a frosted baby-blue glass vessel, Cloud & White Linen brings the calm of sun-dried sheets and soft morning air into your space.',
    isDemo: true,
  },
  {
    id: 'demo-ivory-nectar',
    name: 'Warm Ivory Nectar',
    scentNotes: 'Demo · Chamomile, oat milk, sandalwood',
    pricePlaceholder: 'Rs. 42.00 (Demo)',
    compareAtPlaceholder: 'Rs. 50.00',
    image: '/images/product-2.jpg',
    gallery: [
      '/images/product-2.jpg',
      '/images/our-story.jpg',
      '/images/hero-candles.jpg',
    ],
    sku: 'BY-IN-002 (Demo)',
    collection: 'Scented Candles',
    description:
      'Housed in a matte warm-ivory ceramic vessel, this comforting blend of chamomile and creamy sandalwood is made for slow evenings.',
    isDemo: true,
  },
  {
    id: 'demo-arch-pillar',
    name: 'Sculpted Arch Pillar',
    scentNotes: 'Demo · Unscented decorative wax',
    pricePlaceholder: 'Rs. 34.00 (Demo)',
    compareAtPlaceholder: 'Rs. 40.00',
    image: '/images/product-3.jpg',
    gallery: [
      '/images/product-3.jpg',
      '/images/collection-decorative.jpg',
      '/images/our-story.jpg',
    ],
    sku: 'BY-AP-003 (Demo)',
    collection: 'Decorative Candles',
    description:
      'A minimalist sculptural arch candle crafted in soft pastel cream to elevate shelves, trays, and bedside tables.',
    isDemo: true,
  },
  {
    id: 'demo-morning-dew',
    name: 'Morning Dew Duo',
    scentNotes: 'Demo · Diffuser & votive set',
    pricePlaceholder: 'Rs. 56.00 (Demo)',
    compareAtPlaceholder: 'Rs. 68.00',
    image: '/images/product-4.jpg',
    gallery: [
      '/images/product-4.jpg',
      '/images/collection-gifts.jpg',
      '/images/lifestyle-banner.jpg',
    ],
    sku: 'BY-MD-004 (Demo)',
    collection: 'Thoughtful Gifts',
    description:
      'A paired frosted-glass reed diffuser and matching votive candle, thoughtfully curated for effortless gifting.',
    isDemo: true,
  },
];

export const BRAND_HIGHLIGHTS: BrandHighlight[] = [
  {
    id: 'thoughtfully-crafted',
    title: 'Thoughtfully Crafted',
    subtitle: 'Small-batch attention to every vessel, wick, and finish.',
    iconName: 'sparkles',
  },
  {
    id: 'beautiful-fragrances',
    title: 'Beautiful Fragrances',
    subtitle: 'Soft, layered notes designed to comfort without overwhelming.',
    iconName: 'wind',
  },
  {
    id: 'designed-for-gifting',
    title: 'Designed for Gifting',
    subtitle: 'Keepsake presentation made for life’s meaningful moments.',
    iconName: 'gift',
  },
  {
    id: 'little-everyday-rituals',
    title: 'Little Everyday Rituals',
    subtitle: 'Gentle light to slow down your mornings and evenings.',
    iconName: 'sun',
  },
];

// Demo testimonials for Phase 1 — replace with verified customer reviews
export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'demo-review-1',
    quote:
      'Lighting a BloomYou candle has become my favorite evening ritual. The soft glow and gentle scent make our living room feel like a quiet sanctuary.',
    author: 'Elena M.',
    location: 'Demo Review',
    isDemo: true,
  },
  {
    id: 'demo-review-2',
    quote:
      'The pastel packaging and ceramic vessel are so thoughtfully designed. I gifted one to my sister and immediately ordered another for my bedside.',
    author: 'Clara H.',
    location: 'Demo Review',
    isDemo: true,
  },
  {
    id: 'demo-review-3',
    quote:
      'Subtle, calming, and never overpowering. It feels like a breath of fresh morning air wrapped in warm candlelight.',
    author: 'Sophie L.',
    location: 'Demo Review',
    isDemo: true,
  },
];
