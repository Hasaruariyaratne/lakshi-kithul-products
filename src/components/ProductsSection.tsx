import { useState } from 'react';
import { Eye, Minus, Plus, ShoppingBag } from 'lucide-react';
import { formatLkr } from '../config/site';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { PRODUCT_CATEGORIES } from '../data/products';
import type { Product, ProductCategory } from '../types';
import { ProductQuickView } from './ProductQuickView';
import { ProductVisual } from './ProductVisual';

type FilterId = 'all' | ProductCategory;

export function ProductsSection() {
  const [selectedCategory, setSelectedCategory] = useState<FilterId>('all');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const { addItem, updateQuantity, getItemQuantity, openCart } = useCart();
  const { products, isLive } = useStoreData();

  const filteredProducts =
    selectedCategory === 'all'
      ? products
      : products.filter((product) => product.category === selectedCategory);

  return (
    <section
      id="products"
      className="relative scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Heading & Filters */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-gold-400 uppercase">
              From Kothmale Palms
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-parchment-50 sm:text-4xl">
              Our Kithul Collection
            </h2>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-parchment-100/76 sm:text-base">
              Bottled pure without added sugar or preservatives. Tap the eye icon on any item to
              inspect it up close emerging from the Kothmale mist.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter products by category"
            className="flex flex-wrap items-center gap-2"
          >
            {PRODUCT_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition-colors sm:text-sm ${
                    isActive
                      ? 'border-gold-400 bg-gold-400 text-bark-900'
                      : 'border-parchment-200/20 bg-forest-900/50 text-parchment-100/80 hover:border-gold-400/50 hover:text-parchment-50'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => {
            const qtyInCart = getItemQuantity(product.id);
            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-parchment-200/18 bg-forest-950/68 shadow-2xl shadow-black/35 backdrop-blur-md transition-all duration-300 hover:border-gold-400/55 hover:bg-forest-900/78"
              >
                {/* Photorealistic Kothmale Scene Photograph */}
                <div className="relative">
                  <ProductVisual product={product} className="aspect-[3/4] w-full" />

                  {!product.inStock ? (
                    <span className="absolute left-3 top-3 z-30 rounded-full border border-amber-300/45 bg-bark-900/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-amber-200 uppercase backdrop-blur-sm">
                      Out of Stock
                    </span>
                  ) : product.badge ? (
                    <span className="absolute left-3 top-3 z-30 rounded-full border border-gold-400/45 bg-forest-950/82 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-gold-400 uppercase backdrop-blur-sm">
                      {product.badge}
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(product)}
                    aria-label={`Quick view ${product.name} ${product.sizeLabel}`}
                    className="absolute right-3 top-3 z-30 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gold-400/45 bg-forest-950/78 text-parchment-50 shadow-md backdrop-blur-sm transition-all hover:scale-110 hover:bg-gold-400 hover:text-bark-900"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-semibold leading-snug text-parchment-50">
                        {product.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-parchment-100/65">{product.subtitle}</p>
                    </div>
                    <span className="shrink-0 rounded-md border border-parchment-200/18 bg-forest-900/70 px-2 py-0.5 text-[11px] font-medium text-gold-400">
                      {product.sizeLabel}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-parchment-100/75">
                    {product.description}
                  </p>

                  {/* Pricing & Cart Action */}
                  <div className="mt-auto pt-5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-semibold tracking-tight text-parchment-50">
                        {formatLkr(product.priceLkr)}
                      </span>
                      {product.compareAtPriceLkr && (
                        <span className="text-xs text-parchment-100/45 line-through">
                          {formatLkr(product.compareAtPriceLkr)}
                        </span>
                      )}
                    </div>

                    <div className="mt-3">
                      {!product.inStock ? (
                        <button
                          type="button"
                          disabled
                          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-parchment-200/18 bg-forest-900/45 px-4 py-2.5 text-sm font-semibold text-parchment-100/45"
                        >
                          <span>Out of Stock</span>
                        </button>
                      ) : qtyInCart > 0 ? (
                        <div className="flex items-center gap-2">
                          <div className="flex flex-1 items-center justify-between rounded-full border border-gold-400/50 bg-forest-900/80 px-1.5 py-1">
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, qtyInCart - 1)}
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-parchment-100 transition-colors hover:bg-parchment-100/12"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="text-sm font-semibold text-parchment-50">
                              {qtyInCart}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, qtyInCart + 1)}
                              aria-label={`Increase quantity of ${product.name}`}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-parchment-100 transition-colors hover:bg-parchment-100/12"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={openCart}
                            className="cursor-pointer rounded-full bg-gold-400 px-3.5 py-2 text-xs font-semibold text-bark-900 transition-colors hover:bg-parchment-200"
                          >
                            View
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addItem(product, 1)}
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gold-400/55 bg-gold-400/12 px-4 py-2.5 text-sm font-semibold text-parchment-50 transition-all hover:bg-gold-400 hover:text-bark-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
                        >
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          <span>Add to Cart</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Catalog Source Note */}
        <p className="mt-6 text-center text-xs text-parchment-100/55">
          {isLive
            ? 'Live pricing and availability updated directly from Lakshi Kithul Products.'
            : 'All prices in LKR. Availability and delivery fees are confirmed on WhatsApp.'}
        </p>
      </div>

      {/* Misty Mountain Zoom-In & 3D Rotation Quick-View Modal */}
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddAndOpenCart={(prod) => {
            addItem(prod, 1);
            setQuickViewProduct(null);
            openCart();
          }}
        />
      )}
    </section>
  );
}
