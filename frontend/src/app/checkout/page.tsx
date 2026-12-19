'use client';

import { FormEvent, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import { useStore } from '@/context/StoreContext';

function parseDemoPrice(priceStr: string): number {
  const match = priceStr.match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

export default function DemoCheckoutPage() {
  const { cart } = useStore();
  const [submitted, setSubmitted] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + parseDemoPrice(item.pricePlaceholder) * item.quantity,
    0
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-12 lg:px-10 lg:py-16">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-deep-teal hover:opacity-75 mb-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Shop
        </Link>

        <div className="mb-10 space-y-2">
          <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
            Demo Checkout Preview
          </p>
          <h1 className="font-serif text-4xl font-normal text-deep-teal sm:text-5xl">
            Checkout
          </h1>
          <p className="text-sm text-muted-grey">
            This is a Phase 2 UI preview. No real payment or order processing is
            enabled.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl border border-baby-blue bg-warm-ivory/50 p-12 text-center space-y-4">
            <p className="font-serif text-2xl text-deep-teal">
              Your bag is empty
            </p>
            <p className="text-sm text-muted-grey">
              Add a candle to your bag before previewing checkout.
            </p>
            <Link
              href="/shop"
              className="inline-block rounded-full bg-deep-teal px-7 py-3 text-sm font-medium text-soft-white hover:bg-deep-teal/90"
            >
              Explore Candles
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left: Demo Shipping Form */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 space-y-6 rounded-2xl border border-baby-blue/70 bg-soft-white p-6 sm:p-8"
            >
              <h2 className="font-serif text-2xl text-deep-teal">
                Shipping Details (Preview)
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Elena Vance"
                    className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="elena@example.com"
                    className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                  Address
                </label>
                <input
                  type="text"
                  required
                  placeholder="123 Pastel Lane"
                  className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Jaipur"
                    className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="302001"
                    className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-deep-teal px-6 py-3.5 text-sm font-medium tracking-wide text-soft-white transition-all hover:bg-deep-teal/90"
              >
                Preview Order Summary
              </button>

              {submitted && (
                <div
                  className="rounded-xl border border-baby-blue bg-light-blue p-4 text-xs text-deep-teal"
                  role="status"
                >
                  Demo Checkout Preview: Form validated. No real order has been
                  placed and no payment was charged.
                </div>
              )}
            </form>

            {/* Right: Order Summary */}
            <aside className="lg:col-span-5 space-y-6 rounded-2xl border border-baby-blue/70 bg-warm-ivory/50 p-6 sm:p-8 h-fit">
              <h2 className="font-serif text-2xl text-deep-teal">
                Order Summary
              </h2>

              <ul className="divide-y divide-baby-blue/60">
                {cart.map((item, idx) => (
                  <li key={`${item.productId}-${idx}`} className="flex gap-4 py-4">
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-soft-white">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-serif text-base text-deep-teal">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-grey">
                        {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-deep-teal">
                      {item.pricePlaceholder}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-baby-blue/70 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-soft-charcoal/80">
                  <span>Shipping</span>
                  <span>Calculated in Phase 3</span>
                </div>
                <div className="flex justify-between font-serif text-xl text-deep-teal pt-2">
                  <span>Subtotal (Demo)</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-grey pt-2">
                <ShieldCheck className="h-4 w-4 text-deep-teal shrink-0" />
                <span>Demo Checkout — Payment gateway not connected yet.</span>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
