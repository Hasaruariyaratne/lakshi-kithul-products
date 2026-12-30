'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface ModalShellProps {
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  containerClassName?: string;
}

/**
 * Accessible portal modal shell: locks body scroll, handles Escape, and prevents Lenis hijacking.
 */
export function ModalShell({
  onClose,
  labelledBy,
  children,
  containerClassName = 'flex items-center justify-center p-3 sm:p-6',
}: ModalShellProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      data-lenis-prevent
      className={`fixed inset-0 z-[70] overflow-y-auto ${containerClassName}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <div
        onClick={onClose}
        className="animate-backdrop-fade fixed inset-0 bg-black/80 backdrop-blur-md"
      />
      {children}
    </div>,
    document.body,
  );
}
