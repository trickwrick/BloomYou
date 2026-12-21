'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { getAdminToken } from '@/lib/adminApi';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface AdminOrder {
  _id: string;
  orderNumber: string;
  phone: string;
  subtotal: number;
  status: string;
  createdAt: string;
  shippingAddress: {
    fullName: string;
    city: string;
  };
  items: Array<{ name: string; quantity: number }>;
}

const STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getAdminToken();
    fetch(`${API_BASE_URL}/api/admin/orders`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setOrders(json.data);
        else setError(json.message || 'Failed to load orders.');
      })
      .catch(() => setError('Failed to load orders.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleStatusChange(orderId: string, status: string) {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (json.success) {
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status } : o))
      );
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-deep-teal sm:text-4xl">
            Orders
          </h1>
          <p className="text-sm text-muted-grey">
            View customer orders and update fulfillment status.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-2xl border border-baby-blue bg-soft-white">
          {loading ? (
            <div className="p-8 text-center text-sm text-muted-grey">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-grey">
              No customer orders yet.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-baby-blue bg-light-blue/50 text-xs uppercase tracking-wider text-deep-teal">
                <tr>
                  <th className="px-4 py-3.5">Order</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Items</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-baby-blue/50">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-light-blue/25">
                    <td className="px-4 py-3.5 font-medium text-deep-teal">
                      #{o.orderNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-soft-charcoal">
                        {o.shippingAddress.fullName}
                      </p>
                      <p className="text-xs text-muted-grey">
                        +91 {o.phone} · {o.shippingAddress.city}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-soft-charcoal">
                      {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-deep-teal">
                      Rs. {o.subtotal.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o._id, e.target.value)}
                        className="rounded-full border border-deep-teal/20 bg-soft-white px-3 py-1 text-xs text-deep-teal focus:outline-none"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
