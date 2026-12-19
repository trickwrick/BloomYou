import { Suspense } from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { BESTSELLERS } from '@/lib/data';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

interface CollectionMeta {
  title: string;
  description: string;
  bannerImage: string;
  categoryName: string;
}

const COLLECTION_MAP: Record<string, CollectionMeta> = {
  'scented-candles': {
    title: 'Scented Candles',
    description:
      'Delicate botanical blends poured into frosted glass and ceramic vessels for calm, lingering warmth.',
    bannerImage: '/images/collection-scented.jpg',
    categoryName: 'Scented Candles',
  },
  'decorative-candles': {
    title: 'Decorative Candles',
    description:
      'Sculptural silhouettes in soft ivory and pastel blue, crafted to elevate quiet corners.',
    bannerImage: '/images/collection-decorative.jpg',
    categoryName: 'Decorative Candles',
  },
  'gift-sets': {
    title: 'Thoughtful Gifts',
    description:
      'Curated keepsake boxes wrapped in silk ribbon for birthdays, housewarmings, and gentle gestures.',
    bannerImage: '/images/collection-gifts.jpg',
    categoryName: 'Thoughtful Gifts',
  },
};

export function generateStaticParams() {
  return Object.keys(COLLECTION_MAP).map((slug) => ({ slug }));
}

async function CollectionContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = COLLECTION_MAP[slug];

  if (!meta) {
    notFound();
  }

  const collectionProducts = BESTSELLERS.filter(
    (item) => item.collection === meta.categoryName
  );

  return (
    <>
      <section className="bg-warm-ivory/60 py-12 lg:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
              Collection · Demo Showcase
            </p>
            <h1 className="font-serif text-4xl font-normal text-deep-teal sm:text-5xl">
              {meta.title}
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-soft-charcoal/80">
              {meta.description}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-baby-blue/30">
              <Image
                src={meta.bannerImage}
                alt={meta.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
        <ShopCatalogClient
          products={collectionProducts}
          showCategoryFilter={false}
          initialCategory={meta.categoryName}
        />
      </section>
    </>
  );
}

export default function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="py-24 text-center text-sm text-muted-grey">Loading collection...</div>}>
          <CollectionContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
