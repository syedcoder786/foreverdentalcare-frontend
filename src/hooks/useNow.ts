import { useSyncExternalStore } from 'react';

/**
 * One shared ticker per interval: every component asking for the same interval reads the same clock, so a page with
 * many countdowns runs one timer (and React batches their updates into one render) instead of one timer each.
 * Ticks stop while the tab is hidden and resume, refreshed, when it becomes visible again.
 */
interface Ticker {
  now: number;
  listeners: Set<() => void>;
  timer: number | undefined;
}

const tickers = new Map<number, Ticker>();

function start(intervalMs: number, t: Ticker) {
  if (t.timer !== undefined || document.visibilityState === 'hidden') return;
  t.timer = window.setInterval(() => {
    t.now = Date.now();
    t.listeners.forEach((l) => l());
  }, intervalMs);
}

function stop(t: Ticker) {
  if (t.timer !== undefined) window.clearInterval(t.timer);
  t.timer = undefined;
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    tickers.forEach((t, intervalMs) => {
      if (document.visibilityState === 'hidden') {
        stop(t);
      } else if (t.listeners.size > 0) {
        t.now = Date.now();
        t.listeners.forEach((l) => l());
        start(intervalMs, t);
      }
    });
  });
}

function ticker(intervalMs: number): Ticker {
  let t = tickers.get(intervalMs);
  if (!t) {
    t = { now: Date.now(), listeners: new Set(), timer: undefined };
    tickers.set(intervalMs, t);
  }
  return t;
}

const subscribers = new Map<number, (listener: () => void) => () => void>();

function subscribeFor(intervalMs: number) {
  let subscribe = subscribers.get(intervalMs);
  if (!subscribe) {
    subscribe = (listener: () => void) => {
      const t = ticker(intervalMs);
      if (t.listeners.size === 0) t.now = Date.now();
      t.listeners.add(listener);
      start(intervalMs, t);
      return () => {
        t.listeners.delete(listener);
        if (t.listeners.size === 0) stop(t);
      };
    };
    subscribers.set(intervalMs, subscribe);
  }
  return subscribe;
}

/** Current time in epoch ms, refreshed every `intervalMs`. */
export function useNow(intervalMs = 1000) {
  return useSyncExternalStore(subscribeFor(intervalMs), () => snapshot(intervalMs));
}

/** An idle ticker (no subscribers yet) catches up first, so a newly mounted component never starts from an old time. */
function snapshot(intervalMs: number): number {
  const t = ticker(intervalMs);
  if (t.listeners.size === 0 && Date.now() - t.now >= intervalMs) t.now = Date.now();
  return t.now;
}
