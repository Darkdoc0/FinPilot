import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useExitTransition } from './hooks';

/** Bottom sheet on mobile, centered dialog on wider screens. */
export default function Sheet({ open, onClose, title, children }) {
  const { mounted, closing } = useExitTransition(open, 240);
  const panelRef = useRef(null);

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

  if (!mounted) return null;

  return createPortal(
    <div className={`sheet-backdrop ${closing ? 'is-closing' : ''}`} onClick={onClose}>
      <div
        ref={panelRef}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-handle" />
        <div className="flex justify-between items-center mb-4">
          <h3 className="m-0 text-xl">{title}</h3>
          <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}
