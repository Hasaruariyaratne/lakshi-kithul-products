'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { ASSETS } from '../config/assets';
import { useTuning } from '../context/TuningContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { VolumetricMist } from './VolumetricMist';

/**
 * Single continuous world backdrop spanning seamlessly behind
 * Products -> Benefits -> Contact -> Footer, controlled live via Tool #5 in TuningPanel.
 * Optimizations (visually identical):
 * - Drives mountain/forest crossfade opacities directly via DOM refs (0 React re-renders on scroll)
 * - Automatically pauses its VolumetricMist & CSS breathe while completely covered by the opaque Hero stage
 */
export const MistBackground = memo(function MistBackground() {
  const prefersReducedMotion = useReducedMotion();
  const { values } = useTuning();

  const mountainRef = useRef<HTMLDivElement | null>(null);
  const forestRef = useRef<HTMLDivElement | null>(null);
  const visRef = useRef(values.bgVisibility);
  const activeRef = useRef(false);

  const [bgActive, setBgActive] = useState(false);

  visRef.current = values.bgVisibility;

  useEffect(() => {
    const applyOpacities = (frac: number) => {
      const forestMix = Math.min(1, Math.max(0, (frac - 0.58) / 0.32));
      const vis = visRef.current;
      const mountainOpacity = (1 - forestMix * 0.28) * vis;
      const forestOpacity = (0.2 + forestMix * 0.65) * vis;

      if (mountainRef.current) {
        mountainRef.current.style.opacity = mountainOpacity.toFixed(4);
      }
      if (forestRef.current) {
        forestRef.current.style.opacity = forestOpacity.toFixed(4);
      }
    };

    if (prefersReducedMotion) {
      setBgActive(true);
      activeRef.current = true;
      applyOpacities(0.35);
      return;
    }

    let rafId = 0;
    let journeyEl: HTMLElement | null = document.getElementById('journey');

    const calc = () => {
      rafId = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      applyOpacities(frac);

      if (!journeyEl) {
        journeyEl = document.getElementById('journey');
      }
      // HeroStoryStage is opaque full-viewport above #journey; activate MistBackground 160px before #journey arrives
      const nextActive = journeyEl
        ? journeyEl.getBoundingClientRect().top <= window.innerHeight + 160
        : true;
      if (nextActive !== activeRef.current) {
        activeRef.current = nextActive;
        setBgActive(nextActive);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(calc);
    };

    calc();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [prefersReducedMotion]);

  // Immediately reflect TuningPanel Tool #5 `bgVisibility` edits without waiting for scroll
  useEffect(() => {
    const maxScroll =
      typeof document !== 'undefined'
        ? Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        : 1;
    const frac = prefersReducedMotion
      ? 0.35
      : typeof window !== 'undefined'
        ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
        : 0;
    const forestMix = Math.min(1, Math.max(0, (frac - 0.58) / 0.32));
    const vis = values.bgVisibility;

    if (mountainRef.current) {
      mountainRef.current.style.opacity = ((1 - forestMix * 0.28) * vis).toFixed(4);
    }
    if (forestRef.current) {
      forestRef.current.style.opacity = ((0.2 + forestMix * 0.65) * vis).toFixed(4);
    }
  }, [values.bgVisibility, prefersReducedMotion]);

  const initialMountainOpacity = values.bgVisibility;
  const initialForestOpacity = 0.2 * values.bgVisibility;

  return (
    <div
      aria-hidden="true"
      style={{
        contain: 'strict',
        visibility: bgActive ? 'visible' : 'hidden',
      }}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-forest-950 select-none"
    >
      {/* Continuous misty Kothmale mountain ridges */}
      <div
        ref={mountainRef}
        className={`absolute inset-[-4%] bg-cover bg-center bg-no-repeat ${prefersReducedMotion ? '' : 'mist-mountain-breathe'}`}
        style={{
          backgroundImage: `url("${ASSETS.mist.layer1}")`,
          opacity: initialMountainOpacity,
          filter: `saturate(${values.bgSaturation.toFixed(2)}) brightness(${values.bgBrightness.toFixed(2)})`,
          transition: 'opacity 250ms linear',
          animationPlayState: bgActive ? 'running' : 'paused',
        }}
      />

      {/* Lush Kothmale highland forest & palms subtly deepening through Benefits & Contact */}
      <div
        ref={forestRef}
        className="absolute inset-[-4%] bg-cover bg-bottom bg-no-repeat"
        style={{
          backgroundImage: `url("${ASSETS.mist.layer2}")`,
          opacity: initialForestOpacity,
          filter: `saturate(${values.bgSaturation.toFixed(2)}) brightness(${(values.bgBrightness * 0.94).toFixed(2)})`,
          transition: 'opacity 250ms linear',
        }}
      />

      {/* Gentle unified atmospheric glaze */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 74% 58% at 50% 34%, rgba(229, 193, 113, 0.08), transparent 60%), linear-gradient(180deg, rgba(12, 23, 18, 0.38) 0%, rgba(12, 23, 18, 0.28) 48%, rgba(12, 23, 18, 0.52) 100%)',
        }}
      />

      {/* ONE single continuous live mist flowing across every lower section & gap */}
      <VolumetricMist
        variant="ambient"
        active={bgActive}
        reducedMotion={prefersReducedMotion}
        speedOverride={values.bgMistSpeed}
        densityOverride={values.bgMistDensity}
      />
    </div>
  );
});
