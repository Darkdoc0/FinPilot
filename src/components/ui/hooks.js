import { useEffect, useState } from 'react';

const query = '(prefers-reduced-motion: reduce)';

/** True when the user asked for reduced motion, or when matchMedia is unavailable (e.g. tests). */
export function usePrefersReducedMotion() {
  const get = () =>
    typeof window === 'undefined' || typeof window.matchMedia !== 'function'
      ? true
      : window.matchMedia(query).matches;

  const [reduced, setReduced] = useState(get);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(query);
    const onChange = () => setReduced(mql.matches);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}

/**
 * Keeps a component mounted for `delay` ms after `isOpen` turns false,
 * so it can play an exit animation. Returns { mounted, closing }.
 */
export function useExitTransition(isOpen, delay = 240) {
  const [mounted, setMounted] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setClosing(false);
      return undefined;
    }
    if (!mounted) return undefined;
    setClosing(true);
    const t = setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, delay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, delay]);

  return { mounted, closing };
}

export const formatINR = (value, maxFractionDigits = 0) =>
  `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: maxFractionDigits })}`;
