'use client';

import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  quantity: number;
  itemName: string;
  onDecrement: () => void;
  onIncrement: () => void;
  compact?: boolean;
}

/**
 * Accessible quantity stepper with comfortable touch targets.
 */
export function QuantityStepper({
  quantity,
  itemName,
  onDecrement,
  onIncrement,
  compact = false,
}: QuantityStepperProps) {
  return (
    <div
      className={`inline-flex items-center justify-between rounded-full border ${
        compact
          ? 'border-parchment-200/20 bg-forest-950/75 p-0.5'
          : 'flex-1 border-gold-400/50 bg-forest-900/80 px-1.5 py-1'
      }`}
    >
      <button
        type="button"
        onClick={onDecrement}
        aria-label={`Decrease quantity of ${itemName}`}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-parchment-100 transition-colors hover:bg-parchment-100/12 focus-visible:outline-2 focus-visible:outline-gold-400"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span className="min-w-7 text-center text-xs font-semibold text-parchment-50 sm:text-sm">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label={`Increase quantity of ${itemName}`}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-parchment-100 transition-colors hover:bg-parchment-100/12 focus-visible:outline-2 focus-visible:outline-gold-400"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
