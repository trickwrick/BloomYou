'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Plus, Tag, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { getAdminToken } from '@/lib/adminApi';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface AdminCoupon {
  _id: string;
  code: string;
  discountAmount: number;
  minOrderAmount: number;
  active: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [code, setCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState('100');
  const [minOrderAmount, setMinOrderAmount] = useState('2500');
  const [saving, setSaving] = useState(false);

  async function loadCoupons() {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE_URL}/api/admin/coupons`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const json = await res.json();
    if (json.success) setCoupons(json.data);
    else setError(json.message || 'Failed to load coupons.');
  }

  useEffect(() => {
    let active = true;
    const token = getAdminToken();
    fetch(`${API_BASE_URL}/api/admin/coupons`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        if (json.success) setCoupons(json.data);
        else setError(json.message || 'Failed to load coupons.');
      })
      .catch(() => {
        if (active) setError('Failed to load coupons.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const token = getAdminToken();
      const res = await fetch(`${API_BASE_URL}/api/admin/coupons`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discountAmount: Number(discountAmount),
          minOrderAmount: Number(minOrderAmount),
          active: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to create coupon.');
      setCode('');
      await loadCoupons();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create coupon.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(c: AdminCoupon) {
    const token = getAdminToken();
    await fetch(`${API_BASE_URL}/api/admin/coupons/${c._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ active: !c.active }),
    });
    await loadCoupons();
  }

  async function handleDelete(c: AdminCoupon) {
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
    const token = getAdminToken();
    await fetch(`${API_BASE_URL}/api/admin/coupons/${c._id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    await loadCoupons();
  }

  return (
    <AdminShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-serif text-3xl text-deep-teal sm:text-4xl">
            Coupons
          </h1>
          <p className="text-sm text-muted-grey">
            Create discount coupons (e.g. BLOOM100: ₹100 off on ₹2500+).
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-4"
        >
          <h2 className="font-serif text-xl text-deep-teal flex items-center gap-2">
            <Tag className="h-4 w-4" />
            Create Coupon
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                Coupon Code *
              </label>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Code (e.g. BLOOM100)"
                className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm uppercase focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                Discount Amount (₹) *
              </label>
              <input
                type="number"
                required
                min="1"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                placeholder="Discount (₹)"
                className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                Min Order Price (₹) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                placeholder="Min Order (₹)"
                className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-deep-teal px-6 py-2.5 text-sm font-medium text-soft-white hover:bg-deep-teal/90 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Creating...' : 'Create Coupon'}
          </button>
        </form>

        {error && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
        )}

        <div className="overflow-x-auto rounded-2xl border border-baby-blue bg-soft-white">
          {loading ? (
            <p className="p-8 text-center text-sm text-muted-grey">Loading...</p>
          ) : coupons.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-grey">
              No coupons yet. Create one above!
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-baby-blue bg-light-blue/50 text-xs uppercase tracking-wider text-deep-teal">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Discount</th>
                  <th className="px-5 py-3.5">Min Order</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-baby-blue/50">
                {coupons.map((c) => (
                  <tr key={c._id}>
                    <td className="px-5 py-3.5 font-medium text-deep-teal">
                      {c.code}
                    </td>
                    <td className="px-5 py-3.5">₹{c.discountAmount}</td>
                    <td className="px-5 py-3.5">₹{c.minOrderAmount}</td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggle(c)}
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          c.active
                            ? 'bg-baby-blue text-deep-teal'
                            : 'bg-gray-100 text-muted-grey'
                        }`}
                      >
                        {c.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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
