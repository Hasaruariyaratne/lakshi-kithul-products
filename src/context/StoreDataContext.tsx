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
import { isSupabaseConfigured } from '../lib/supabase';
import {
  fetchLiveProducts,
  fetchLiveSettings,
  type LiveSiteSettings,
} from '../services/storeApi';
import type { Product } from '../types';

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
  const [loading, setLoading] = useState<boolean>(!initialIsLive && isSupabaseConfigured);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshStoreData = useCallback(async () => {
    if (!isSupabaseConfigured) {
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

  useEffect(() => {
    void refreshStoreData();
  }, [refreshStoreData]);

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
