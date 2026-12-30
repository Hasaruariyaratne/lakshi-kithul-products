'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  SunMedium,
  Type,
  Wind,
  X,
} from 'lucide-react';
import { useTuning } from '../context/TuningContext';

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (value: number) => void;
}

function SliderRow({ label, value, min, max, step, displayValue, onChange }: SliderRowProps) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-parchment-100/82">{label}</span>
        <span className="font-mono font-semibold text-[#e8c266]">{displayValue}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-parchment-100/18 accent-[#e8c266]"
      />
    </label>
  );
}

/**
 * Full 6-tool live studio adjuster:
 * 1. Intro Mist
 * 2. Crossfade
 * 3. Intro Image Colour
 * 4. Product View Motion
 * 5. Full Background (Products / Benefits / Contact) image + mist
 * 6. Journey Background photo glow + mist
 */
export function TuningPanel() {
  const { values, setValue, resetValues, formatSummary } = useTuning();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatSummary());
      setCopied(true);
    } catch {
      // Fallback ignored
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 left-4 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e8c266]/60 bg-forest-950/92 px-4 py-2 text-xs font-semibold text-[#e8c266] shadow-2xl shadow-black/50 backdrop-blur-md transition-colors hover:bg-[#e8c266] hover:text-bark-900 md:bottom-5 md:left-5"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Tune Visuals</span>
      </button>
    );
  }

  const fadeEnd = Math.min(0.95, values.fadeStart + values.fadeWidth);

  return (
    <aside
      aria-label="Visual Tuning Toolkit"
      className="fixed bottom-20 left-3 z-[60] w-[min(332px,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-[#e8c266]/45 bg-forest-950/95 text-parchment-50 shadow-2xl shadow-black/70 backdrop-blur-xl md:bottom-5 md:left-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-parchment-200/14 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#e8c266]" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide text-parchment-50">
            Visual Toolkit (8 Tools)
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Minimize tuning panel"
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-parchment-100/70 transition-colors hover:bg-parchment-100/10 hover:text-parchment-50"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Controls */}
      <div data-lenis-prevent className="max-h-[60svh] space-y-3 overflow-y-auto px-4 py-3.5">
        {/* 1. Intro Mist */}
        <div className="space-y-2.5 rounded-xl border border-parchment-200/10 bg-forest-900/50 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#e8c266] uppercase">
            <Wind className="h-3.5 w-3.5" aria-hidden="true" />
            <span>1. Intro Mist</span>
          </div>
          <SliderRow
            label="Speed (වේගය)"
            value={values.mistSpeed}
            min={0.3}
            max={3.0}
            step={0.05}
            displayValue={`${values.mistSpeed.toFixed(2)}×`}
            onChange={(v) => setValue('mistSpeed', v)}
          />
          <SliderRow
            label="Density (ඝනකම)"
            value={values.mistDensity}
            min={0}
            max={1.6}
            step={0.05}
            displayValue={`${Math.round(values.mistDensity * 100)}%`}
            onChange={(v) => setValue('mistDensity', v)}
          />
        </div>

        {/* 2. Crossfade */}
        <div className="space-y-2.5 rounded-xl border border-parchment-200/10 bg-forest-900/50 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#e8c266] uppercase">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>2. Crossfade</span>
            </div>
            <span className="font-mono text-[10px] text-parchment-100/55">
              {Math.round(values.fadeStart * 100)}%→{Math.round(fadeEnd * 100)}%
            </span>
          </div>
          <SliderRow
            label="Timing Start"
            value={values.fadeStart}
            min={0.08}
            max={0.45}
            step={0.01}
            displayValue={`${Math.round(values.fadeStart * 100)}%`}
            onChange={(v) => setValue('fadeStart', v)}
          />
          <SliderRow
            label="Smoothness"
            value={values.fadeWidth}
            min={0.06}
            max={0.38}
            step={0.01}
            displayValue={`${Math.round(values.fadeWidth * 100)}%`}
            onChange={(v) => setValue('fadeWidth', v)}
          />
        </div>

        {/* 3. Intro Image Colour */}
        <div className="space-y-2.5 rounded-xl border border-parchment-200/10 bg-forest-900/50 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#e8c266] uppercase">
            <SunMedium className="h-3.5 w-3.5" aria-hidden="true" />
            <span>3. Intro Image</span>
          </div>
          <SliderRow
            label="Brightness"
            value={values.brightness}
            min={0.5}
            max={1.4}
            step={0.02}
            displayValue={`${Math.round(values.brightness * 100)}%`}
            onChange={(v) => setValue('brightness', v)}
          />
          <SliderRow
            label="Saturation"
            value={values.saturation}
            min={0.4}
            max={1.7}
            step={0.02}
            displayValue={`${Math.round(values.saturation * 100)}%`}
            onChange={(v) => setValue('saturation', v)}
          />
        </div>

        {/* 4. Product View Motion */}
        <div className="space-y-2.5 rounded-xl border border-parchment-200/10 bg-forest-900/50 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#e8c266] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>4. Product View</span>
          </div>
          <SliderRow
            label="Zoom Speed"
            value={values.zoomSpeed}
            min={0.3}
            max={2.5}
            step={0.05}
            displayValue={`${values.zoomSpeed.toFixed(2)}×`}
            onChange={(v) => setValue('zoomSpeed', v)}
          />
          <SliderRow
            label="Pan / Drift Speed"
            value={values.rotateSpeed}
            min={0}
            max={3.0}
            step={0.05}
            displayValue={`${values.rotateSpeed.toFixed(2)}×`}
            onChange={(v) => setValue('rotateSpeed', v)}
          />
        </div>

        {/* 5. Full Background (Products / Benefits / Contact) */}
        <div className="space-y-2.5 rounded-xl border border-[#e8c266]/20 bg-forest-900/55 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#e8c266] uppercase">
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>5. Full Background</span>
          </div>
          <SliderRow
            label="Image Visibility"
            value={values.bgVisibility}
            min={0}
            max={1.0}
            step={0.02}
            displayValue={`${Math.round(values.bgVisibility * 100)}%`}
            onChange={(v) => setValue('bgVisibility', v)}
          />
          <SliderRow
            label="Brightness"
            value={values.bgBrightness}
            min={0.4}
            max={1.5}
            step={0.02}
            displayValue={`${Math.round(values.bgBrightness * 100)}%`}
            onChange={(v) => setValue('bgBrightness', v)}
          />
          <SliderRow
            label="Saturation"
            value={values.bgSaturation}
            min={0}
            max={2.0}
            step={0.04}
            displayValue={`${Math.round(values.bgSaturation * 100)}%`}
            onChange={(v) => setValue('bgSaturation', v)}
          />
          <SliderRow
            label="Mist Density"
            value={values.bgMistDensity}
            min={0}
            max={1.8}
            step={0.05}
            displayValue={`${Math.round(values.bgMistDensity * 100)}%`}
            onChange={(v) => setValue('bgMistDensity', v)}
          />
          <SliderRow
            label="Mist Speed"
            value={values.bgMistSpeed}
            min={0.3}
            max={3.0}
            step={0.05}
            displayValue={`${values.bgMistSpeed.toFixed(2)}×`}
            onChange={(v) => setValue('bgMistSpeed', v)}
          />
        </div>

        {/* 6. Journey Background */}
        <div className="space-y-2.5 rounded-xl border border-[#e8c266]/20 bg-forest-900/55 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#e8c266] uppercase">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>6. Journey Background</span>
          </div>
          <SliderRow
            label="Photo Visibility"
            value={values.journeyBgVisibility}
            min={0}
            max={1.0}
            step={0.02}
            displayValue={`${Math.round(values.journeyBgVisibility * 100)}%`}
            onChange={(v) => setValue('journeyBgVisibility', v)}
          />
          <SliderRow
            label="Mist Density"
            value={values.journeyMistDensity}
            min={0}
            max={1.8}
            step={0.05}
            displayValue={`${Math.round(values.journeyMistDensity * 100)}%`}
            onChange={(v) => setValue('journeyMistDensity', v)}
          />
          <SliderRow
            label="Mist Speed"
            value={values.journeyMistSpeed}
            min={0.3}
            max={3.0}
            step={0.05}
            displayValue={`${values.journeyMistSpeed.toFixed(2)}×`}
            onChange={(v) => setValue('journeyMistSpeed', v)}
          />
        </div>

        {/* 7. Pour Video Story Text Timing & Smoothness */}
        <div className="space-y-2.5 rounded-xl border border-[#e8c266]/20 bg-forest-900/55 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#e8c266] uppercase">
            <Type className="h-3.5 w-3.5" aria-hidden="true" />
            <span>7. Video Text Flow</span>
          </div>
          <SliderRow
            label="Smoothness (Fade)"
            value={values.textSmoothness}
            min={0.02}
            max={0.14}
            step={0.005}
            displayValue={`${Math.round(values.textSmoothness * 100)}%`}
            onChange={(v) => setValue('textSmoothness', v)}
          />
          <SliderRow
            label="Shift Motion"
            value={values.textTiming}
            min={0.4}
            max={1.6}
            step={0.05}
            displayValue={`${values.textTiming.toFixed(2)}×`}
            onChange={(v) => setValue('textTiming', v)}
          />
        </div>

        {/* 8. Lenis Smooth Scrolling Inertia */}
        <div className="space-y-2.5 rounded-xl border border-[#e8c266]/20 bg-forest-900/55 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#e8c266] uppercase">
            <Wind className="h-3.5 w-3.5" aria-hidden="true" />
            <span>8. Scroll Feel (Lenis)</span>
          </div>
          <SliderRow
            label="Inertia (Low = Silkier)"
            value={values.scrollLerp}
            min={0.04}
            max={0.2}
            step={0.005}
            displayValue={values.scrollLerp.toFixed(3)}
            onChange={(v) => setValue('scrollLerp', v)}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 border-t border-parchment-200/14 px-4 py-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#e8c266]/65 bg-[#e8c266]/15 px-3 py-1.5 text-xs font-semibold text-[#f3cf80] transition-colors hover:bg-[#e8c266] hover:text-bark-900"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied Values!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Values</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={resetValues}
          title="Reset to defaults"
          aria-label="Reset tuning values to defaults"
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-parchment-200/20 text-parchment-100/75 transition-colors hover:border-[#e8c266] hover:text-[#e8c266]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
