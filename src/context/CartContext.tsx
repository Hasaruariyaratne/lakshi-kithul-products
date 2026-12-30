'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PRODUCTS } from '../data/products';
import type { CartItem, Product } from '../types';
import { useStoreData } from './StoreDataContext';

const STORAGE_KEY = 'lakshi_kithul_cart_v1';

interface StoredCartEntry {
  productId: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotalLkr: number;
  isOpen: boolean;
  badgePulseKey: number;
  lastAddedName: string | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredEntries(): StoredCartEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredCartEntry[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is StoredCartEntry =>
        Boolean(entry) &&
        typeof entry.productId === 'string' &&
        Number.isFinite(entry.quantity) &&
        entry.quantity > 0,
    );
  } catch {
    return [];
  }
}

function hydrateEntries(entries: StoredCartEntry[], catalog: Product[]): CartItem[] {
  return entries
    .map((entry) => {
      const product =
        catalog.find((p) => p.id === entry.productId) ??
        PRODUCTS.find((p) => p.id === entry.productId);
      if (!product) return null;
      return { product, quantity: Math.min(99, Math.floor(entry.quantity)) };
    })
    .filter((item): item is CartItem => item !== null);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products, isLive } = useStoreData();
  const hydratedRef = useRef(false);
  const pendingEntriesRef = useRef<StoredCartEntry[] | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [badgePulseKey, setBadgePulseKey] = useState(0);
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);

  // Hydrate cart from localStorage strictly after SSR hydration to prevent React #418
  useEffect(() => {
    const entries = readStoredEntries();
    pendingEntriesRef.current = entries;
    hydratedRef.current = true;
    if (entries.length > 0) {
      setItems(hydrateEntries(entries, products));
    }
  }, []);

  // Sync cart items whenever live Supabase products finish loading or refresh
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (!isLive && products === PRODUCTS) return;
    setItems((prev) => {
      const currentEntries =
        pendingEntriesRef.current && pendingEntriesRef.current.length > 0
          ? pendingEntriesRef.current
          : prev.map((item) => ({ productId: item.product.id, quantity: item.quantity }));

      pendingEntriesRef.current = null;
      return currentEntries
        .map((entry) => {
          const liveProduct = products.find((p) => p.id === entry.productId);
          const existingItem = prev.find((item) => item.product.id === entry.productId);
          const product = liveProduct ?? existingItem?.product;
          if (!product) return null;
          return { product, quantity: Math.min(99, Math.floor(entry.quantity)) };
        })
        .filter((item): item is CartItem => item !== null);
    });
  }, [products, isLive]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const entries =
        pendingEntriesRef.current && pendingEntriesRef.current.length > items.length
          ? pendingEntriesRef.current
          : items.map((item) => ({
              productId: item.product.id,
              quantity: item.quantity,
            }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [items]);

  useEffect(() => {
    if (!lastAddedName) return;
    const timer = window.setTimeout(() => setLastAddedName(null), 2600);
    return () => window.clearTimeout(timer);
  }, [lastAddedName]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addItem = useCallback((product: Product, quantity = 1) => {
    if (quantity <= 0) return;
    pendingEntriesRef.current = null;
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
            : item,
        );
      }
      return [...prev, { product, quantity: Math.min(99, quantity) }];
    });
    setBadgePulseKey((k) => k + 1);
    setLastAddedName(`${product.name} (${product.sizeLabel})`);
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    pendingEntriesRef.current = null;
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(99, Math.floor(quantity)) }
          : item,
      ),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    pendingEntriesRef.current = null;
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    pendingEntriesRef.current = null;
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) => items.find((item) => item.product.id === productId)?.quantity ?? 0,
    [items],
  );

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotalLkr = useMemo(
    () => items.reduce((sum, item) => sum + item.product.priceLkr * item.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotalLkr,
      isOpen,
      badgePulseKey,
      lastAddedName,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    }),
    [
      items,
      totalItems,
      subtotalLkr,
      isOpen,
      badgePulseKey,
      lastAddedName,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
