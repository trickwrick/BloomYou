'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { COLLECTIONS } from '@/lib/data';
import { Reveal } from '@/components/Reveal';

export function FeaturedCollections() {
  return (
    <section id="collections" className="bg-soft-white py-14 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-8 md:mb-14 flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-muted-grey mb-2 md:mb-3">
                Curated Editions
              </p>
              <h2 className="font-serif text-3xl font-normal text-deep-teal sm:text-5xl">
                Featured Collections
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-grey">
              Designed in soft pastel tones and natural textures to bring quiet
              elegance to every room.
            </p>
          </div>
        </Reveal>

        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 no-scrollbar md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:pb-0">
          {COLLECTIONS.map((collection, index) => (
            <Reveal
              key={collection.id}
              delay={index * 0.1}
              className="w-[78vw] shrink-0 snap-center sm:w-[60vw] md:w-auto"
            >
              <Link href={collection.href} className="group block">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-warm-ivory">
                  <Image
                    src={collection.image}
                    alt={collection.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="mt-5 space-y-2">
                  <h3 className="font-serif text-2xl font-normal text-deep-teal">
                    {collection.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-soft-charcoal/75">
                    {collection.description}
                  </p>
                  <span className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium tracking-[0.14em] uppercase text-deep-teal transition-all group-hover:gap-2.5">
                    Discover Collection
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
