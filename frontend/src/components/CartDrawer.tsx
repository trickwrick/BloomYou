'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

function parseDemoPrice(priceStr: string): number {
  const match = priceStr.match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

export function CartDrawer() {
  const {
    cart,
    cartCount,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
  } = useStore();
  const [checkoutNotice, setCheckoutNotice] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + parseDemoPrice(item.pricePlaceholder) * item.quantity,
    0
  );

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-deep-teal/30 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-soft-white shadow-2xl"
            aria-label="Shopping Bag"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-baby-blue/70 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-deep-teal stroke-[1.5]" />
                <h2 className="font-serif text-2xl font-normal text-deep-teal">
                  Your Bag ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="flex h-9 w-9 items-center justify-center rounded-full text-deep-teal transition-colors hover:bg-light-blue"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center space-y-4 py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-light-blue text-deep-teal">
                    <ShoppingBag className="h-7 w-7 stroke-[1.3]" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-serif text-2xl text-deep-teal">
                      Your bag is empty
                    </p>
                    <p className="text-sm text-muted-grey max-w-xs">
                      Explore our scented and decorative candles to bring calm
                      warmth into your space.
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="rounded-full bg-deep-teal px-7 py-3 text-sm font-medium tracking-wide text-soft-white transition-colors hover:bg-deep-teal/90"
                  >
                    Continue Shopping
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-baby-blue/60">
                  {cart.map((item, index) => (
                    <li
                      key={`${item.productId}-${item.size}-${item.giftPackaging}-${index}`}
                      className="flex gap-4 py-5 first:pt-0"
                    >
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-warm-ivory">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover object-center"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/products/${item.productId}`}
                              onClick={closeCart}
                              className="font-serif text-lg text-deep-teal hover:underline"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-muted-grey mt-0.5">
                              {item.size} · {item.giftPackaging}
                            </p>
                            {item.giftNote && (
                              <p className="text-xs text-deep-teal/80 italic mt-1">
                                Note: &ldquo;{item.giftNote}&rdquo;
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(index)}
                            aria-label={`Remove ${item.name}`}
                            className="text-muted-grey hover:text-red-600 transition-colors p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-deep-teal/20">
                            <button
                              type="button"
                              onClick={() => updateQuantity(index, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="px-2.5 py-1 text-deep-teal hover:bg-light-blue rounded-l-full"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-medium text-deep-teal">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(index, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="px-2.5 py-1 text-deep-teal hover:bg-light-blue rounded-r-full"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-sm font-medium text-deep-teal">
                            {item.pricePlaceholder}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-baby-blue/70 bg-warm-ivory/40 px-6 py-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-soft-charcoal">
                    Subtotal (Demo)
                  </span>
                  <span className="font-serif text-2xl text-deep-teal">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setCheckoutNotice(true)}
                    className="w-full rounded-full bg-deep-teal px-6 py-3.5 text-sm font-medium tracking-wide text-soft-white transition-all hover:bg-deep-teal/90"
                  >
                    Demo Checkout
                  </button>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="w-full rounded-full border border-deep-teal/25 bg-soft-white px-6 py-3 text-sm font-medium text-deep-teal transition-colors hover:bg-light-blue"
                  >
                    Continue Shopping
                  </button>
                </div>

                {checkoutNotice && (
                  <p className="text-xs text-deep-teal bg-light-blue px-3.5 py-2.5 rounded-lg border border-baby-blue">
                    Demo Checkout Preview: Payment gateway &amp; real order
                    processing are not enabled yet.
                  </p>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
