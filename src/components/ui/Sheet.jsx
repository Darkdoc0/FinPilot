import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { fade, springs } from './motion';

const isWide = () => typeof window !== 'undefined' && window.matchMedia?.('(min-width: 640px)').matches;

/** Bottom sheet on mobile (drag down to close), centered dialog on wider screens. */
export default function Sheet({ open, onClose, title, children }) {
  const panelRef = useRef(null);
  const dragControls = useDragControls();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // focus first focusable field
    const t = setTimeout(() => {
      panelRef.current?.querySelector('input, select, textarea, button:not(.sheet-close)')?.focus();
    }, 60);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      clearTimeout(t);
    };
  }, [open, onClose]);

  const wide = isWide();
  const hidden = wide ? { opacity: 0, scale: 0.92 } : { y: '100%' };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="sheet-backdrop"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fade}
        >
          <motion.div
            ref={panelRef}
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
            initial={hidden}
            animate={wide ? { opacity: 1, scale: 1 } : { y: 0 }}
            exit={hidden}
            transition={springs.gentle}
            drag={wide ? false : 'y'}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => (info.offset.y > 120 || info.velocity.y > 600) && onClose()}
          >
            {/* Drag only from the handle and title bar, so scrolling and inputs inside keep working. */}
            <div className="sheet-handle" onPointerDown={(e) => dragControls.start(e)} style={{ touchAction: 'none' }} />
            <div className="flex justify-between items-center mb-4" onPointerDown={(e) => !wide && dragControls.start(e)}>
              <h3 className="m-0 text-xl">{title}</h3>
              <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
