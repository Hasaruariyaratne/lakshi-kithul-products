'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export interface TuningValues {
  mistSpeed: number;
  mistDensity: number;
  fadeStart: number;
  fadeWidth: number;
  brightness: number;
  saturation: number;
  zoomSpeed: number;
  rotateSpeed: number;
  bgVisibility: number;
  bgBrightness: number;
  bgSaturation: number;
  bgMistDensity: number;
  bgMistSpeed: number;
  journeyBgVisibility: number;
  journeyMistDensity: number;
  journeyMistSpeed: number;
  /** Pour-video story text fade width (0.02 = crisp .. 0.14 = soft) */
  textSmoothness: number;
  /** Pour-video story chapter travel/shift spacing (0.6 .. 1.6) */
  textTiming: number;
  /** Lenis smooth inertia lerp (0.04 = silky slow .. 0.20 = snappy) */
  scrollLerp: number;
}

export const DEFAULT_TUNING: TuningValues = {
  mistSpeed: 1.0,
  mistDensity: 1.0,
  fadeStart: 0.22,
  fadeWidth: 0.21,
  brightness: 0.99,
  saturation: 1.08,
  zoomSpeed: 1.0,
  rotateSpeed: 1.0,
  bgVisibility: 0.72,
  bgBrightness: 0.94,
  bgSaturation: 1.04,
  bgMistDensity: 0.95,
  bgMistSpeed: 1.0,
  journeyBgVisibility: 0.32,
  journeyMistDensity: 0.75,
  journeyMistSpeed: 1.0,
  textSmoothness: 0.06,
  textTiming: 1.0,
  scrollLerp: 0.085,
};

const STORAGE_KEY = 'lakshi_tuning_v4';

function num(val: unknown, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function loadTuning(): TuningValues {
  if (typeof window === 'undefined') return DEFAULT_TUNING;
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('lakshi_tuning_v3') ||
      window.localStorage.getItem('lakshi_tuning_v2') ||
      window.localStorage.getItem('lakshi_tuning_v1');
    if (!raw) return DEFAULT_TUNING;
    const p = JSON.parse(raw) as Partial<TuningValues>;
    return {
      mistSpeed: num(p.mistSpeed, DEFAULT_TUNING.mistSpeed),
      mistDensity: num(p.mistDensity, DEFAULT_TUNING.mistDensity),
      fadeStart: num(p.fadeStart, DEFAULT_TUNING.fadeStart),
      fadeWidth: num(p.fadeWidth, DEFAULT_TUNING.fadeWidth),
      brightness: num(p.brightness, DEFAULT_TUNING.brightness),
      saturation: num(p.saturation, DEFAULT_TUNING.saturation),
      zoomSpeed: num(p.zoomSpeed, DEFAULT_TUNING.zoomSpeed),
      rotateSpeed: num(p.rotateSpeed, DEFAULT_TUNING.rotateSpeed),
      bgVisibility: num(p.bgVisibility, DEFAULT_TUNING.bgVisibility),
      bgBrightness: num(p.bgBrightness, DEFAULT_TUNING.bgBrightness),
      bgSaturation: num(p.bgSaturation, DEFAULT_TUNING.bgSaturation),
      bgMistDensity: num(p.bgMistDensity, DEFAULT_TUNING.bgMistDensity),
      bgMistSpeed: num(p.bgMistSpeed, DEFAULT_TUNING.bgMistSpeed),
      journeyBgVisibility: num(p.journeyBgVisibility, DEFAULT_TUNING.journeyBgVisibility),
      journeyMistDensity: num(p.journeyMistDensity, DEFAULT_TUNING.journeyMistDensity),
      journeyMistSpeed: num(p.journeyMistSpeed, DEFAULT_TUNING.journeyMistSpeed),
      textSmoothness: num(p.textSmoothness, DEFAULT_TUNING.textSmoothness),
      textTiming: num(p.textTiming, DEFAULT_TUNING.textTiming),
      scrollLerp: num(p.scrollLerp, DEFAULT_TUNING.scrollLerp),
    };
  } catch {
    return DEFAULT_TUNING;
  }
}

interface TuningContextValue {
  values: TuningValues;
  setValue: <K extends keyof TuningValues>(key: K, value: TuningValues[K]) => void;
  resetValues: () => void;
  formatSummary: () => string;
}

const TuningContext = createContext<TuningContextValue | null>(null);

export function TuningProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<TuningValues>(DEFAULT_TUNING);
  const hydratedRef = useRef(false);

  useEffect(() => {
    hydratedRef.current = true;
    setValues(loadTuning());
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch {
      // Ignore storage errors
    }
  }, [values]);

  const setValue = useCallback(<K extends keyof TuningValues>(key: K, value: TuningValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetValues = useCallback(() => {
    setValues(DEFAULT_TUNING);
  }, []);

  const formatSummary = useCallback(() => {
    const fadeEnd = Math.min(0.95, +(values.fadeStart + values.fadeWidth).toFixed(2));
    return [
      `mistSpeed: ${values.mistSpeed.toFixed(2)}`,
      `mistDensity: ${values.mistDensity.toFixed(2)}`,
      `fadeStart: ${values.fadeStart.toFixed(2)}`,
      `fadeWidth: ${values.fadeWidth.toFixed(2)} (ends at ${fadeEnd.toFixed(2)})`,
      `brightness: ${values.brightness.toFixed(2)}`,
      `saturation: ${values.saturation.toFixed(2)}`,
      `zoomSpeed: ${values.zoomSpeed.toFixed(2)}`,
      `rotateSpeed: ${values.rotateSpeed.toFixed(2)}`,
      `bgVisibility: ${values.bgVisibility.toFixed(2)}`,
      `bgBrightness: ${values.bgBrightness.toFixed(2)}`,
      `bgSaturation: ${values.bgSaturation.toFixed(2)}`,
      `bgMistDensity: ${values.bgMistDensity.toFixed(2)}`,
      `bgMistSpeed: ${values.bgMistSpeed.toFixed(2)}`,
      `journeyBgVisibility: ${values.journeyBgVisibility.toFixed(2)}`,
      `journeyMistDensity: ${values.journeyMistDensity.toFixed(2)}`,
      `journeyMistSpeed: ${values.journeyMistSpeed.toFixed(2)}`,
      `textSmoothness: ${values.textSmoothness.toFixed(2)}`,
      `textTiming: ${values.textTiming.toFixed(2)}`,
      `scrollLerp: ${values.scrollLerp.toFixed(3)}`,
    ].join('\n');
  }, [values]);

  const ctxValue = useMemo(
    () => ({ values, setValue, resetValues, formatSummary }),
    [values, setValue, resetValues, formatSummary],
  );

  return <TuningContext.Provider value={ctxValue}>{children}</TuningContext.Provider>;
}

export function useTuning(): TuningContextValue {
  const ctx = useContext(TuningContext);
  if (!ctx) {
    throw new Error('useTuning must be used within a TuningProvider');
  }
  return ctx;
}
