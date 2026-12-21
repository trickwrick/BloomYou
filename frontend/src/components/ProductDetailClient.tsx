'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Gift,
  Heart,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { ProductItem } from '@/types';
import { BESTSELLERS, TESTIMONIALS } from '@/lib/data';
import { useStore } from '@/context/StoreContext';

interface ProductDetailClientProps {
  product: ProductItem;
}

const SIZE_OPTIONS = ['Standard (200g)', 'Large (340g)'];
const WRAP_OPTIONS = ['Classic Ivory Box', 'Pastel Blue Ribbon (+₹50)'];

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const sizeOptions =
    product.availableSizes && product.availableSizes.length > 0
      ? product.availableSizes
      : SIZE_OPTIONS;
  const maxStock =
    typeof product.stock === 'number'
      ? Math.min(20, Math.max(0, product.stock))
      : 20;
  const inStock = product.stock === undefined ? true : product.stock > 0;

  const numPrice = parseFloat(product.pricePlaceholder.replace(/[^\d.]/g, '')) || 0;
  const numCompare = product.compareAtPlaceholder
    ? parseFloat(product.compareAtPlaceholder.replace(/[^\d.]/g, '')) || 0
    : 0;
  const discountPct =
    numCompare > numPrice && numPrice > 0
      ? Math.round(((numCompare - numPrice) / numCompare) * 100)
      : 0;

  const images = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [selectedSize, setSelectedSize] = useState(sizeOptions[0]);
  const [selectedWrap, setSelectedWrap] = useState(WRAP_OPTIONS[0]);
  const [addGiftNote, setAddGiftNote] = useState(false);
  const [giftNote, setGiftNote] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'cart' | 'preview';
    text: string;
  } | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>('description');

  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);

  function handleAddToCart() {
    const safeQty = Math.max(1, Math.min(20, quantity));
    addToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      pricePlaceholder: product.pricePlaceholder,
      size: selectedSize,
      giftPackaging: selectedWrap,
      giftNote: addGiftNote ? giftNote.trim() : undefined,
      quantity: safeQty,
    });
    setStatusMessage({
      type: 'cart',
      text: `Added ${safeQty} × ${product.name} (${selectedSize}) to your bag.`,
    });
  }

  function handlePreviewAction(action: string) {
    setStatusMessage({
      type: 'preview',
      text: `${action} is a Phase 1 preview only — no real order or payment is processed.`,
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-16">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs text-muted-grey" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-deep-teal transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/#bestsellers" className="hover:text-deep-teal transition-colors">
          Shop
        </Link>
        <span>/</span>
        <span className="text-deep-teal font-medium">{product.name}</span>
      </nav>

      {/* Main 2-Column Product Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-warm-ivory border border-baby-blue/60">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedImage}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.25 }}
                className="relative h-full w-full"
              >
                <Image
                  src={selectedImage}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Thumbnails */}
          <div className="grid grid-cols-4 gap-3">
            {images.map((img, idx) => {
              const isActive = selectedImage === img;
              return (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`relative aspect-square overflow-hidden rounded-xl bg-warm-ivory border-2 transition-all ${
                    isActive
                      ? 'border-deep-teal shadow-xs'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover object-center"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Product Info & Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
              BloomYou
            </p>
            <h1 className="mt-2 font-serif text-3xl font-normal text-deep-teal sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-1.5 text-sm text-muted-grey">{product.scentNotes}</p>

            {/* Rating */}
            <div className="mt-3 flex items-center gap-2 text-xs text-soft-charcoal/80">
              <div className="flex items-center text-deep-teal">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-deep-teal stroke-deep-teal" />
                ))}
              </div>
              <span>5.0 (Customer Reviews)</span>
            </div>

            {/* Price & Discount */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-semibold text-deep-teal">
                {product.pricePlaceholder}
              </span>
              {product.compareAtPlaceholder && (
                <span className="text-base text-muted-grey line-through">
                  {product.compareAtPlaceholder}
                </span>
              )}
              {discountPct > 0 && (
                <span className="text-sm font-medium text-emerald-700">
                  {discountPct}% Off
                </span>
              )}
            </div>

            {/* Availability */}
            <p className="mt-2 text-xs text-soft-charcoal">
              Availability:{' '}
              <span
                className={`font-medium ${
                  inStock ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </p>
          </div>

          {/* Info Highlights Box */}
          <div className="rounded-xl border border-baby-blue bg-light-blue/50 p-4 space-y-2.5 text-xs text-soft-charcoal/85">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-deep-teal shrink-0" />
              <span>Estimated dispatch: 3–5 business days</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-deep-teal shrink-0" />
              <span>Thoughtfully packaged in pastel keepsake wrapping</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Gift className="h-4 w-4 text-deep-teal shrink-0" />
              <span>Complimentary gift card included on request</span>
            </div>
          </div>

          {/* Variant Selectors */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium tracking-wider uppercase text-deep-teal mb-1.5">
                Size
              </label>
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="w-full rounded-lg border border-deep-teal/20 bg-soft-white px-3.5 py-2.5 text-sm text-soft-charcoal focus:border-deep-teal focus:outline-none"
              >
                {sizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wider uppercase text-deep-teal mb-1.5">
                Gift Packaging
              </label>
              <select
                value={selectedWrap}
                onChange={(e) => setSelectedWrap(e.target.value)}
                className="w-full rounded-lg border border-deep-teal/20 bg-soft-white px-3.5 py-2.5 text-sm text-soft-charcoal focus:border-deep-teal focus:outline-none"
              >
                {WRAP_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Personalization */}
          <div className="rounded-xl border border-baby-blue bg-warm-ivory/60 p-4 space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="flex items-center gap-2.5 text-sm font-medium text-deep-teal">
                <input
                  type="checkbox"
                  checked={addGiftNote}
                  onChange={(e) => setAddGiftNote(e.target.checked)}
                  className="h-4 w-4 accent-deep-teal rounded"
                />
                Add Handwritten Gift Note (Optional)
              </span>
              <span className="text-xs text-muted-grey">Complimentary</span>
            </label>

            {addGiftNote && (
              <textarea
                rows={2}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="Write your personal message here..."
                className="w-full rounded-lg border border-deep-teal/20 bg-soft-white px-3.5 py-2 text-sm text-soft-charcoal placeholder:text-muted-grey focus:border-deep-teal focus:outline-none"
              />
            )}
          </div>

          {/* Quantity + Add to Cart + Wishlist + Buy Now */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-deep-teal/25 bg-soft-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3.5 py-3 text-deep-teal hover:bg-light-blue rounded-l-full transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-medium text-deep-teal">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  aria-label="Increase quantity"
                  className="px-3.5 py-3 text-deep-teal hover:bg-light-blue rounded-r-full transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="flex-1 rounded-full bg-deep-teal px-6 py-3.5 text-sm font-medium tracking-wide text-soft-white transition-all hover:bg-deep-teal/90 disabled:opacity-50"
              >
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-deep-teal/25 text-deep-teal transition-colors hover:bg-light-blue"
              >
                <Heart
                  className={`h-5 w-5 stroke-[1.5] ${
                    wishlisted ? 'fill-deep-teal' : ''
                  }`}
                />
              </button>
            </div>

            <Link
              href="/checkout"
              onClick={handleAddToCart}
              className="block w-full rounded-full border border-deep-teal bg-baby-blue/60 px-6 py-3.5 text-center text-sm font-medium tracking-wide text-deep-teal transition-all hover:bg-baby-blue"
            >
              Buy It Now
            </Link>

            {statusMessage && (
              <div
                className="flex items-center gap-2 text-xs text-deep-teal bg-light-blue px-4 py-2.5 rounded-lg border border-baby-blue"
                role="status"
              >
                {statusMessage.type === 'cart' && (
                  <Check className="h-4 w-4 shrink-0 text-deep-teal" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}
          </div>

          {/* SKU & Meta */}
          <div className="border-t border-baby-blue/70 pt-4 text-xs text-muted-grey space-y-1.5">
            <p>
              <span className="font-medium text-soft-charcoal">SKU:</span>{' '}
              {product.sku || 'BY-DEMO-001'}
            </p>
            <p>
              <span className="font-medium text-soft-charcoal">Collection:</span>{' '}
              {product.collection || 'Candles'}
            </p>
            <div className="flex items-center gap-4 pt-1">
              <span className="inline-flex items-center gap-1.5 text-deep-teal">
                <ShieldCheck className="h-4 w-4" />
                Secure Checkout (Phase 2)
              </span>
              <button
                type="button"
                onClick={() => handlePreviewAction('Share')}
                className="inline-flex items-center gap-1.5 text-deep-teal hover:underline"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share
              </button>
            </div>
          </div>

          {/* Expandable Accordions */}
          <div className="border-t border-baby-blue/70 divide-y divide-baby-blue/70">
            {[
              {
                id: 'description',
                title: 'Description',
                content:
                  product.description ||
                  'Thoughtfully crafted to bring warmth and calm to your everyday rituals.',
              },
              {
                id: 'shipping',
                title: 'Shipping & Returns',
                content:
                  'Orders are carefully cushioned in pastel protective packaging. Placeholder shipping & return terms will be finalized by the client.',
              },
              {
                id: 'care',
                title: 'Candle Care Guide',
                content:
                  'Trim the wick to 5mm before each lighting and allow the wax pool to reach the edges on the first burn for an even glow.',
              },
            ].map((item) => {
              const isOpen = openAccordion === item.id;
              return (
                <div key={item.id} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between text-left text-sm font-medium text-deep-teal"
                  >
                    <span>{item.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm leading-relaxed text-soft-charcoal/80">
                      {item.content}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Similar Products To Compare */}
      <section className="mt-20 border-t border-baby-blue/70 pt-14">
        <div className="mb-8 space-y-1">
          <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
            Compare Candles
          </p>
          <h2 className="font-serif text-3xl font-normal text-deep-teal sm:text-4xl">
            Similar Products To Compare
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-baby-blue bg-soft-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-baby-blue/70">
                <th className="w-36 bg-light-blue/40 p-4 align-top font-serif text-lg font-normal text-deep-teal">
                  Compare
                </th>
                {[product, ...BESTSELLERS.filter((item) => item.id !== product.id).slice(0, 3)].map(
                  (item, idx) => (
                    <td
                      key={item.id}
                      className={`p-4 align-top border-l border-baby-blue/50 ${
                        idx === 0 ? 'bg-light-blue/25' : ''
                      }`}
                    >
                      <div className="flex flex-col items-center text-center space-y-2.5">
                        <Link
                          href={`/products/${item.id}`}
                          className="relative h-24 w-24 overflow-hidden rounded-xl bg-warm-ivory"
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </Link>
                        <Link
                          href={`/products/${item.id}`}
                          className="font-serif text-base text-deep-teal hover:underline line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <Link
                          href={`/products/${item.id}`}
                          className="rounded-full bg-deep-teal px-4 py-1.5 text-xs font-medium text-soft-white hover:bg-deep-teal/90"
                        >
                          {idx === 0 ? 'Current Item' : 'View Product'}
                        </Link>
                      </div>
                    </td>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-baby-blue/50 text-xs sm:text-sm">
              <tr>
                <th className="bg-light-blue/40 p-4 font-medium text-deep-teal">
                  Price
                </th>
                {[product, ...BESTSELLERS.filter((item) => item.id !== product.id).slice(0, 3)].map(
                  (item, idx) => (
                    <td
                      key={item.id}
                      className={`p-4 text-center font-medium text-deep-teal border-l border-baby-blue/50 ${
                        idx === 0 ? 'bg-light-blue/25' : ''
                      }`}
                    >
                      {item.pricePlaceholder}
                    </td>
                  )
                )}
              </tr>
              <tr>
                <th className="bg-light-blue/40 p-4 font-medium text-deep-teal">
                  Rating
                </th>
                {[product, ...BESTSELLERS.filter((item) => item.id !== product.id).slice(0, 3)].map(
                  (item, idx) => (
                    <td
                      key={item.id}
                      className={`p-4 text-center text-soft-charcoal border-l border-baby-blue/50 ${
                        idx === 0 ? 'bg-light-blue/25' : ''
                      }`}
                    >
                      5.0 ★
                    </td>
                  )
                )}
              </tr>
              <tr>
                <th className="bg-light-blue/40 p-4 font-medium text-deep-teal">
                  Collection
                </th>
                {[product, ...BESTSELLERS.filter((item) => item.id !== product.id).slice(0, 3)].map(
                  (item, idx) => (
                    <td
                      key={item.id}
                      className={`p-4 text-center text-muted-grey border-l border-baby-blue/50 ${
                        idx === 0 ? 'bg-light-blue/25' : ''
                      }`}
                    >
                      {item.collection || 'Candles'}
                    </td>
                  )
                )}
              </tr>
              <tr>
                <th className="bg-light-blue/40 p-4 font-medium text-deep-teal">
                  Scent Notes
                </th>
                {[product, ...BESTSELLERS.filter((item) => item.id !== product.id).slice(0, 3)].map(
                  (item, idx) => (
                    <td
                      key={item.id}
                      className={`p-4 text-center text-xs text-muted-grey border-l border-baby-blue/50 ${
                        idx === 0 ? 'bg-light-blue/25' : ''
                      }`}
                    >
                      {item.scentNotes}
                    </td>
                  )
                )}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section className="mt-20 border-t border-baby-blue/70 pt-14">
        <div className="mb-10 text-center space-y-2">
          <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
            Customer Reviews
          </p>
          <h2 className="font-serif text-3xl font-normal text-deep-teal sm:text-4xl">
            What People Love
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((review) => (
            <div
              key={review.id}
              className="rounded-2xl border border-baby-blue/60 bg-warm-ivory/50 p-6 space-y-3"
            >
              <div className="flex items-center gap-1 text-deep-teal">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-deep-teal stroke-deep-teal" />
                ))}
              </div>
              <p className="font-serif text-lg text-deep-teal">&ldquo;{review.quote}&rdquo;</p>
              <p className="text-xs text-muted-grey">
                {review.author} · {review.location}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
