'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/Reveal';

export function OurStorySection() {
  return (
    <section id="our-story" className="bg-warm-ivory py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
        <Reveal className="lg:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-baby-blue/30 shadow-sm">
            <Image
              src="/images/our-story.jpg"
              alt="Artisan ceramic vessel candles in soft morning sunlight"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>
        </Reveal>

        <Reveal delay={0.15} className="lg:col-span-6 space-y-6">
          <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
            Our Story
          </p>
          <h2 className="font-serif text-4xl font-normal leading-tight text-deep-teal sm:text-5xl">
            A Little More Light. A Little More Love.
          </h2>
          <div className="space-y-4 text-base leading-relaxed text-soft-charcoal/80">
            <p>
              BloomYou began with a simple wish: to turn ordinary, fleeting
              moments into gentle daily rituals. A quiet morning before the
              world wakes, a warm bath after a long day, or a table set for
              someone you love.
            </p>
            <p>
              Every candle is thoughtfully composed with soft, calming
              fragrances and timeless pastel vessels that feel at home in any
              sanctuary.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="#bestsellers"
              className="inline-flex items-center rounded-full border border-deep-teal px-7 py-3 text-sm font-medium tracking-wide text-deep-teal transition-colors duration-300 hover:bg-deep-teal hover:text-soft-white"
            >
              Explore Bestsellers
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
