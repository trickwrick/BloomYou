'use client';

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Search, Trash2, Edit2, X } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import {
  AdminProduct,
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminProducts,
  updateAdminProduct,
  uploadAdminImageApi,
} from '@/lib/adminApi';

const EMPTY_FORM = {
  name: '',
  slug: '',
  shortDescription: '',
  description: '',
  price: '38',
  compareAtPrice: '',
  images: '/images/product-1.jpg',
  category: 'Scented Candles',
  fragrance: '',
  availableSizes: 'Standard (200g), Large (340g)',
  sku: '',
  stock: '10',
  featured: false,
  bestseller: false,
  active: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');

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

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(p: AdminProduct) {
    setEditingId(p._id);
    setForm({
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      description: p.description,
      price: String(p.price),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
      images: (p.images || []).join(', '),
      category: p.category,
      fragrance: p.fragrance || '',
      availableSizes: (p.availableSizes || []).join(', '),
      sku: p.sku,
      stock: String(p.stock),
      featured: p.featured,
      bestseller: p.bestseller,
      active: p.active,
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });
      const res = await uploadAdminImageApi(file.name, dataUrl);
      const current = form.images
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      setForm((prev) => ({
        ...prev,
        images: [res.data.url, ...current].join(', '),
      }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError('');

    try {
      const payload: Partial<AdminProduct> = {
        name: form.name.trim(),
        slug: form.slug.trim().toLowerCase(),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice
          ? Number(form.compareAtPrice)
          : undefined,
        images: form.images
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        category: form.category.trim(),
        fragrance: form.fragrance.trim(),
        availableSizes: form.availableSizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        sku: form.sku.trim(),
        stock: Number(form.stock),
        featured: form.featured,
        bestseller: form.bestseller,
        active: form.active,
      };

      if (editingId) {
        await updateAdminProduct(editingId, payload);
      } else {
        await createAdminProduct(payload);
      }

      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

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
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-deep-teal px-5 py-2.5 text-sm font-medium text-soft-white hover:bg-deep-teal/90"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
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
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="rounded-lg p-1.5 text-deep-teal hover:bg-light-blue"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-teal/35 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-soft-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between border-b border-baby-blue pb-3">
              <h2 className="font-serif text-2xl text-deep-teal">
                {editingId ? 'Edit Product' : 'Add Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-deep-teal hover:bg-light-blue"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                    Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                    Slug *
                  </label>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Short Description *
                </label>
                <input
                  required
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm({ ...form, shortDescription: e.target.value })
                  }
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Full Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                    Price *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                    Compare At
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.compareAtPrice}
                    onChange={(e) =>
                      setForm({ ...form, compareAtPrice: e.target.value })
                    }
                    className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                    SKU *
                  </label>
                  <input
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                    Category *
                  </label>
                  <input
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                    Fragrance
                  </label>
                  <input
                    value={form.fragrance}
                    onChange={(e) =>
                      setForm({ ...form, fragrance: e.target.value })
                    }
                    className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Available Sizes (comma separated)
                </label>
                <input
                  value={form.availableSizes}
                  onChange={(e) =>
                    setForm({ ...form, availableSizes: e.target.value })
                  }
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Images (comma separated URLs or upload below)
                </label>
                <input
                  value={form.images}
                  onChange={(e) => setForm({ ...form, images: e.target.value })}
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  className="mt-2 block text-xs text-muted-grey"
                />
                {uploading && (
                  <p className="mt-1 text-xs text-deep-teal">Uploading image...</p>
                )}
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="accent-deep-teal"
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.bestseller}
                    onChange={(e) =>
                      setForm({ ...form, bestseller: e.target.checked })
                    }
                    className="accent-deep-teal"
                  />
                  Bestseller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) =>
                      setForm({ ...form, active: e.target.checked })
                    }
                    className="accent-deep-teal"
                  />
                  Active
                </label>
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-deep-teal/25 px-5 py-2 text-sm text-deep-teal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-deep-teal px-6 py-2 text-sm font-medium text-soft-white disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
