import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-soft-white border-t border-baby-blue/70 py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="relative h-12 w-32 overflow-hidden rounded-md bg-baby-blue">
              <Image
                src="/logo/bloomyou-logo.jpg"
                alt="BloomYou"
                fill
                sizes="128px"
                className="object-cover object-center"
              />
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-grey">
              Thoughtfully crafted candles and home fragrances designed to bring
              calm, warmth, and quiet beauty into your everyday spaces.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-medium tracking-[0.18em] uppercase text-deep-teal">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-soft-charcoal/80">
              <li>
                <Link href="#home" className="hover:text-deep-teal transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="#bestsellers" className="hover:text-deep-teal transition-colors">
                  Shop
                </Link>
              </li>
              <li>
                <Link href="#our-story" className="hover:text-deep-teal transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="#newsletter" className="hover:text-deep-teal transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Collections */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-medium tracking-[0.18em] uppercase text-deep-teal">
              Collections
            </h3>
            <ul className="space-y-2 text-sm text-soft-charcoal/80">
              <li>
                <Link href="#collections" className="hover:text-deep-teal transition-colors">
                  Scented Candles
                </Link>
              </li>
              <li>
                <Link href="#collections" className="hover:text-deep-teal transition-colors">
                  Decorative Candles
                </Link>
              </li>
              <li>
                <Link href="#collections" className="hover:text-deep-teal transition-colors">
                  Thoughtful Gifts
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social Placeholders */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-medium tracking-[0.18em] uppercase text-deep-teal">
              Connect
            </h3>
            <p className="text-sm text-soft-charcoal/80">
              hello@bloomyou.example (Placeholder)
            </p>
            <p className="text-sm text-muted-grey">
              Studio Address Placeholder
            </p>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="BloomYou Instagram (placeholder)"
              className="inline-flex items-center gap-2 pt-1 text-sm text-deep-teal hover:opacity-75 transition-opacity"
            >
              <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />
              Instagram · @bloomyou (Placeholder)
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-baby-blue/60 pt-8 text-xs text-muted-grey sm:flex-row">
          <p>&copy; 2026 BloomYou. All rights reserved.</p>
          <p>
            Developed by{' '}
            <a
              href="https://www.trickwrick.com/"
              target="_blank"
              rel="noreferrer"
              className="text-deep-teal underline underline-offset-2 hover:opacity-75"
            >
              Trickwrick
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
