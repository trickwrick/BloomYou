const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const CUSTOMER_TOKEN_KEY = 'bloomyou_customer_token';
const CUSTOMER_USER_KEY = 'bloomyou_customer_user';

export interface CustomerUser {
  id: string;
  phone: string;
  name?: string;
}

export function getCustomerToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

export function getCustomerUser(): CustomerUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CUSTOMER_USER_KEY);
    return raw ? (JSON.parse(raw) as CustomerUser) : null;
  } catch {
    return null;
  }
}

export function setCustomerSession(token: string, user: CustomerUser): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
  localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(user));
}

export function clearCustomerSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  localStorage.removeItem(CUSTOMER_USER_KEY);
}

export async function sendOtpApi(phone: string) {
  const res = await fetch(`${API_BASE_URL}/api/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to send OTP.');
  return json as { success: boolean; message: string; data: { phone: string; demoOtp: string } };
}

export async function verifyOtpApi(phone: string, otp: string, name?: string) {
  const res = await fetch(`${API_BASE_URL}/api/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, otp, name }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'OTP verification failed.');
  return json as { success: boolean; data: { token: string; user: CustomerUser } };
}

export interface OrderRecord {
  _id: string;
  orderNumber: string;
  phone: string;
  subtotal: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  shippingAddress: {
    fullName: string;
    address: string;
    city: string;
    postalCode: string;
  };
  items: Array<{
    productId: string;
    name: string;
    image: string;
    price: number;
    size: string;
    quantity: number;
  }>;
}

export async function fetchAvailableCouponsApi() {
  const res = await fetch(`${API_BASE_URL}/api/coupons`);
  const json = await res.json();
  if (!res.ok) return [];
  return (json.data || []) as Array<{
    code: string;
    discountAmount: number;
    minOrderAmount: number;
  }>;
}

export async function validateCouponApi(code: string, subtotal: number) {
  const res = await fetch(`${API_BASE_URL}/api/coupons/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, subtotal }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Invalid coupon.');
  return json as {
    success: boolean;
    data: { code: string; discountAmount: number; minOrderAmount: number };
  };
}

export async function createOrderApi(payload: {
  paymentMethod?: 'COD' | 'UPI';
  couponCode?: string;
  discountAmount?: number;
  shippingAddress: {
    fullName: string;
    email?: string;
    address: string;
    city: string;
    postalCode: string;
  };
  items: Array<{
    productId: string;
    name: string;
    image: string;
    price: number;
    size: string;
    giftPackaging: string;
    giftNote?: string;
    quantity: number;
  }>;
}) {
  const token = getCustomerToken();
  const res = await fetch(`${API_BASE_URL}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to place order.');
  return json as { success: boolean; data: OrderRecord };
}

export async function fetchMyOrdersApi() {
  const token = getCustomerToken();
  const res = await fetch(`${API_BASE_URL}/api/orders/my`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to load orders.');
  return json as { success: boolean; data: OrderRecord[] };
}
