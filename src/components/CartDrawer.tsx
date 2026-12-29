import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, formatLkr, SITE_CONFIG } from '../config/site';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ProductVisual } from './ProductVisual';
import { VolumetricMist } from './VolumetricMist';

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotalLkr,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { settings } = useStoreData();

  const [customerName, setCustomerName] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // Lock page scrolling and listen for Escape when drawer/sheet is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeCart]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const whatsappMessage = useMemo(() => {
    const lines: string[] = [
      `Hello ${SITE_CONFIG.brandName}!`,
      'I would like to place the following order:',
      '',
    ];

    items.forEach(({ product, quantity }, idx) => {
      const lineTotal = product.priceLkr * quantity;
      lines.push(
        `${idx + 1}. ${product.name} (${product.sizeLabel}) × ${quantity} — ${formatLkr(lineTotal)}`,
      );
    });

    lines.push('');
    lines.push(`Estimated Subtotal: ${formatLkr(subtotalLkr)}`);

    if (customerName.trim()) {
      lines.push(`Name: ${customerName.trim()}`);
    }
    if (deliveryCity.trim()) {
      lines.push(`Delivery Area: ${deliveryCity.trim()}`);
    }
    if (orderNote.trim()) {
      lines.push(`Note: ${orderNote.trim()}`);
    }

    lines.push('');
    lines.push('Please confirm availability and delivery charges. Thank you!');
    return lines.join('\n');
  }, [items, subtotalLkr, customerName, deliveryCity, orderNote]);

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(whatsappMessage, settings.whatsappNumber),
    [whatsappMessage, settings.whatsappNumber],
  );

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
    } catch {
      // Clipboard API may be unavailable on insecure contexts
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Dimmed Backdrop */}
      <div
        onClick={closeCart}
        className="animate-backdrop-fade absolute inset-0 bg-black/68 backdrop-blur-sm"
      />

      {/* Responsive Container: Bottom sheet on mobile, slide-over drawer on desktop */}
      <aside
        className="animate-sheet-up md:animate-drawer-right relative z-10 flex max-h-[88svh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-gold-400/35 bg-forest-950 shadow-2xl shadow-black/65 md:h-full md:max-h-none md:max-w-md md:rounded-none md:rounded-l-3xl md:border-l md:border-t-0"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {/* Subtle live flowing mist inside the cart background */}
        <VolumetricMist
          variant="ambient"
          reducedMotion={prefersReducedMotion}
          className="z-0 opacity-45"
        />

        {/* Mobile bottom-sheet grab handle */}
        <div className="relative z-10 flex justify-center pt-2.5 md:hidden" aria-hidden="true">
          <span className="h-1.5 w-12 rounded-full bg-parchment-200/25" />
        </div>

        {/* Drawer Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-parchment-200/14 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold-400" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="font-display text-xl font-semibold text-parchment-50"
            >
              Your Cart
            </h2>
            <span className="rounded-full bg-gold-400/15 px-2 py-0.5 text-xs font-semibold text-gold-400">
              {totalItems}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="cursor-pointer rounded-full px-2.5 py-1 text-xs text-parchment-100/60 transition-colors hover:bg-parchment-100/10 hover:text-parchment-50"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={closeCart}
              aria-label="Close cart"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-parchment-200/18 text-parchment-100/80 transition-colors hover:border-gold-400 hover:text-gold-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/30 bg-forest-900/70">
              <ShoppingBag className="h-7 w-7 text-gold-400/80" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-parchment-50">
              Your basket is empty
            </h3>
            <p className="mt-2 max-w-xs text-sm text-parchment-100/68">
              Explore our pure Kothmale Kithul treacle, artisan jaggery, and gift boxes to start
              your WhatsApp order.
            </p>
            <a
              href="#products"
              onClick={closeCart}
              style={{ forcedColorAdjust: 'none' }}
              className="mt-6 inline-flex items-center rounded-full border border-[#f0ca6d]/70 bg-forest-900/75 px-6 py-2.5 text-sm font-semibold text-[#f5d57d] no-underline backdrop-blur-md transition-all hover:border-[#f0ca6d] hover:bg-gradient-to-r hover:from-[#e5b955] hover:to-[#f5d57d] hover:!text-[#1e120a]"
            >
              Browse Products
            </a>
          </div>
        ) : (
          <>
            {/* Scrollable Line Items & Optional Delivery Info */}
            <div data-lenis-prevent className="relative z-10 flex-1 space-y-4 overflow-y-auto px-5 py-4">
              <ul className="space-y-3">
                {items.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="flex gap-3.5 rounded-2xl border border-parchment-200/14 bg-forest-900/55 p-3"
                  >
                    <ProductVisual
                      product={product}
                      compact
                      className="h-20 w-18 shrink-0 rounded-xl"
                    />

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-base font-semibold text-parchment-50">
                            {product.name}
                          </h3>
                          <p className="text-xs text-parchment-100/65">
                            {product.sizeLabel} • {formatLkr(product.priceLkr)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          aria-label={`Remove ${product.name} ${product.sizeLabel}`}
                          className="cursor-pointer rounded-full p-1 text-parchment-100/45 transition-colors hover:bg-parchment-100/10 hover:text-amber-300"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-full border border-parchment-200/20 bg-forest-950/75 p-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-parchment-100 transition-colors hover:bg-parchment-100/12"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-semibold text-parchment-50">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-parchment-100 transition-colors hover:bg-parchment-100/12"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-gold-400">
                          {formatLkr(product.priceLkr * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Optional Pre-filled Order Details */}
              <div className="space-y-2.5 rounded-2xl border border-parchment-200/12 bg-forest-900/40 p-3.5">
                <p className="text-[11px] font-medium tracking-[0.14em] text-gold-400/90 uppercase">
                  Optional Delivery Details
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    aria-label="Your name"
                    className="w-full rounded-xl border border-parchment-200/18 bg-forest-950/75 px-3 py-2 text-xs text-parchment-50 placeholder:text-parchment-100/40 focus:border-gold-400 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    placeholder="City / area"
                    aria-label="City or delivery area"
                    className="w-full rounded-xl border border-parchment-200/18 bg-forest-950/75 px-3 py-2 text-xs text-parchment-50 placeholder:text-parchment-100/40 focus:border-gold-400 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Gift note or preferred delivery time (optional)"
                  aria-label="Order note"
                  className="w-full rounded-xl border border-parchment-200/18 bg-forest-950/75 px-3 py-2 text-xs text-parchment-50 placeholder:text-parchment-100/40 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Footer Checkout CTA */}
            <div className="relative z-10 border-t border-parchment-200/15 bg-forest-950/90 px-5 py-4 backdrop-blur-md">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-parchment-100/75">Estimated Subtotal</span>
                <span className="font-display text-2xl font-semibold text-parchment-50">
                  {formatLkr(subtotalLkr)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-parchment-100/52">
                {settings.deliveryNote}
              </p>

              <div className="mt-4 flex gap-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#0b2314] shadow-lg shadow-black/30 transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
                >
                  <MessageCircle className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Checkout on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  title="Copy WhatsApp order message"
                  aria-label="Copy order message"
                  className="inline-flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-parchment-200/22 bg-forest-900/75 text-parchment-100 transition-colors hover:border-gold-400 hover:text-gold-400"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
