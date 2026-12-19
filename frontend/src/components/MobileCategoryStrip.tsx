import Image from 'next/image';
import Link from 'next/link';

const MOBILE_CATEGORIES = [
  {
    label: 'Shop All',
    href: '/shop',
    image: '/images/hero-candles.jpg',
  },
  {
    label: 'Scented',
    href: '/collections/scented-candles',
    image: '/images/collection-scented.jpg',
  },
  {
    label: 'Decorative',
    href: '/collections/decorative-candles',
    image: '/images/collection-decorative.jpg',
  },
  {
    label: 'Gift Sets',
    href: '/collections/gift-sets',
    image: '/images/collection-gifts.jpg',
  },
  {
    label: 'Bestsellers',
    href: '/#bestsellers',
    image: '/images/product-1.jpg',
  },
];

export function MobileCategoryStrip() {
  return (
    <div className="sticky top-[64px] z-40 border-b border-baby-blue/60 bg-soft-white/95 backdrop-blur-md py-3 md:hidden">
      <div className="flex items-center gap-4 overflow-x-auto px-4 no-scrollbar">
        {MOBILE_CATEGORIES.map((cat) => (
          <Link
            key={cat.label}
            href={cat.href}
            className="flex shrink-0 flex-col items-center gap-1.5"
          >
            <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-baby-blue p-0.5 bg-warm-ivory">
              <div className="relative h-full w-full overflow-hidden rounded-full">
                <Image
                  src={cat.image}
                  alt={cat.label}
                  fill
                  sizes="64px"
                  className="object-cover object-center"
                />
              </div>
            </div>
            <span className="text-[11px] font-medium text-deep-teal">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
