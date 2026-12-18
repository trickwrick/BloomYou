'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-light-blue via-baby-blue/35 to-soft-white"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-14 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-24">
        {/* Left Editorial Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-7"
        >
          <p className="inline-block rounded-full bg-soft-white/80 px-4 py-1.5 text-xs tracking-[0.2em] uppercase text-deep-teal border border-baby-blue">
            Candles &amp; Home Fragrance
          </p>

          <h1 className="font-serif text-5xl font-normal leading-[1.06] tracking-tight text-deep-teal sm:text-6xl lg:text-7xl">
            Light Up Your Little Moments.
          </h1>

          <p className="max-w-lg text-base leading-relaxed text-soft-charcoal/80 sm:text-lg">
            Thoughtfully crafted candles that bring warmth, beauty and a little
            magic into your everyday spaces.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="#collections"
              className="group inline-flex items-center gap-2.5 rounded-full bg-deep-teal px-7 py-3.5 text-sm font-medium tracking-wide text-soft-white transition-all duration-300 hover:bg-deep-teal/90 hover:shadow-md"
            >
              Explore Collection
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href="#our-story"
              className="inline-flex items-center rounded-full border border-deep-teal/25 bg-soft-white/70 px-7 py-3.5 text-sm font-medium tracking-wide text-deep-teal transition-all duration-300 hover:border-deep-teal hover:bg-soft-white"
            >
              Our Story
            </Link>
          </div>
        </motion.div>

        {/* Right Editorial Candle Photography */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-warm-ivory shadow-lg">
            <Image
              src="/images/hero-candles.jpg"
              alt="Pastel baby blue and warm ivory candles lit on travertine stone"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
