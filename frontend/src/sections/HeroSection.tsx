'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const HERO_SLIDES = [
  {
    src: '/images/hero-candles.jpg',
    alt: 'Pastel baby blue and warm ivory candles lit on travertine stone',
  },
  {
    src: '/images/collection-scented.jpg',
    alt: 'Frosted glass jar candle on white linen in morning sunlight',
  },
  {
    src: '/images/collection-decorative.jpg',
    alt: 'Sculptural ribbed and arch-shaped decorative candles',
  },
  {
    src: '/images/collection-gifts.jpg',
    alt: 'Pastel baby blue and cream luxury candle gift box',
  },
];

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-light-blue via-baby-blue/35 to-soft-white"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 py-5 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-24">
        {/* Left Editorial Content (Second on mobile, First on desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="order-2 lg:order-1 lg:col-span-6 space-y-4 sm:space-y-7"
        >
          <p className="inline-block rounded-full bg-soft-white/80 px-4 py-1.5 text-xs tracking-[0.2em] uppercase text-deep-teal border border-baby-blue">
            Candles &amp; Home Fragrance
          </p>

          <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-tight text-deep-teal sm:text-6xl lg:text-7xl">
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

        {/* Right 3D Zoom Editorial Candle Slider (First on mobile, Second on desktop) */}
        <div className="order-1 lg:order-2 lg:col-span-6" style={{ perspective: 1200 }}>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-warm-ivory shadow-lg">
            <AnimatePresence mode="wait">
              <motion.div
                key={HERO_SLIDES[activeIndex].src}
                initial={{ opacity: 0, scale: 1.12, rotateY: 6 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                exit={{ opacity: 0, scale: 0.96, rotateY: -6 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                <Image
                  src={HERO_SLIDES[activeIndex].src}
                  alt={HERO_SLIDES[activeIndex].alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </motion.div>
            </AnimatePresence>

            {/* Subtle Slider Dots */}
            <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-soft-white/75 px-3 py-1.5 backdrop-blur-xs">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? 'w-6 bg-deep-teal'
                      : 'w-2 bg-deep-teal/35 hover:bg-deep-teal/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
