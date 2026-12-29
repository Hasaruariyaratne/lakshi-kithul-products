/**
 * Site, Contact & WhatsApp Checkout Configuration
 * Edit your WhatsApp number below (digits only, country code included, no `+` or spaces).
 */
export const SITE_CONFIG = {
  brandName: 'Lakshi Kithul Products',
  shortName: 'LAKSHI',
  origin: 'Kothmale, Sri Lanka',
  currency: 'LKR',
  whatsappNumber: '94788100755',
  whatsappDisplay: '+94 78 810 0755',
  whatsappLink: 'https://wa.me/94788100755',
  whatsappQrPath: '/assests/brand/whatsapp-qr.jpg',
  // Update these when you send your Facebook Page name & URL:
  facebookPageName: 'Lakshi Kithul Products',
  facebookPageUrl: 'https://www.facebook.com/profile.php?id=61597913414088',
  facebookQrPath: '/assests/brand/facebook-qr.jpg',
  distributorName: 'Lakshi Kithul Pani',
  address: '32/3A, Siyane Road, Gampaha, Sri Lanka',
  ingredients: '100% Pure Kithul Palm Sap (Caryota urens)',
  purityPromise: 'No added sugar, artificial colours, or preservatives.',
  storage: 'Store in a cool, dry place away from direct sunlight. Close cap tightly after use.',
  servingSuggestion: 'Ideal over buffalo curd, kiribath, pancakes, hoppers & traditional Sri Lankan sweets.',
} as const;

export function formatLkr(amount: number): string {
  return `LKR ${amount.toLocaleString('en-LK')}`;
}

export function buildWhatsAppUrl(message: string, phoneNumber: string = SITE_CONFIG.whatsappNumber): string {
  const sanitized = phoneNumber.replace(/\D/g, '') || '94XXXXXXXXX';
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}
