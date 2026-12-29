import { useEffect } from 'react';
import Lenis from 'lenis';
import { useReducedMotion } from './useReducedMotion';

/**
 * Initializes Lenis momentum smooth scrolling on desktop wheels/trackpads.
 * - Mobile touch stays native (`syncTouch: false`)
 * - Automatically disables when `prefers-reduced-motion: reduce` is active
 * - Elements marked with `data-lenis-prevent` (Cart Drawer, Quick-View, Toolkit) scroll natively
 */
export function useLenisSmoothScroll(lerp: number) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      lerp: Math.min(0.25, Math.max(0.03, lerp)),
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.9,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Ensure anchor clicks (`#intro`, `#journey`, `#products`, `#benefits`, `#contact`) glide smoothly
    const onAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute('href');
      if (!hash || hash === '#') return;
      const dest = document.querySelector(hash);
      if (!dest) return;
      event.preventDefault();
      lenis.scrollTo(dest as HTMLElement, { offset: 0, duration: 1.15 });
    };

    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [lerp, prefersReducedMotion]);
}
