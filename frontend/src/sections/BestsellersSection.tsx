'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { fetchFeaturedProducts } from '@/lib/api';
import { BESTSELLERS } from '@/lib/data';
import { ProductItem } from '@/types';
import { Reveal } from '@/components/Reveal';
import { useStore } from '@/context/StoreContext';

export function BestsellersSection() {
  const { toggleWishlist, isWishlisted } = useStore();
  const [products, setProducts] = useState<ProductItem[]>(BESTSELLERS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchFeaturedProducts()
      .then((data) => {
        if (active && data.length > 0) {
          setProducts(data.slice(0, 4));
        }
      })
      .catch(() => {
        // Keep initial demo showcase if backend is unreachable
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="bestsellers" className="bg-soft-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <div className="mb-14 text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
              Signature Pieces · Demo Showcase
            </p>
            <h2 className="font-serif text-4xl font-normal text-deep-teal sm:text-5xl">
              Our Bestsellers
            </h2>
            <p className="text-sm text-muted-grey">
              {loading
                ? 'Loading collection...'
                : 'Sample product presentation connected to BloomYou catalog.'}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <Reveal key={product.id} delay={index * 0.08}>
              <div className="group flex flex-col">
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
                    aria-label={`Save ${product.name} to wishlist`}
                    title="Toggle wishlist"
                    className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-soft-white/85 text-deep-teal backdrop-blur-xs transition-colors hover:bg-soft-white"
                  >
                    <Heart
                      className={`h-4 w-4 stroke-[1.5] ${
                        isWishlisted(product.id) ? 'fill-deep-teal' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-4 flex flex-1 flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-serif text-xl font-normal text-deep-teal">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-grey">
                      {product.scentNotes}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-medium text-soft-charcoal">
                      {product.pricePlaceholder}
                    </span>
                    <Link
                      href={`/products/${product.id}`}
                      className="text-xs font-medium tracking-wider uppercase text-deep-teal underline underline-offset-4 transition-opacity hover:opacity-70"
                    >
                      View Product
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
