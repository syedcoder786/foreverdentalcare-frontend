import { Link } from 'react-router-dom';
import { useSite } from '../../hooks/usePublicData';
import { cn } from '../../utils/cn';

export function ToothMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="9" className="fill-brand-700" />
      <path
        d="M16 8.5c-2-1.5-6.5-2-8 1.5-1.25 3 .5 6 1.25 8.5.6 2 .75 5 2.25 5s1.5-3.5 2.5-5c.5-.75 1.5-.75 2 0 1 1.5 1 5 2.5 5s1.65-3 2.25-5c.75-2.5 2.5-5.5 1.25-8.5-1.5-3.5-6-3-8-1.5z"
        className="fill-white"
      />
    </svg>
  );
}

/** Clinic logo (uploaded in Admin -> Clinic settings) or the default mark, with name and tagline. */
export function Logo({ className, light }: { className?: string; light?: boolean }) {
  const { clinic } = useSite();
  return (
    <Link to="/" className={cn('flex min-w-0 items-center gap-2.5', className)} aria-label={`${clinic.clinicName} home`}>
      {clinic.logoUrl ? (
        <img src={clinic.logoUrl} alt="" className="size-9 shrink-0 rounded-xl object-contain" />
      ) : (
        <ToothMark className="size-9 shrink-0" />
      )}
      {/* Stays on one line when there's room; wraps (balanced) on narrow screens instead of pushing the header wider. */}
      <span className="min-w-0 leading-tight">
        <span className={cn('block text-balance font-display text-base/tight font-semibold sm:text-lg/tight', light ? 'text-white' : 'text-ink')}>{clinic.clinicName}</span>
        {clinic.tagline && (
          <span className={cn('mt-0.5 block truncate text-[11px] font-medium tracking-wide', light ? 'text-mint' : 'text-muted')}>{clinic.tagline}</span>
        )}
      </span>
    </Link>
  );
}
