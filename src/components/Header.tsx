'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { SITE_CONFIG } from '../config/site';
import { useCart } from '../context/CartContext';

export type NavSectionId = 'intro' | 'journey' | 'products' | 'benefits' | 'contact';

interface HeaderProps {
  activeSection: NavSectionId;
}

const NAV_ITEMS: { id: NavSectionId; label: string }[] = [
  { id: 'intro', label: 'Intro' },
  { id: 'journey', label: 'Journey' },
  { id: 'products', label: 'Products' },
  { id: 'benefits', label: 'Benefits' },
  { id: 'contact', label: 'Contact' },
];

/**
 * Seamless borderless top header:
 * - Zero hard dividing border line or solid green block
 * - Smooth vertical gradient dissolving organically into the background (deepens softly on scroll)
 * - Explicit unlayered CSS classes prevent Chrome `:link` / `:visited` blue & purple overrides!
 */
export const Header = memo(function Header({ activeSection }: HeaderProps) {
  const { totalItems, openCart, badgePulseKey } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 36;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 transition-all duration-500"
      style={{
        background: scrolled
          ? 'linear-gradient(180deg, rgba(10, 20, 15, 0.88) 0%, rgba(10, 20, 15, 0.56) 60%, rgba(10, 20, 15, 0) 100%)'
          : 'linear-gradient(180deg, rgba(10, 20, 15, 0.58) 0%, rgba(10, 20, 15, 0.24) 55%, rgba(10, 20, 15, 0) 100%)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:h-[76px] sm:px-6">
        {/* Logo + LAKSHI KITHUL PRODUCTS */}
        <a
          href="#intro"
          className="lakshi-brand-link group flex min-w-0 items-center gap-2 rounded-full no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0ca6d] sm:gap-3"
          aria-label={`${SITE_CONFIG.brandName} — back to top`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#f0ca6d]/80 bg-[#f7f1e3] shadow-md shadow-black/35 transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11">
            <img
              src={ASSETS.brand.logo}
              alt="Lakshi Kithul Products logo"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </span>
          <span className="flex min-w-0 flex-col leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            <span className="truncate font-display text-[15px] font-semibold tracking-[0.12em] text-[#fcf9f2] sm:text-lg sm:tracking-[0.15em]">
              LAKSHI
            </span>
            <span
              className="mt-0.5 truncate text-[8.5px] font-semibold tracking-[0.16em] uppercase sm:text-[10px] sm:tracking-[0.2em]"
              style={{ color: '#f0ca6d' }}
            >
              Kithul Products
            </span>
          </span>
        </a>

        {/* Minimal Desktop Navigation — immune to browser link blue/visited purple */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-active={isActive ? 'true' : 'false'}
                className="lakshi-nav-link relative rounded-full px-4 py-2 text-sm font-medium tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0ca6d]"
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 bottom-0.5 h-[2px] rounded-full"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, #f0ca6d 50%, transparent 100%)',
                    }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Cart Badge Button */}
        <button
          type="button"
          onClick={openCart}
          aria-label={`Open shopping cart with ${totalItems} item${totalItems === 1 ? '' : 's'}`}
          className="relative inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#f0ca6d]/60 bg-[#0c1712]/65 px-2.5 py-2 text-sm font-medium text-[#fcf9f2] backdrop-blur-md transition-colors hover:border-[#f0ca6d] hover:bg-[#f0ca6d]/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0ca6d] sm:gap-2 sm:px-3.5"
        >
          <ShoppingBag className="h-4 w-4 text-[#f0ca6d]" aria-hidden="true" />
          <span className="hidden sm:inline">Cart</span>
          <span
            key={badgePulseKey}
            style={{
              backgroundColor: totalItems > 0 ? '#f0ca6d' : 'rgba(247,241,227,0.2)',
              color: totalItems > 0 ? '#23160c' : '#fcf9f2',
            }}
            className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
              totalItems > 0 ? 'animate-badge-pop' : ''
            }`}
          >
            {totalItems}
          </span>
        </button>
      </div>
    </header>
  );
});
