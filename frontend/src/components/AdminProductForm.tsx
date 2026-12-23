'use client';

import { ChangeEvent, FormEvent, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Upload } from 'lucide-react';
import { RichTextEditor } from '@/components/RichTextEditor';
import {
  AdminProduct,
  createAdminProduct,
  updateAdminProduct,
  uploadAdminImageApi,
} from '@/lib/adminApi';

interface AdminProductFormProps {
  initialProduct?: AdminProduct;
}

const CATEGORIES = [
  'Scented Candles',
  'Decorative Candles',
  'Thoughtful Gifts',
];

export function AdminProductForm({ initialProduct }: AdminProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialProduct?._id);

  const [mainImage, setMainImage] = useState(
    initialProduct?.images?.[0] || '/images/product-1.jpg'
  );
  const [galleryImages, setGalleryImages] = useState<[string, string, string]>([
    initialProduct?.images?.[1] || '',
    initialProduct?.images?.[2] || '',
    initialProduct?.images?.[3] || '',
  ]);

  const [form, setForm] = useState({
    name: initialProduct?.name || '',
    slug: initialProduct?.slug || '',
    shortDescription: initialProduct?.shortDescription || '',
    description: initialProduct?.description || '',
    price: initialProduct ? String(initialProduct.price) : '38',
    compareAtPrice: initialProduct?.compareAtPrice
      ? String(initialProduct.compareAtPrice)
      : '',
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
    metaTitle: '',
    metaKeywords: '',
    metaDescription: '',
  });

  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  async function compressImageToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.onload = () => {
        const img = document.createElement('img');
        img.onerror = () => reject(new Error('Invalid image file.'));
        img.onload = () => {
          const maxDim = 1000;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(String(reader.result));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleSlotUpload(
    e: ChangeEvent<HTMLInputElement>,
    slot: 'main' | 0 | 1 | 2
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot(String(slot));
    setFormError('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const res = await uploadAdminImageApi(file.name, dataUrl);
      if (slot === 'main') {
        setMainImage(res.data.url);
      } else {
        setGalleryImages((prev) => {
          const next: [string, string, string] = [...prev] as [string, string, string];
          next[slot] = res.data.url;
          return next;
        });
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingSlot(null);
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
        images: [mainImage, ...galleryImages]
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
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-grey">
            Manage Products · Dashboard &rsaquo; {isEdit ? 'Edit Product' : 'Add New Product'}
          </p>
          <h1 className="mt-1 font-serif text-3xl text-deep-teal sm:text-4xl">
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h1>
        </div>

        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 rounded-full border border-baby-blue bg-soft-white px-4 py-2 text-xs font-medium text-deep-teal hover:bg-light-blue"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Products
        </Link>
      </div>

      {formError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {formError}
        </div>
      )}

      {/* 2-Column WordPress/WooCommerce-Style Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Main Column */}
        <div className="lg:col-span-8 space-y-6 text-sm">
          {/* Card 1: Basic Info */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-4">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              {isEdit ? 'Product Information' : 'Add New'}
            </h2>

            <div>
              <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                Product Name / Title *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => {
                  const nextName = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: nextName,
                    slug: !isEdit
                      ? nextName
                          .trim()
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/(^-|-$)/g, '')
                      : prev.slug,
                  }));
                }}
                placeholder="e.g. Cloud & White Linen"
                className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5 focus:border-deep-teal focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Slug *
                </label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="cloud-linen"
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2 focus:border-deep-teal focus:outline-none"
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
                  placeholder="BY-CL-001"
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2 focus:border-deep-teal focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2 focus:border-deep-teal focus:outline-none"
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
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2 focus:border-deep-teal focus:outline-none"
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
                placeholder="Cotton blossom, bergamot, soft musk"
                className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2.5 focus:border-deep-teal focus:outline-none"
              />
            </div>
          </div>

          {/* Card 2: Description with CKEditor */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-3">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              Description *
            </h2>
            <RichTextEditor
              value={form.description}
              onChange={(html) => setForm((prev) => ({ ...prev, description: html }))}
            />
          </div>

          {/* Card 3: Other Candle Details */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-4">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              Other Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Compare At (₹)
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
                  Fragrance Notes
                </label>
                <input
                  value={form.fragrance}
                  onChange={(e) =>
                    setForm({ ...form, fragrance: e.target.value })
                  }
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Available Sizes
                </label>
                <input
                  value={form.availableSizes}
                  onChange={(e) =>
                    setForm({ ...form, availableSizes: e.target.value })
                  }
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2"
                />
              </div>
            </div>
          </div>

          {/* Card 4: SEO - Meta Tags */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-4">
            <div>
              <h2 className="font-serif text-xl text-deep-teal">
                SEO - Meta Tags
              </h2>
              <p className="text-xs text-muted-grey mt-0.5">
                Define product meta title, keywords, and description for search engines.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-deep-teal mb-1">
                Meta Title
              </label>
              <input
                maxLength={70}
                value={form.metaTitle}
                onChange={(e) =>
                  setForm({ ...form, metaTitle: e.target.value })
                }
                placeholder="Max length 70 characters"
                className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-deep-teal mb-1">
                Meta Keywords
              </label>
              <input
                maxLength={160}
                value={form.metaKeywords}
                onChange={(e) =>
                  setForm({ ...form, metaKeywords: e.target.value })
                }
                placeholder="Max length 160 characters"
                className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-deep-teal mb-1">
                Meta Description
              </label>
              <textarea
                rows={2}
                maxLength={250}
                value={form.metaDescription}
                onChange={(e) =>
                  setForm({ ...form, metaDescription: e.target.value })
                }
                placeholder="Max length 250 characters"
                className="w-full rounded-lg border border-deep-teal/20 px-3.5 py-2"
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar Column */}
        <div className="lg:col-span-4 space-y-6 text-sm">
          {/* Publish Card */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-4">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              Publish
            </h2>
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Availability
                </label>
                <select
                  value={Number(form.stock) > 0 ? 'in_stock' : 'out_of_stock'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      stock:
                        e.target.value === 'in_stock'
                          ? Number(form.stock) > 0
                            ? form.stock
                            : '10'
                          : '0',
                    })
                  }
                  className="w-full rounded-lg border border-deep-teal/20 px-3 py-2 text-xs text-deep-teal"
                >
                  <option value="in_stock">In Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) =>
                    setForm({ ...form, active: e.target.checked })
                  }
                  className="accent-deep-teal"
                />
                <span>Active (Visible in Store)</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                  className="accent-deep-teal"
                />
                <span>Featured Product</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.bestseller}
                  onChange={(e) =>
                    setForm({ ...form, bestseller: e.target.checked })
                  }
                  className="accent-deep-teal"
                />
                <span>Bestseller</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-deep-teal px-6 py-3 text-sm font-medium text-soft-white transition-colors hover:bg-deep-teal/90 disabled:opacity-60"
            >
              {saving ? 'Publishing...' : isEdit ? 'Update Product' : 'Publish'}
            </button>
          </div>

          {/* Categories Card */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-3">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              Categories *
            </h2>
            <div className="space-y-2">
              {CATEGORIES.map((cat) => (
                <label key={cat} className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="category"
                    checked={form.category === cat}
                    onChange={() => setForm({ ...form, category: cat })}
                    className="accent-deep-teal"
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
            <Link
              href="/admin/categories"
              className="inline-block pt-1 text-xs font-medium text-deep-teal underline underline-offset-4"
            >
              + Add New Category
            </Link>
          </div>

          {/* Featured Image Card */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-3">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              Main Image *
            </h2>
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-warm-ivory border border-baby-blue/60">
              <Image
                src={mainImage || '/images/product-1.jpg'}
                alt="Main preview"
                fill
                sizes="320px"
                className="object-cover"
              />
            </div>
            <input
              value={mainImage}
              onChange={(e) => setMainImage(e.target.value)}
              placeholder="Main image URL"
              className="w-full rounded-lg border border-deep-teal/20 px-3 py-1.5 text-xs"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-deep-teal underline underline-offset-4">
              <Upload className="h-3.5 w-3.5" />
              {uploadingSlot === 'main' ? 'Uploading...' : 'Upload Main Image'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => handleSlotUpload(e, 'main')}
                className="hidden"
              />
            </label>
          </div>

          {/* Product Gallery Card (3 Slots) */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-4">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              Product Gallery (3 Images)
            </h2>
            {([0, 1, 2] as const).map((slot) => (
              <div
                key={slot}
                className="flex items-center gap-3 rounded-xl border border-baby-blue/60 bg-light-blue/25 p-2.5"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-warm-ivory">
                  {galleryImages[slot] ? (
                    <Image
                      src={galleryImages[slot]}
                      alt={`Gallery ${slot + 1}`}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-[10px] text-muted-grey">
                      #{slot + 1}
                    </span>
                  )}
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  <input
                    value={galleryImages[slot]}
                    onChange={(e) =>
                      setGalleryImages((prev) => {
                        const next: [string, string, string] = [...prev] as [
                          string,
                          string,
                          string,
                        ];
                        next[slot] = e.target.value;
                        return next;
                      })
                    }
                    placeholder={`Gallery image ${slot + 1} URL`}
                    className="w-full rounded border border-deep-teal/20 bg-soft-white px-2.5 py-1 text-xs"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-deep-teal underline">
                    <Upload className="h-3 w-3" />
                    {uploadingSlot === String(slot) ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => handleSlotUpload(e, slot)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
