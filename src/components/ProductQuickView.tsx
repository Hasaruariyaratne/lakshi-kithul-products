import { useEffect, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Check, Move, ShoppingBag, X } from 'lucide-react';
import { formatLkr } from '../config/site';
import { useTuning } from '../context/TuningContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { Product } from '../types';

interface ProductQuickViewProps {
  product: Product;
  onClose: () => void;
  onAddAndOpenCart: (product: Product) => void;
}

/**
 * Clean, scrollable, centered Quick-View showcase modal:
 * - Always fits cleanly inside viewport (`max-h-[90svh]`, scrollable overlay)
 * - Shows ONLY the razor-sharp product scene photo (NO Front/Back Label tabs!)
 * - Live Zoom Speed & Pan/Drift Speed controlled via Toolkit #4
 */
export function ProductQuickView({ product, onClose, onAddAndOpenCart }: ProductQuickViewProps) {
  const { values } = useTuning();
  const prefersReducedMotion = useReducedMotion();
  const [pan, setPan] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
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

  const zoomDuration = `${(0.8 / Math.max(0.25, values.zoomSpeed)).toFixed(2)}s`;
  const driftEnabled = !prefersReducedMotion && values.rotateSpeed > 0.02 && pan === null;
  const driftDuration = `${(11 / Math.max(0.15, values.rotateSpeed)).toFixed(2)}s`;

  const stageStyle = {
    '--zoom-duration': zoomDuration,
    '--drift-duration': driftDuration,
  } as CSSProperties;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPan({ x: -nx * 18, y: -ny * 14 });
  };

  return createPortal(
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-fade fixed inset-0 bg-black/80 backdrop-blur-md"
      />

      <div className="relative z-10 my-auto grid max-h-[88svh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#e8c266]/40 bg-forest-950 shadow-2xl shadow-black/75 md:grid-cols-12 md:overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product showcase"
          className="absolute right-3 top-3 z-30 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-parchment-200/25 bg-forest-950/85 text-parchment-100 backdrop-blur-md transition-colors hover:border-[#e8c266] hover:text-[#e8c266]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left: Product Scene Photo ONLY (no Front/Back Label tabs) */}
        <div
          style={stageStyle}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setPan(null)}
          className="relative flex h-[44svh] w-full items-center justify-center overflow-hidden bg-forest-950 sm:h-[52svh] md:col-span-6 md:h-auto md:max-h-[88svh]"
        >
          <div className="product-sharp-zoom h-full w-full">
            <img
              src={product.image}
              alt={product.imageAlt}
              className={`h-full w-full object-cover object-center transition-transform duration-300 ease-out ${
                driftEnabled ? 'product-ken-burns' : ''
              }`}
              style={
                pan
                  ? {
                      transform: `scale(1.1) translate3d(${pan.x.toFixed(1)}px, ${pan.y.toFixed(1)}px, 0)`,
                    }
                  : undefined
              }
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent"
          />

          <span className="absolute bottom-3 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-forest-950/70 px-3 py-1 text-[10px] text-parchment-100/85 backdrop-blur-sm">
            <Move className="h-3 w-3 text-[#e8c266]" aria-hidden="true" />
            <span>Hover to pan</span>
          </span>
        </div>

        {/* Right: Product Info & Checkout CTA (scrolls independently if screen is short) */}
        <div className="flex flex-col justify-center overflow-y-auto p-6 sm:p-8 md:col-span-6 md:max-h-[88svh]">
          <span
            style={{ forcedColorAdjust: 'none', color: '#e8c266' }}
            className="text-[11px] font-semibold tracking-[0.18em] uppercase"
          >
            {product.sizeLabel} • {product.subtitle}
          </span>
          <h3
            id="quick-view-title"
            className="mt-1.5 font-display text-2xl font-semibold text-parchment-50 sm:text-3xl"
          >
            {product.name}
          </h3>

          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span
              style={{ forcedColorAdjust: 'none', color: '#f0ca6d' }}
              className="text-2xl font-semibold"
            >
              {formatLkr(product.priceLkr)}
            </span>
            {product.compareAtPriceLkr && (
              <span className="text-sm text-parchment-100/45 line-through">
                {formatLkr(product.compareAtPriceLkr)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-parchment-100/82">
            {product.description}
          </p>

          <ul className="mt-4 space-y-1.5">
            {product.highlights.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs text-parchment-100/85">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#e8c266]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {product.servingIdeas.map((idea) => (
              <span
                key={idea}
                className="rounded-full border border-parchment-200/18 bg-forest-900/70 px-2.5 py-1 text-[11px] text-parchment-100/78"
              >
                {idea}
              </span>
            ))}
          </div>

          <div className="mt-6 pt-2">
            {product.inStock ? (
              <button
                type="button"
                onClick={() => onAddAndOpenCart(product)}
                style={{ forcedColorAdjust: 'none' }}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#f0ca6d]/75 bg-gradient-to-r from-[#e5b955] to-[#f5d57d] px-5 py-3 text-sm font-semibold text-[#1e120a] shadow-lg shadow-black/35 transition-all hover:brightness-105"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Add &amp; Open Cart</span>
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-parchment-200/20 bg-forest-900/55 px-5 py-3 text-sm font-semibold text-parchment-100/45"
              >
                <span>Currently Out of Stock</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
