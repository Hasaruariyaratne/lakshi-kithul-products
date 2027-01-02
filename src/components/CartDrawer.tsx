'use client';

import { memo } from 'react';
import dynamic from 'next/dynamic';
import { useCart } from '../context/CartContext';

const CartDrawerPanel = dynamic(
  () => import('./CartDrawerPanel').then((mod) => mod.CartDrawerPanel),
  { ssr: false },
);

export const CartDrawer = memo(function CartDrawer() {
  const { isOpen } = useCart();

  if (!isOpen) return null;

  return <CartDrawerPanel />;
});
