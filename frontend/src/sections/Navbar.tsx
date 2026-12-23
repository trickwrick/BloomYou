'use client';

import { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Menu, ShoppingBag, User, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/context/StoreContext';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Collections', href: '/#collections' },
  { label: 'Our Story', href: '/#our-story' },
  { label: 'Contact', href: '/contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount, wishlist, openCart } = useStore();
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const safeWishlistCount = isClient ? wishlist.length : 0;
  const safeCartCount = isClient ? cartCount : 0;

  return (
    <header className="sticky top-0 z-50 w-full bg-soft-white/90 backdrop-blur-md border-b border-baby-blue/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-3.5 lg:px-10">
        {/* Original Client Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-10 w-24 sm:h-11 sm:w-28 overflow-hidden rounded-md bg-baby-blue shadow-xs transition-transform duration-300 group-hover:scale-[1.02]">
            <Image
              src="/logo/bloomyou-logo.jpg"
              alt="BloomYou"
              fill
              sizes="112px"
              className="object-cover object-center"
              priority
            />
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="relative text-sm tracking-wide text-soft-charcoal/85 transition-colors duration-200 hover:text-deep-teal after:absolute after:-bottom-1 after:left-0 after:h-[1px] after:w-0 after:bg-deep-teal after:transition-all after:duration-300 hover:after:w-full"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/wishlist"
            aria-label={`Wishlist (${safeWishlistCount} items)`}
            title={`Wishlist (${safeWishlistCount} items)`}
            className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-deep-teal transition-colors hover:bg-light-blue"
          >
            <Heart className="h-5 w-5 stroke-[1.5]" />
            {safeWishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-deep-teal px-1 text-[10px] font-medium text-soft-white">
                {safeWishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Shopping bag (${safeCartCount} items)`}
            title={`Shopping bag (${safeCartCount} items)`}
            className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-deep-teal transition-colors hover:bg-light-blue"
          >
            <ShoppingBag className="h-5 w-5 stroke-[1.5]" />
            {safeCartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-deep-teal px-1 text-[10px] font-medium text-soft-white">
                {safeCartCount}
              </span>
            )}
          </button>

          <Link
            href="/account"
            aria-label="My Account"
            title="My Account"
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-deep-teal transition-colors hover:bg-light-blue"
          >
            <User className="h-5 w-5 stroke-[1.5]" />
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-full text-deep-teal transition-colors hover:bg-light-blue md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-baby-blue/60 bg-soft-white md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col space-y-1 px-6 py-4">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-base text-soft-charcoal transition-colors hover:text-deep-teal"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
