'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import { useStore } from '@/context/StoreContext';
import { BESTSELLERS } from '@/lib/data';

export default function WishlistPage() {
  const { wishlist, toggleWishlist } = useStore();
  const savedProducts = BESTSELLERS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-14 lg:px-10">
        <div className="mb-10 space-y-2">
          <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
            Saved Favorites
          </p>
          <h1 className="font-serif text-4xl text-deep-teal sm:text-5xl">
            Your Wishlist ({savedProducts.length})
          </h1>
        </div>

        {savedProducts.length === 0 ? (
          <div className="rounded-2xl border border-baby-blue bg-warm-ivory/50 p-12 text-center space-y-4">
            <Heart className="mx-auto h-8 w-8 text-deep-teal stroke-[1.3]" />
            <p className="font-serif text-2xl text-deep-teal">
              Your wishlist is empty
            </p>
            <p className="text-sm text-muted-grey">
              Tap the heart icon on any candle to save it here.
            </p>
            <Link
              href="/shop"
              className="inline-block rounded-full bg-deep-teal px-7 py-3 text-sm font-medium text-soft-white hover:bg-deep-teal/90"
            >
              Explore Candles
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {savedProducts.map((product) => (
              <div key={product.id} className="group flex flex-col">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-warm-ivory">
                  <Link href={`/products/${product.id}`} className="block h-full w-full">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-soft-white/90 text-deep-teal"
                  >
                    <Heart className="h-4 w-4 fill-deep-teal stroke-[1.5]" />
                  </button>
                </div>

                <div className="mt-4 space-y-2">
                  <h3 className="font-serif text-xl text-deep-teal">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-soft-charcoal">
                      {product.pricePlaceholder}
                    </span>
                    <Link
                      href={`/products/${product.id}`}
                      className="text-xs font-medium tracking-wider uppercase text-deep-teal underline underline-offset-4"
                    >
                      View Product
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
