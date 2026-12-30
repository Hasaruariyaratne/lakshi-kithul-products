'use client';

import { useEffect, useState } from 'react';
import { ASSETS } from '../config/assets';
import { useTuning } from '../context/TuningContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { VolumetricMist } from './VolumetricMist';

/**
 * Single continuous world backdrop spanning seamlessly behind
 * Products -> Benefits -> Contact -> Footer, controlled live via Tool #5 in TuningPanel.
 */
export function MistBackground() {
  const prefersReducedMotion = useReducedMotion();
  const { values } = useTuning();
  const [scrollFraction, setScrollFraction] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setScrollFraction(0.35);
      return;
    }

    let rafId = 0;
    const calc = () => {
      rafId = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollFraction(frac);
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

  const forestMix = Math.min(1, Math.max(0, (scrollFraction - 0.58) / 0.32));
  const vis = values.bgVisibility;
  const mountainOpacity = (1 - forestMix * 0.28) * vis;
  const forestOpacity = (0.2 + forestMix * 0.65) * vis;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-forest-950 select-none"
    >
      {/* Continuous misty Kothmale mountain ridges */}
      <div
        className={`absolute inset-[-4%] bg-cover bg-center bg-no-repeat ${prefersReducedMotion ? '' : 'mist-mountain-breathe'}`}
        style={{
          backgroundImage: `url("${ASSETS.mist.layer1}")`,
          opacity: mountainOpacity,
          filter: `saturate(${values.bgSaturation.toFixed(2)}) brightness(${values.bgBrightness.toFixed(2)})`,
          transition: 'opacity 250ms linear',
        }}
      />

      {/* Lush Kothmale highland forest & palms subtly deepening through Benefits & Contact */}
      <div
        className="absolute inset-[-4%] bg-cover bg-bottom bg-no-repeat"
        style={{
          backgroundImage: `url("${ASSETS.mist.layer2}")`,
          opacity: forestOpacity,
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
        reducedMotion={prefersReducedMotion}
        speedOverride={values.bgMistSpeed}
        densityOverride={values.bgMistDensity}
      />
    </div>
  );
}
