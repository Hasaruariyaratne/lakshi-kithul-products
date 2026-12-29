import { ASSETS } from '../config/assets';
import type { Product } from '../types';

/**
 * Product Catalog — EDIT PLACEHOLDER PRICES (`priceLkr`) BELOW.
 * All prices are clearly marked placeholders in Sri Lankan Rupees (LKR)
 * so you can update them quickly in one file.
 */
export const PRODUCTS: Product[] = [
  {
    id: 'treacle-375ml',
    name: 'Kithul Treacle',
    subtitle: 'Everyday Table Bottle',
    category: 'treacle',
    sizeLabel: '375 ml',
    priceLkr: 1450, // <-- PLACEHOLDER PRICE (edit as needed)
    badge: 'Popular Size',
    description:
      'Small-batch 100% pure Kithul palm sap (Caryota urens) tapped in the misty hills of Kothmale. Smooth, aromatic amber sweetness with no added sugar or preservatives.',
    highlights: [
      '100% pure Kithul palm sap',
      'No added sugar or preservatives',
      'Single-origin Kothmale harvest',
    ],
    servingIdeas: ['Buffalo curd', 'Morning hoppers', 'Pancakes & toast'],
    image: ASSETS.products.treacle375,
    imageAlt: 'Lakshi 375ml Pure Kithul Treacle glass bottle',
    visualMode: 'bottle',
    inStock: true,
    isPlaceholderPrice: true,
  },
  {
    id: 'treacle-750ml',
    name: 'Kithul Treacle',
    subtitle: 'Family & Heritage Bottle',
    category: 'treacle',
    sizeLabel: '750 ml',
    priceLkr: 2750, // <-- PLACEHOLDER PRICE (edit as needed)
    compareAtPriceLkr: 2900, // <-- OPTIONAL PLACEHOLDER (remove or edit)
    badge: 'Best Value',
    description:
      'Our signature gold-collared 750 ml bottle, slow-reduced for deep caramel richness and floral Kothmale aroma. Ideal for family gatherings, kiribath, and traditional sweetmaking.',
    highlights: [
      'Gold-foil neck sealed glass bottle',
      'Pure Caryota urens blossom sap',
      'Zero artificial colours or sweeteners',
    ],
    servingIdeas: ['Kiribath & curd', 'Kevum & traditional sweets', 'Desserts & tea'],
    image: ASSETS.products.treacle750,
    imageAlt: 'Lakshi 750ml Pure Kithul Treacle glass bottle with gold neck seal',
    visualMode: 'bottle',
    inStock: true,
    isPlaceholderPrice: true,
  },
  {
    id: 'kithul-jaggery',
    name: 'Artisan Kithul Jaggery',
    subtitle: 'Hand-Moulded Hakuru',
    category: 'jaggery',
    sizeLabel: '250 g Pack',
    priceLkr: 1650, // <-- PLACEHOLDER PRICE (edit as needed)
    badge: 'Small Batch',
    description:
      'Velvety, slow-cooked Kithul jaggery set in traditional highland moulds for a clean snap and melt-in-the-mouth depth. Perfect alongside hot plain tea or grated into desserts.',
    highlights: [
      'Pure reduced Kithul sap',
      'Rich roasted caramel aroma',
      'No refined sugar or fillers',
    ],
    servingIdeas: ['Hot plain tea', 'Traditional oil cakes', 'Dessert grating'],
    image: ASSETS.products.jaggery,
    imageAlt: 'Lakshi Artisan Kithul Jaggery two traditional hemispheres',
    visualMode: 'jaggery',
    inStock: true,
    isPlaceholderPrice: true,
  },
  {
    id: 'kothmale-gift-box',
    name: 'Kothmale Heritage Gift Box',
    subtitle: 'Curated Tasting Duo',
    category: 'gift-box',
    sizeLabel: '750 ml + 375 ml',
    priceLkr: 4450, // <-- PLACEHOLDER PRICE (edit as needed)
    compareAtPriceLkr: 4800, // <-- OPTIONAL PLACEHOLDER (remove or edit)
    badge: 'Gift Edition',
    description:
      'A keepsake gift pairing both our 750 ml and 375 ml Kothmale Kithul Treacle bottles — thoughtfully presented for Avurudu, weddings, corporate gifting, or visiting loved ones.',
    highlights: [
      'Includes 750 ml & 375 ml treacle bottles',
      'Origin-sealed Lakshi heritage labels',
      'Ready for festive & corporate gifting',
    ],
    servingIdeas: ['Avurudu & festive gifting', 'Host appreciation', 'Diaspora care packages'],
    image: ASSETS.products.giftBox,
    imageAlt: 'Lakshi Kothmale Heritage Gift Box with 750ml and 375ml bottles on a mossy teakwood ledge',
    visualMode: 'gift-collage',
    inStock: true,
    isPlaceholderPrice: true,
  },
];

export const PRODUCT_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'treacle', label: 'Treacle' },
  { id: 'jaggery', label: 'Jaggery' },
  { id: 'gift-box', label: 'Gift Box' },
] as const;
