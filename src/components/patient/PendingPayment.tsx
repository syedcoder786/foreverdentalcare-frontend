import { useState } from 'react';
import { CreditCard, Timer } from 'lucide-react';
import type { PatientAppointment } from '../../types';
import { useBookingPayment } from '../../hooks/useBookingPayment';
import { useNow } from '../../hooks/useNow';
import { getErrorMessage } from '../../utils/errors';
import { toast } from '../ui/Toast';
import { cn } from '../../utils/cn';

/**
 * Pay-now / pay-at-clinic actions for a booking holding its slot (PAYMENT_PENDING). Shared by the home banner (desktop
 * and phone layouts) and the profile page, so every place runs the same checkout flow and messages.
 */
export function usePendingPayment(a: PatientAppointment) {
  const payment = useBookingPayment();
  const [error, setError] = useState<string | null>(null);

  const payNow = async () => {
    setError(null);
    try {
      const r = await payment.resume(a.id);
      if (r.kind === 'settled') {
        if (r.confirmation.status === 'CONFIRMED') toast.success('Payment received. Your appointment is confirmed.');
      } else if (r.message) {
        setError(r.message);
      }
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const payAtClinic = async () => {
    setError(null);
    try {
      await payment.payAtClinic(a.id);
      toast.success('Your appointment is confirmed. Pay at the clinic.');
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return { busy: payment.busy, error, payNow, payAtClinic };
}

/** Time left on the payment hold, as "m:ss". Ticks every second on the shared clock; only while a hold is shown. */
export function useHoldTimeLeft(a: PatientAppointment) {
  const now = useNow(1000);
  const left = a.paymentExpiresAt ? Math.max(0, Date.parse(a.paymentExpiresAt) - now) : 0;
  const secs = Math.floor(left / 1000);
  return { expired: left === 0, clock: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` };
}

/** The countdown on its own, so only this text re-renders every second. */
export function HoldClock({ a, className }: { a: PatientAppointment; className?: string }) {
  const { clock } = useHoldTimeLeft(a);
  return <span className={cn('font-mono tabular-nums', className)}>{clock}</span>;
}

/**
 * "Pay now" + "Pay at clinic" buttons with the time left on the hold. `compact` fits the phone banner;
 * the default fits a card footer. Shows a short note instead once the hold has run out.
 */
export function PendingPaymentActions({ a, compact, className }: { a: PatientAppointment; compact?: boolean; className?: string }) {
  const { busy, error, payNow, payAtClinic } = usePendingPayment(a);
  const { expired } = useHoldTimeLeft(a);

  if (expired) {
    return (
      <p className={cn('text-xs font-medium text-muted', className)}>
        Payment time is up. This slot is being released; book again to choose a time.
      </p>
    );
  }

  return (
    <div className={className}>
      <div className={cn('flex items-center gap-2', compact ? '' : 'flex-col sm:flex-row sm:justify-end')}>
        <button
          type="button"
          onClick={payNow}
          disabled={!!busy}
          className={cn(
            'inline-flex items-center justify-center gap-2 rounded-full bg-brand-700 font-semibold whitespace-nowrap text-white shadow-md shadow-brand-700/25 transition hover:bg-brand-600 active:scale-[0.97] disabled:opacity-60 dark:bg-brand-500 dark:hover:bg-brand-400',
            compact ? 'h-9 flex-1 px-3 text-xs' : 'h-10 w-full px-5 text-sm sm:w-auto',
          )}
        >
          <CreditCard className="size-4" aria-hidden />
          {busy === 'verifying' ? 'Confirming...' : busy === 'paying' ? 'Opening...' : 'Pay now'}
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-1.5 py-0.5 text-[0.7rem] font-semibold">
            <Timer className="size-3" aria-hidden />
            <HoldClock a={a} />
          </span>
        </button>
        <button
          type="button"
          onClick={payAtClinic}
          disabled={!!busy}
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-surface font-semibold whitespace-nowrap text-ink ring-1 ring-slate-200 transition hover:text-brand-700 hover:ring-brand-300 active:scale-[0.97] disabled:opacity-60 dark:ring-white/10',
            compact ? 'h-9 px-3 text-xs' : 'h-10 w-full px-5 text-sm sm:w-auto',
          )}
        >
          {busy === 'switching' ? 'Confirming...' : 'Pay at clinic'}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
