import Image from 'next/image';
import Link from 'next/link';
import { Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-baby-blue/45 border-t border-baby-blue/70 py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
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

          {/* Quick Links & Collections (2-column on mobile) */}
          <div className="grid grid-cols-2 gap-6 md:contents">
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
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-xs transition-transform hover:scale-105"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              <a
                href="https://wa.me/919999999999"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xs transition-transform hover:scale-105"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </a>

              <a
                href="mailto:hello@bloomyou.example"
                aria-label="Email"
                title="Email"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EA4335] text-white shadow-xs transition-transform hover:scale-105"
              >
                <Mail className="h-4 w-4 stroke-[2]" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-14 flex flex-col items-center justify-between gap-3 sm:gap-4 border-t border-baby-blue/60 pt-6 sm:pt-8 text-xs text-muted-grey sm:flex-row">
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
