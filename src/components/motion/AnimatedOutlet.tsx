import { Suspense, useState, type ReactNode } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_OUT } from './Reveal';
import { PageSkeleton } from '../ui/Skeletons';
import { ScrollOnEnter } from '../layout/ScrollToTop';

/** Keeps the previous route's element mounted while it animates out. */
function FrozenOutlet() {
  const outlet = useOutlet();
  const [frozen] = useState(outlet);
  return frozen;
}

/** Route outlet with a fade/slide page transition. */
export function AnimatedOutlet({ offset = 14, fallback = <PageSkeleton /> }: { offset?: number; fallback?: ReactNode }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        // Kept short: with mode="wait" the exit and enter run back to back, so their sum is felt on every click.
        initial={{ opacity: 0, y: offset }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: EASE_OUT } }}
        exit={{ opacity: 0, transition: { duration: 0.1, ease: 'easeIn' } }}
      >
        {/* Scrolls once this page has actually mounted (after the previous page animated out). */}
        <ScrollOnEnter />
        <Suspense fallback={fallback}>
          <FrozenOutlet />
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}
