'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import {
  AdminCategory,
  createAdminCategoryApi,
  deleteAdminCategoryApi,
  fetchAdminCategories,
  updateAdminCategoryApi,
} from '@/lib/adminApi';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminCategories();
      setCategories(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminCategories()
      .then((res) => {
        if (active) setCategories(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load categories.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError('');

    try {
      if (editingId) {
        await updateAdminCategoryApi(editingId, name.trim(), description.trim());
      } else {
        await createAdminCategoryApi(name.trim(), description.trim());
      }
      setName('');
      setDescription('');
      setEditingId(null);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cat: AdminCategory) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setError('');
    try {
      await deleteAdminCategoryApi(cat._id);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  return (
    <AdminShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-serif text-3xl text-deep-teal sm:text-4xl">
            Categories
          </h1>
          <p className="text-sm text-muted-grey">
            Organize your collections and product counts.
          </p>
        </div>

        {/* Create / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-4"
        >
          <h2 className="font-serif text-xl text-deep-teal">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Category name (e.g. Scented Candles)"
              className="rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
            />
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description (optional)"
              className="rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-deep-teal px-6 py-2.5 text-sm font-medium text-soft-white hover:bg-deep-teal/90 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName('');
                  setDescription('');
                }}
                className="rounded-full border border-deep-teal/25 px-5 py-2.5 text-sm text-deep-teal"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Categories List */}
        <div className="overflow-x-auto rounded-2xl border border-baby-blue bg-soft-white">
          {loading ? (
            <div className="p-8 text-center text-sm text-muted-grey">
              Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-grey">
              No categories created yet.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-baby-blue bg-light-blue/50 text-xs uppercase tracking-wider text-deep-teal">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Slug</th>
                  <th className="px-5 py-3.5">Products</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-baby-blue/50">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-light-blue/25">
                    <td className="px-5 py-3.5 font-medium text-deep-teal">
                      {cat.name}
                    </td>
                    <td className="px-5 py-3.5 text-muted-grey">{cat.slug}</td>
                    <td className="px-5 py-3.5">{cat.productCount}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(cat._id);
                            setName(cat.name);
                            setDescription(cat.description || '');
                          }}
                          className="rounded-lg p-1.5 text-deep-teal hover:bg-light-blue"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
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
      </div>
    </AdminShell>
  );
}
