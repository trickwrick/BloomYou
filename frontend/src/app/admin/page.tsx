'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/AdminShell';
import { AdminStats, fetchAdminStats } from '@/lib/adminApi';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminStats()
      .then((res) => setStats(res.data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load stats.')
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-serif text-3xl text-deep-teal sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-grey">
            Live overview of your BloomYou catalog.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-soft-white border border-baby-blue" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : stats ? (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { label: 'Total Products', value: stats.totalProducts },
                { label: 'Active Products', value: stats.activeProducts },
                { label: 'Inactive Products', value: stats.inactiveProducts },
                { label: 'Low-Stock (≤5)', value: stats.lowStockProducts },
                { label: 'Categories', value: stats.totalCategories },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-2xl border border-baby-blue bg-soft-white p-6 shadow-xs"
                >
                  <p className="text-xs uppercase tracking-wider text-muted-grey">
                    {card.label}
                  </p>
                  <p className="mt-2 font-serif text-4xl text-deep-teal">
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-baby-blue bg-soft-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-2xl text-deep-teal">
                  Recent Product Activity
                </h2>
                <Link
                  href="/admin/products"
                  className="text-xs font-medium uppercase tracking-wider text-deep-teal underline underline-offset-4"
                >
                  Manage Products
                </Link>
              </div>

              {stats.recentProducts.length === 0 ? (
                <p className="text-sm text-muted-grey">No products yet.</p>
              ) : (
                <div className="divide-y divide-baby-blue/60">
                  {stats.recentProducts.map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between py-3.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-deep-teal">{p.name}</p>
                        <p className="text-xs text-muted-grey">
                          {p.category} · SKU {p.sku}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-deep-teal">
                          ${p.price.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-grey">
                          Stock: {p.stock} · {p.active ? 'Active' : 'Inactive'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </AdminShell>
  );
}
