import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { useReducedMotion } from './useReducedMotion';

/**
 * Initializes Lenis momentum smooth scrolling on desktop wheels/trackpads.
 * - Reuses a single Lenis instance when `lerp` is adjusted in TuningPanel (no teardown flicker)
 * - Pauses rAF automatically when the browser tab is hidden
 * - Mobile touch stays native (`syncTouch: false`)
 * - Elements marked with `data-lenis-prevent` (Cart Drawer, Quick-View, Toolkit) scroll natively
 */
export function useLenisSmoothScroll(lerp: number) {
  const prefersReducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const clampedLerp = Math.min(0.25, Math.max(0.03, lerp));

  useEffect(() => {
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      lerp: clampedLerp,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.9,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };

    const startRaf = () => {
      if (!rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(raf);
      }
    };

    const stopRaf = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibility = () => {
      if (document.hidden) stopRaf();
      else startRaf();
    };

    startRaf();
    document.addEventListener('visibilitychange', onVisibility);

    // Ensure anchor clicks (`#intro`, `#journey`, `#products`, `#benefits`, `#contact`) glide smoothly
    const onAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest(
        'a[href^="#"]',
      ) as HTMLAnchorElement | null;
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
      document.removeEventListener('visibilitychange', onVisibility);
      stopRaf();
      lenis.destroy();
      lenisRef.current = null;
    };
    // Intentionally initialize Lenis once per reduced-motion state; `lerp` updates in-place below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.options.lerp = clampedLerp;
    }
  }, [clampedLerp]);
}
