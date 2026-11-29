import type { PaymentCheckout, RazorpaySuccess } from '../types';

interface RazorpayInstance {
  open(): void;
  on(event: 'payment.failed', handler: (response: { error?: { description?: string } }) => void): void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
let loading: Promise<void> | null = null;

/** Loads Razorpay Checkout once, on first use (keeps it off every other page). */
export function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error('Could not load the payment window. Check your internet connection and try again.'));
    };
    document.body.appendChild(script);
  });
  return loading;
}

export type CheckoutOutcome =
  | { kind: 'paid'; result: RazorpaySuccess }
  /** Closed without paying. `message` is the last failure reason Razorpay reported, if any. */
  | { kind: 'dismissed'; message?: string };

/** Opens Razorpay Checkout for a held booking and resolves when it's paid or closed. */
export async function openRazorpay(c: PaymentCheckout): Promise<CheckoutOutcome> {
  await loadRazorpay();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error('The payment window is not available right now. Please try again.');
  const brand = getComputedStyle(document.documentElement).getPropertyValue('--color-brand-700').trim() || '#0f766e';
  const secondsLeft = Math.floor((Date.parse(c.expiresAt) - Date.now()) / 1000);

  return new Promise<CheckoutOutcome>((resolve) => {
    let settled = false;
    let lastError: string | undefined;
    const done = (o: CheckoutOutcome) => {
      if (!settled) {
        settled = true;
        resolve(o);
      }
    };
    const rzp = new Razorpay({
      key: c.keyId,
      order_id: c.orderId,
      amount: c.amount,
      currency: c.currency,
      name: c.clinicName,
      description: c.description,
      prefill: { name: c.prefillName, contact: c.prefillPhone, email: c.prefillEmail },
      theme: { color: brand },
      // Close the window when the held slot runs out (Razorpay needs at least a minute).
      ...(secondsLeft >= 60 ? { timeout: secondsLeft } : {}),
      retry: { enabled: true },
      handler: (result: RazorpaySuccess) => done({ kind: 'paid', result }),
      modal: { confirm_close: true, ondismiss: () => done({ kind: 'dismissed', message: lastError }) },
    });
    rzp.on('payment.failed', (response) => {
      // Razorpay keeps the window open so the patient can try again; remember why it failed.
      lastError = response.error?.description;
    });
    rzp.open();
  });
}
