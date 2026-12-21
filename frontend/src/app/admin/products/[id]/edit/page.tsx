'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell } from '@/components/AdminShell';
import { AdminProductForm } from '@/components/AdminProductForm';
import { AdminProduct, getAdminToken } from '@/lib/adminApi';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function EditAdminProductPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getAdminToken();
    fetch(`${API_BASE_URL}/api/products/${params.id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setProduct(json.data);
        else setError(json.message || 'Product not found.');
      })
      .catch(() => setError('Failed to load product.'))
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <AdminShell>
      {loading ? (
        <p className="text-sm text-muted-grey">Loading product...</p>
      ) : error || !product ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error || 'Product not found.'}
        </p>
      ) : (
        <AdminProductForm initialProduct={product} />
      )}
    </AdminShell>
  );
}
