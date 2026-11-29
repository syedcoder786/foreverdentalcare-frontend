import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { BadgePercent, Building2, CalendarCheck2, Check, CreditCard, Lock, ShieldCheck, Sparkles, Timer, Zap } from 'lucide-react';
import type { BookingConfirmation, PaymentCheckout, PaymentMethod, ServiceOffer } from '../../types';
import { useFirstVisitOffer } from '../../hooks/useFirstVisitOffer';
import { useBookingPayment } from '../../hooks/useBookingPayment';
import { computeFees } from '../offer/FirstVisitOffer';
import { formatDate, formatRupees, formatTime } from '../../utils/format';
import { getErrorMessage } from '../../utils/errors';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { cn } from '../../utils/cn';

const rupees = (n: number) => (n === 0 ? 'Free' : formatRupees(n));

interface FeeInputs {
  doctorFee?: number | null;
  service?: { name: string; consultationFee?: number | null; offer?: ServiceOffer | null };
  date?: string;
}

function Option({ selected, onSelect, children, badge }: { selected: boolean; onSelect: () => void; children: ReactNode; badge?: ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'relative flex h-full w-full flex-col rounded-2xl border p-4 text-left transition-all',
        selected
          ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-200 dark:bg-brand-400/10 dark:ring-brand-400/30'
          : 'border-slate-200 bg-surface hover:border-brand-300 hover:bg-brand-50/40',
      )}
    >
      {badge && <span className="absolute -top-2.5 right-3">{badge}</span>}
      <span
        aria-hidden
        className={cn(
          'absolute top-4 right-4 flex size-5 items-center justify-center rounded-full border-2 transition-colors',
          selected ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-surface',
        )}
      >
        {selected && <Check className="size-3" strokeWidth={3} />}
      </span>
      {children}
    </button>
  );
}

/**
 * "How would you like to pay?" Shown only when online payment is available for the chosen doctor.
 * Paying the consultation fee online unlocks the offers; paying at the clinic doesn't.
 */
export function PaymentChoice({ value, onChange, doctorFee, service, date }: FeeInputs & { value: PaymentMethod; onChange: (m: PaymentMethod) => void }) {
  const offer = useFirstVisitOffer();
  const online = computeFees(offer, doctorFee, service, date, true);
  const plain = computeFees(offer, doctorFee, service, date, false);
  const payNow = online.consultFinal ?? 0;
  const saving = (plain.total ?? 0) - (online.total ?? 0);
  const perks: ReactNode[] = [];
  if (online.firstVisit) perks.push(<>{online.firstVisit}% off your first consultation</>);
  if (online.tPercent) perks.push(<>{online.tPercent}% off {service?.name}{service?.consultationFee == null ? ' (at the clinic)' : ''}</>);
  const hasPerks = perks.length > 0;

  return (
    <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Option
        selected={value === 'ONLINE'}
        onSelect={() => onChange('ONLINE')}
        badge={hasPerks && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-amber-950 shadow-sm">
            <Sparkles className="size-3" aria-hidden /> {saving > 0 ? `Save ${formatRupees(saving)}` : 'Offers included'}
          </span>
        )}
      >
        <span className="flex items-center gap-2 pr-7 font-semibold text-ink">
          <CreditCard className="size-4.5 text-brand-700 dark:text-brand-300" aria-hidden />
          Pay online now
        </span>
        <span className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-2xl font-semibold text-ink">{rupees(payNow)}</span>
          {online.firstVisit && hasFeeValue(doctorFee) && <s className="text-sm text-muted decoration-red-400/80">{formatRupees(doctorFee)}</s>}
        </span>
        <span className="text-xs text-muted">Consultation fee · UPI, cards, netbanking</span>
        <ul className="mt-3 space-y-1.5 text-xs">
          {perks.map((p, i) => (
            <li key={i} className="flex items-start gap-1.5 font-medium text-amber-800 dark:text-amber-300">
              <BadgePercent className="mt-px size-3.5 shrink-0" aria-hidden /> {p}
            </li>
          ))}
          <li className="flex items-start gap-1.5 text-muted"><Zap className="mt-px size-3.5 shrink-0 text-brand-600" aria-hidden /> Confirmed as soon as you pay</li>
        </ul>
      </Option>

      <Option selected={value === 'AT_CLINIC'} onSelect={() => onChange('AT_CLINIC')}>
        <span className="flex items-center gap-2 pr-7 font-semibold text-ink">
          <Building2 className="size-4.5 text-brand-700 dark:text-brand-300" aria-hidden />
          Pay at the clinic
        </span>
        <span className="mt-2 font-display text-2xl font-semibold text-ink">{plain.total != null ? rupees(plain.total) : 'At your visit'}</span>
        <span className="text-xs text-muted">Pay everything during your visit</span>
        <ul className="mt-3 space-y-1.5 text-xs text-muted">
          <li className="flex items-start gap-1.5"><CalendarCheck2 className="mt-px size-3.5 shrink-0 text-brand-600" aria-hidden /> Confirmed right away</li>
          {hasPerks && <li className="flex items-start gap-1.5 text-slate-500"><span aria-hidden className="mt-px w-3.5 shrink-0 text-center">–</span> Offers don&apos;t apply</li>}
        </ul>
      </Option>
    </div>
  );
}

function hasFeeValue(fee?: number | null): fee is number {
  return fee != null && fee > 0;
}

/** mm:ss until `target`, ticking every second. */
function useCountdown(target: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const ms = Math.max(0, Date.parse(target) - now);
  const s = Math.floor(ms / 1000);
  return { label: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, done: ms === 0, ms };
}

/**
 * Shown after "Pay online" when the payment window was closed without paying: the slot is still held for a few
 * minutes. The patient can pay, switch to paying at the clinic (keeps the slot, no offers) or let the slot go.
 */
export function AwaitingPayment({ booking, checkout, notice, onSettled, onRestart }: {
  booking: BookingConfirmation;
  checkout: PaymentCheckout;
  notice?: string | null;
  onSettled: (confirmation: BookingConfirmation) => void;
  /** Back to the form (slot released or given up). */
  onRestart: () => void;
}) {
  const payment = useBookingPayment();
  const countdown = useCountdown(checkout.expiresAt);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null | undefined>(notice);
  const hadOffers = !!booking.firstVisitDiscountPercent || !!booking.treatmentDiscountPercent;
  const amount = checkout.amount / 100;

  const payNow = async () => {
    setError(null);
    try {
      const r = await payment.pay(checkout);
      if (r.kind === 'settled') onSettled(r.confirmation);
      else setMessage(r.message ?? null);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };
  const payAtClinic = async () => {
    setError(null);
    try {
      onSettled(await payment.payAtClinic(booking.referenceId));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };
  const giveUp = async () => {
    setError(null);
    try {
      await payment.cancel(booking.referenceId);
    } catch {
      // The hold is released automatically anyway.
    }
    onRestart();
  };

  if (countdown.done) {
    return (
      <div className="animate-fade-up space-y-5 text-center" role="status">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Timer className="size-8" aria-hidden /></span>
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Time ran out</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">
            The slot on {formatDate(booking.appointmentDate)} at {formatTime(booking.appointmentTime)} was held for 10 minutes and has been released.
            If money was deducted at the last moment, the booking is confirmed if the slot is still free, otherwise the amount is refunded automatically.
          </p>
        </div>
        <Button size="lg" onClick={onRestart}>Book again</Button>
      </div>
    );
  }

  const urgent = countdown.ms < 2 * 60_000;
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-50 text-amber-600 ring-8 ring-amber-50/50 dark:bg-amber-400/10">
          <Lock className="size-7" aria-hidden />
        </span>
        <h2 className="mt-4 font-display text-2xl font-semibold text-ink sm:text-3xl">Your slot is held</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">
          Complete the payment to confirm your appointment. The slot is kept for you for
          <span className={cn('mx-1.5 inline-flex min-w-14 justify-center rounded-lg px-2 py-0.5 font-mono font-bold tabular-nums', urgent ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800')}>
            {countdown.label}
          </span>
        </p>
      </div>

      <dl className="mx-auto grid max-w-md gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-sm dark:bg-white/[0.03]">
        <div className="flex justify-between gap-3"><dt className="text-muted">Treatment</dt><dd className="text-right font-semibold text-ink">{booking.serviceName}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted">Doctor</dt><dd className="text-right font-semibold text-ink">{booking.doctorName}</dd></div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">When</dt>
          <dd className="text-right font-semibold text-ink">{formatDate(booking.appointmentDate)}, {formatTime(booking.appointmentTime)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-dashed border-slate-200 pt-2 dark:border-white/10">
          <dt className="font-semibold text-ink">To pay now</dt>
          <dd className="font-display text-xl font-semibold text-ink">{rupees(amount)}</dd>
        </div>
      </dl>

      {message && <Alert tone="warning" title="Payment not completed" className="mx-auto max-w-md">{message}</Alert>}
      {error && <Alert tone="error" className="mx-auto max-w-md">{error}</Alert>}

      <div className="mx-auto flex max-w-md flex-col gap-2.5">
        <Button size="lg" fullWidth loading={payment.busy === 'paying' || payment.busy === 'verifying'} disabled={!!payment.busy} onClick={payNow}
          icon={<CreditCard className="size-4" aria-hidden />}>
          {payment.busy === 'verifying' ? 'Confirming payment...' : `Pay ${rupees(amount)} now`}
        </Button>
        <Button variant="outline" fullWidth loading={payment.busy === 'switching'} disabled={!!payment.busy} onClick={payAtClinic}
          icon={<Building2 className="size-4" aria-hidden />}>
          Pay at the clinic instead
        </Button>
        {hadOffers && <p className="text-center text-xs text-muted">Paying at the clinic keeps your slot, but the offers won&apos;t apply.</p>}
        <Button variant="ghost" size="sm" disabled={!!payment.busy} loading={payment.busy === 'cancelling'} onClick={giveUp} className="mx-auto">
          Cancel and choose another time
        </Button>
      </div>

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
        <ShieldCheck className="size-3.5 text-emerald-600" aria-hidden /> Secure payment by Razorpay · Consultation fee is non-refundable
      </p>
    </motion.div>
  );
}
