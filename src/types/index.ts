export type ProductCategory = 'treacle' | 'jaggery' | 'gift-box';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  sizeLabel: string;
  /**
   * Placeholder price in LKR — edit these values directly in src/data/products.ts.
   */
  priceLkr: number;
  compareAtPriceLkr?: number;
  badge?: string;
  description: string;
  highlights: string[];
  servingIdeas: string[];
  image: string;
  imageAlt: string;
  /**
   * Optional visual variant for items that do not yet have a dedicated studio photo
   * in public/assests/products/.
   */
  visualMode: 'bottle' | 'jaggery' | 'gift-collage';
  inStock: boolean;
  isPlaceholderPrice?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
