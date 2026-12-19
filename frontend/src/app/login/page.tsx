'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Smartphone } from 'lucide-react';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import { sendOtpApi, setCustomerSession, verifyOtpApi } from '@/lib/customerApi';

export default function CustomerLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  async function handleSendOtp(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');
    try {
      const res = await sendOtpApi(phone);
      setStep('otp');
      setInfo(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await verifyOtpApi(phone, otp);
      setCustomerSession(res.data.token, res.data.user);
      router.replace('/orders');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />
      <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-light-blue/60 to-soft-white px-6 py-16">
        <div className="w-full max-w-md rounded-2xl border border-baby-blue bg-soft-white p-8 shadow-xs space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-baby-blue text-deep-teal">
              <Smartphone className="h-5 w-5" />
            </div>
            <h1 className="font-serif text-3xl text-deep-teal">
              Sign In with Mobile
            </h1>
            <p className="text-xs text-muted-grey">
              Quick OTP verification to view your orders &amp; checkout.
            </p>
          </div>

          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                />
              </div>
              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-deep-teal px-6 py-3 text-sm font-medium text-soft-white hover:bg-deep-teal/90 disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {info && (
                <p className="rounded-lg bg-light-blue px-3 py-2 text-xs text-deep-teal">
                  {info}
                </p>
              )}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                  Enter 6-Digit OTP
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm tracking-widest focus:border-deep-teal focus:outline-none"
                />
              </div>
              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-deep-teal px-6 py-3 text-sm font-medium text-soft-white hover:bg-deep-teal/90 disabled:opacity-60"
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
