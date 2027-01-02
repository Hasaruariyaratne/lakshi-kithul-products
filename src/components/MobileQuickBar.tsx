'use client';

import { memo } from 'react';
import { Compass, Leaf, ShoppingBag, Sparkles, TreePalm } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { NavSectionId } from './Header';

interface MobileQuickBarProps {
  activeSection: NavSectionId;
}

const QUICK_LINKS: { id: NavSectionId; label: string; icon: typeof Compass }[] = [
  { id: 'intro', label: 'Intro', icon: Sparkles },
  { id: 'journey', label: 'Journey', icon: TreePalm },
  { id: 'products', label: 'Products', icon: Compass },
  { id: 'benefits', label: 'Benefits', icon: Leaf },
];

export const MobileQuickBar = memo(function MobileQuickBar({ activeSection }: MobileQuickBarProps) {
  const { totalItems, openCart, badgePulseKey } = useCart();

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-parchment-200/15 bg-forest-950/90 backdrop-blur-lg md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="mx-auto grid min-h-[60px] w-full max-w-md grid-cols-5 items-center gap-0.5 px-1.5 py-1">
        {QUICK_LINKS.map(({ id, label, icon: Icon }) => {
          const isActive = activeSection === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              className={`flex min-h-[48px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1.5 text-[10.5px] font-medium leading-none transition-colors ${
                isActive ? 'text-gold-400' : 'text-parchment-100/70 active:text-parchment-50'
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span className="truncate whitespace-nowrap">{label}</span>
            </a>
          );
        })}

        <button
          type="button"
          onClick={openCart}
          aria-label={`Open cart (${totalItems} item${totalItems === 1 ? '' : 's'})`}
          className="relative flex min-h-[48px] min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1.5 text-[10.5px] font-medium leading-none text-parchment-50 transition-colors active:text-gold-400"
        >
          <span className="relative inline-flex">
            <ShoppingBag
              className={`h-[18px] w-[18px] shrink-0 ${totalItems > 0 ? 'text-gold-400' : 'text-parchment-100/80'}`}
              aria-hidden="true"
            />
            {totalItems > 0 && (
              <span
                key={badgePulseKey}
                className="animate-badge-pop absolute -right-2.5 -top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-gold-400 px-1 py-0.5 text-[10px] font-bold leading-none text-bark-900"
              >
                {totalItems}
              </span>
            )}
          </span>
          <span className="truncate whitespace-nowrap">Cart</span>
        </button>
      </div>
    </nav>
  );
});
