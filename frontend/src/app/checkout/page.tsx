'use client';

import { FormEvent, useEffect, useState, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowLeft, CheckCircle2, ShieldCheck, Smartphone } from 'lucide-react';
import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { Navbar } from '@/sections/Navbar';
import { Footer } from '@/sections/Footer';
import { useStore } from '@/context/StoreContext';
import {
  createOrderApi,
  fetchAvailableCouponsApi,
  getCustomerToken,
  getCustomerUser,
  sendOtpApi,
  setCustomerSession,
  validateCouponApi,
  verifyOtpApi,
} from '@/lib/customerApi';

function parseDemoPrice(priceStr: string): number {
  const match = priceStr.match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart } = useStore();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [customerPhone, setCustomerPhone] = useState<string | null>(
    () => getCustomerUser()?.phone || null
  );
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [checkoutStep, setCheckoutStep] = useState<'shipping' | 'payment'>('shipping');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'COD'>('UPI');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState<
    Array<{ code: string; discountAmount: number; minOrderAmount: number }>
  >([]);

  useEffect(() => {
    fetchAvailableCouponsApi().then(setAvailableCoupons).catch(() => {});
  }, []);
  const [confirmUpiModal, setConfirmUpiModal] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const itemsSubtotal = cart.reduce(
    (sum, item) => sum + parseDemoPrice(item.pricePlaceholder) * item.quantity,
    0
  );
  const shippingCharge = itemsSubtotal > 0 && itemsSubtotal < 1000 ? 70 : 0;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalPayable = Math.max(0, itemsSubtotal + shippingCharge - discountAmount);

  const upiId = process.env.NEXT_PUBLIC_UPI_ID || '8118890351-3@ybl';
  const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('BloomYou')}&am=${totalPayable.toFixed(2)}&cu=INR`;

  async function handleApplyCoupon() {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      const res = await validateCouponApi(couponInput.trim(), itemsSubtotal);
      setAppliedCoupon({
        code: res.data.code,
        discountAmount: res.data.discountAmount,
      });
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon.');
    } finally {
      setCouponLoading(false);
    }
  }

  async function handleSendOtp() {
    setOtpLoading(true);
    setError('');
    setOtpMessage('');
    try {
      const res = await sendOtpApi(phoneInput);
      setOtpSent(true);
      setOtpMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleVerifyOtp() {
    setOtpLoading(true);
    setError('');
    try {
      const res = await verifyOtpApi(phoneInput, otpInput, fullName);
      setCustomerSession(res.data.token, res.data.user);
      setCustomerPhone(res.data.user.phone);
      setOtpMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP.');
    } finally {
      setOtpLoading(false);
    }
  }

  function handleContinueToPayment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!getCustomerToken()) {
      setError('Please verify your mobile number with OTP before continuing.');
      return;
    }
    setError('');
    setCheckoutStep('payment');
  }

  async function submitOrder() {
    if (!getCustomerToken()) {
      setError('Please verify your mobile number with OTP before placing the order.');
      return;
    }

    setPlacing(true);
    setError('');

    try {
      await createOrderApi({
        paymentMethod,
        couponCode: appliedCoupon?.code,
        discountAmount,
        shippingAddress: {
          fullName: fullName.trim(),
          email: email.trim() || undefined,
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
        },
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          image: item.image,
          price: parseDemoPrice(item.pricePlaceholder),
          size: item.size,
          giftPackaging: item.giftPackaging,
          giftNote: item.giftNote,
          quantity: item.quantity,
        })),
      });

      clearCart();
      router.replace('/orders');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setPlacing(false);
      setConfirmUpiModal(false);
    }
  }

  async function handlePlaceOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (paymentMethod === 'UPI') {
      setConfirmUpiModal(true);
      return;
    }
    await submitOrder();
  }

  return (
    <div className="flex min-h-screen flex-col bg-soft-white">
      <AnnouncementBar />
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-12 lg:px-10 lg:py-16">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-deep-teal hover:opacity-75 mb-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Shop
        </Link>

        <div className="mb-10 space-y-2">
          <p className="text-xs tracking-[0.2em] uppercase text-muted-grey">
            BloomYou Checkout
          </p>
          <h1 className="font-serif text-4xl font-normal text-deep-teal sm:text-5xl">
            Checkout
          </h1>
        </div>

        {!mounted ? (
          <div className="rounded-2xl border border-baby-blue bg-warm-ivory/50 p-12 text-center">
            <p className="text-sm text-muted-grey">Loading checkout...</p>
          </div>
        ) : cart.length === 0 ? (
          <div className="rounded-2xl border border-baby-blue bg-warm-ivory/50 p-12 text-center space-y-4">
            <p className="font-serif text-2xl text-deep-teal">
              Your bag is empty
            </p>
            <Link
              href="/shop"
              className="inline-block rounded-full bg-deep-teal px-7 py-3 text-sm font-medium text-soft-white hover:bg-deep-teal/90"
            >
              Explore Candles
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left: Mobile OTP + Shipping */}
            <div className="lg:col-span-7 space-y-6">
              {/* Step 1: Mobile OTP */}
              <div className="rounded-2xl border border-baby-blue/70 bg-soft-white p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-deep-teal flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    1. Mobile Verification
                  </h2>
                  {customerPhone && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-baby-blue px-3 py-1 text-xs font-medium text-deep-teal">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified (+91 {customerPhone})
                    </span>
                  )}
                </div>

                {!customerPhone && (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="Enter 10-digit mobile number"
                        className="flex-1 rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={otpLoading}
                        onClick={handleSendOtp}
                        className="rounded-full bg-deep-teal px-5 py-2.5 text-xs font-medium text-soft-white hover:bg-deep-teal/90 disabled:opacity-60"
                      >
                        {otpSent ? 'Resend' : 'Send OTP'}
                      </button>
                    </div>

                    {otpMessage && (
                      <p className="text-xs text-deep-teal bg-light-blue px-3 py-2 rounded-lg">
                        {otpMessage}
                      </p>
                    )}

                    {otpSent && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value)}
                          placeholder="Enter OTP (123456)"
                          className="flex-1 rounded-xl border border-deep-teal/20 px-4 py-2.5 text-sm tracking-widest focus:border-deep-teal focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={otpLoading}
                          onClick={handleVerifyOtp}
                          className="rounded-full border border-deep-teal bg-baby-blue px-5 py-2.5 text-xs font-medium text-deep-teal hover:bg-baby-blue/80 disabled:opacity-60"
                        >
                          Verify OTP
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Step 2: Shipping (Step 1) -> Payment (Step 2) */}
              {checkoutStep === 'shipping' ? (
                <form
                  onSubmit={handleContinueToPayment}
                  className="space-y-5 rounded-2xl border border-baby-blue/70 bg-soft-white p-6 sm:p-8"
                >
                  <h2 className="font-serif text-2xl text-deep-teal">
                    2. Shipping Address
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Elena Vance"
                        className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="elena@example.com"
                        className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                      Address
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="123 Pastel Lane"
                      className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Jaipur"
                        className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-deep-teal mb-1.5">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="302001"
                        className="w-full rounded-lg border border-deep-teal/20 px-4 py-2.5 text-sm focus:border-deep-teal focus:outline-none"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="rounded-xl bg-red-50 p-3.5 text-xs text-red-700" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-full bg-deep-teal px-6 py-3.5 text-sm font-medium tracking-wide text-soft-white transition-all hover:bg-deep-teal/90"
                  >
                    Continue to Payment
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handlePlaceOrder}
                  className="space-y-5 rounded-2xl border border-baby-blue/70 bg-soft-white p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl text-deep-teal">
                      3. Payment
                    </h2>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('shipping')}
                      className="text-xs font-medium text-deep-teal underline underline-offset-4"
                    >
                      Edit Address
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('UPI')}
                      className={`rounded-xl border p-3.5 text-left text-xs transition-all ${
                        paymentMethod === 'UPI'
                          ? 'border-deep-teal bg-baby-blue/50 text-deep-teal font-medium'
                          : 'border-deep-teal/20 text-soft-charcoal'
                      }`}
                    >
                      Pay via PhonePe / UPI
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`rounded-xl border p-3.5 text-left text-xs transition-all ${
                        paymentMethod === 'COD'
                          ? 'border-deep-teal bg-baby-blue/50 text-deep-teal font-medium'
                          : 'border-deep-teal/20 text-soft-charcoal'
                      }`}
                    >
                      Cash on Delivery (COD)
                    </button>
                  </div>

                  {paymentMethod === 'UPI' && (
                    <div className="rounded-xl border border-baby-blue bg-light-blue/50 p-4 space-y-3 text-center">
                      <p className="text-xs text-deep-teal font-medium">
                        Pay ₹{totalPayable.toFixed(2)} directly via PhonePe / GPay / UPI
                      </p>
                      <div className="mx-auto w-36 h-36 overflow-hidden rounded-xl bg-soft-white p-2 border border-baby-blue">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(upiLink)}`}
                          alt="UPI Payment QR"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <a
                        href={upiLink}
                        className="inline-block rounded-full bg-deep-teal px-5 py-2 text-xs font-medium text-soft-white hover:bg-deep-teal/90"
                      >
                        Open PhonePe / UPI App
                      </a>
                    </div>
                  )}

                  {error && (
                    <p className="rounded-xl bg-red-50 p-3.5 text-xs text-red-700" role="alert">
                      {error}
                    </p>
                  )}

                  {paymentMethod === 'UPI' && (
                    <div className="flex flex-col items-center gap-1 pt-2 text-center">
                      <p className="text-xs font-medium text-red-600">
                        After completing payment, tap below to confirm
                      </p>
                      <ArrowDown className="h-5 w-5 animate-bounce text-red-600" />
                    </div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={placing}
                    animate={
                      paymentMethod === 'UPI'
                        ? {
                            scale: [1, 1.025, 1],
                            boxShadow: [
                              '0 0 0 0 rgba(220, 38, 38, 0.55)',
                              '0 0 0 12px rgba(220, 38, 38, 0)',
                              '0 0 0 0 rgba(220, 38, 38, 0)',
                            ],
                          }
                        : undefined
                    }
                    transition={{ duration: 1.2, repeat: Infinity }}
                    className={`w-full rounded-full px-6 py-4 text-sm font-semibold tracking-wide text-soft-white transition-colors disabled:opacity-60 ${
                      paymentMethod === 'UPI'
                        ? 'bg-red-600 hover:bg-red-700 shadow-lg'
                        : 'bg-deep-teal hover:bg-deep-teal/90'
                    }`}
                  >
                    {placing
                      ? 'Placing Order...'
                      : paymentMethod === 'UPI'
                      ? 'I Have Paid & Place Order'
                      : 'Place Order (COD)'}
                  </motion.button>
                </form>
              )}
            </div>

            {/* Right: Order Summary */}
            <aside className="lg:col-span-5 space-y-6 rounded-2xl border border-baby-blue/70 bg-warm-ivory/50 p-6 sm:p-8 h-fit">
              <h2 className="font-serif text-2xl text-deep-teal">
                Order Summary
              </h2>

              <ul className="divide-y divide-baby-blue/60">
                {cart.map((item, idx) => (
                  <li key={`${item.productId}-${idx}`} className="flex gap-4 py-4">
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-soft-white">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-serif text-base text-deep-teal">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-grey">
                        {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-deep-teal">
                      {item.pricePlaceholder}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Coupon Input */}
              <div className="border-t border-baby-blue/70 pt-4 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon code (e.g. BLOOM100)"
                    className="flex-1 rounded-full border border-deep-teal/20 bg-soft-white px-4 py-2 text-xs uppercase focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={couponLoading}
                    onClick={handleApplyCoupon}
                    className="rounded-full bg-deep-teal px-4 py-2 text-xs font-medium text-soft-white hover:bg-deep-teal/90 disabled:opacity-60"
                  >
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </div>
                {couponError && (
                  <p className="text-xs text-red-600">{couponError}</p>
                )}
                {appliedCoupon && (
                  <p className="text-xs text-emerald-700 font-medium">
                    Coupon {appliedCoupon.code} applied (-₹{appliedCoupon.discountAmount})
                  </p>
                )}

                {availableCoupons.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-grey">
                      Available Coupons
                    </p>
                    <div className="space-y-1.5">
                      {availableCoupons.map((c) => (
                        <div
                          key={c.code}
                          className="flex items-center justify-between rounded-xl border border-baby-blue bg-soft-white px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-deep-teal">
                              {c.code}
                            </span>
                            <span className="ml-2 text-muted-grey">
                              ₹{c.discountAmount} off on ₹{c.minOrderAmount}+
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCouponInput(c.code)}
                            className="font-medium text-deep-teal underline underline-offset-2 hover:opacity-75"
                          >
                            Use
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-baby-blue/70 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-soft-charcoal/80">
                  <span>Subtotal</span>
                  <span>₹{itemsSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-soft-charcoal/80">
                  <span>Shipping {itemsSubtotal < 1000 ? '(Under ₹1000)' : '(Free ≥ ₹1000)'}</span>
                  <span>{shippingCharge === 0 ? 'FREE' : `₹${shippingCharge.toFixed(2)}`}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-serif text-xl text-deep-teal pt-2 border-t border-baby-blue/50">
                  <span>Total Payable</span>
                  <span>₹{totalPayable.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-grey pt-2">
                <ShieldCheck className="h-4 w-4 text-deep-teal shrink-0" />
                <span>Verified Mobile OTP Checkout</span>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />

      {/* UPI Payment Confirmation Popup */}
      {confirmUpiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-teal/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-soft-white p-6 shadow-2xl space-y-4 text-center">
            <h3 className="font-serif text-2xl text-deep-teal">
              Confirm Your Payment
            </h3>
            <p className="text-sm text-soft-charcoal/80">
              Are you sure you have completed the UPI payment of{' '}
              <strong>₹{totalPayable.toFixed(2)}</strong>?
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmUpiModal(false)}
                className="flex-1 rounded-full border border-deep-teal/25 px-4 py-2.5 text-xs font-medium text-deep-teal hover:bg-light-blue"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={placing}
                onClick={submitOrder}
                className="flex-1 rounded-full bg-red-600 px-4 py-2.5 text-xs font-medium text-soft-white hover:bg-red-700 disabled:opacity-60"
              >
                {placing ? 'Confirming...' : 'Yes, Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
