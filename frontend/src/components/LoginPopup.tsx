'use client';

import { FormEvent, useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  getCustomerToken,
  sendOtpApi,
  setCustomerSession,
  verifyOtpApi,
} from '@/lib/customerApi';

export function LoginPopup() {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (getCustomerToken()) return;
    if (sessionStorage.getItem('bloomyou_login_popup_dismissed')) return;

    const timer = setTimeout(() => setOpen(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  function handleClose() {
    sessionStorage.setItem('bloomyou_login_popup_dismissed', '1');
    setOpen(false);
  }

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
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-deep-teal/45 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25 }}
            className="relative grid w-full max-w-2xl grid-cols-1 overflow-hidden rounded-2xl bg-soft-white shadow-2xl md:grid-cols-12"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close login popup"
              className="absolute top-3.5 right-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-full text-deep-teal hover:bg-light-blue"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Left Brand Panel */}
            <div className="flex flex-col justify-between bg-deep-teal p-7 text-soft-white md:col-span-5">
              <div className="space-y-3">
                <h2 className="font-serif text-3xl font-normal">Login</h2>
                <p className="text-xs leading-relaxed text-baby-blue/90">
                  Get access to your Orders, Wishlist and curated candle
                  recommendations.
                </p>
              </div>
              <div className="mt-8 relative h-12 w-28 overflow-hidden rounded-md bg-baby-blue">
                <Image
                  src="/logo/bloomyou-logo.jpg"
                  alt="BloomYou"
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Right OTP Form Panel */}
            <div className="p-7 md:col-span-7 flex flex-col justify-center space-y-5">
              <div>
                <h3 className="font-serif text-2xl text-deep-teal">
                  Log in for the best experience
                </h3>
                <p className="mt-1 text-xs text-muted-grey">
                  Enter your mobile number to continue
                </p>
              </div>

              {step === 'phone' ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="flex items-center rounded-xl border border-deep-teal/25 px-3.5 py-2.5 focus-within:border-deep-teal">
                    <span className="mr-2.5 border-r border-baby-blue pr-2.5 text-sm font-medium text-deep-teal">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone Number"
                      className="w-full text-sm text-soft-charcoal placeholder:text-muted-grey focus:outline-none"
                    />
                  </div>
                  {error && (
                    <p className="text-xs text-red-600">{error}</p>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full bg-deep-teal px-6 py-3 text-sm font-medium text-soft-white hover:bg-deep-teal/90 disabled:opacity-60"
                  >
                    {loading ? 'Sending OTP...' : 'Continue'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  {info && (
                    <p className="rounded-lg bg-light-blue px-3 py-2 text-xs text-deep-teal">
                      {info}
                    </p>
                  )}
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP (123456)"
                    className="w-full rounded-xl border border-deep-teal/25 px-4 py-2.5 text-sm tracking-widest focus:border-deep-teal focus:outline-none"
                  />
                  {error && (
                    <p className="text-xs text-red-600">{error}</p>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full bg-deep-teal px-6 py-3 text-sm font-medium text-soft-white hover:bg-deep-teal/90 disabled:opacity-60"
                  >
                    {loading ? 'Verifying...' : 'Verify & Login'}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
