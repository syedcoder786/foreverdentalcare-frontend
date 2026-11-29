import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, BadgePercent, Check, Sparkles, X } from 'lucide-react';
import { discountedFee, hasFee, useFirstVisitOffer, type FirstVisitOffer } from '../../hooks/useFirstVisitOffer';
import { EASE_OUT } from '../motion/Reveal';
import { formatRupees } from '../../utils/format';
import { cn } from '../../utils/cn';
import { feeParts, offerCoversDate, offerRange, type FeePart, type FeeSnapshot } from '../../utils/offers';
import type { BookingConfirmation, ServiceOffer } from '../../types';

/** "~~₹500~~ ₹250" */
function PriceTag({ fee, percent, className, strikeClassName }: { fee: number; percent: number; className?: string; strikeClassName?: string }) {
  const price = discountedFee(fee, percent);
  return (
    <span className={cn('inline-flex items-baseline gap-1.5 whitespace-nowrap', className)}>
      <s className={cn('text-[0.85em] font-medium text-muted decoration-red-400/80 decoration-2', strikeClassName)}>{formatRupees(fee)}</s>
      <span className="font-bold">{price === 0 ? 'Free' : formatRupees(price)}</span>
    </span>
  );
}

/** Moving light sweep used on the offer surfaces. */
function Shine({ className }: { className?: string }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <span className={cn('absolute inset-y-0 left-0 w-1/3 animate-shine bg-gradient-to-r from-transparent via-white/50 to-transparent motion-reduce:hidden dark:via-white/15', className)} />
    </span>
  );
}

/**
 * Floating card on the home hero image. It drifts with the page scroll (parallax + slight tilt) and links to booking.
 */
export function HeroOfferCard() {
  const offer = useFirstVisitOffer();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -70]);
  const rotate = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -4]);
  if (!offer) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 28, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ delay: 1.1, duration: 0.7, ease: EASE_OUT }}
      style={{ y, rotate }}
      className="absolute top-[38%] -right-2 z-10 hidden sm:-right-8 sm:block"
    >
      <div className="animate-float [animation-delay:1s] [animation-duration:5.5s] motion-reduce:animate-none">
        <Link
          to="/book"
          aria-label={`${offer.percent}% off your first consultation when you book online. Book now`}
          className="group relative block rounded-3xl bg-gradient-to-br from-amber-300 via-brand-400 to-sky-soft-500 p-px shadow-lift transition-transform duration-300 hover:-translate-y-1 hover:shadow-glow"
        >
          <span className="relative block w-52 overflow-hidden rounded-[23px] bg-surface p-4 sm:w-56">
            <Shine />
            <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] text-amber-700 uppercase dark:text-amber-300">
              <Sparkles className="size-3.5" aria-hidden />
              {offer.pendingFirst ? 'Applied to your visit' : 'Online booking offer'}
            </span>
            <span className="mt-1.5 flex items-end gap-1.5">
              <span className="font-display text-5xl leading-none font-semibold text-gradient-brand">{offer.percent}%</span>
              <span className="pb-1 text-sm leading-tight font-bold text-ink">
                OFF
                <span className="block text-xs font-medium text-muted">consultation</span>
              </span>
            </span>
            <span className="mt-3 flex items-center justify-between gap-3 border-t border-dashed border-slate-200 pt-3 dark:border-white/10">
              <span className="text-xs leading-snug text-muted">
                {offer.pendingFirst ? 'Reserved for your upcoming visit' : 'On your first visit, booked online'}
              </span>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white transition-transform duration-300 group-hover:translate-x-0.5 dark:bg-brand-500">
                {offer.pendingFirst ? <Check className="size-4" aria-hidden /> : <ArrowRight className="size-4" aria-hidden />}
              </span>
            </span>
          </span>
        </Link>
      </div>
    </motion.div>
  );
}

/** Endless scrolling ribbon under the home hero. Pauses on hover and stops for reduced-motion users. */
export function OfferTicker() {
  const offer = useFirstVisitOffer();
  if (!offer) return null;
  const items = [
    `Book your first visit online & get ${offer.percent}% off consultation`,
    offer.pendingFirst ? 'Your online discount is reserved for your upcoming visit' : 'Online bookings only, applied to your first appointment',
    'See your discounted fee before you book',
    'Book online in a minute',
  ];
  const row = [...items, ...items];

  return (
    <Link
      to="/book"
      aria-label={items[0]}
      className="group relative block overflow-hidden border-y border-brand-800/30 bg-gradient-to-r from-[#0f766e] via-[#115a54] to-[#12405c] py-3 text-white dark:border-brand-400/15 dark:from-[#0b3b37] dark:via-[#082a2c] dark:to-[#0c2440]"
    >
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0f766e] to-transparent dark:from-[#0b3b37]" />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#12405c] to-transparent dark:from-[#0c2440]" />
      <span aria-hidden className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {[0, 1].map((half) => (
          <span key={half} className="flex shrink-0 items-center">
            {row.map((text, i) => (
              <span key={i} className="flex items-center gap-3 px-6 text-sm font-semibold whitespace-nowrap">
                <BadgePercent className="size-4 text-amber-300" />
                {text}
                <span className="ml-6 size-1.5 rounded-full bg-white/30" />
              </span>
            ))}
          </span>
        ))}
      </span>
    </Link>
  );
}

/** Tiny "-50%" tag pinned to a Book button. Wrap the button in a `relative` element. */
export function OfferBadge({ className }: { className?: string }) {
  const offer = useFirstVisitOffer();
  if (!offer || offer.pendingFirst) return null;
  return (
    <motion.span
      aria-hidden
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.6 }}
      className={cn(
        'pointer-events-none absolute -top-2 -right-2 z-10 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] leading-none font-extrabold text-amber-950 shadow-md ring-2 ring-surface',
        className,
      )}
    >
      -{offer.percent}%
    </motion.span>
  );
}

/** One-line pill for dark banners (CTA band). */
export function OfferPill({ className }: { className?: string }) {
  const offer = useFirstVisitOffer();
  if (!offer) return null;
  return (
    <p className={cn('relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 sm:text-sm', className)}>
      <Shine className="via-white/25" />
      <Sparkles className="size-4 text-amber-300" aria-hidden />
      Book your first visit online: {offer.percent}% off consultation
    </p>
  );
}

/** Card in the booking page sidebar explaining the discount. */
export function BookingOfferNote() {
  const offer = useFirstVisitOffer();
  if (!offer) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.5 }}
      className="relative mt-8 overflow-hidden rounded-2xl bg-gradient-to-br from-amber-300 via-brand-400 to-sky-soft-500 p-px shadow-soft"
    >
      <div className="relative flex items-center gap-4 rounded-[15px] bg-surface p-4">
        <Shine />
        <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/25">
          <span className="text-base leading-none font-extrabold">{offer.percent}%</span>
          <span className="text-[9px] font-bold tracking-wider">OFF</span>
        </span>
        <div className="text-sm">
          <p className="font-semibold text-ink">
            {offer.pendingFirst ? 'Your online booking discount is reserved' : `${offer.percent}% off for booking online`}
          </p>
          <p className="mt-0.5 text-muted">
            {offer.pendingFirst
              ? 'It applies to your pending first appointment.'
              : 'On your first visit. Pick a doctor to see your fee after the discount.'}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/** Doctor / treatment fee with the first-visit price next to it, for choice cards. */
export function FeeWithOffer({ fee }: { fee?: number | null }) {
  const offer = useFirstVisitOffer();
  if (fee == null) return <span>Fee at consultation</span>;
  if (!offer || offer.pendingFirst || !hasFee(fee)) return <span>{formatRupees(fee)}</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      <PriceTag fee={fee} percent={offer.percent} className="text-ink" />
      <span className="rounded-full bg-amber-100 px-1.5 py-px text-[10px] font-bold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">first visit</span>
    </span>
  );
}

interface BreakdownService {
  name: string;
  consultationFee?: number | null;
  offer?: ServiceOffer | null;
}

/**
 * How the booking will be paid, as the fee summary sees it:
 * ONLINE: consultation fee now (offers apply); AT_CLINIC: everything at the visit (no offers);
 * NONE: online payment isn't available for this booking, so it's paid at the clinic and offers still apply.
 */
export type FeePaymentMode = 'ONLINE' | 'AT_CLINIC' | 'NONE';

export interface BookingFees {
  /** First-visit percent off the consultation fee, when it applies. */
  firstVisit: number | null;
  /** Consultation fee after the first-visit discount; null when the doctor has no listed fee. */
  consultFinal: number | null;
  /** Treatment offer that is running or scheduled (for hints). */
  tOffer: ServiceOffer | null;
  /** Treatment offer percent, when it covers the chosen date and applies. */
  tPercent: number | null;
  /** Treatment fee after its offer; null when the treatment has no listed fee. */
  treatFinal: number | null;
  /** Everything after discounts; null when no fee is listed at all. */
  total: number | null;
}

/** Same rules and rounding as the server (AppointmentService / FirstVisitOfferService). */
export function computeFees(
  firstVisitOffer: FirstVisitOffer | null,
  doctorFee: number | null | undefined,
  service: BreakdownService | undefined,
  date: string | undefined,
  offersApply: boolean,
): BookingFees {
  const firstVisit = offersApply && !!firstVisitOffer && !firstVisitOffer.pendingFirst && hasFee(doctorFee) ? firstVisitOffer.percent : null;
  const consultFinal = hasFee(doctorFee) ? (firstVisit ? discountedFee(doctorFee, firstVisit) : doctorFee) : null;
  const tFee = service?.consultationFee;
  const tOffer = service?.offer && service.offer.status !== 'ENDED' ? service.offer : null;
  const tPercent = offersApply && offerCoversDate(tOffer, date) ? tOffer!.percent : null;
  const treatFinal = hasFee(tFee) ? (tPercent ? discountedFee(tFee, tPercent) : tFee) : null;
  const total = consultFinal == null && treatFinal == null ? null : (consultFinal ?? 0) + (treatFinal ?? 0);
  return { firstVisit, consultFinal, tOffer, tPercent, treatFinal, total };
}

function Line({ label, amount, struck, after, accent, sub }: { label: ReactNode; amount: ReactNode; struck?: boolean; after?: ReactNode; accent?: boolean; sub?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className={cn('min-w-0', accent ? 'inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-300' : 'text-muted')}>
        <span>{label}{sub && <span className="block text-xs font-normal text-muted">{sub}</span>}</span>
      </dt>
      <dd className={cn('shrink-0 font-medium', accent ? 'text-amber-700 dark:text-amber-300' : 'text-ink')}>
        {struck ? (
          <span className="inline-flex items-baseline gap-2">
            <s className="text-xs text-muted decoration-red-400/80 decoration-2">{amount}</s>
            <span className="font-semibold text-ink">{after}</span>
          </span>
        ) : (
          amount
        )}
      </dd>
    </div>
  );
}

const rupees = (n: number) => (n === 0 ? 'Free' : formatRupees(n));

/**
 * Fee summary above the submit button: the doctor's consultation fee (with the first-visit discount) and the
 * treatment fee (with a treatment offer covering the chosen date), then what is paid now and at the clinic.
 */
export function FeeBreakdown({ doctorName, doctorFee, service, date, payment = 'NONE' }: {
  doctorName: string;
  doctorFee?: number | null;
  service?: BreakdownService;
  date?: string;
  payment?: FeePaymentMode;
}) {
  const offer = useFirstVisitOffer();
  const { firstVisit, consultFinal, tOffer, tPercent, treatFinal, total } = computeFees(offer, doctorFee, service, date, payment !== 'AT_CLINIC');
  const missed = payment === 'AT_CLINIC' ? computeFees(offer, doctorFee, service, date, true) : null;
  const missedOffers = !!missed && (!!missed.firstVisit || !!missed.tPercent);
  const tFee = service?.consultationFee;
  const anyDiscount = !!firstVisit || !!tPercent;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
      className={cn('relative overflow-hidden rounded-2xl p-px', anyDiscount ? 'bg-gradient-to-br from-amber-300 via-brand-400 to-sky-soft-500' : 'bg-slate-200 dark:bg-white/10')}
    >
      <div className="relative rounded-[15px] bg-surface p-4 sm:p-5">
        {anyDiscount && <Shine />}
        <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Fee summary</p>
        <dl className="mt-3 space-y-2 text-sm">
          <Line
            label={`Consultation · ${doctorName}`}
            amount={doctorFee == null ? 'Fee at consultation' : formatRupees(doctorFee)}
            struck={!!firstVisit && consultFinal != null}
            after={consultFinal != null ? rupees(consultFinal) : null}
          />
          {firstVisit && hasFee(doctorFee) && (
            <Line label={<><Sparkles className="mr-1 inline size-4" aria-hidden />First visit offer ({firstVisit}% off)</>} amount={`-${formatRupees(doctorFee - consultFinal!)}`} accent />
          )}

          {service && (
            <>
              <Line
                label={`Treatment · ${service.name}`}
                amount={tFee == null ? 'Fee at consultation' : formatRupees(tFee)}
                struck={!!tPercent && treatFinal != null}
                after={treatFinal != null ? rupees(treatFinal) : null}
              />
              {tPercent && (
                <Line
                  label={<><Sparkles className="mr-1 inline size-4" aria-hidden />Treatment offer ({tPercent}% off)</>}
                  sub={hasFee(tFee) ? `For appointments ${offerRange(tOffer!)}` : 'Applied to the treatment fee at the clinic'}
                  amount={hasFee(tFee) ? `-${formatRupees(tFee - treatFinal!)}` : `${tPercent}% off`}
                  accent
                />
              )}
            </>
          )}

          {payment === 'ONLINE' && consultFinal != null ? (
            <div className="space-y-1.5 border-t border-dashed border-slate-200 pt-2 dark:border-white/10">
              <div className="flex items-center justify-between">
                <dt className="font-semibold text-ink">Pay now online</dt>
                <dd className="font-display text-2xl font-semibold text-ink">{rupees(consultFinal)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Pay at the clinic</dt>
                <dd className="text-right font-medium text-ink">
                  {treatFinal != null ? rupees(treatFinal) : service ? 'Treatment fee at consultation' : '-'}
                </dd>
              </div>
            </div>
          ) : total != null ? (
            <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-2 dark:border-white/10">
              <dt className="font-semibold text-ink">Pay at the clinic</dt>
              <dd className="text-right font-display text-2xl font-semibold text-ink">
                {rupees(total)}
                {service && tFee == null && <span className="block font-sans text-xs font-normal text-muted">+ treatment fee at consultation</span>}
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-3 space-y-1 text-xs text-muted">
          {missedOffers && (
            <p className="font-medium text-amber-700 dark:text-amber-300">Offers apply only when you pay the consultation fee online.</p>
          )}
          {payment !== 'AT_CLINIC' && offer && !offer.pendingFirst && !hasFee(doctorFee) && (
            <p>The {offer.percent}% first-visit discount applies only to doctors with a listed consultation fee.</p>
          )}
          {offer?.pendingFirst && <p>Your first-visit discount is reserved for a booking that is waiting for payment.</p>}
          {payment !== 'AT_CLINIC' && tOffer && !offerCoversDate(tOffer, date) && (
            <p className="font-medium text-amber-700 dark:text-amber-300">
              {tOffer.percent}% off {service!.name} for appointments {offerRange(tOffer)}.{' '}
              {date ? 'Pick a date in that range to get it.' : 'Pick a date in that range.'}
            </p>
          )}
          {service && tFee == null && doctorFee == null && <p>Fees are set at the consultation.</p>}
        </div>
      </div>
    </motion.div>
  );
}

/** Fee lines inside the booking confirmation, from what the server saved on the appointment. */
export function BookingSuccessOffer({ snapshot }: { snapshot: FeeSnapshot & Pick<BookingConfirmation, 'paymentStatus' | 'amountPaid'> }) {
  const { consultation, treatment, total } = feeParts(snapshot);
  const paid = snapshot.paymentStatus === 'PAID';
  const dueAtClinic = paid ? treatment.final : total;
  if (!paid && total == null && !treatment.percent) return null;
  const pill = 'flex flex-wrap items-center justify-center gap-2 rounded-full bg-amber-50 px-4 py-2 font-medium text-amber-800 ring-1 ring-amber-200 dark:bg-amber-400/10 dark:ring-amber-400/25';
  return (
    <div className="mx-auto mt-5 max-w-md space-y-2 text-sm">
      {paid && (
        <p className="flex flex-wrap items-center justify-center gap-2 rounded-full bg-emerald-50 px-4 py-2 font-semibold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-400/10 dark:ring-emerald-400/25">
          <Check className="size-4" aria-hidden />
          Paid online: {rupees(snapshot.amountPaid ?? consultation.final ?? 0)}
        </p>
      )}
      {consultation.percent && (
        <p className={pill}>
          <Sparkles className="size-4" aria-hidden />
          First visit: {consultation.percent}% off your consultation
        </p>
      )}
      {treatment.percent && (
        <p className={pill}>
          <BadgePercent className="size-4" aria-hidden />
          Treatment offer: {treatment.percent}% off{treatment.fee == null ? ', applied at the clinic' : ''}
        </p>
      )}
      <ClinicDue
        consultation={paid ? undefined : consultation}
        treatment={treatment}
        total={dueAtClinic}
      />
    </div>
  );
}

/** "To pay at the clinic": consultation (unless paid online) and treatment, each with its price or "at consultation". */
function ClinicDue({ consultation, treatment, total }: { consultation?: FeePart; treatment: FeePart; total: number | null }) {
  const row = (label: string, part: FeePart) => (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium text-ink">
        {part.final != null ? rupees(part.final) : 'Fee at consultation'}
        {part.percent && part.fee == null && <span className="ml-1 text-xs font-semibold text-amber-700 dark:text-amber-300">{part.percent}% off</span>}
      </dd>
    </div>
  );
  const allListed = (consultation ? consultation.final != null : true) && treatment.final != null;
  return (
    <div className="mx-auto mt-3 max-w-xs rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-left dark:border-white/10 dark:bg-white/[0.03]">
      <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted uppercase">To pay at the clinic</p>
      <dl className="space-y-1">
        {consultation && row('Consultation', consultation)}
        {row('Treatment', treatment)}
        {total != null && consultation && (
          <div className="flex items-baseline justify-between gap-4 border-t border-dashed border-slate-200 pt-1 dark:border-white/10">
            <dt className="font-semibold text-ink">{allListed ? 'Total' : 'Total so far'}</dt>
            <dd className="font-semibold text-ink">{rupees(total)}{!allListed && <span className="font-normal text-muted"> + treatment</span>}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

const DISMISS_KEY = 'firstVisitOfferDismissed';
const HIDE_ON = ['/book', '/profile'];

/**
 * Small pill that slides in at the bottom-left once the visitor has scrolled a little (every page except booking).
 * Dismissing it hides it for the rest of the browser session.
 */
export function FloatingOfferPill() {
  const offer = useFirstVisitOffer();
  const { pathname } = useLocation();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(DISMISS_KEY) === '1');

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 700));
  useEffect(() => setScrolled(window.scrollY > 700), [pathname]);

  const show = !!offer && !offer.pendingFirst && scrolled && !dismissed && !HIDE_ON.some((p) => pathname.startsWith(p));
  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setDismissed(true);
  };

  return (
    <AnimatePresence>
      {show && offer && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.9 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="fixed bottom-4 left-4 z-30 max-w-[calc(100vw-6.5rem)]"
        >
          <div className="relative rounded-full bg-gradient-to-r from-amber-300 via-brand-400 to-sky-soft-500 p-px shadow-lift">
            <div className="relative flex items-center gap-1 rounded-full bg-surface py-1.5 pr-1.5 pl-1.5">
              <Shine />
              <Link to="/book" className="flex min-w-0 items-center gap-2.5 pr-1">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[11px] font-extrabold text-amber-950">
                  -{offer.percent}%
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-sm font-semibold text-ink">Book online, save {offer.percent}%</span>
                  <span className="block truncate text-xs text-muted">On your first consultation</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={dismiss}
                aria-label="Hide offer"
                className="flex size-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-ink dark:hover:bg-white/10"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
