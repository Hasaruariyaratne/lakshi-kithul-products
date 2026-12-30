'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ChevronDown, Pause, Play } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { useTuning } from '../context/TuningContext';
import { useSectionScrollProgress } from '../hooks/useSectionScrollProgress';
import { VolumetricMist } from './VolumetricMist';

interface StoryChapter {
  eyebrow: string;
  heading: string;
  body: string;
  cta?: { label: string; href: string };
}

const CHAPTERS: StoryChapter[] = [
  {
    eyebrow: 'Kothmale Harvest',
    heading: 'Pure Golden Nectar',
    body: 'Tapped each morning from wild Caryota urens palms growing high inside the misty ridges of Kothmale.',
  },
  {
    eyebrow: '100% Pure Kithul Treacle',
    heading: 'Slow-Reduced in Small Batches',
    body: 'No added sugar, no artificial colours, and no preservatives — only deep caramel warmth and natural highland aroma.',
  },
  {
    eyebrow: 'From Our Hills to Your Table',
    heading: 'Crafted for Timeless Taste',
    body: 'Poured generously over fresh buffalo curd, kiribath, hoppers, pancakes & traditional Sri Lankan sweets.',
    cta: { label: 'Explore Our Products', href: '#products' },
  },
];

function HighlandMotes({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const moteCount =
      width < 768 ? 12 : Math.min(34, Math.max(16, Math.floor(width / 46)));
    const motes = Array.from({ length: moteCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.9,
      vx: 0.25 + Math.random() * 0.42,
      vy: -0.06 - Math.random() * 0.14,
      alpha: 0.18 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize, { passive: true });

    let t = 0;
    const render = () => {
      t += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy + Math.sin(t + m.phase) * 0.08;
        if (m.x > width + 10) m.x = -10;
        if (m.y < -10) m.y = height + 10;

        const twinkle = 0.6 + Math.sin(t * 1.3 + m.phase) * 0.4;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(246, 224, 168, ${m.alpha * twinkle})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [paused]);

  if (paused) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function computeChapterStyle(
  videoProgress: number,
  index: number,
  fadeWidth: number,
  shiftMult: number,
) {
  // Strictly NON-OVERLAPPING chapter windows with a tiny breathing gap so two titles NEVER collide!
  const slots: [number, number][] = [
    [0.0, 0.30],
    [0.34, 0.66],
    [0.70, 1.0],
  ];
  const [slotStart, slotEnd] = slots[index];
  const halfFade = Math.min(0.11, Math.max(0.02, fadeWidth));

  let opacity = 1;
  if (index > 0 && videoProgress < slotStart + halfFade) {
    opacity = smoothstep(slotStart, slotStart + halfFade, videoProgress);
  } else if (index < slots.length - 1 && videoProgress > slotEnd - halfFade) {
    opacity = 1 - smoothstep(slotEnd - halfFade, slotEnd, videoProgress);
  }

  if (videoProgress < slotStart - 0.01 || videoProgress > slotEnd + 0.01) {
    opacity = 0;
  }

  const center = (slotStart + slotEnd) / 2;
  const offset = (videoProgress - center) * -42 * shiftMult;

  return {
    opacity,
    transform: `translate3d(0, ${offset.toFixed(1)}px, 0)`,
    visibility: opacity <= 0.01 ? ('hidden' as const) : ('visible' as const),
    pointerEvents: opacity > 0.5 ? ('auto' as const) : ('none' as const),
  };
}

/**
 * Option A — Unified Single Sticky Stage:
 * - Intro uses ONLY `mist layer 1.jpeg` (the majestic misty Kothmale mountains)
 *   plus lively brisk transparent mist + Golden Sunlit Crest (NO glitch, NO village photo!)
 * - On scroll, the full-screen crystal-clear `pour video.mp4` (ZERO mist on top!)
 *   crossfades DIRECTLY through the mountain view in the exact same sticky frame —
 *   ZERO black gap, ZERO hard edge, ZERO seam!
 */
export function HeroStoryStage() {
  const { containerRef, progress, prefersReducedMotion } = useSectionScrollProgress();
  const { values } = useTuning();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('webkit-playsinline', 'true');

    if (prefersReducedMotion) {
      video.pause();
      setIsPlaying(false);
      return;
    }

    const cleanupUnlock = () => {
      window.removeEventListener('touchstart', unlockPlayback);
      window.removeEventListener('pointerdown', unlockPlayback);
      window.removeEventListener('scroll', unlockPlayback);
    };

    const attemptPlay = () => {
      if (!video.paused) {
        setIsPlaying(true);
        cleanupUnlock();
        return;
      }
      video.muted = true;
      video.playsInline = true;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            cleanupUnlock();
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    };

    function unlockPlayback() {
      if (video && video.paused) {
        attemptPlay();
      } else {
        cleanupUnlock();
      }
    }

    attemptPlay();
    window.addEventListener('touchstart', unlockPlayback, { passive: true });
    window.addEventListener('pointerdown', unlockPlayback, { passive: true });
    window.addEventListener('scroll', unlockPlayback, { passive: true });

    return () => {
      cleanupUnlock();
    };
  }, [prefersReducedMotion]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  // Reduced-motion fallback: calm stacked full-screen scenes without pinned crossfade
  if (prefersReducedMotion) {
    return (
      <>
        <section id="intro" className="relative h-[100svh] w-full overflow-hidden bg-forest-950">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${ASSETS.mist.layer1}")` }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 58% 44% at 50% 50%, rgba(10, 20, 15, 0.44) 0%, rgba(10, 20, 15, 0.14) 65%, transparent 100%)',
            }}
          />
          <VolumetricMist variant="hero" reducedMotion />
          <div className="relative z-20 flex h-full flex-col items-center justify-center px-5 text-center">
            <div className="mb-5 flex items-center gap-3 sm:mb-6 sm:gap-4">
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-l from-[#f0ca6d] to-transparent sm:w-14"
              />
              <span
                style={{ forcedColorAdjust: 'none', color: '#f3d079' }}
                className="text-xs font-semibold tracking-[0.34em] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]"
              >
                From Kothmale to Sri Lanka
              </span>
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-r from-[#f0ca6d] to-transparent sm:w-14"
              />
            </div>
            <div className="relative mb-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-full bg-[#e8c373]/28 blur-2xl"
              />
              <div className="relative h-32 w-32 overflow-hidden rounded-full border-2 border-[#f0ca6d]/85 bg-parchment-100 p-1 shadow-2xl sm:h-36 sm:w-36 md:h-40 md:w-40">
                <img
                  src={ASSETS.brand.logo}
                  alt="Lakshi Kithul Products crest logo"
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
            </div>
            <h1
              className="text-sunlit-gold font-display text-4xl font-semibold tracking-[0.17em] uppercase sm:text-6xl lg:text-[4.4rem]"
            >
              Lakshi Kithul
            </h1>
            <div className="mt-3 flex items-center justify-center gap-3.5 sm:gap-5">
              <span
                aria-hidden="true"
                className="h-px w-10 bg-gradient-to-l from-[#f0ca6d] to-transparent sm:w-20"
              />
              <span
                style={{ forcedColorAdjust: 'none', color: '#f3d079', textShadow: '0 3px 18px rgba(8, 16, 12, 0.85)' }}
                className="font-display text-xl font-medium tracking-[0.36em] uppercase sm:text-2xl"
              >
                Products
              </span>
              <span
                aria-hidden="true"
                className="h-px w-10 bg-gradient-to-r from-[#f0ca6d] to-transparent sm:w-20"
              />
            </div>
            <p className="mt-5 text-[11px] font-medium tracking-[0.28em] text-[#fcf9f2]/95 uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:text-xs">
              100% Pure Highland Palm Sap
            </p>
          </div>
        </section>

        <section id="story" className="relative h-[100svh] w-full overflow-hidden bg-bark-900">
          <video
            ref={videoRef}
            src={ASSETS.pour.video}
            poster={ASSETS.pour.image}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 62% 48% at 50% 50%, rgba(16, 11, 7, 0.44) 0%, rgba(16, 11, 7, 0.14) 68%, transparent 100%)',
            }}
          />
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
            <p className="text-xs font-semibold tracking-[0.3em] text-[#f3d488] uppercase">
              {CHAPTERS[1].eyebrow}
            </p>
            <h2 className="mt-3 max-w-3xl font-display text-4xl font-semibold text-parchment-50 sm:text-5xl">
              {CHAPTERS[1].heading}
            </h2>
            <p className="mt-4 max-w-xl text-base text-parchment-50/92">{CHAPTERS[1].body}</p>
            <a
              href="#products"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-semibold text-bark-900"
            >
              <span>Explore Our Products</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>
      </>
    );
  }

  // Unified scroll choreography timeline (0.00 -> 1.00)
  // 0.00 - 0.24: Pure misty mountains + crest + brisk live mist
  // 0.18 - 0.34: Crest gently rises & softens into the clouds
  // 0.22 - 0.42: Full-screen pour video DIRECTLY crossfades in (zero black gap!)
  // 0.40 - 1.00: 100% pure crystal-clear pour video + 3 smooth text chapters
  const fadeStart = values.fadeStart;
  const fadeEnd = Math.min(0.92, values.fadeStart + values.fadeWidth);
  const crestExitStart = Math.max(0.04, fadeStart - 0.06);
  const crestExitEnd = Math.max(crestExitStart + 0.08, fadeStart + values.fadeWidth * 0.52);

  const crestExit = smoothstep(crestExitStart, crestExitEnd, progress);
  const crestOpacity = 1 - crestExit;
  const crestY = crestExit * -48;
  const crestScale = 1 + crestExit * 0.05;
  const crestBlur = crestExit * 8;

  const videoFadeIn = smoothstep(fadeStart, fadeEnd, progress);
  const mountainOpacity = 1 - videoFadeIn;
  const mountainScale = 1.04 + progress * 0.22;
  const mountainY = progress * -32;

  const videoScale = 1.01 + Math.max(0, progress - fadeStart) * 0.1;
  const videoProgress = Math.max(
    0,
    Math.min(1, (progress - Math.max(0.32, fadeEnd - 0.02)) / Math.max(0.15, 1 - fadeEnd)),
  );

  const cueOpacity = Math.max(0, 1 - progress * 9);
  const controlsOpacity = smoothstep(Math.max(0.28, fadeEnd - 0.06), Math.min(0.95, fadeEnd + 0.06), progress);
  const storyAnchorPct = Math.round(Math.min(60, Math.max(20, fadeEnd * 100)));

  return (
    <div ref={containerRef} className="relative h-[270vh] w-full sm:h-[310vh] md:h-[335vh]">
      {/* Scroll anchor targets for header navigation & scroll cue */}
      <div id="intro" className="pointer-events-none absolute top-0 left-0 h-px w-full" aria-hidden="true" />
      <div
        id="story"
        className="pointer-events-none absolute left-0 h-px w-full"
        style={{ top: `${storyAnchorPct}%` }}
        aria-hidden="true"
      />

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-forest-950">
        {/* === SCENE 1: PURE MISTY KOTHMALE MOUNTAINS + BRISK LIVE MIST === */}
        <div
          className="absolute inset-0 will-change-[opacity,transform]"
          style={{
            opacity: mountainOpacity,
            pointerEvents: mountainOpacity > 0.2 ? 'auto' : 'none',
          }}
        >
          {/* ONLY mist layer 1 (mountain ridges — village image moved to About!) */}
          <div
            className="mist-mountain-breathe absolute inset-[-4%] bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url("${ASSETS.mist.layer1}")`,
              transform: `scale(${mountainScale}) translate3d(0, ${mountainY}px, 0)`,
              filter: `contrast(1.06) saturate(${values.saturation.toFixed(2)}) brightness(${values.brightness.toFixed(2)})`,
            }}
          />

          {/* Subtle invisible shadow cradle right behind title for razor-sharp contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 56% 42% at 50% 50%, rgba(10, 20, 15, 0.42) 0%, rgba(10, 20, 15, 0.14) 60%, rgba(10, 20, 15, 0.02) 100%), linear-gradient(180deg, rgba(10, 20, 15, 0.36) 0%, rgba(10, 20, 15, 0) 24%, rgba(10, 20, 15, 0) 100%)',
            }}
          />

          {/* Brisk lively Option C volumetric mist */}
          <VolumetricMist variant="hero" />

          {/* Subtle golden highland motes */}
          <HighlandMotes paused={false} />

          {/* Royal Golden Sunlit Crest (ZERO glitch!) */}
          <div
            className="relative z-20 flex h-full w-full flex-col items-center justify-center px-5 text-center will-change-transform"
            style={{
              opacity: crestOpacity,
              transform: `translate3d(0, ${crestY}px, 0) scale(${crestScale})`,
              filter: crestBlur > 0.2 ? `blur(${crestBlur.toFixed(1)}px)` : undefined,
            }}
          >
            {/* Origin Eyebrow */}
            <div className="animate-crest-fade mb-4 flex items-center gap-2.5 sm:mb-6 sm:gap-4">
              <span
                aria-hidden="true"
                className="animate-crest-line h-px w-6 origin-right bg-gradient-to-l from-[#f0cf82] to-transparent sm:w-14"
              />
              <span
                style={{ forcedColorAdjust: 'none', color: '#f3d079' }}
                className="whitespace-nowrap text-[10px] font-semibold tracking-[0.24em] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:text-xs sm:tracking-[0.34em]"
              >
                From Kothmale to Sri Lanka
              </span>
              <span
                aria-hidden="true"
                className="animate-crest-line h-px w-6 origin-left bg-gradient-to-r from-[#f0cf82] to-transparent sm:w-14"
              />
            </div>

            {/* Circular Crest Emblem */}
            <div className="animate-crest-logo relative mb-5 sm:mb-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-5 rounded-full bg-[#e8c373]/28 blur-2xl sm:-inset-6"
              />
              <div className="relative h-24 w-24 overflow-hidden rounded-full border border-[#edd089]/85 bg-parchment-100 p-1 shadow-[0_22px_58px_rgba(0,0,0,0.45)] ring-1 ring-white/25 sm:h-36 sm:w-36 md:h-40 md:w-40">
                <img
                  src={ASSETS.brand.logo}
                  alt="Lakshi Kithul Products crest logo"
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
            </div>

            {/* Restored original shimmering champagne-gold heritage serif title */}
            <h1 className="animate-crest-title lakshi-hero-gold font-display text-2xl font-semibold tracking-[0.13em] uppercase min-[380px]:text-3xl sm:text-5xl sm:tracking-[0.17em] md:text-6xl lg:text-[4.4rem]">
              Lakshi Kithul
            </h1>

            {/* Ornamental Gold Divider + PRODUCTS */}
            <div className="mt-2.5 flex items-center justify-center gap-3 sm:mt-3.5 sm:gap-5">
              <span
                aria-hidden="true"
                className="animate-crest-line h-px w-8 origin-right bg-gradient-to-l from-[#f0ca6d] to-transparent sm:w-20"
              />
              <span
                className="animate-crest-sub font-display text-base font-medium tracking-[0.28em] uppercase sm:text-2xl sm:tracking-[0.36em] md:text-[1.75rem]"
                style={{
                  forcedColorAdjust: 'none',
                  color: '#f3d079',
                  textShadow: '0 3px 18px rgba(8, 16, 12, 0.85)',
                }}
              >
                Products
              </span>
              <span
                aria-hidden="true"
                className="animate-crest-line h-px w-8 origin-left bg-gradient-to-r from-[#f2cc6a] to-transparent sm:w-20"
              />
            </div>

            <p className="animate-crest-fade mt-4 text-[10px] font-medium tracking-[0.24em] text-[#fcf9f2]/95 uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:mt-5 sm:text-xs sm:tracking-[0.28em]">
              100% Pure Highland Palm Sap
            </p>
          </div>
        </div>

        {/* === SCENE 2: FULL-SCREEN POURING VIDEO (DIRECT CROSSFADE, ZERO MIST, ZERO BLACK GAP!) === */}
        <div
          className="absolute inset-0 will-change-opacity"
          style={{
            opacity: videoFadeIn,
            pointerEvents: videoFadeIn > 0.35 ? 'auto' : 'none',
          }}
        >
          <video
            ref={videoRef}
            src={ASSETS.pour.video}
            poster={ASSETS.pour.image}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            aria-label="Full-screen video of golden Lakshi Kithul Treacle pouring into fresh buffalo curd"
            className="h-full w-full object-cover will-change-transform"
            style={{
              transform: `scale(${videoScale})`,
              filter: 'brightness(0.84) contrast(1.06) saturate(1.1)',
            }}
          />

          {/* Seamless bottom dissolve directly into Journey & unified MistBackground */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 62% 48% at 50% 50%, rgba(16, 11, 7, 0.44) 0%, rgba(16, 11, 7, 0.12) 64%, transparent 100%), linear-gradient(180deg, rgba(12, 23, 18, 0.25) 0%, rgba(12, 23, 18, 0) 20%, rgba(12, 23, 18, 0) 76%, rgba(12, 23, 18, 0.65) 92%, rgba(12, 23, 18, 0.96) 100%)',
            }}
          />

          {/* Centered Editorial Story Chapters — non-overlapping, crisp sequential crossfade */}
          <div className="absolute inset-0 z-20 flex items-center justify-center px-5 sm:px-6">
            {CHAPTERS.map((chapter, idx) => {
              const style = computeChapterStyle(
                videoProgress,
                idx,
                values.textSmoothness,
                values.textTiming,
              );
              return (
                <div
                  key={chapter.heading}
                  style={style}
                  className="absolute flex max-w-3xl flex-col items-center px-2 text-center will-change-[transform,opacity]"
                >
                  <span className="inline-flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.26em] text-[#f3d488] uppercase drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] sm:gap-3 sm:text-xs sm:tracking-[0.32em]">
                    <span className="h-px w-6 bg-[#f3d488]/80 sm:w-7" aria-hidden="true" />
                    <span>{chapter.eyebrow}</span>
                    <span className="h-px w-6 bg-[#f3d488]/80 sm:w-7" aria-hidden="true" />
                  </span>

                  <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-wide text-parchment-50 drop-shadow-[0_8px_36px_rgba(0,0,0,0.88)] sm:mt-4 sm:text-5xl md:text-6xl">
                    {chapter.heading}
                  </h2>

                  <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-parchment-50/95 drop-shadow-[0_3px_18px_rgba(0,0,0,0.92)] sm:mt-5 sm:text-lg">
                    {chapter.body}
                  </p>

                  {chapter.cta && (
                    <a
                      href={chapter.cta.href}
                      style={{ forcedColorAdjust: 'none' }}
                      className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#f0ca6d]/75 bg-forest-950/65 px-6 py-2.5 text-sm font-semibold text-[#f5d57d] no-underline shadow-2xl shadow-black/50 backdrop-blur-md transition-all hover:border-[#f0ca6d] hover:bg-gradient-to-r hover:from-[#e5b955] hover:to-[#f5d57d] hover:!text-[#1e120a] sm:mt-8 sm:px-7 sm:py-3"
                    >
                      <span>{chapter.cta.label}</span>
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Subtle centered Play pill when mobile power-saving mode blocks autoplay */}
        {controlsOpacity > 0.25 && !isPlaying && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[calc(8.25rem+env(safe-area-inset-bottom,0px))] z-30 flex justify-center md:bottom-24">
            <button
              type="button"
              onClick={togglePlayback}
              aria-label="Tap to play pouring video"
              className="pointer-events-auto inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#f0ca6d]/70 bg-forest-950/75 px-5 py-2.5 text-xs font-semibold tracking-wider text-[#f5d57d] uppercase shadow-2xl shadow-black/60 backdrop-blur-md transition-colors hover:border-[#f0ca6d] hover:bg-forest-900/90"
            >
              <Play className="h-3.5 w-3.5 translate-x-px fill-current" aria-hidden="true" />
              <span>Tap to Play</span>
            </button>
          </div>
        )}

        {/* Minimal chapter progress & play/pause control (fades in smoothly with the video) */}
        <div
          className="absolute inset-x-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] z-30 flex items-center justify-between gap-4 transition-opacity duration-200 sm:inset-x-8 md:bottom-7"
          style={{
            opacity: controlsOpacity,
            pointerEvents: controlsOpacity > 0.35 ? 'auto' : 'none',
          }}
        >
          <div className="flex items-center gap-2">
            {CHAPTERS.map((chapter, idx) => {
              const active =
                (idx === 0 && videoProgress < 0.36) ||
                (idx === 1 && videoProgress >= 0.36 && videoProgress < 0.7) ||
                (idx === 2 && videoProgress >= 0.7);
              return (
                <span
                  key={chapter.eyebrow}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    active ? 'w-8 bg-gold-400' : 'w-2.5 bg-parchment-50/35'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? 'Pause pour video' : 'Play pour video'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-parchment-100/35 bg-forest-950/55 text-parchment-50 backdrop-blur-md transition-colors hover:border-gold-400 hover:text-gold-400"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-px" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Scroll Cue on Scene 1 */}
        <a
          href="#story"
          aria-label="Scroll down to Kithul pouring video"
          className="lakshi-scroll-cue absolute bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[10px] font-medium tracking-[0.28em] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] transition-opacity duration-300 md:bottom-8"
          style={{ opacity: cueOpacity, pointerEvents: cueOpacity > 0.2 ? 'auto' : 'none' }}
        >
          <span>Scroll</span>
          <ChevronDown className="animate-scroll-cue h-4 w-4 text-[#f3d488]" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
