'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { adminLoginApi, setAdminToken } from '@/lib/adminApi';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await adminLoginApi(email, password);
      setAdminToken(res.data.token);
      router.replace('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-light-blue via-baby-blue/40 to-soft-white px-6">
      <div className="w-full max-w-md rounded-2xl border border-baby-blue bg-soft-white p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-baby-blue text-deep-teal">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-serif text-3xl text-deep-teal">BloomYou Admin</h1>
          <p className="text-xs tracking-wide text-muted-grey">
            Sign in to manage products and categories
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bloomyou.example"
              className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3.5 py-2 text-xs text-red-700" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-deep-teal px-6 py-3 text-sm font-medium text-soft-white transition-colors hover:bg-deep-teal/90 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
