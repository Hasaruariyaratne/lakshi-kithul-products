'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  ImagePlus,
  Loader2,
  X,
} from 'lucide-react';
import {
  uploadProductImage,
  upsertProduct,
  type ProductInput,
} from '../../services/storeApi';
import type { Product, ProductCategory } from '../../types';

export type AdminProduct = Product & {
  isActive?: boolean;
  sortOrder?: number;
};

interface ProductEditorModalProps {
  isOpen: boolean;
  product: AdminProduct | null;
  defaultSortOrder?: number;
  onClose: () => void;
  onSaved: (saved: Product) => void;
}

type VisualMode = 'bottle' | 'jaggery' | 'gift-collage';

function slugifyProductId(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function defaultVisualModeForCategory(category: ProductCategory): VisualMode {
  if (category === 'jaggery') return 'jaggery';
  if (category === 'gift-box') return 'gift-collage';
  return 'bottle';
}

function parseList(raw: string, allowNewlines: boolean): string[] {
  const parts = allowNewlines ? raw.split(/[\n,]+/) : raw.split(',');
  return parts.map((item) => item.trim()).filter(Boolean);
}

export function ProductEditorModal({
  isOpen,
  product,
  defaultSortOrder = 0,
  onClose,
  onSaved,
}: ProductEditorModalProps) {
  const isEditing = Boolean(product);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [id, setId] = useState('');
  const [idTouched, setIdTouched] = useState(false);
  const [category, setCategory] = useState<ProductCategory>('treacle');
  const [sizeLabel, setSizeLabel] = useState('');
  const [priceLkr, setPriceLkr] = useState('');
  const [compareAtPriceLkr, setCompareAtPriceLkr] = useState('');
  const [badge, setBadge] = useState('');
  const [inStock, setInStock] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState('0');
  const [visualMode, setVisualMode] = useState<VisualMode>('bottle');
  const [description, setDescription] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [servingIdeasText, setServingIdeasText] = useState('');
  const [image, setImage] = useState('');
  const [imageAlt, setImageAlt] = useState('');

  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setError(null);
    setUploadSuccess(false);
    setUploading(false);
    setSaving(false);

    if (product) {
      setName(product.name);
      setSubtitle(product.subtitle);
      setId(product.id);
      setIdTouched(true);
      setCategory(product.category);
      setSizeLabel(product.sizeLabel);
      setPriceLkr(String(product.priceLkr));
      setCompareAtPriceLkr(
        typeof product.compareAtPriceLkr === 'number' && product.compareAtPriceLkr > 0
          ? String(product.compareAtPriceLkr)
          : '',
      );
      setBadge(product.badge ?? '');
      setInStock(product.inStock);
      setIsActive(product.isActive !== false);
      setSortOrder(String(typeof product.sortOrder === 'number' ? product.sortOrder : defaultSortOrder));
      setVisualMode(product.visualMode);
      setDescription(product.description);
      setHighlightsText(product.highlights.join('\n'));
      setServingIdeasText(product.servingIdeas.join(', '));
      setImage(product.image);
      setImageAlt(product.imageAlt);
    } else {
      setName('');
      setSubtitle('');
      setId('');
      setIdTouched(false);
      setCategory('treacle');
      setSizeLabel('');
      setPriceLkr('');
      setCompareAtPriceLkr('');
      setBadge('');
      setInStock(true);
      setIsActive(true);
      setSortOrder(String(defaultSortOrder));
      setVisualMode('bottle');
      setDescription('');
      setHighlightsText('');
      setServingIdeasText('');
      setImage('');
      setImageAlt('');
    }
  }, [isOpen, product, defaultSortOrder]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving && !uploading) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, saving, uploading]);

  if (!isOpen) return null;

  const handleNameChange = (value: string) => {
    setName(value);
    if (!isEditing && !idTouched) {
      setId(slugifyProductId(value));
    }
  };

  const handleCategoryChange = (value: ProductCategory) => {
    setCategory(value);
    if (!isEditing) {
      setVisualMode(defaultVisualModeForCategory(value));
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }

    setError(null);
    setUploadSuccess(false);
    setUploading(true);

    try {
      const targetId = slugifyProductId(id || name) || `product-${Date.now()}`;
      const uploadedUrl = await uploadProductImage(file, targetId);
      setImage(uploadedUrl);
      if (!imageAlt.trim() && name.trim()) {
        setImageAlt(`Lakshi ${name.trim()}`);
      }
      setUploadSuccess(true);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Image upload failed. Please try again or paste an image URL.';
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const cleanId = slugifyProductId(id);
    const trimmedSize = sizeLabel.trim();
    const numericPrice = Number(priceLkr);
    const trimmedCompare = compareAtPriceLkr.trim();
    const numericCompare = trimmedCompare ? Number(trimmedCompare) : null;
    const numericSort = sortOrder.trim() === '' ? 0 : Math.round(Number(sortOrder));
    const trimmedImage = image.trim();

    if (!trimmedName) {
      setError('Product name is required.');
      return;
    }
    if (!cleanId) {
      setError('Product ID slug is required (letters, numbers, and hyphens).');
      return;
    }
    if (!trimmedSize) {
      setError('Size label is required (e.g. 375 ml, 250 g Pack).');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid price in LKR greater than 0.');
      return;
    }
    if (numericCompare !== null && (!Number.isFinite(numericCompare) || numericCompare < 0)) {
      setError('Compare-at price must be a valid positive number.');
      return;
    }
    if (!trimmedImage) {
      setError('Please upload a product photo or enter an image URL.');
      return;
    }

    const payload: ProductInput = {
      id: cleanId,
      name: trimmedName,
      subtitle: subtitle.trim(),
      category,
      sizeLabel: trimmedSize,
      priceLkr: Math.round(numericPrice),
      compareAtPriceLkr: numericCompare !== null ? Math.round(numericCompare) : null,
      badge: badge.trim() || null,
      description: description.trim(),
      highlights: parseList(highlightsText, true),
      servingIdeas: parseList(servingIdeasText, false),
      image: trimmedImage,
      imageAlt: imageAlt.trim() || `Lakshi ${trimmedName} ${trimmedSize}`,
      visualMode,
      inStock,
      isActive,
      sortOrder: Number.isFinite(numericSort) ? numericSort : 0,
    };

    setSaving(true);
    try {
      const saved = await upsertProduct(payload);
      onSaved(saved);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not save product. Please check your connection and permissions.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-editor-title"
    >
      <div
        onClick={() => {
          if (!saving && !uploading) onClose();
        }}
        className="animate-backdrop-fade absolute inset-0 bg-black/75 backdrop-blur-sm"
      />

      <div
        className="animate-sheet-up relative z-10 flex max-h-[94svh] w-full flex-col overflow-hidden rounded-t-3xl border border-gold-400/30 bg-[#0c1712] shadow-2xl shadow-black/70 sm:max-h-[90svh] sm:max-w-2xl sm:rounded-3xl"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-parchment-200/15 bg-[#15241d]/90 px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#f0ca6d] uppercase">
              {isEditing ? 'Edit Product' : 'New Product'}
            </p>
            <h2
              id="product-editor-title"
              className="font-display text-xl font-semibold text-parchment-50 sm:text-2xl"
            >
              {isEditing ? product?.name : 'Add Storefront Product'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving || uploading}
            aria-label="Close product editor"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-parchment-200/20 bg-forest-950/70 text-parchment-100 transition-colors hover:border-[#f0ca6d] hover:text-[#f0ca6d] disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-red-400/35 bg-red-950/55 px-3.5 py-3 text-xs leading-relaxed text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* Image Upload & Preview */}
            <div className="rounded-2xl border border-gold-400/20 bg-[#15241d]/75 p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-gold-400/25 bg-forest-950">
                  {image.trim() ? (
                    <img
                      src={image.trim()}
                      alt={imageAlt.trim() || 'Product preview'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-parchment-100/40">
                      <ImagePlus className="h-6 w-6" aria-hidden="true" />
                      <span className="text-[10px]">No image</span>
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/65">
                      <Loader2 className="h-6 w-6 animate-spin text-[#f0ca6d]" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading || saving}
                      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#f0ca6d]/50 bg-[#f0ca6d]/12 px-4 text-xs font-semibold text-[#f0ca6d] transition-colors hover:bg-[#f0ca6d]/22 disabled:opacity-55"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Uploading…
                        </>
                      ) : (
                        <>
                          <ImagePlus className="h-4 w-4" aria-hidden="true" />
                          Upload Photo
                        </>
                      )}
                    </button>
                    {uploadSuccess && !uploading && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Uploaded
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-parchment-100/55">
                    Pick from your phone camera/gallery or PC, or paste an image URL below.
                  </p>
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => {
                      setImage(e.target.value);
                      setUploadSuccess(false);
                    }}
                    placeholder="https://... or /assests/products/..."
                    aria-label="Image URL"
                    className="min-h-[44px] w-full rounded-xl border border-parchment-200/18 bg-forest-950/90 px-3 text-xs text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                  />
                </div>
              </div>
              <div className="mt-3">
                <label
                  htmlFor="product-image-alt"
                  className="mb-1 block text-[11px] font-medium text-parchment-100/70"
                >
                  Image Alt Text (accessibility)
                </label>
                <input
                  id="product-image-alt"
                  type="text"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="Lakshi 375ml Pure Kithul Treacle glass bottle"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/18 bg-forest-950/90 px-3 text-xs text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
            </div>

            {/* Name & Subtitle */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="product-name"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Product Name *
                </label>
                <input
                  id="product-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Kithul Treacle"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="product-subtitle"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Subtitle
                </label>
                <input
                  id="product-subtitle"
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Everyday Table Bottle"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
            </div>

            {/* ID Slug, Category, Size */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="product-id"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  ID Slug *
                </label>
                <input
                  id="product-id"
                  type="text"
                  required
                  disabled={isEditing}
                  value={id}
                  onChange={(e) => {
                    setIdTouched(true);
                    setId(slugifyProductId(e.target.value));
                  }}
                  placeholder="treacle-375ml"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 font-mono text-xs text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none disabled:cursor-not-allowed disabled:opacity-55"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="product-category"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Category *
                </label>
                <select
                  id="product-category"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d] px-3 text-sm text-parchment-50 focus:border-[#f0ca6d] focus:outline-none"
                >
                  <option value="treacle">Treacle</option>
                  <option value="jaggery">Jaggery</option>
                  <option value="gift-box">Gift Box</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="product-size"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Size Label *
                </label>
                <input
                  id="product-size"
                  type="text"
                  required
                  value={sizeLabel}
                  onChange={(e) => setSizeLabel(e.target.value)}
                  placeholder="375 ml"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
            </div>

            {/* Prices, Badge & Sort Order */}
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="product-price"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Price (LKR) *
                </label>
                <input
                  id="product-price"
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  required
                  value={priceLkr}
                  onChange={(e) => setPriceLkr(e.target.value)}
                  placeholder="1450"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="product-compare-price"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Compare-At
                </label>
                <input
                  id="product-compare-price"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={compareAtPriceLkr}
                  onChange={(e) => setCompareAtPriceLkr(e.target.value)}
                  placeholder="Optional"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="product-badge"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Badge
                </label>
                <input
                  id="product-badge"
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Best Value"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="product-sort"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Sort Order
                </label>
                <input
                  id="product-sort"
                  type="number"
                  step={1}
                  inputMode="numeric"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  placeholder="0"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
            </div>

            {/* Availability & Visibility Toggles */}
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                role="switch"
                aria-checked={inStock}
                onClick={() => setInStock((prev) => !prev)}
                className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-2xl border border-parchment-200/18 bg-[#15241d]/75 px-4 py-2.5 text-left transition-colors hover:border-[#f0ca6d]/45"
              >
                <div>
                  <p className="text-sm font-medium text-parchment-50">In Stock</p>
                  <p className="text-[11px] text-parchment-100/55">
                    {inStock ? 'Customers can add to bag' : 'Marked as Out of Stock'}
                  </p>
                </div>
                <span
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    inStock ? 'bg-emerald-500' : 'bg-parchment-100/20'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      inStock ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                onClick={() => setIsActive((prev) => !prev)}
                className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-2xl border border-parchment-200/18 bg-[#15241d]/75 px-4 py-2.5 text-left transition-colors hover:border-[#f0ca6d]/45"
              >
                <div>
                  <p className="text-sm font-medium text-parchment-50">Visible on Site</p>
                  <p className="text-[11px] text-parchment-100/55">
                    {isActive ? 'Shown on public storefront' : 'Hidden draft (admin only)'}
                  </p>
                </div>
                <span
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    isActive ? 'bg-[#f0ca6d]' : 'bg-parchment-100/20'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-[#0c1712] shadow transition-transform ${
                      isActive ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </span>
              </button>
            </div>

            {/* Visual Mode Selector */}
            <div className="space-y-1.5">
              <label
                htmlFor="product-visual-mode"
                className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
              >
                Display Style
              </label>
              <select
                id="product-visual-mode"
                value={visualMode}
                onChange={(e) => setVisualMode(e.target.value as VisualMode)}
                className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-[#15241d] px-3 text-sm text-parchment-50 focus:border-[#f0ca6d] focus:outline-none sm:max-w-xs"
              >
                <option value="bottle">Bottle Scene</option>
                <option value="jaggery">Jaggery Scene</option>
                <option value="gift-collage">Gift Box Collage</option>
              </select>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label
                htmlFor="product-description"
                className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
              >
                Description
              </label>
              <textarea
                id="product-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Small-batch 100% pure Kithul palm sap tapped in Kothmale..."
                className="w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 py-2.5 text-sm leading-relaxed text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
              />
            </div>

            {/* Highlights & Serving Ideas */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="product-highlights"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Highlights (comma or newline)
                </label>
                <textarea
                  id="product-highlights"
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  placeholder={'100% pure Kithul palm sap\nNo added sugar\nSingle-origin Kothmale'}
                  className="w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 py-2.5 text-xs leading-relaxed text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="product-serving"
                  className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
                >
                  Serving Ideas (comma separated)
                </label>
                <textarea
                  id="product-serving"
                  rows={3}
                  value={servingIdeasText}
                  onChange={(e) => setServingIdeasText(e.target.value)}
                  placeholder="Buffalo curd, Morning hoppers, Pancakes & toast"
                  className="w-full rounded-xl border border-parchment-200/20 bg-[#15241d]/75 px-3.5 py-2.5 text-xs leading-relaxed text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col-reverse gap-2.5 border-t border-parchment-200/15 bg-[#15241d]/95 px-5 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving || uploading}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-parchment-200/22 bg-transparent px-6 text-sm font-medium text-parchment-100 transition-colors hover:border-[#f0ca6d]/55 hover:text-[#f0ca6d] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d6aa4f] via-[#f0ca6d] to-[#d9af57] px-7 text-sm font-semibold text-[#0c1712] shadow-lg shadow-black/35 transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : isEditing ? (
                'Save Changes'
              ) : (
                'Create Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
