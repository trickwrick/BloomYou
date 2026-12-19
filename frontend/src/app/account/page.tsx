'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
  Heart,
  LogOut,
  Mail,
  Package,
  ShoppingBag,
  Sparkles,
  User,
} from 'lucide-react';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import {
  clearCustomerSession,
  getCustomerToken,
  getCustomerUser,
} from '@/lib/customerApi';
import { useStore } from '@/context/StoreContext';

export default function AccountPage() {
  const router = useRouter();
  const { cartCount, wishlist, openCart } = useStore();
  const user = getCustomerUser();

  useEffect(() => {
    if (!getCustomerToken()) {
      router.replace('/login');
    }
  }, [router]);

  function handleLogout() {
    clearCustomerSession();
    router.replace('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 lg:px-10">
        {/* Top Profile Header Card */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-baby-blue bg-gradient-to-r from-light-blue/80 to-baby-blue/40 p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-deep-teal text-soft-white">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-3xl text-deep-teal">
                {user?.name || 'BloomYou Member'}
              </h1>
              <p className="text-sm text-soft-charcoal/80">
                {user?.phone ? `+91 ${user.phone}` : 'Verified Mobile Account'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-deep-teal/25 bg-soft-white px-5 py-2.5 text-xs font-medium text-deep-teal transition-colors hover:bg-light-blue"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* Account Options Grid (Flipkart / Amazon style) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/orders"
            className="group flex items-center justify-between rounded-2xl border border-baby-blue bg-soft-white p-6 transition-all hover:border-deep-teal/40 hover:shadow-xs"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-light-blue text-deep-teal">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-deep-teal">My Orders</h2>
                <p className="text-xs text-muted-grey">
                  Track &amp; view order history
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-grey transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            href="/wishlist"
            className="group flex items-center justify-between rounded-2xl border border-baby-blue bg-soft-white p-6 transition-all hover:border-deep-teal/40 hover:shadow-xs"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-light-blue text-deep-teal">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-deep-teal">
                  Wishlist ({wishlist.length})
                </h2>
                <p className="text-xs text-muted-grey">Your saved candles</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-grey transition-transform group-hover:translate-x-1" />
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="group flex items-center justify-between rounded-2xl border border-baby-blue bg-soft-white p-6 text-left transition-all hover:border-deep-teal/40 hover:shadow-xs"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-light-blue text-deep-teal">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-deep-teal">
                  Shopping Bag ({cartCount})
                </h2>
                <p className="text-xs text-muted-grey">
                  Review items &amp; checkout
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-grey transition-transform group-hover:translate-x-1" />
          </button>

          <Link
            href="/shop"
            className="group flex items-center justify-between rounded-2xl border border-baby-blue bg-soft-white p-6 transition-all hover:border-deep-teal/40 hover:shadow-xs"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-light-blue text-deep-teal">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-deep-teal">
                  Shop Candles
                </h2>
                <p className="text-xs text-muted-grey">
                  Explore all collections
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-grey transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            href="/#newsletter"
            className="group flex items-center justify-between rounded-2xl border border-baby-blue bg-soft-white p-6 transition-all hover:border-deep-teal/40 hover:shadow-xs"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-light-blue text-deep-teal">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-deep-teal">
                  Contact Support
                </h2>
                <p className="text-xs text-muted-grey">
                  Questions &amp; gifting help
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-grey transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
