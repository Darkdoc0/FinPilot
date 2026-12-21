import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './hooks';

const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Counts from the previous value to `value`. Renders the final value immediately
 * when reduced motion is preferred.
 */
export default function AnimatedNumber({ value, duration = 900, format = (n) => Math.round(n).toLocaleString('en-IN'), className, style }) {
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);
  const fromRef = useRef(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      fromRef.current = value;
      return undefined;
    }
    const from = fromRef.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const current = from + (value - from) * easeOutExpo(t);
      setDisplay(current);
      if (t < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      fromRef.current = value;
    };
  }, [value, duration, reduced]);

  return (
    <span className={`tabular ${className || ''}`} style={style}>
      {format(display)}
    </span>
  );
}
