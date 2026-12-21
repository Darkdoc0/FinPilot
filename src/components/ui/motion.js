// Shared Motion timings, so every animated element moves the same way.
// Reduced motion is handled once, by <MotionConfig reducedMotion="user"> in App.jsx.

export const springs = {
  snappy: { type: 'spring', stiffness: 420, damping: 34 }, // buttons, list items, toasts
  gentle: { type: 'spring', stiffness: 260, damping: 30 }, // sheets and panels landing
};

export const fade = { duration: 0.18, ease: [0.22, 1, 0.36, 1] };

/**
 * Props for a list row or card at position `i`: rises in (staggered by index), fades out on removal
 * while its neighbours slide into place (layout). Use inside <AnimatePresence>.
 */
export const listItem = (i = 0) => {
  const delay = Math.min(i, 8) * 0.04;
  return {
    layout: 'position',
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, scale: 0.96, transition: fade },
    transition: { default: springs.snappy, opacity: { ...fade, delay }, y: { ...springs.snappy, delay } },
  };
};
