import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  EyeOff,
  Loader2,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
} from 'lucide-react';
import { AdminLoginForm } from '../components/admin/AdminLoginForm';
import {
  ProductEditorModal,
  type AdminProduct,
} from '../components/admin/ProductEditorModal';
import { SettingsEditor } from '../components/admin/SettingsEditor';
import { ASSETS } from '../config/assets';
import { formatLkr, SITE_CONFIG } from '../config/site';
import { useStoreData } from '../context/StoreDataContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  deleteProduct,
  fetchLiveProducts,
  isUserAdmin,
  signOutAdmin,
  upsertProduct,
} from '../services/storeApi';
import type { Product } from '../types';

type AdminTab = 'products' | 'settings';

export function AdminPage() {
  const { products: fallbackProducts, refreshStoreData } = useStoreData();

  const [authChecking, setAuthChecking] = useState<boolean>(isSupabaseConfigured);
  const [user, setUser] = useState<User | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [adminProducts, setAdminProducts] = useState<AdminProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [tablesMissing, setTablesMissing] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isAdmin = isUserAdmin(user);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
  }, []);

  useEffect(() => {
    if (!notice || notice.type !== 'success') return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Hydrate Supabase Auth session and listen for changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setUser(data.session?.user ?? null);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
      })
      .finally(() => {
        if (!active) return;
        setAuthChecking(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setAuthChecking(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadAdminProducts = useCallback(async () => {
    if (!isSupabaseConfigured) return;

    setLoadingProducts(true);
    try {
      const live = await fetchLiveProducts({ includeInactive: true });
      if (live === null) {
        setTablesMissing(true);
        setAdminProducts(fallbackProducts);
      } else {
        setTablesMissing(false);
        setAdminProducts(live);
      }
    } catch {
      setTablesMissing(true);
      setAdminProducts(fallbackProducts);
    } finally {
      setLoadingProducts(false);
    }
  }, [fallbackProducts]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminProducts();
    }
  }, [isAdmin, loadAdminProducts]);

  const handleRefresh = async () => {
    setNotice(null);
    await Promise.all([loadAdminProducts(), refreshStoreData()]);
  };

  const handleSignOut = async () => {
    try {
      await signOutAdmin();
      setUser(null);
      setConfirmDeleteId(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign out.';
      showNotice('error', msg);
    }
  };

  const handleToggleStock = async (item: AdminProduct) => {
    setNotice(null);
    setTogglingId(item.id);
    const nextInStock = !item.inStock;

    try {
      await upsertProduct({
        id: item.id,
        name: item.name,
        subtitle: item.subtitle,
        category: item.category,
        sizeLabel: item.sizeLabel,
        priceLkr: item.priceLkr,
        compareAtPriceLkr: item.compareAtPriceLkr ?? null,
        badge: item.badge ?? null,
        description: item.description,
        highlights: item.highlights,
        servingIdeas: item.servingIdeas,
        image: item.image,
        imageAlt: item.imageAlt,
        visualMode: item.visualMode,
        inStock: nextInStock,
        isActive: item.isActive !== false,
        sortOrder: item.sortOrder ?? 0,
      });

      setAdminProducts((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, inStock: nextInStock } : p)),
      );
      await refreshStoreData();
      showNotice(
        'success',
        `${item.name} (${item.sizeLabel}) marked as ${nextInStock ? 'In Stock' : 'Out of Stock'}.`,
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to update stock status. Make sure Supabase tables are set up.';
      showNotice('error', msg);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteProduct = async (item: AdminProduct) => {
    setNotice(null);
    setDeletingId(item.id);
    try {
      await deleteProduct(item.id);
      setAdminProducts((prev) => prev.filter((p) => p.id !== item.id));
      setConfirmDeleteId(null);
      await refreshStoreData();
      showNotice('success', `Deleted "${item.name} (${item.sizeLabel})".`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to delete product. Please check permissions.';
      showNotice('error', msg);
    } finally {
      setDeletingId(null);
    }
  };

  const handleProductSaved = async (saved: Product) => {
    const isUpdate = Boolean(editingProduct);
    setEditorOpen(false);
    setEditingProduct(null);
    await Promise.all([loadAdminProducts(), refreshStoreData()]);
    showNotice(
      'success',
      isUpdate
        ? `Updated "${saved.name} (${saved.sizeLabel})".`
        : `Created "${saved.name} (${saved.sizeLabel})".`,
    );
  };

  const stats = useMemo(() => {
    const total = adminProducts.length;
    const inStockCount = adminProducts.filter((p) => p.inStock).length;
    const outOfStockCount = total - inStockCount;
    const hiddenCount = adminProducts.filter((p) => p.isActive === false).length;
    return { total, inStockCount, outOfStockCount, hiddenCount };
  }, [adminProducts]);

  // Loading auth screen
  if (authChecking) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-forest-950 text-parchment-100">
        <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-[#f0ca6d]/50 bg-forest-900 p-1">
          <img
            src={ASSETS.brand.logo}
            alt={SITE_CONFIG.brandName}
            className="h-full w-full rounded-full object-cover"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-[#e5c171]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Checking admin session…
        </div>
      </div>
    );
  }

  // Not configured
  if (!isSupabaseConfigured) {
    return <AdminLoginForm configError />;
  }

  // Not signed in
  if (!user) {
    return <AdminLoginForm />;
  }

  // Signed in without admin role claim
  if (!isAdmin) {
    return (
      <AdminLoginForm
        nonAdminUserEmail={user.email ?? 'Signed-in account'}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <div className="min-h-svh bg-[#0c1712] text-parchment-100">
      {/* Subtle luxury top radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(229, 193, 113, 0.11), transparent 70%)',
        }}
      />

      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-gold-400/20 bg-[#0c1712]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={ASSETS.brand.logo}
              alt={`${SITE_CONFIG.brandName} logo`}
              className="h-10 w-10 shrink-0 rounded-full border border-[#f0ca6d]/50 object-cover"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate font-display text-lg font-semibold text-parchment-50 sm:text-xl">
                  {SITE_CONFIG.shortName}
                </span>
                <span className="inline-flex items-center rounded-full border border-[#f0ca6d]/40 bg-[#f0ca6d]/12 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.15em] text-[#f0ca6d] uppercase">
                  Admin Panel
                </span>
              </div>
              <p className="hidden truncate text-[11px] text-parchment-100/55 sm:block">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-gold-400/30 bg-[#15241d] px-3.5 text-xs font-medium text-[#e5c171] transition-colors hover:border-[#f0ca6d] hover:text-parchment-50 sm:px-4"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">View Store</span>
            </a>

            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={loadingProducts}
              aria-label="Refresh store data"
              title="Refresh store data"
              className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border border-parchment-200/20 bg-[#15241d] text-parchment-100 transition-colors hover:border-[#f0ca6d] hover:text-[#f0ca6d] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingProducts ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-parchment-200/20 bg-[#15241d] px-3.5 text-xs font-medium text-parchment-100 transition-colors hover:border-red-400/50 hover:text-red-200 sm:px-4"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 py-6 pb-16 sm:px-6 sm:py-8">
        {/* Supabase Tables Setup Warning Banner */}
        {tablesMissing && (
          <div className="rounded-2xl border border-[#f0ca6d]/40 bg-[#f0ca6d]/10 p-4 text-sm text-parchment-100">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#f0ca6d]" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-[#f0ca6d]">
                  Database tables not found — setup required
                </p>
                <p className="text-xs leading-relaxed text-parchment-100/80">
                  Paste and run{' '}
                  <code className="rounded bg-black/40 px-1.5 py-0.5 text-[11px] text-[#f0ca6d]">
                    supabase/schema.sql
                  </code>{' '}
                  in your Supabase SQL Editor to create the{' '}
                  <code className="rounded bg-black/40 px-1 py-0.5 text-[11px]">products</code>,{' '}
                  <code className="rounded bg-black/40 px-1 py-0.5 text-[11px]">site_settings</code>,
                  and storage bucket policies. Showing bundled fallback products below until setup
                  is complete.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Inline Feedback Notice */}
        {notice && (
          <div
            role={notice.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs leading-relaxed ${
              notice.type === 'success'
                ? 'border-emerald-400/35 bg-emerald-950/60 text-emerald-200'
                : 'border-red-400/35 bg-red-950/60 text-red-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {notice.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
              )}
              <span>{notice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="shrink-0 cursor-pointer text-[11px] opacity-75 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Summary Stats */}
        <section aria-label="Catalog summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-gold-400/18 bg-[#15241d]/75 p-4">
            <p className="text-[11px] font-medium tracking-[0.12em] text-parchment-100/55 uppercase">
              Total Products
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-parchment-50 sm:text-3xl">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-400/18 bg-[#15241d]/75 p-4">
            <p className="text-[11px] font-medium tracking-[0.12em] text-parchment-100/55 uppercase">
              In Stock
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-emerald-300 sm:text-3xl">
              {stats.inStockCount}
            </p>
          </div>
          <div className="rounded-2xl border border-red-400/18 bg-[#15241d]/75 p-4">
            <p className="text-[11px] font-medium tracking-[0.12em] text-parchment-100/55 uppercase">
              Out of Stock
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-red-300 sm:text-3xl">
              {stats.outOfStockCount}
            </p>
          </div>
          <div className="rounded-2xl border border-parchment-200/15 bg-[#15241d]/75 p-4">
            <p className="text-[11px] font-medium tracking-[0.12em] text-parchment-100/55 uppercase">
              Hidden Drafts
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-[#e5c171] sm:text-3xl">
              {stats.hiddenCount}
            </p>
          </div>
        </section>

        {/* Navigation Tabs + Primary Action */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Admin sections"
            className="inline-flex w-full rounded-full border border-gold-400/22 bg-[#15241d] p-1 sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'products'}
              onClick={() => setActiveTab('products')}
              className={`inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-all sm:flex-initial ${
                activeTab === 'products'
                  ? 'bg-gradient-to-r from-[#d6aa4f] via-[#f0ca6d] to-[#d9af57] text-[#0c1712] shadow'
                  : 'text-parchment-100/75 hover:text-[#f0ca6d]'
              }`}
            >
              <Package className="h-4 w-4" aria-hidden="true" />
              Products
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'settings'}
              onClick={() => setActiveTab('settings')}
              className={`inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-all sm:flex-initial ${
                activeTab === 'settings'
                  ? 'bg-gradient-to-r from-[#d6aa4f] via-[#f0ca6d] to-[#d9af57] text-[#0c1712] shadow'
                  : 'text-parchment-100/75 hover:text-[#f0ca6d]'
              }`}
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              Store Settings
            </button>
          </div>

          {activeTab === 'products' && (
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setEditorOpen(true);
              }}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d6aa4f] via-[#f0ca6d] to-[#d9af57] px-6 text-sm font-semibold text-[#0c1712] shadow-lg shadow-black/35 transition-all hover:brightness-105 sm:w-auto"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              Add Product
            </button>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === 'products' ? (
          loadingProducts && adminProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-gold-400/18 bg-[#15241d]/55 py-16 text-parchment-100/70">
              <Loader2 className="h-6 w-6 animate-spin text-[#f0ca6d]" aria-hidden="true" />
              <p className="text-sm">Loading product catalog…</p>
            </div>
          ) : adminProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-gold-400/18 bg-[#15241d]/55 px-6 py-16 text-center">
              <Package className="h-10 w-10 text-[#f0ca6d]/70" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-semibold text-parchment-50">
                No products yet
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-parchment-100/65">
                Add your first Kithul treacle, jaggery, or gift box to publish it on the storefront.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setEditorOpen(true);
                }}
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d6aa4f] via-[#f0ca6d] to-[#d9af57] px-6 text-sm font-semibold text-[#0c1712]"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                Add First Product
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {adminProducts.map((item) => {
                const isHidden = item.isActive === false;
                const isToggling = togglingId === item.id;
                const isDeleting = deletingId === item.id;
                const isConfirmingDelete = confirmDeleteId === item.id;

                return (
                  <article
                    key={item.id}
                    className={`flex flex-col overflow-hidden rounded-3xl border bg-[#15241d]/82 shadow-lg shadow-black/30 transition-colors ${
                      isHidden ? 'border-parchment-200/15 opacity-80' : 'border-gold-400/22'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-forest-950">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3">
                        <span className="rounded-full border border-gold-400/35 bg-[#0c1712]/80 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#f0ca6d] uppercase backdrop-blur-md">
                          {item.category.replace('-', ' ')}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {item.badge && (
                            <span className="rounded-full bg-[#f0ca6d] px-2.5 py-1 text-[10px] font-bold text-[#0c1712] shadow">
                              {item.badge}
                            </span>
                          )}
                          {isHidden && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-parchment-100/25 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-parchment-100 backdrop-blur-md">
                              <EyeOff className="h-3 w-3" aria-hidden="true" />
                              Hidden
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-xl font-semibold text-parchment-50">
                            {item.name}
                          </h3>
                          <p className="truncate text-xs text-parchment-100/60">
                            {item.subtitle || item.sizeLabel}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border border-parchment-200/18 bg-forest-950/80 px-2.5 py-1 text-[11px] font-medium text-parchment-100/85">
                          {item.sizeLabel}
                        </span>
                      </div>

                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-display text-2xl font-semibold text-[#f0ca6d]">
                          {formatLkr(item.priceLkr)}
                        </span>
                        {typeof item.compareAtPriceLkr === 'number' &&
                          item.compareAtPriceLkr > item.priceLkr && (
                            <span className="text-xs text-parchment-100/45 line-through">
                              {formatLkr(item.compareAtPriceLkr)}
                            </span>
                          )}
                      </div>

                      {/* Quick Stock Toggle */}
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => void handleToggleStock(item)}
                          disabled={isToggling || isDeleting}
                          className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-2xl border px-3.5 text-xs font-semibold transition-colors disabled:opacity-55 ${
                            item.inStock
                              ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/20'
                              : 'border-red-400/35 bg-red-500/12 text-red-200 hover:bg-red-500/20'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {isToggling ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <span
                                className={`h-2.5 w-2.5 rounded-full ${
                                  item.inStock ? 'bg-emerald-400' : 'bg-red-400'
                                }`}
                              />
                            )}
                            {item.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                          <span className="text-[11px] font-medium opacity-80">
                            Tap to switch
                          </span>
                        </button>
                      </div>

                      {/* Edit & Delete Actions */}
                      <div className="mt-3 flex flex-wrap gap-2 pt-1">
                        {isConfirmingDelete ? (
                          <div className="flex w-full gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={isDeleting}
                              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-full border border-parchment-200/20 bg-forest-950 px-3 text-xs font-medium text-parchment-100 hover:border-parchment-200/40 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteProduct(item)}
                              disabled={isDeleting}
                              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-red-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-55"
                            >
                              {isDeleting ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                  Deleting…
                                </>
                              ) : (
                                <>
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Confirm Delete
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(item);
                                setEditorOpen(true);
                              }}
                              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-gold-400/35 bg-forest-950/80 px-4 text-xs font-semibold text-[#f0ca6d] transition-colors hover:border-[#f0ca6d] hover:bg-[#f0ca6d]/12"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={`Delete ${item.name}`}
                              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-parchment-200/18 bg-forest-950/80 px-3.5 text-xs font-medium text-parchment-100/75 transition-colors hover:border-red-400/50 hover:bg-red-950/45 hover:text-red-200"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="hidden sm:inline">Delete</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : (
          <SettingsEditor
            onSaved={() => showNotice('success', 'Store settings updated successfully.')}
          />
        )}
      </main>

      {/* Product Add / Edit Modal */}
      <ProductEditorModal
        isOpen={editorOpen}
        product={editingProduct}
        defaultSortOrder={adminProducts.length}
        onClose={() => {
          setEditorOpen(false);
          setEditingProduct(null);
        }}
        onSaved={(saved) => {
          void handleProductSaved(saved);
        }}
      />
    </div>
  );
}
