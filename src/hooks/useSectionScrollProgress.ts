'use client';

import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from './useReducedMotion';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Returns a smooth 0..1 scroll progress value for a pinned section container,
 * powered by GSAP ScrollTrigger with smooth scrub interpolation across desktop & mobile.
 */
export function useSectionScrollProgress() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;

      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const next = Math.min(1, Math.max(0, self.progress));
          setProgress((prev) =>
            next === 0 || next === 1 || Math.abs(prev - next) > 0.0005 ? next : prev,
          );
        },
      });

      return () => {
        trigger.kill();
      };
    },
    { scope: containerRef },
  );

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.visualViewport?.addEventListener('resize', refresh, { passive: true });
    return () => {
      window.visualViewport?.removeEventListener('resize', refresh);
    };
  }, []);

  return { containerRef, progress, prefersReducedMotion };
}
