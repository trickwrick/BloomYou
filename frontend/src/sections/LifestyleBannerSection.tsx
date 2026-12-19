'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/Reveal';

export function LifestyleBannerSection() {
  return (
    <section className="bg-soft-white py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-warm-ivory">
            <div className="relative aspect-[4/3] sm:aspect-[16/9] min-h-[280px] sm:min-h-[380px] w-full">
              <Image
                src="/images/lifestyle-banner.jpg"
                alt="Sunlit minimalist living room with BloomYou candles"
                fill
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep-teal/65 via-deep-teal/20 to-transparent" />
            </div>

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-12 lg:p-16">
              <div className="max-w-xl space-y-4">
                <h2 className="font-serif text-2xl font-normal text-soft-white sm:text-5xl">
                  Make Space for Beautiful Moments.
                </h2>
                <Link
                  href="#collections"
                  className="inline-flex items-center rounded-full bg-soft-white px-7 py-3 text-sm font-medium tracking-wide text-deep-teal transition-all duration-300 hover:bg-baby-blue"
                >
                  Discover More
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
