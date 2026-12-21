'use client';

import { ChangeEvent, FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  AdminProduct,
  createAdminProduct,
  updateAdminProduct,
  uploadAdminImageApi,
} from '@/lib/adminApi';

interface AdminProductFormProps {
  initialProduct?: AdminProduct;
}

export function AdminProductForm({ initialProduct }: AdminProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialProduct?._id);

  const [form, setForm] = useState({
    name: initialProduct?.name || '',
    slug: initialProduct?.slug || '',
    shortDescription: initialProduct?.shortDescription || '',
    description: initialProduct?.description || '',
    price: initialProduct ? String(initialProduct.price) : '38',
    compareAtPrice: initialProduct?.compareAtPrice
      ? String(initialProduct.compareAtPrice)
      : '',
    images: initialProduct?.images?.length
      ? initialProduct.images.join(', ')
      : '/images/product-1.jpg',
    category: initialProduct?.category || 'Scented Candles',
    fragrance: initialProduct?.fragrance || '',
    availableSizes: initialProduct?.availableSizes?.length
      ? initialProduct.availableSizes.join(', ')
      : 'Standard (200g), Large (340g)',
    sku: initialProduct?.sku || '',
    stock: initialProduct ? String(initialProduct.stock) : '10',
    featured: initialProduct?.featured ?? false,
    bestseller: initialProduct?.bestseller ?? false,
    active: initialProduct?.active ?? true,
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');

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

      if (isEdit && initialProduct?._id) {
        await updateAdminProduct(initialProduct._id, payload);
      } else {
        await createAdminProduct(payload);
      }

      router.push('/admin/products');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-deep-teal hover:opacity-75"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Products
      </Link>

      <div>
        <h1 className="font-serif text-3xl text-deep-teal sm:text-4xl">
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>
        <p className="mt-1 text-sm text-muted-grey">
          {isEdit
            ? 'Update product details, pricing, and stock.'
            : 'Create a new candle listing for your BloomYou store.'}
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-baby-blue bg-soft-white p-6 sm:p-8 text-sm"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
              Name *
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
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
              className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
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
            className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
            Full Description *
          </label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
              Price (Rs.) *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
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
              className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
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
              className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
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
              className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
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
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
              Fragrance
            </label>
            <input
              value={form.fragrance}
              onChange={(e) => setForm({ ...form, fragrance: e.target.value })}
              className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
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
            className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
            Images (comma separated URLs or upload below)
          </label>
          <input
            value={form.images}
            onChange={(e) => setForm({ ...form, images: e.target.value })}
            className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5"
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
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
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
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="accent-deep-teal"
            />
            Active
          </label>
        </div>

        {formError && (
          <p className="rounded-lg bg-red-50 px-3.5 py-2 text-xs text-red-700">
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-3">
          <Link
            href="/admin/products"
            className="rounded-full border border-deep-teal/25 px-6 py-2.5 text-sm text-deep-teal"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-deep-teal px-7 py-2.5 text-sm font-medium text-soft-white disabled:opacity-60"
          >
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
