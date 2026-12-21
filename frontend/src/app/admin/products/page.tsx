'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import {
  AdminProduct,
  deleteAdminProduct,
  fetchAdminProducts,
  updateAdminProduct,
} from '@/lib/adminApi';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminProducts({
        search,
        category,
        status,
        page,
        limit: 10,
      });
      setProducts(res.data);
      setTotalPages(res.pagination.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, category, status, page]);

  useEffect(() => {
    let active = true;
    fetchAdminProducts({
      search,
      category,
      status,
      page,
      limit: 10,
    })
      .then((res) => {
        if (active) {
          setProducts(res.data);
          setTotalPages(res.pagination.totalPages);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load products.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, status, page]);

  async function handleToggleActive(p: AdminProduct) {
    try {
      await updateAdminProduct(p._id, { active: !p.active });
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  }

  async function handleDelete(p: AdminProduct) {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await deleteAdminProduct(p._id);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl text-deep-teal sm:text-4xl">
              Products
            </h1>
            <p className="text-sm text-muted-grey">
              Add, edit, and manage your candle catalog.
            </p>
          </div>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-deep-teal px-5 py-2.5 text-sm font-medium text-soft-white hover:bg-deep-teal/90"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-baby-blue bg-soft-white p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-grey" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, SKU..."
              className="w-full rounded-full border border-deep-teal/20 py-2 pr-4 pl-10 text-sm focus:border-deep-teal focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-full border border-deep-teal/20 px-4 py-2 text-sm text-deep-teal focus:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Scented Candles">Scented Candles</option>
            <option value="Decorative Candles">Decorative Candles</option>
            <option value="Thoughtful Gifts">Thoughtful Gifts</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-full border border-deep-teal/20 px-4 py-2 text-sm text-deep-teal focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-baby-blue bg-soft-white">
          {loading ? (
            <div className="p-8 text-center text-sm text-muted-grey">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-grey">
              No products match your filters.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-baby-blue bg-light-blue/50 text-xs uppercase tracking-wider text-deep-teal">
                <tr>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">SKU</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-baby-blue/50">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-light-blue/25">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-warm-ivory">
                          <Image
                            src={p.images?.[0] || '/images/product-1.jpg'}
                            alt={p.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <span className="font-medium text-deep-teal">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-muted-grey">{p.sku}</td>
                    <td className="px-4 py-3.5">{p.category}</td>
                    <td className="px-4 py-3.5 font-medium text-deep-teal">
                      Rs. {p.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5">{p.stock}</td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p)}
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          p.active
                            ? 'bg-baby-blue text-deep-teal'
                            : 'bg-gray-100 text-muted-grey'
                        }`}
                      >
                        {p.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/products/${p._id}/edit`}
                          aria-label={`Edit ${p.name}`}
                          className="rounded-lg p-1.5 text-deep-teal hover:bg-light-blue"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          aria-label={`Delete ${p.name}`}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-full border border-baby-blue bg-soft-white px-4 py-1.5 text-xs text-deep-teal disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-xs text-muted-grey">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-full border border-baby-blue bg-soft-white px-4 py-1.5 text-xs text-deep-teal disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
