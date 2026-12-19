import { BESTSELLERS } from '@/lib/data';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import { ShopCatalogClient } from '@/components/ShopCatalogClient';

export default function ShopPage() {
  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        {/* Editorial Heading */}
        <section className="bg-gradient-to-b from-light-blue/70 to-soft-white py-14 lg:py-20">
          <div className="mx-auto max-w-7xl px-6 text-center lg:px-10 space-y-3">
            <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
              BloomYou Catalog · Demo Showcase
            </p>
            <h1 className="font-serif text-4xl font-normal text-deep-teal sm:text-6xl">
              Shop All Candles
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-soft-charcoal/80">
              Thoughtfully poured scented candles, sculptural decor, and
              pastel gift sets designed for quiet everyday rituals.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">
          <ShopCatalogClient products={BESTSELLERS} showCategoryFilter />
        </section>
      </main>
      <Footer />
    </div>
  );
}
