'use client';

import { ReactNode, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Tag,
  X,
} from 'lucide-react';
import {
  clearAdminToken,
  getAdminToken,
  verifyAdminSession,
} from '@/lib/adminApi';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { label: 'Coupons', href: '/admin/coupons', icon: Tag },
  { label: 'Categories', href: '/admin/categories', icon: FolderTree },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      router.replace('/admin/login');
      return;
    }

    verifyAdminSession()
      .then(() => setAuthorized(true))
      .catch(() => {
        clearAdminToken();
        router.replace('/admin/login');
      });
  }, [router]);

  function handleLogout() {
    clearAdminToken();
    router.replace('/admin/login');
  }

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light-blue/40">
        <p className="text-sm text-deep-teal">Verifying admin session...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-light-blue/30 text-soft-charcoal">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-baby-blue bg-soft-white p-6 md:sticky md:top-0 md:flex md:h-screen">
        <div className="space-y-8">
          <div className="space-y-2">
            <div className="relative h-11 w-28 overflow-hidden rounded-md bg-baby-blue shadow-xs">
              <Image
                src="/logo/bloomyou-logo.jpg"
                alt="BloomYou"
                fill
                sizes="112px"
                className="object-cover object-center"
              />
            </div>
            <p className="text-xs tracking-[0.18em] uppercase text-muted-grey">
              Admin Studio
            </p>
          </div>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-baby-blue text-deep-teal'
                      : 'text-soft-charcoal/80 hover:bg-light-blue'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-baby-blue bg-soft-white px-5 py-3.5 md:hidden">
          <span className="font-serif text-xl text-deep-teal">
            BloomYou Admin
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle menu"
            className="rounded-lg p-2 text-deep-teal hover:bg-light-blue"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="border-b border-baby-blue bg-soft-white px-5 py-3 space-y-1 md:hidden">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm text-deep-teal hover:bg-light-blue"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left rounded-lg px-3 py-2 text-sm text-deep-teal hover:bg-light-blue"
            >
              Logout
            </button>
          </div>
        )}

        <main className="flex-1 p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
