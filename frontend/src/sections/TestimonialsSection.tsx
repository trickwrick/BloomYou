'use client';

import { TESTIMONIALS } from '@/lib/data';
import { Reveal } from '@/components/Reveal';

export function TestimonialsSection() {
  return (
    <section className="bg-warm-ivory/75 py-14 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-8 md:mb-14 text-center space-y-2">
            <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
              Kind Words · Demo Reviews
            </p>
            <h2 className="font-serif text-3xl font-normal text-deep-teal sm:text-5xl">
              Loved in Quiet Spaces
            </h2>
          </div>
        </Reveal>

        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 no-scrollbar md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:pb-0">
          {TESTIMONIALS.map((item, index) => (
            <Reveal
              key={item.id}
              delay={index * 0.1}
              className="w-[82vw] shrink-0 snap-center sm:w-[65vw] md:w-auto"
            >
              <figure className="flex h-full flex-col justify-between rounded-2xl bg-soft-white p-6 sm:p-8 shadow-xs border border-baby-blue/50">
                <blockquote className="font-serif text-lg sm:text-xl leading-relaxed text-deep-teal">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-baby-blue/60">
                  <p className="text-sm font-medium text-soft-charcoal">
                    {item.author}
                  </p>
                  <p className="text-xs text-muted-grey">{item.location}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
