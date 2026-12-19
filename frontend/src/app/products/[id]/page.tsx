import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { BESTSELLERS } from '@/lib/data';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export function generateStaticParams() {
  return BESTSELLERS.map((product) => ({
    id: product.id,
  }));
}

async function ProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = BESTSELLERS.find((item) => item.id === id);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="py-24 text-center text-sm text-muted-grey">Loading product...</div>}>
          <ProductContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
