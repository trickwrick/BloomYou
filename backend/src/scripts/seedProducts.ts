import { connectDB } from '../config/db';
import { Product } from '../models/Product';
import mongoose from 'mongoose';

const DEMO_PRODUCTS = [
  {
    name: 'Cloud & White Linen',
    slug: 'demo-cloud-linen',
    shortDescription: 'Demo · Cotton blossom, bergamot, soft musk',
    description:
      'Hand-poured into a frosted baby-blue glass vessel, Cloud & White Linen brings the calm of sun-dried sheets and soft morning air into your space.',
    price: 38,
    compareAtPrice: 46,
    images: [
      '/images/product-1.jpg',
      '/images/collection-scented.jpg',
      '/images/hero-candles.jpg',
    ],
    category: 'Scented Candles',
    fragrance: 'Cotton blossom, bergamot, soft musk',
    availableSizes: ['Standard (200g)', 'Large (340g)'],
    stock: 25,
    sku: 'BY-CL-001',
    featured: true,
    bestseller: true,
    active: true,
  },
  {
    name: 'Warm Ivory Nectar',
    slug: 'demo-ivory-nectar',
    shortDescription: 'Demo · Chamomile, oat milk, sandalwood',
    description:
      'Housed in a matte warm-ivory ceramic vessel, this comforting blend of chamomile and creamy sandalwood is made for slow evenings.',
    price: 42,
    compareAtPrice: 50,
    images: [
      '/images/product-2.jpg',
      '/images/our-story.jpg',
      '/images/hero-candles.jpg',
    ],
    category: 'Scented Candles',
    fragrance: 'Chamomile, oat milk, sandalwood',
    availableSizes: ['Standard (200g)', 'Large (340g)'],
    stock: 18,
    sku: 'BY-IN-002',
    featured: true,
    bestseller: true,
    active: true,
  },
  {
    name: 'Sculpted Arch Pillar',
    slug: 'demo-arch-pillar',
    shortDescription: 'Demo · Unscented decorative wax',
    description:
      'A minimalist sculptural arch candle crafted in soft pastel cream to elevate shelves, trays, and bedside tables.',
    price: 34,
    compareAtPrice: 40,
    images: [
      '/images/product-3.jpg',
      '/images/collection-decorative.jpg',
      '/images/our-story.jpg',
    ],
    category: 'Decorative Candles',
    fragrance: 'Unscented',
    availableSizes: ['Standard (200g)', 'Large (340g)'],
    stock: 30,
    sku: 'BY-AP-003',
    featured: true,
    bestseller: true,
    active: true,
  },
  {
    name: 'Morning Dew Duo',
    slug: 'demo-morning-dew',
    shortDescription: 'Demo · Diffuser & votive set',
    description:
      'A paired frosted-glass reed diffuser and matching votive candle, thoughtfully curated for effortless gifting.',
    price: 56,
    compareAtPrice: 68,
    images: [
      '/images/product-4.jpg',
      '/images/collection-gifts.jpg',
      '/images/lifestyle-banner.jpg',
    ],
    category: 'Thoughtful Gifts',
    fragrance: 'Morning dew, white tea, cedar',
    availableSizes: ['Standard Gift Set', 'Deluxe Gift Set'],
    stock: 14,
    sku: 'BY-MD-004',
    featured: true,
    bestseller: true,
    active: true,
  },
];

async function seed() {
  await connectDB();

  for (const item of DEMO_PRODUCTS) {
    await Product.findOneAndUpdate(
      { slug: item.slug },
      { $set: item },
      { upsert: true, new: true, runValidators: true }
    );
  }

  console.log(`Seeded ${DEMO_PRODUCTS.length} demo products successfully.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
