'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Search } from 'lucide-react';
import { ProductItem } from '@/types';
import { fetchProducts } from '@/lib/api';
import { useStore } from '@/context/StoreContext';

interface ShopCatalogClientProps {
  products?: ProductItem[];
  showCategoryFilter?: boolean;
  initialCategory?: string;
}

const CATEGORIES = [
  'All',
  'Scented Candles',
  'Decorative Candles',
  'Thoughtful Gifts',
];

function parseDemoPrice(priceStr: string): number {
  const match = priceStr.match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

export function ShopCatalogClient({
  products: initialProducts = [],
  showCategoryFilter = true,
  initialCategory = 'All',
}: ShopCatalogClientProps) {
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const { toggleWishlist, isWishlisted } = useStore();

  useEffect(() => {
    let active = true;

    fetchProducts({
      category: selectedCategory,
      sort: sortBy,
    })
      .then((data) => {
        if (active) {
          setProducts(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load products.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, sortBy]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.collection === selectedCategory;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.scentNotes.toLowerCase().includes(query) ||
        (item.collection || '').toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) =>
          parseDemoPrice(a.pricePlaceholder) - parseDemoPrice(b.pricePlaceholder)
      );
    }

    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) =>
          parseDemoPrice(b.pricePlaceholder) - parseDemoPrice(a.pricePlaceholder)
      );
    }

    return list;
  }, [products, selectedCategory, sortBy, searchQuery]);

  return (
    <div className="space-y-10">
      {/* Controls Bar */}
      <div className="flex flex-col gap-4 border-y border-baby-blue/70 py-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Pills */}
        {showCategoryFilter ? (
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-colors ${
                    active
                      ? 'bg-deep-teal text-soft-white'
                      : 'bg-light-blue/70 text-deep-teal hover:bg-baby-blue'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-xs tracking-[0.15em] uppercase text-muted-grey">
            {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'Product' : 'Products'}
          </p>
        )}

        {/* Search & Sort */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-grey" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candles..."
              aria-label="Search candles"
              className="w-full rounded-full border border-deep-teal/20 bg-soft-white py-2 pr-4 pl-10 text-sm text-soft-charcoal placeholder:text-muted-grey focus:border-deep-teal focus:outline-none sm:w-56"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
            }
            aria-label="Sort products"
            className="rounded-full border border-deep-teal/20 bg-soft-white px-4 py-2 text-sm text-deep-teal focus:border-deep-teal focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="aspect-[4/5] w-full rounded-2xl bg-baby-blue/35" />
              <div className="h-5 w-2/3 rounded bg-baby-blue/35" />
              <div className="h-3 w-1/2 rounded bg-baby-blue/25" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-baby-blue bg-light-blue/50 py-14 px-6 text-center space-y-2">
          <p className="font-serif text-2xl text-deep-teal">
            Unable to load catalog
          </p>
          <p className="text-sm text-muted-grey">{error}</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-16 text-center space-y-3">
          <p className="font-serif text-2xl text-deep-teal">No candles found</p>
          <p className="text-sm text-muted-grey">
            Try clearing your search or selecting another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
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
                  aria-label={`Save ${product.name} to wishlist`}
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
          ))}
        </div>
      )}
    </div>
  );
}
