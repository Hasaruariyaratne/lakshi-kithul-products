'use client';

import { Check } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function CartToast() {
  const { lastAddedName, isOpen, openCart } = useCart();

  if (!lastAddedName || isOpen) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-40 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
    >
      <div className="flex items-center justify-between gap-3 rounded-full border border-gold-400/45 bg-forest-950/92 px-4 py-2.5 text-xs text-parchment-50 shadow-2xl shadow-black/50 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-400 text-bark-900">
            <Check className="h-3 w-3" aria-hidden="true" />
          </span>
          <span className="truncate">Added {lastAddedName}</span>
        </div>
        <button
          type="button"
          onClick={openCart}
          className="shrink-0 cursor-pointer font-semibold text-gold-400 hover:underline"
        >
          View Cart
        </button>
      </div>
    </div>
  );
}
