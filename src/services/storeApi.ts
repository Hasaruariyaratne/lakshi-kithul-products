import type { AuthResponse, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Product, ProductCategory } from '../types';

export const PRODUCT_IMAGES_BUCKET = 'product-images';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
  ['image/avif', 'avif'],
]);

export interface LiveSiteSettings {
  whatsappNumber: string;
  whatsappDisplay: string;
  address: string;
  facebookPageName: string;
  facebookPageUrl: string;
  deliveryNote: string;
  updatedAt?: string;
}

export interface ProductRow {
  id: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  size_label: string;
  price_lkr: number;
  compare_at_price_lkr: number | null;
  badge: string | null;
  description: string;
  highlights: string[] | null;
  serving_ideas: string[] | null;
  image_url: string;
  image_alt: string;
  visual_mode: Product['visualMode'];
  in_stock: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface SiteSettingsRow {
  id: number;
  whatsapp_number: string;
  whatsapp_display: string;
  address: string;
  facebook_page_name: string;
  facebook_page_url: string;
  delivery_note: string;
  updated_at: string;
}

export interface ProductInput {
  id: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  sizeLabel: string;
  priceLkr: number;
  compareAtPriceLkr?: number | null;
  badge?: string | null;
  description: string;
  highlights: string[];
  servingIdeas: string[];
  image: string;
  imageAlt: string;
  visualMode: Product['visualMode'];
  inStock: boolean;
  isActive?: boolean;
  sortOrder?: number;
}

export interface LiveProduct extends Product {
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

function requireClient() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.'
    );
  }
  return supabase;
}

function mapProductRow(row: ProductRow): LiveProduct {
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    category: row.category,
    sizeLabel: row.size_label,
    priceLkr: row.price_lkr,
    compareAtPriceLkr: row.compare_at_price_lkr ?? undefined,
    badge: row.badge ?? undefined,
    description: row.description,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    servingIdeas: Array.isArray(row.serving_ideas) ? row.serving_ideas : [],
    image: row.image_url,
    imageAlt: row.image_alt || row.name,
    visualMode: row.visual_mode,
    inStock: row.in_stock,
    isPlaceholderPrice: false,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSettingsRow(row: SiteSettingsRow): LiveSiteSettings {
  return {
    whatsappNumber: row.whatsapp_number,
    whatsappDisplay: row.whatsapp_display,
    address: row.address,
    facebookPageName: row.facebook_page_name,
    facebookPageUrl: row.facebook_page_url,
    deliveryNote: row.delivery_note,
    updatedAt: row.updated_at,
  };
}

function cleanStringList(items: string[]): string[] {
  return items.map((item) => item.trim()).filter(Boolean);
}

function sanitizeStorageKey(value: string): string {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `product-${Date.now()}`;
}

export async function fetchLiveProducts(options?: {
  includeInactive?: boolean;
}): Promise<LiveProduct[] | null> {
  if (!supabase) return null;

  try {
    let query = supabase
      .from('products')
      .select(
        'id, name, subtitle, category, size_label, price_lkr, compare_at_price_lkr, badge, description, highlights, serving_ideas, image_url, image_alt, visual_mode, in_stock, is_active, sort_order, created_at, updated_at'
      )
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (!options?.includeInactive) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;

    if (error) {
      console.warn('[storeApi] Failed to fetch live products:', error.message);
      return null;
    }

    return (data as ProductRow[]).map(mapProductRow);
  } catch (err) {
    console.warn('[storeApi] Unexpected error fetching live products:', err);
    return null;
  }
}

export async function fetchLiveSettings(): Promise<LiveSiteSettings | null> {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select(
        'id, whatsapp_number, whatsapp_display, address, facebook_page_name, facebook_page_url, delivery_note, updated_at'
      )
      .eq('id', 1)
      .maybeSingle();

    if (error) {
      console.warn('[storeApi] Failed to fetch live settings:', error.message);
      return null;
    }

    return data ? mapSettingsRow(data as SiteSettingsRow) : null;
  } catch (err) {
    console.warn('[storeApi] Unexpected error fetching live settings:', err);
    return null;
  }
}

async function getAccessToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function upsertProduct(input: ProductInput): Promise<LiveProduct> {
  const client = requireClient();

  const token = await getAccessToken();
  if (token && typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        const json = (await res.json()) as { product: LiveProduct };
        return json.product;
      }
      if (res.status !== 503) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Failed to save product.');
      }
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Failed to fetch')) {
        throw err;
      }
    }
  }

  const id = input.id.trim();
  if (!id) {
    throw new Error('Product ID is required.');
  }

  const priceLkr = Math.round(Number(input.priceLkr));
  if (!Number.isFinite(priceLkr) || priceLkr < 0) {
    throw new Error('Price must be a non-negative integer in LKR.');
  }

  let compareAtPriceLkr: number | null = null;
  if (input.compareAtPriceLkr !== undefined && input.compareAtPriceLkr !== null) {
    const parsedCompare = Math.round(Number(input.compareAtPriceLkr));
    if (!Number.isFinite(parsedCompare) || parsedCompare < 0) {
      throw new Error('Compare-at price must be a non-negative integer in LKR.');
    }
    compareAtPriceLkr = parsedCompare > 0 ? parsedCompare : null;
  }

  const payload = {
    id,
    name: input.name.trim(),
    subtitle: input.subtitle.trim(),
    category: input.category,
    size_label: input.sizeLabel.trim(),
    price_lkr: priceLkr,
    compare_at_price_lkr: compareAtPriceLkr,
    badge: input.badge?.trim() || null,
    description: input.description.trim(),
    highlights: cleanStringList(input.highlights),
    serving_ideas: cleanStringList(input.servingIdeas),
    image_url: input.image.trim(),
    image_alt: input.imageAlt.trim() || input.name.trim(),
    visual_mode: input.visualMode,
    in_stock: Boolean(input.inStock),
    is_active: input.isActive ?? true,
    sort_order: Number.isFinite(input.sortOrder) ? Math.round(input.sortOrder!) : 0,
  };

  const { data, error } = await client
    .from('products')
    .upsert(payload, { onConflict: 'id' })
    .select(
      'id, name, subtitle, category, size_label, price_lkr, compare_at_price_lkr, badge, description, highlights, serving_ideas, image_url, image_alt, visual_mode, in_stock, is_active, sort_order, created_at, updated_at'
    )
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to save product.');
  }

  return mapProductRow(data as ProductRow);
}

export async function deleteProduct(id: string): Promise<void> {
  const client = requireClient();

  const trimmedId = id.trim();
  if (!trimmedId) {
    throw new Error('Product ID is required.');
  }

  const token = await getAccessToken();
  if (token && typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(trimmedId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) return;
      if (res.status !== 503) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Failed to delete product.');
      }
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Failed to fetch')) {
        throw err;
      }
    }
  }

  const { error } = await client.from('products').delete().eq('id', trimmedId);

  if (error) {
    throw new Error(error.message || 'Failed to delete product.');
  }
}

export async function uploadProductImage(file: File, productId: string): Promise<string> {
  const client = requireClient();

  const extension = ALLOWED_IMAGE_TYPES.get(file.type);
  if (!extension) {
    throw new Error('Unsupported image format. Please upload a JPG, PNG, WebP, GIF, or AVIF image.');
  }

  if (file.size <= 0) {
    throw new Error('Selected image file is empty.');
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image is too large. Maximum allowed size is 5 MB.');
  }

  const safeId = sanitizeStorageKey(productId);
  const objectPath = `products/${safeId}.${extension}`;

  const { error: uploadError } = await client.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(objectPath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Failed to upload product image.');
  }

  const { data } = client.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(objectPath);
  if (!data?.publicUrl) {
    throw new Error('Could not resolve public URL for uploaded image.');
  }

  // Append a cache-busting timestamp so replaced images refresh immediately.
  return `${data.publicUrl}?v=${Date.now()}`;
}

export async function updateSiteSettings(settings: LiveSiteSettings): Promise<LiveSiteSettings> {
  const client = requireClient();

  const token = await getAccessToken();
  if (token && typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const json = (await res.json()) as { settings: LiveSiteSettings };
        return json.settings;
      }
      if (res.status !== 503) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Failed to update site settings.');
      }
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Failed to fetch')) {
        throw err;
      }
    }
  }

  const whatsappNumber = settings.whatsappNumber.replace(/\D/g, '');
  if (!whatsappNumber) {
    throw new Error('WhatsApp number must contain digits (e.g., 94788100755).');
  }

  const payload = {
    id: 1,
    whatsapp_number: whatsappNumber,
    whatsapp_display: settings.whatsappDisplay.trim(),
    address: settings.address.trim(),
    facebook_page_name: settings.facebookPageName.trim(),
    facebook_page_url: settings.facebookPageUrl.trim(),
    delivery_note: settings.deliveryNote.trim() || 'Delivery fee confirmed directly on WhatsApp.',
  };

  const { data, error } = await client
    .from('site_settings')
    .upsert(payload, { onConflict: 'id' })
    .select(
      'id, whatsapp_number, whatsapp_display, address, facebook_page_name, facebook_page_url, delivery_note, updated_at'
    )
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update site settings.');
  }

  return mapSettingsRow(data as SiteSettingsRow);
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<AuthResponse['data']> {
  const client = requireClient();

  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(error.message || 'Sign-in failed.');
  }

  return data;
}

export async function signOutAdmin(): Promise<void> {
  const client = requireClient();

  const { error } = await client.auth.signOut();
  if (error) {
    throw new Error(error.message || 'Sign-out failed.');
  }
}

export function isUserAdmin(user: User | null): boolean {
  return user?.app_metadata?.role === 'admin';
}
