import type { Metadata } from 'next';
import { StoreDataProvider } from '../context/StoreDataContext';
import '../index.css';
import { getInitialStoreData } from '../lib/storeServer';

export const metadata: Metadata = {
  title: 'Lakshi Kithul Products — Kothmale • 100% Pure',
  description:
    'Lakshi Kithul Products — 100% pure single-origin Kithul treacle, jaggery, and gift boxes from Kothmale, Sri Lanka.',
  icons: {
    icon: '/assests/brand/LOGO.jpeg',
  },
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialStore = await getInitialStoreData();

  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          as="image"
          href="/assests/optimized/mist-layer-1.webp"
          type="image/webp"
          fetchPriority="high"
        />
      </head>
      <body>
        <StoreDataProvider
          initialProducts={initialStore.products}
          initialSettings={initialStore.settings}
          initialIsLive={initialStore.isLive}
        >
          {children}
        </StoreDataProvider>
      </body>
    </html>
  );
}
