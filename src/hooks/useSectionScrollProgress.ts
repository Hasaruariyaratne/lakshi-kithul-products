'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

interface UseSectionScrollProgressOptions {
  /**
   * Direct progress callback invoked inside rAF without triggering React re-renders.
   * When provided, internal React `progress` state is NOT updated on every frame.
   */
  onProgress?: (progress: number) => void;
  /** Smooth damping time constant in seconds (matches GSAP scrub: 0.35 feel) */
  smoothTime?: number;
}

/**
 * Lightweight native 0..1 scroll progress tracker for pinned sticky sections
 * (`start: 'top top'`, `end: 'bottom bottom'`) with smooth time-independent damping.
 * - Zero GSAP / ScrollTrigger bundle or global ticker overhead
 * - Stops its rAF loop automatically once settled (0% CPU when idle)
 * - Supports zero-re-render DOM driving via `onProgress`
 */
export function useSectionScrollProgress(options?: UseSectionScrollProgressOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const onProgressRef = useRef(options?.onProgress);
  onProgressRef.current = options?.onProgress;
  const hasCallback = Boolean(options?.onProgress);
  const smoothTime = options?.smoothTime ?? 0.095;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;
    let current = 0;
    let target = 0;
    let lastTs = 0;
    let initialized = false;
    let cachedViewportH = window.visualViewport?.height || window.innerHeight;
    let cachedHeight = el.offsetHeight;

    const computeRawProgress = () => {
      const scrollable = Math.max(1, cachedHeight - cachedViewportH);
      const rectTop = el.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, -rectTop / scrollable));
    };

    const emit = (val: number) => {
      if (onProgressRef.current) {
        onProgressRef.current(val);
      } else {
        setProgress((prev) =>
          val === 0 || val === 1 || Math.abs(prev - val) > 0.0005 ? val : prev,
        );
      }
    };

    const tick = (now: number) => {
      const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 1 / 60;
      lastTs = now;

      const diff = target - current;
      if (Math.abs(diff) < 0.0004) {
        current = target;
        emit(current);
        rafId = 0;
        lastTs = 0;
        return;
      }

      const factor = 1 - Math.exp(-dt / smoothTime);
      current += diff * factor;
      emit(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      target = computeRawProgress();
      if (!initialized) {
        initialized = true;
        current = target;
        emit(current);
        return;
      }
      if (!rafId && Math.abs(target - current) >= 0.0004) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        cachedViewportH = window.visualViewport?.height || window.innerHeight;
        cachedHeight = el.offsetHeight;
        schedule();
      }, 100);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.visualViewport?.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
    };
  }, [hasCallback, smoothTime]);

  return { containerRef, progress, prefersReducedMotion };
}
