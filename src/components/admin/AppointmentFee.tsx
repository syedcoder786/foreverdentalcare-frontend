import { BadgePercent, Building2, CreditCard, Globe, Sparkles, UserCog } from 'lucide-react';
import type { Appointment } from '../../types';
import { formatRupees } from '../../utils/format';
import { feeParts, type FeePart } from '../../utils/offers';
import { cn } from '../../utils/cn';

type FeeFields = Pick<
  Appointment,
  | 'status' | 'consultationFee' | 'firstVisitDiscountPercent' | 'treatmentFee' | 'treatmentDiscountPercent' | 'finalFee' | 'onlineBooking'
  | 'paymentMethod' | 'paymentStatus' | 'amountPaid' | 'razorpayPaymentId' | 'paidAt' | 'paymentExpiresAt'
>;

/** "Paid online ₹250" / "Pay at clinic" / "Awaiting payment" / refund states. */
export function PaymentTag({ appt }: { appt: FeeFields }) {
  const base = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1';
  switch (appt.paymentStatus) {
    case 'PAID':
      return (
        <span className={cn(base, 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25')}>
          <CreditCard className="size-3" aria-hidden />Paid {formatRupees(appt.amountPaid ?? 0)}
        </span>
      );
    case 'REFUNDED':
      return <span className={cn(base, 'bg-slate-100 text-slate-600 ring-slate-200')}>Refunded</span>;
    case 'REFUND_DUE':
      return <span className={cn(base, 'bg-red-50 text-red-700 ring-red-200')} title="Refund it from the Razorpay Dashboard">Refund due</span>;
    default:
      if (appt.status === 'PAYMENT_PENDING') {
        return <span className={cn(base, 'bg-amber-50 text-amber-800 ring-amber-200')}><CreditCard className="size-3" aria-hidden />Paying online</span>;
      }
      return (
        <span className={cn(base, 'bg-slate-50 text-slate-600 ring-slate-200 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10')}>
          <Building2 className="size-3" aria-hidden />At clinic
        </span>
      );
  }
}

const TAG = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1';
const TAG_ON = 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/25';
const TAG_OFF = 'bg-slate-100 text-slate-500 ring-slate-200 line-through';

/** "-50% first visit" / "-30% treatment offer" tags. On a cancelled appointment they are shown struck through. */
export function DiscountBadges({ appt, className }: { appt: FeeFields; className?: string }) {
  const released = appt.status === 'CANCELLED';
  if (!appt.firstVisitDiscountPercent && !appt.treatmentDiscountPercent) return null;
  return (
    <span className={cn('flex flex-wrap gap-1', className)}>
      {appt.firstVisitDiscountPercent ? (
        <span title={released ? 'Released when this appointment was cancelled' : 'Online first-visit discount on the consultation fee'} className={cn(TAG, released ? TAG_OFF : TAG_ON)}>
          <Sparkles className="size-3" aria-hidden />-{appt.firstVisitDiscountPercent}% first visit
        </span>
      ) : null}
      {appt.treatmentDiscountPercent ? (
        <span title="Treatment offer covering this appointment's date" className={cn(TAG, released ? TAG_OFF : TAG_ON)}>
          <BadgePercent className="size-3" aria-hidden />-{appt.treatmentDiscountPercent}% treatment
        </span>
      ) : null}
    </span>
  );
}

/** Kept for existing imports. */
export const FirstVisitBadge = DiscountBadges;

/** Compact fee cell for the appointments table: total payable plus discount tags. */
export function FeeCell({ appt }: { appt: FeeFields }) {
  const released = appt.status === 'CANCELLED';
  const { total, discounted } = feeParts(appt, { ignoreDiscounts: released });
  const plain = feeParts(appt, { ignoreDiscounts: true }).total;
  return (
    <div className="space-y-1 whitespace-nowrap">
      {total == null ? (
        <p className="text-xs text-slate-400">Fee at consultation</p>
      ) : discounted ? (
        <p className="text-sm">
          <s className="mr-1.5 text-xs text-slate-400">{formatRupees(plain ?? total)}</s>
          <span className="font-semibold text-ink">{formatRupees(total)}</span>
        </p>
      ) : (
        <p className="text-sm text-slate-700">{formatRupees(total)}</p>
      )}
      <div className="flex flex-wrap gap-1">
        <PaymentTag appt={appt} />
        <DiscountBadges appt={appt} />
      </div>
    </div>
  );
}

function PartRows({ label, part, discountLabel, released }: { label: string; part: FeePart; discountLabel: string; released: boolean }) {
  const active = !!part.percent && !released;
  return (
    <>
      <div className="flex justify-between gap-3">
        <dt className="text-slate-500">{label}</dt>
        <dd className={cn('text-ink', active && part.fee != null && 'text-slate-400 line-through')}>
          {part.fee == null ? 'Fee at consultation' : formatRupees(part.fee)}
        </dd>
      </div>
      {part.percent ? (
        <div className="flex justify-between gap-3">
          <dt className="inline-flex items-center gap-1.5 font-medium text-amber-800 dark:text-amber-300">
            <BadgePercent className="size-4" aria-hidden />
            {discountLabel} ({part.percent}%)
          </dt>
          <dd className="font-medium text-amber-800 dark:text-amber-300">
            {released ? 'Released (cancelled)' : part.fee != null && part.final != null ? `-${formatRupees(part.fee - part.final)}` : `${part.percent}% off`}
          </dd>
        </div>
      ) : null}
    </>
  );
}

/** Fee section in the appointment details modal. */
export function FeeSummary({ appt }: { appt: FeeFields }) {
  const released = appt.status === 'CANCELLED';
  const { consultation, treatment, total } = feeParts(appt, { ignoreDiscounts: released });
  const saved = feeParts(appt);
  const highlight = saved.discounted && !released;
  return (
    <section className={cn('rounded-2xl border p-4', highlight ? 'border-amber-200 bg-amber-50/50 dark:border-amber-400/25 dark:bg-amber-400/5' : 'border-slate-200')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold tracking-wide text-slate-400 uppercase">Fee</h3>
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          {appt.onlineBooking ? <Globe className="size-3.5" aria-hidden /> : <UserCog className="size-3.5" aria-hidden />}
          {appt.onlineBooking ? 'Booked online by the patient' : 'Added by the clinic'}
        </span>
      </div>
      <dl className="mt-3 space-y-1.5 text-sm">
        <PartRows label="Consultation fee" part={{ ...saved.consultation, final: consultation.final }} discountLabel="First-visit online discount" released={released} />
        <PartRows label="Treatment fee" part={{ ...saved.treatment, final: treatment.final }} discountLabel="Treatment offer" released={released} />
        {total != null && (
          <div className="flex justify-between border-t border-dashed border-slate-200 pt-1.5 dark:border-white/10">
            <dt className="font-semibold text-ink">Patient pays</dt>
            <dd className="font-semibold text-ink">{formatRupees(total)}</dd>
          </div>
        )}
      </dl>
      <PaymentDetails appt={appt} />
      {highlight && (
        <ul className="mt-2 space-y-0.5 text-xs text-amber-800/80 dark:text-amber-300/80">
          {saved.consultation.percent ? <li>First visit: apply {saved.consultation.percent}% off the consultation fee.</li> : null}
          {saved.treatment.percent ? <li>Treatment offer: apply {saved.treatment.percent}% off the treatment fee.</li> : null}
        </ul>
      )}
    </section>
  );
}

/** Online payment line in the appointment details: what was paid, and what is left to collect at the clinic. */
function PaymentDetails({ appt }: { appt: FeeFields }) {
  const { treatment } = feeParts(appt);
  const paid = appt.paymentStatus === 'PAID';
  return (
    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm dark:bg-white/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-ink">Payment</span>
        <PaymentTag appt={appt} />
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {paid
          ? <>Consultation fee paid online{appt.paidAt ? ` on ${new Date(appt.paidAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}` : ''}.
              {' '}Collect at the clinic: {treatment.final != null ? formatRupees(treatment.final) : 'the treatment fee'}{treatment.percent ? ` (${treatment.percent}% treatment offer applied)` : ''}.</>
          : appt.paymentStatus === 'REFUNDED'
            ? 'The payment arrived after the slot was released and was refunded automatically.'
            : appt.paymentStatus === 'REFUND_DUE'
              ? 'The payment arrived after the slot was released, but the automatic refund failed. Refund it from the Razorpay Dashboard.'
              : appt.status === 'PAYMENT_PENDING'
                ? `The patient is paying online. The slot is released${appt.paymentExpiresAt ? ` at ${new Date(appt.paymentExpiresAt).toLocaleTimeString('en-IN', { timeStyle: 'short' })}` : ''} if they don't finish.`
                : 'Everything is paid at the clinic.'}
      </p>
      {appt.razorpayPaymentId && <p className="mt-1 text-xs break-all text-slate-400">Razorpay payment ID: {appt.razorpayPaymentId}</p>}
    </div>
  );
}
