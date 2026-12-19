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

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = BESTSELLERS.find((item) => item.id === id);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        <ProductDetailClient product={product} />
      </main>
      <Footer />
    </div>
  );
}
