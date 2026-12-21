'use client';

import { AdminShell } from '@/components/AdminShell';
import { AdminProductForm } from '@/components/AdminProductForm';

export default function NewAdminProductPage() {
  return (
    <AdminShell>
      <AdminProductForm />
    </AdminShell>
  );
}
