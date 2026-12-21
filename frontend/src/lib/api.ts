import { ContactPayload, ProductItem } from '@/types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface BackendProduct {
  _id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  category: string;
  availableSizes?: string[];
  stock?: number;
  sku: string;
}

function mapBackendProduct(item: BackendProduct): ProductItem {
  return {
    id: item.slug,
    name: item.name,
    scentNotes: item.shortDescription,
    pricePlaceholder: `Rs. ${item.price.toFixed(2)} (Demo)`,
    compareAtPlaceholder: item.compareAtPrice
      ? `Rs. ${item.compareAtPrice.toFixed(2)}`
      : undefined,
    image: item.images?.[0] || '/images/product-1.jpg',
    gallery: item.images,
    sku: `${item.sku} (Demo)`,
    collection: item.category,
    description: item.description,
    availableSizes: item.availableSizes,
    stock: item.stock,
    isDemo: true,
  };
}

export async function fetchProducts(params?: {
  category?: string;
  search?: string;
  sort?: string;
}): Promise<ProductItem[]> {
  const qs = new URLSearchParams();
  if (params?.category && params.category !== 'All') {
    qs.set('category', params.category);
  }
  if (params?.search) {
    qs.set('search', params.search);
  }
  if (params?.sort) {
    qs.set('sort', params.sort);
  }

  const query = qs.toString();
  const res = await fetch(
    `${API_BASE_URL}/api/products${query ? `?${query}` : ''}`,
    { cache: 'no-store' }
  );

  if (!res.ok) {
    throw new Error('Failed to load products from the server.');
  }

  const json = (await res.json()) as { data: BackendProduct[] };
  return (json.data || []).map(mapBackendProduct);
}

export async function fetchFeaturedProducts(): Promise<ProductItem[]> {
  const res = await fetch(`${API_BASE_URL}/api/products/featured`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Failed to load featured products.');
  }

  const json = (await res.json()) as { data: BackendProduct[] };
  return (json.data || []).map(mapBackendProduct);
}

export async function fetchProductByIdOrSlug(
  idOrSlug: string
): Promise<ProductItem | null> {
  const res = await fetch(
    `${API_BASE_URL}/api/products/${encodeURIComponent(idOrSlug)}`,
    { cache: 'no-store' }
  );

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new Error('Failed to load product details.');
  }

  const json = (await res.json()) as { data: BackendProduct };
  return mapBackendProduct(json.data);
}

export async function submitContact(payload: ContactPayload): Promise<{
  success: boolean;
  message: string;
}> {
  const response = await fetch(`${API_BASE_URL}/api/contact`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Unable to submit request.');
  }

  return data;
}
