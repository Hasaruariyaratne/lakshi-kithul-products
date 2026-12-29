import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ASSETS } from '../config/assets';
import { useTuning } from '../context/TuningContext';

interface VolumetricMistProps {
  /** 'hero' = lively brisk highland fog over mountains; 'ambient' = lighter mist behind Products */
  variant?: 'hero' | 'ambient';
  reducedMotion?: boolean;
  className?: string;
  /** Optional overrides so Full Background & Journey Background have independent Toolkit controls */
  speedOverride?: number;
  densityOverride?: number;
}

interface CloudPuff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  vx: number;
  alpha: number;
  warm: boolean;
  phase: number;
  freq: number;
}

/**
 * Brisk Option C Volumetric Mist Engine connected live to `TuningContext`.
 */
export function VolumetricMist({
  variant = 'ambient',
  reducedMotion = false,
  className = '',
  speedOverride,
  densityOverride,
}: VolumetricMistProps) {
  const { values } = useTuning();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const liveSpeed = speedOverride ?? values.mistSpeed;
  const liveDensity = densityOverride ?? values.mistDensity;
  const speedRef = useRef(liveSpeed);
  const densityRef = useRef(liveDensity);
  const isHero = variant === 'hero';

  speedRef.current = liveSpeed;
  densityRef.current = liveDensity;

  useEffect(() => {
    const onCheckViewport = () => {
      const narrow = window.innerWidth < 768;
      setIsMobile((prev) => (prev === narrow ? prev : narrow));
    };
    onCheckViewport();
    window.addEventListener('resize', onCheckViewport, { passive: true });
    return () => window.removeEventListener('resize', onCheckViewport);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = isMobile ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
      const cssW = parent?.clientWidth || window.innerWidth;
      const cssH = parent?.clientHeight || window.innerHeight;
      width = cssW;
      height = cssH;
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = isHero ? (isMobile ? 10 : 20) : isMobile ? 7 : 14;
    const alphaBoost = isMobile ? 1.35 : 1;
    const puffs: CloudPuff[] = Array.from({ length: count }, (_, idx) => {
      const band = idx % 3;
      const yBase = isHero
        ? band === 0
          ? 0.34 + Math.random() * 0.2
          : band === 1
            ? 0.56 + Math.random() * 0.22
            : 0.76 + Math.random() * 0.22
        : 0.14 + Math.random() * 0.8;
      const dir = idx % 2 === 0 ? 1 : -1;
      return {
        x: Math.random() * width,
        y: yBase * height,
        rx: (isHero ? (isMobile ? 210 : 240) : isMobile ? 230 : 270) + Math.random() * (isMobile ? 190 : 310),
        ry: (isHero ? (isMobile ? 84 : 92) : isMobile ? 96 : 108) + Math.random() * (isMobile ? 80 : 115),
        vx: dir * ((isHero ? 0.82 : 0.48) + Math.random() * (isHero ? 0.92 : 0.56)),
        alpha: ((isHero ? 0.11 : 0.065) + Math.random() * (isHero ? 0.11 : 0.055)) * alphaBoost,
        warm: Math.random() > 0.62,
        phase: Math.random() * Math.PI * 2,
        freq: 0.7 + Math.random() * 0.9,
      };
    });

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const speedMult = speedRef.current;
      const densityMult = densityRef.current;
      if (densityMult <= 0.01) return;

      for (const p of puffs) {
        if (!reducedMotion) {
          p.x += p.vx * speedMult;
          const margin = p.rx * 1.15;
          if (p.vx > 0 && p.x > width + margin) p.x = -margin;
          if (p.vx < 0 && p.x < -margin) p.x = width + margin;
        }

        const swayY = reducedMotion ? 0 : Math.sin(t * p.freq + p.phase) * 26;
        const breathe = reducedMotion ? 1 : 0.84 + Math.sin(t * p.freq * 0.85 + p.phase) * 0.16;
        const cy = p.y + swayY;

        ctx.save();
        ctx.translate(p.x, cy);
        ctx.scale(1, p.ry / p.rx);
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.rx);
        const a = Math.min(0.65, p.alpha * breathe * densityMult);
        if (p.warm) {
          grad.addColorStop(0, `rgba(248, 243, 232, ${a})`);
          grad.addColorStop(0.45, `rgba(232, 236, 232, ${a * 0.55})`);
          grad.addColorStop(1, 'rgba(232, 236, 232, 0)');
        } else {
          grad.addColorStop(0, `rgba(240, 248, 245, ${a})`);
          grad.addColorStop(0.48, `rgba(220, 234, 230, ${a * 0.54})`);
          grad.addColorStop(1, 'rgba(220, 234, 230, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, p.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const onResize = () => {
      resize();
      if (reducedMotion) drawFrame(0);
    };
    window.addEventListener('resize', onResize, { passive: true });

    if (reducedMotion) {
      drawFrame(0);
      return () => {
        window.removeEventListener('resize', onResize);
      };
    }

    let t = 0;
    const loop = () => {
      t += 0.015 * speedRef.current;
      drawFrame(t);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [isHero, isMobile, reducedMotion]);

  const d = liveDensity;
  const s = Math.max(0.25, liveSpeed);

  const edgeFeatherMask: CSSProperties = {
    maskImage:
      'linear-gradient(90deg, transparent 0%, rgba(0,0,0,1) 16%, rgba(0,0,0,1) 84%, transparent 100%)',
    WebkitMaskImage:
      'linear-gradient(90deg, transparent 0%, rgba(0,0,0,1) 16%, rgba(0,0,0,1) 84%, transparent 100%)',
  };

  const styleA = {
    ...edgeFeatherMask,
    '--mist-peak': Math.min(1, (isHero ? (isMobile ? 0.74 : 0.66) : isMobile ? 0.42 : 0.34) * d),
    animationDuration: `${(15 / s).toFixed(2)}s`,
  } as CSSProperties;

  const styleB = {
    ...edgeFeatherMask,
    '--mist-peak': Math.min(1, (isHero ? (isMobile ? 0.64 : 0.58) : isMobile ? 0.35 : 0.28) * d),
    animationDuration: `${(19 / s).toFixed(2)}s`,
  } as CSSProperties;

  const styleC = {
    ...edgeFeatherMask,
    '--mist-peak': Math.min(1, (isHero ? 0.52 : 0.24) * d),
    animationDuration: `${(23 / s).toFixed(2)}s`,
  } as CSSProperties;

  const styleD = {
    ...edgeFeatherMask,
    '--mist-peak': Math.min(1, 0.44 * d),
    animationDuration: `${(16.5 / s).toFixed(2)}s`,
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            'linear-gradient(180deg, transparent 0%, transparent 24%, rgba(0,0,0,0.35) 44%, rgba(0,0,0,0.85) 66%, rgba(0,0,0,1) 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, transparent 24%, rgba(0,0,0,0.35) 44%, rgba(0,0,0,0.85) 66%, rgba(0,0,0,1) 100%)',
        }}
      >
        <img
          src={ASSETS.mist.transparent}
          alt=""
          style={styleA}
          className={`absolute left-[-45%] ${
            isMobile
              ? isHero
                ? 'bottom-[-8%] h-[100vh] w-[190%]'
                : 'bottom-[-8%] h-[96vh] w-[190%]'
              : `${isHero ? 'bottom-[-12%] h-[112vh]' : 'bottom-[-10%] h-[108vh]'} w-[190%] blur-[3px]`
          } max-w-none object-cover object-bottom ${
            reducedMotion ? 'opacity-28' : 'mist-cloud-a'
          }`}
        />
        <img
          src={ASSETS.mist.transparent}
          alt=""
          style={styleB}
          className={`absolute left-[-45%] ${
            isMobile
              ? isHero
                ? 'bottom-[-10%] h-[102vh] w-[190%]'
                : 'bottom-[-6%] h-[98vh] w-[190%]'
              : `${isHero ? 'bottom-[-14%] h-[114vh]' : 'bottom-[-8%] h-[110vh]'} w-[190%] blur-[3px]`
          } max-w-none -scale-x-100 object-cover object-bottom ${
            reducedMotion ? 'opacity-22' : 'mist-cloud-b'
          }`}
        />
        {!isMobile && (
          <img
            src={ASSETS.mist.transparent}
            alt=""
            style={styleC}
            className={`absolute left-[-45%] ${isHero ? 'bottom-[-16%] h-[116vh]' : 'bottom-[-12%] h-[112vh]'} w-[190%] max-w-none object-cover object-bottom blur-[4px] ${
              reducedMotion ? 'opacity-18' : 'mist-cloud-c'
            }`}
          />
        )}
        {!isMobile && isHero && (
          <img
            src={ASSETS.mist.transparent}
            alt=""
            style={styleD}
            className={`absolute bottom-[-18%] left-[-45%] h-[118vh] w-[190%] max-w-none -scale-x-100 object-cover object-bottom blur-[4px] ${
              reducedMotion ? 'opacity-15' : 'mist-cloud-d'
            }`}
          />
        )}
      </div>
    </div>
  );
}
