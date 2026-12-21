import { useEffect } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from './hooks';

/**
 * Counts from the previous value to `value` without re-rendering React on every frame.
 * Shows the final value at once when reduced motion is preferred (also in tests, which lack matchMedia).
 */
export default function AnimatedNumber({ value, duration = 900, format = (n) => Math.round(n).toLocaleString('en-IN'), className, style }) {
  const reduced = usePrefersReducedMotion();
  const count = useMotionValue(reduced ? value : 0);
  const text = useTransform(count, (n) => format(n));

  useEffect(() => {
    if (reduced) {
      count.set(value);
      return undefined;
    }
    const controls = animate(count, value, { duration: duration / 1000, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [count, value, duration, reduced]);

  const cls = `tabular ${className || ''}`;
  // Reduced motion: plain text, updated in the same render (Motion would update a frame later).
  if (reduced) return <span className={cls} style={style}>{format(value)}</span>;
  return (
    <motion.span className={cls} style={style}>
      {text}
    </motion.span>
  );
}
