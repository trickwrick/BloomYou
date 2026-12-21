'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Package } from 'lucide-react';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import {
  clearCustomerSession,
  fetchMyOrdersApi,
  getCustomerToken,
  getCustomerUser,
  OrderRecord,
} from '@/lib/customerApi';

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = getCustomerUser();

  useEffect(() => {
    if (!getCustomerToken()) {
      router.replace('/login');
      return;
    }

    fetchMyOrdersApi()
      .then((res) => setOrders(res.data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load orders.')
      )
      .finally(() => setLoading(false));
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
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl text-deep-teal">My Orders</h1>
            {user && (
              <p className="text-sm text-muted-grey mt-1">
                Signed in as +91 {user.phone}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-deep-teal/25 px-5 py-2 text-xs font-medium text-deep-teal hover:bg-light-blue"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-muted-grey">Loading your orders...</p>
        ) : error ? (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-baby-blue bg-warm-ivory/50 p-12 text-center space-y-4">
            <Package className="mx-auto h-8 w-8 text-deep-teal stroke-[1.3]" />
            <p className="font-serif text-2xl text-deep-teal">No orders yet</p>
            <Link
              href="/shop"
              className="inline-block rounded-full bg-deep-teal px-7 py-3 text-sm font-medium text-soft-white"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-baby-blue/60 pb-3">
                  <div>
                    <p className="font-medium text-deep-teal">
                      Order #{order.orderNumber}
                    </p>
                    <p className="text-xs text-muted-grey">
                      {new Date(order.createdAt).toLocaleDateString()} ·{' '}
                      {order.paymentMethod}
                    </p>
                  </div>
                  <span className="rounded-full bg-baby-blue px-3.5 py-1 text-xs font-medium text-deep-teal">
                    {order.status}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-soft-charcoal">
                        {item.quantity} × {item.name} ({item.size})
                      </span>
                      <span className="font-medium text-deep-teal">
                        Rs. {(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between border-t border-baby-blue/60 pt-3 font-serif text-lg text-deep-teal">
                  <span>Total</span>
                  <span>Rs. {order.subtotal.toFixed(2)}</span>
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
