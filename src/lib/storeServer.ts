import type { User } from '@supabase/supabase-js';
import { SITE_CONFIG } from '../config/site';
import { PRODUCTS } from '../data/products';
import type { LiveProduct, LiveSiteSettings } from '../services/storeApi';
import type { Product, ProductCategory } from '../types';
import { prisma } from './prisma';
import { supabase } from './supabase';

export const DEFAULT_SERVER_SETTINGS: LiveSiteSettings = {
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  whatsappDisplay: SITE_CONFIG.whatsappDisplay,
  address: SITE_CONFIG.address,
  facebookPageName: SITE_CONFIG.facebookPageName,
  facebookPageUrl: SITE_CONFIG.facebookPageUrl,
  deliveryNote: `Delivery fee confirmed directly on WhatsApp (${SITE_CONFIG.whatsappDisplay}).`,
};

export function mapPrismaProduct(row: {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  sizeLabel: string;
  priceLkr: number;
  compareAtPriceLkr: number | null;
  badge: string | null;
  description: string;
  highlights: string[];
  servingIdeas: string[];
  imageUrl: string;
  imageAlt: string;
  visualMode: string;
  inStock: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}): LiveProduct {
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    category: row.category as ProductCategory,
    sizeLabel: row.sizeLabel,
    priceLkr: row.priceLkr,
    compareAtPriceLkr: row.compareAtPriceLkr ?? undefined,
    badge: row.badge ?? undefined,
    description: row.description,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    servingIdeas: Array.isArray(row.servingIdeas) ? row.servingIdeas : [],
    image: row.imageUrl,
    imageAlt: row.imageAlt || row.name,
    visualMode: row.visualMode as Product['visualMode'],
    inStock: row.inStock,
    isPlaceholderPrice: false,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getInitialStoreData(): Promise<{
  products: Product[];
  settings: LiveSiteSettings;
  isLive: boolean;
}> {
  if (prisma) {
    try {
      const [dbProducts, dbSettings] = await Promise.all([
        prisma.product.findMany({
          where: { isActive: true },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        }),
        prisma.siteSettings.findUnique({ where: { id: 1 } }),
      ]);

      return {
        products: dbProducts.length > 0 ? dbProducts.map(mapPrismaProduct) : PRODUCTS,
        settings: dbSettings
          ? {
              whatsappNumber: dbSettings.whatsappNumber,
              whatsappDisplay: dbSettings.whatsappDisplay,
              address: dbSettings.address,
              facebookPageName: dbSettings.facebookPageName,
              facebookPageUrl: dbSettings.facebookPageUrl,
              deliveryNote: dbSettings.deliveryNote,
              updatedAt: dbSettings.updatedAt.toISOString(),
            }
          : DEFAULT_SERVER_SETTINGS,
        isLive: true,
      };
    } catch {
      // Fall through to bundled defaults if DB tables aren't initialized yet
    }
  }

  return {
    products: PRODUCTS,
    settings: DEFAULT_SERVER_SETTINGS,
    isLive: false,
  };
}

export async function verifyAdminFromRequest(request: Request): Promise<User | null> {
  if (!supabase) return null;
  const authHeader = request.headers.get('authorization') ?? '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match?.[1]) return null;

  try {
    const { data, error } = await supabase.auth.getUser(match[1].trim());
    if (error || !data.user) return null;
    if (data.user.app_metadata?.role !== 'admin') return null;
    return data.user;
  } catch {
    return null;
  }
}
