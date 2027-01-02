'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { SITE_CONFIG } from '../config/site';
import { PRODUCTS } from '../data/products';
import type { LiveSiteSettings } from '../services/storeApi';
import type { Product } from '../types';

const HAS_SUPABASE_ENV = Boolean(
  (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim() &&
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim(),
);

export const DEFAULT_LIVE_SETTINGS: LiveSiteSettings = {
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  whatsappDisplay: SITE_CONFIG.whatsappDisplay,
  address: SITE_CONFIG.address,
  facebookPageName: SITE_CONFIG.facebookPageName,
  facebookPageUrl: SITE_CONFIG.facebookPageUrl,
  deliveryNote: `Delivery fee confirmed directly on WhatsApp (${SITE_CONFIG.whatsappDisplay}).`,
};

interface StoreDataContextValue {
  products: Product[];
  settings: LiveSiteSettings;
  isLive: boolean;
  loading: boolean;
  refreshStoreData: () => Promise<void>;
}

const StoreDataContext = createContext<StoreDataContextValue>({
  products: PRODUCTS,
  settings: DEFAULT_LIVE_SETTINGS,
  isLive: false,
  loading: false,
  refreshStoreData: async () => {},
});

interface StoreDataProviderProps {
  children: ReactNode;
  initialProducts?: Product[];
  initialSettings?: LiveSiteSettings;
  initialIsLive?: boolean;
}

export function StoreDataProvider({
  children,
  initialProducts,
  initialSettings,
  initialIsLive = false,
}: StoreDataProviderProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts ?? PRODUCTS);
  const [settings, setSettings] = useState<LiveSiteSettings>(
    initialSettings ?? DEFAULT_LIVE_SETTINGS,
  );
  const [isLive, setIsLive] = useState(initialIsLive);
  const [loading, setLoading] = useState<boolean>(!initialIsLive && HAS_SUPABASE_ENV);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshStoreData = useCallback(async () => {
    if (!HAS_SUPABASE_ENV) {
      if (mountedRef.current) {
        setLoading(false);
        setIsLive(false);
      }
      return;
    }

    if (mountedRef.current) {
      setLoading(true);
    }

    try {
      // Lazy-load Supabase client & storeApi so @supabase/supabase-js stays out of the initial bundle
      const { fetchLiveProducts, fetchLiveSettings } = await import('../services/storeApi');
      const [productsResult, settingsResult] = await Promise.allSettled([
        fetchLiveProducts({ includeInactive: false }),
        fetchLiveSettings(),
      ]);

      if (!mountedRef.current) return;

      let liveLoaded = false;

      if (productsResult.status === 'fulfilled' && productsResult.value !== null) {
        setProducts(productsResult.value);
        liveLoaded = true;
      }

      if (settingsResult.status === 'fulfilled' && settingsResult.value !== null) {
        setSettings({
          ...DEFAULT_LIVE_SETTINGS,
          ...settingsResult.value,
        });
        liveLoaded = true;
      }

      setIsLive(liveLoaded);
    } catch {
      // Silently preserve bundled default products & site config on any failure
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Skip redundant client refetch when SSR already provided live DB data
  useEffect(() => {
    if (!initialIsLive && HAS_SUPABASE_ENV) {
      void refreshStoreData();
    }
  }, [initialIsLive, refreshStoreData]);

  const value = useMemo<StoreDataContextValue>(
    () => ({
      products,
      settings,
      isLive,
      loading,
      refreshStoreData,
    }),
    [products, settings, isLive, loading, refreshStoreData],
  );

  return <StoreDataContext.Provider value={value}>{children}</StoreDataContext.Provider>;
}

export function useStoreData(): StoreDataContextValue {
  return useContext(StoreDataContext);
}
