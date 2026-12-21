'use client';

import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bold,
  Eraser,
  Italic,
  Link2,
  List,
  ListOrdered,
  Underline,
  Upload,
} from 'lucide-react';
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
    metaTitle: '',
    metaKeywords: '',
    metaDescription: '',
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const editorRef = useRef<HTMLDivElement>(null);

  function execFormat(command: string, value?: string) {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setForm((prev) => ({
        ...prev,
        description: editorRef.current?.innerHTML || '',
      }));
    }
  }

  const imageList = form.images
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const featuredImage = imageList[0] || '/images/product-1.jpg';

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
      setForm((prev) => ({
        ...prev,
        images: [res.data.url, ...imageList].join(', '),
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
        images: imageList,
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
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                  Price (Rs.) *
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

          {/* Card 2: Description with Rich Text Toolbar */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-3">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              Description *
            </h2>
            <div className="overflow-hidden rounded-xl border border-deep-teal/20">
              {/* Editor Toolbar */}
              <div className="flex flex-wrap items-center gap-1 border-b border-baby-blue bg-light-blue/50 px-3 py-2">
                <button
                  type="button"
                  onClick={() => execFormat('bold')}
                  title="Bold"
                  className="rounded p-1.5 text-deep-teal hover:bg-baby-blue"
                >
                  <Bold className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('italic')}
                  title="Italic"
                  className="rounded p-1.5 text-deep-teal hover:bg-baby-blue"
                >
                  <Italic className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('underline')}
                  title="Underline"
                  className="rounded p-1.5 text-deep-teal hover:bg-baby-blue"
                >
                  <Underline className="h-4 w-4" />
                </button>
                <span className="mx-1 h-4 w-px bg-baby-blue" />
                <button
                  type="button"
                  onClick={() => execFormat('insertUnorderedList')}
                  title="Bullet List"
                  className="rounded p-1.5 text-deep-teal hover:bg-baby-blue"
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('insertOrderedList')}
                  title="Numbered List"
                  className="rounded p-1.5 text-deep-teal hover:bg-baby-blue"
                >
                  <ListOrdered className="h-4 w-4" />
                </button>
                <span className="mx-1 h-4 w-px bg-baby-blue" />
                <button
                  type="button"
                  onClick={() => {
                    const url = window.prompt('Enter URL:');
                    if (url) execFormat('createLink', url);
                  }}
                  title="Insert Link"
                  className="rounded p-1.5 text-deep-teal hover:bg-baby-blue"
                >
                  <Link2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat('removeFormat')}
                  title="Clear Formatting"
                  className="rounded p-1.5 text-deep-teal hover:bg-baby-blue"
                >
                  <Eraser className="h-4 w-4" />
                </button>
              </div>

              {/* Editable Area */}
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={(e) =>
                  setForm({
                    ...form,
                    description: e.currentTarget.innerHTML,
                  })
                }
                dangerouslySetInnerHTML={{ __html: form.description }}
                className="min-h-40 px-4 py-3 text-sm text-soft-charcoal focus:outline-none"
              />
            </div>
          </div>

          {/* Card 3: Other Candle Details */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-4">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              Other Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium uppercase text-deep-teal mb-1">
                  Compare At (Rs.)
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
              Featured Image
            </h2>
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-warm-ivory border border-baby-blue/60">
              <Image
                src={featuredImage}
                alt="Featured preview"
                fill
                sizes="320px"
                className="object-cover"
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-deep-teal underline underline-offset-4">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Uploading...' : 'Set / Upload Product Image'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Product Gallery Card */}
          <div className="rounded-2xl border border-baby-blue bg-soft-white p-6 space-y-3">
            <h2 className="font-serif text-xl text-deep-teal border-b border-baby-blue/60 pb-2.5">
              Product Gallery
            </h2>
            <textarea
              rows={3}
              value={form.images}
              onChange={(e) => setForm({ ...form, images: e.target.value })}
              placeholder="Comma-separated image URLs"
              className="w-full rounded-lg border border-deep-teal/20 px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
