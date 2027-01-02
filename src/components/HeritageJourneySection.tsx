'use client';

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, Award, Droplets, Leaf, ShieldCheck } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { useTuning } from '../context/TuningContext';
import { useSectionScrollProgress } from '../hooks/useSectionScrollProgress';
import { VolumetricMist } from './VolumetricMist';

interface JourneyStep {
  number: string;
  label: string;
  eyebrow: string;
  heading: string;
  body: string;
  image: string;
  glowImage: string;
  imageAlt: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    number: '01',
    label: 'Kothmale',
    eyebrow: 'Kothmale Origin',
    heading: 'Rooted in the Misty Hills',
    body: 'High in Sri Lanka’s central highlands, Kothmale’s cool mountain rains and misty valleys nurture wild Kithul palms rich with natural sweetness — a heritage passed across generations.',
    image: ASSETS.journey.kothmale1,
    glowImage: ASSETS.journeyGlow.kothmale1,
    imageAlt: 'Panoramic view of Kothmale misty green mountain valley and reservoir in Sri Lanka',
  },
  {
    number: '02',
    label: 'The Blossom',
    eyebrow: 'Pure Nature',
    heading: 'The Wild Kithul Blossom',
    body: 'Every drop begins with the mature blossom of the wild Caryota urens palm — grown without chemical fertilizers or artificial care, nourished only by highland sun and rain.',
    image: ASSETS.journey.kithulFlower,
    glowImage: ASSETS.journeyGlow.kithulFlower,
    imageAlt: 'Wild Sri Lankan Kithul palm blossom clusters hanging beneath lush green fronds',
  },
  {
    number: '03',
    label: 'The Climb',
    eyebrow: 'Generational Craft',
    heading: 'Hands Guided by Tradition',
    body: 'Before sunrise, skilled village tappers ascend towering Kithul trunks carrying a clay pot and tapping knife — keeping an ancient craft alive with patience and precision.',
    image: ASSETS.journey.tapperClimb,
    glowImage: ASSETS.journeyGlow.tapperClimb,
    imageAlt: 'Traditional Sri Lankan Kithul tapper climbing a tall palm trunk with a clay pot',
  },
  {
    number: '04',
    label: 'The Cut',
    eyebrow: 'Harvesting Sap',
    heading: 'Tapped at the Perfect Moment',
    body: 'With a practised slice across the bound flower stalk, pure crystal-clear nectar begins to weep drop by drop — no shortcuts, no blending, only true highland harvest.',
    image: ASSETS.journey.flowerCutting,
    glowImage: ASSETS.journeyGlow.flowerCutting,
    imageAlt: 'Close-up of a tapping knife slicing a bound Kithul flower stalk releasing golden sap drops',
  },
  {
    number: '05',
    label: 'Pure Sap',
    eyebrow: 'Natural Collection',
    heading: 'Straight from Palm to Clay Pot',
    body: 'Fresh unrefined sap (thelidiya) gathers gently inside traditional earthen clay pots tied high in coir rope, preserving its floral aroma and delicate mineral balance.',
    image: ASSETS.journey.sapCollecting,
    glowImage: ASSETS.journeyGlow.sapCollecting,
    imageAlt: 'Traditional earthen clay pot tied with coir rope collecting fresh Kithul sap',
  },
  {
    number: '06',
    label: 'Slow Boil',
    eyebrow: 'Zero Additives',
    heading: 'Slow-Reduced into Amber Gold',
    body: 'Gently simmered over steady heat until it deepens into velvety golden treacle — strictly zero added sugar, zero artificial flavours, and zero preservatives.',
    image: ASSETS.journey.treacleMaking,
    glowImage: ASSETS.journeyGlow.treacleMaking,
    imageAlt: 'Artisan hands stirring thick simmering golden-red Kithul treacle inside a wide iron pan',
  },
  {
    number: '07',
    label: 'Hakuru',
    eyebrow: 'From Tree to Table',
    heading: 'Hand-Moulded Kithul Jaggery',
    body: 'Rich condensed nectar is poured into natural coconut-shell moulds to set into traditional Kithul hakuru — crisp on the bite, melting softly with roasted caramel warmth.',
    image: ASSETS.journey.jaggeryMaking,
    glowImage: ASSETS.journeyGlow.jaggeryMaking,
    imageAlt: 'Traditional Sri Lankan Kithul jaggery set in coconut-shell moulds beside a leaf-wrapped bundle',
  },
];

const WHY_LAKSHI = [
  { icon: Droplets, label: '100% Pure Kithul Sap' },
  { icon: ShieldCheck, label: 'Zero Added Sugar' },
  { icon: Leaf, label: 'Single-Origin Kothmale' },
  { icon: Award, label: 'Small-Batch Heritage' },
];

/**
 * Kothmale Heritage Journey:
 * - Clickable chapter bar positioned cleanly along the TOP
 * - Pinned sticky scroll viewport alternating Photo LEFT / RIGHT on every step
 * - Updates React state ONLY on discrete step changes (0..6) instead of every scroll pixel
 * - Pre-blurred tiny WebP glow textures replace 7 live full-screen `blur-3xl` GPU passes
 * - Pauses Journey VolumetricMist when section is outside the viewport
 */
export const HeritageJourneySection = memo(function HeritageJourneySection() {
  const { values } = useTuning();
  const navRef = useRef<HTMLElement | null>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndexRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [sectionNearView, setSectionNearView] = useState(false);

  const total = JOURNEY_STEPS.length;

  const handleProgress = useCallback(
    (progress: number) => {
      const next = Math.min(total - 1, Math.floor(progress * total));
      if (next !== activeIndexRef.current) {
        activeIndexRef.current = next;
        setActiveIndex(next);
      }
    },
    [total],
  );

  const { containerRef, prefersReducedMotion } = useSectionScrollProgress({
    onProgress: handleProgress,
  });

  // Pause Journey VolumetricMist whenever this section is outside the viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSectionNearView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setSectionNearView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: '180px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef]);

  // Keep the active pill smoothly centered inside the horizontal mobile nav strip
  useEffect(() => {
    const nav = navRef.current;
    const pill = pillRefs.current[activeIndex];
    if (!nav || !pill || nav.scrollWidth <= nav.clientWidth) return;
    const targetLeft = pill.offsetLeft - nav.clientWidth / 2 + pill.clientWidth / 2;
    nav.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeIndex]);

  const jumpToStep = (index: number) => {
    const el = containerRef.current;
    if (!el) return;
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    const rectTop = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = el.offsetHeight - viewportHeight;
    const targetFraction = (index + 0.42) / total;
    const top = rectTop + scrollable * targetFraction;
    window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  if (prefersReducedMotion) {
    return (
      <section id="journey" className="relative scroll-mt-20 overflow-hidden px-4 py-20 sm:px-6">
        <VolumetricMist variant="ambient" reducedMotion className="z-0 opacity-75" />
        <div className="relative z-10 mx-auto max-w-6xl space-y-16">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase">
              Why Lakshi Kithul
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-parchment-50 sm:text-5xl">
              Kothmale Heritage Journey
            </h2>
          </div>

          <div className="space-y-14">
            {JOURNEY_STEPS.map((step, idx) => {
              const photoOnRight = idx % 2 === 1;
              return (
                <article
                  key={step.number}
                  className="grid items-center gap-8 md:grid-cols-12 md:gap-12"
                >
                  <div className={`md:col-span-6 ${photoOnRight ? 'md:order-2' : 'md:order-1'}`}>
                    <div className="overflow-hidden rounded-2xl shadow-2xl shadow-black/60">
                      <img
                        src={step.image}
                        alt={step.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>
                  </div>
                  <div
                    className={`md:col-span-6 ${photoOnRight ? 'md:order-1 md:text-right' : 'md:order-2'}`}
                  >
                    <span className="text-[11px] font-semibold tracking-[0.2em] text-gold-400 uppercase">
                      {step.number} • {step.eyebrow}
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-parchment-50 sm:text-3xl">
                      {step.heading}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-parchment-100/82 sm:text-base">
                      {step.body}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="journey" className="relative w-full">
      {/* Pure soft gradient haze bridging Pour Video seamlessly into Journey */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 z-30 h-44 select-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(12, 23, 18, 0) 0%, rgba(12, 23, 18, 0.55) 45%, rgba(12, 23, 18, 0.85) 68%, rgba(12, 23, 18, 0) 100%)',
        }}
      />

      {/* Pinned Alternating Scroll Track */}
      <div ref={containerRef} className="relative h-[360vh] w-full md:h-[460vh]">
        <div
          className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden px-4 pt-16 pb-[calc(5rem+env(safe-area-inset-bottom,0px))] sm:px-6 sm:pt-20 md:pt-24 md:pb-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(12, 23, 18, 0.96) 0%, rgba(12, 23, 18, 0.72) 18%, rgba(12, 23, 18, 0.68) 76%, rgba(12, 23, 18, 0.3) 92%, rgba(12, 23, 18, 0) 100%)',
          }}
        >
          {/* === BACKGROUND LAYER: pre-blurred ambient glow (~0.6 KB each, 0 live GPU blur!) + LIVE MIST === */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              maskImage:
                'linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 76%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 76%, transparent 100%)',
            }}
          >
            {JOURNEY_STEPS.map((step, idx) => (
              <img
                key={step.number}
                src={step.glowImage}
                alt=""
                loading="lazy"
                decoding="async"
                style={{ opacity: idx === activeIndex ? values.journeyBgVisibility : 0 }}
                className="absolute inset-0 h-full w-full scale-110 object-cover transition-opacity duration-700"
              />
            ))}

            {/* Soft emerald atmospheric glaze */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 68% 58% at 50% 52%, rgba(229, 193, 113, 0.1), transparent 55%), linear-gradient(180deg, rgba(12, 23, 18, 0.65) 0%, rgba(12, 23, 18, 0.42) 48%, rgba(12, 23, 18, 0.25) 100%)',
              }}
            />

            {/* Live Volumetric Mist controlled by Tool #6 — pauses when Journey is offscreen */}
            <VolumetricMist
              variant="hero"
              active={sectionNearView}
              speedOverride={values.journeyMistSpeed}
              densityOverride={values.journeyMistDensity}
            />
          </div>

          {/* === TOP: Title & Horizontal Step Bar positioned right at the top === */}
          <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center gap-2 text-center sm:gap-3">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:gap-x-4">
              <span
                className="h-px w-6 bg-gradient-to-l from-gold-400/80 to-transparent sm:w-8"
                aria-hidden="true"
              />
              <p className="text-[10px] font-semibold tracking-[0.24em] text-gold-400 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] sm:text-[11px] sm:tracking-[0.28em]">
                Kothmale Heritage Journey
              </p>
              <span
                className="h-px w-6 bg-gradient-to-r from-gold-400/80 to-transparent sm:w-8"
                aria-hidden="true"
              />
            </div>

            {/* Clean Top Step Navigation Strip — single scrollable row on mobile */}
            <nav
              ref={navRef}
              aria-label="Heritage journey steps"
              className="flex w-full max-w-full flex-nowrap items-center justify-start gap-1.5 overflow-x-auto px-0.5 py-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:justify-center sm:gap-2 sm:overflow-visible sm:px-0 sm:py-0"
            >
              {JOURNEY_STEPS.map((step, idx) => {
                const isActive = idx === activeIndex;
                const isPast = idx < activeIndex;
                return (
                  <button
                    key={step.number}
                    ref={(el) => {
                      pillRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => jumpToStep(idx)}
                    className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-medium tracking-wide backdrop-blur-md transition-all sm:px-3.5 ${
                      isActive
                        ? 'border-gold-400 bg-gold-400 text-bark-900 shadow-lg shadow-black/40'
                        : isPast
                          ? 'border-gold-400/45 bg-forest-950/60 text-gold-400 hover:border-gold-400'
                          : 'border-parchment-200/20 bg-forest-950/50 text-parchment-100/72 hover:border-parchment-200/45 hover:text-parchment-50'
                    }`}
                  >
                    <span className="mr-1 font-mono opacity-80">{step.number}</span>
                    <span>{step.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* === CENTER STAGE: Alternating Left / Right Slides (NO mist on top of photos!) === */}
          <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 items-center justify-center py-2 sm:py-4">
            {JOURNEY_STEPS.map((step, idx) => {
              const isActive = idx === activeIndex;
              const photoOnRight = idx % 2 === 1;
              const slideOffset =
                idx < activeIndex
                  ? '-translate-y-6'
                  : idx > activeIndex
                    ? 'translate-y-6'
                    : 'translate-y-0';
              // Preload active & immediate next step once Journey approaches viewport
              const loadingMode = sectionNearView && idx <= activeIndex + 1 ? 'eager' : 'lazy';

              return (
                <article
                  key={step.number}
                  aria-hidden={!isActive}
                  className={`absolute inset-x-0 grid items-center gap-4 transition-all duration-700 ease-out sm:gap-6 md:grid-cols-12 md:gap-12 lg:gap-16 ${
                    isActive
                      ? 'pointer-events-auto opacity-100'
                      : 'pointer-events-none opacity-0'
                  } ${slideOffset}`}
                >
                  {/* Crisp Photograph — ZERO mist overlay, alternates LEFT / RIGHT! */}
                  <div
                    className={`flex justify-center md:col-span-6 ${
                      photoOnRight
                        ? 'md:order-2 md:justify-end'
                        : 'md:order-1 md:justify-start'
                    }`}
                  >
                    <div
                      className={`relative h-[34svh] w-full max-w-lg overflow-hidden rounded-2xl shadow-[0_28px_70px_rgba(0,0,0,0.68)] ring-1 ring-gold-400/30 transition-transform duration-700 ease-out sm:h-[44svh] md:h-[58svh] md:max-h-[520px] ${
                        isActive
                          ? 'translate-x-0 scale-100'
                          : photoOnRight
                            ? 'translate-x-10 scale-95'
                            : '-translate-x-10 scale-95'
                      }`}
                    >
                      <img
                        src={step.image}
                        alt={step.imageAlt}
                        loading={loadingMode}
                        decoding="async"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </div>

                  {/* Story Copy — always on the opposite side matching photo! */}
                  <div
                    className={`flex flex-col transition-transform duration-700 ease-out md:col-span-6 ${
                      photoOnRight
                        ? 'md:order-1 md:items-end md:text-right'
                        : 'md:order-2 md:items-start md:text-left'
                    } ${
                      isActive
                        ? 'translate-x-0'
                        : photoOnRight
                          ? '-translate-x-8'
                          : 'translate-x-8'
                    }`}
                  >
                    <div className="max-w-lg">
                      <span
                        className={`inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-gold-400 uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:gap-2.5 sm:text-[11px] sm:tracking-[0.26em] ${
                          photoOnRight ? 'md:flex-row-reverse' : ''
                        }`}
                      >
                        <span className="h-px w-6 bg-gold-400/80 sm:w-7" aria-hidden="true" />
                        <span>
                          {step.number} • {step.eyebrow}
                        </span>
                      </span>

                      <h2 className="mt-2 font-display text-2xl font-semibold leading-[1.14] text-parchment-50 drop-shadow-[0_6px_26px_rgba(0,0,0,0.92)] sm:mt-3 sm:text-4xl lg:text-[2.9rem]">
                        {step.heading}
                      </h2>

                      <p className="mt-2.5 text-[13px] leading-relaxed text-parchment-50/92 drop-shadow-[0_3px_14px_rgba(0,0,0,0.92)] sm:mt-4 sm:text-base lg:text-[1.05rem]">
                        {step.body}
                      </p>

                      {idx === total - 1 && (
                        <div className={`mt-4 flex sm:mt-6 ${photoOnRight ? 'md:justify-end' : ''}`}>
                          <a
                            href="#products"
                            style={{ forcedColorAdjust: 'none' }}
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#f0ca6d]/75 bg-forest-950/70 px-5 py-2 text-xs font-semibold text-[#f5d57d] no-underline shadow-xl shadow-black/45 backdrop-blur-md transition-all hover:border-[#f0ca6d] hover:bg-gradient-to-r hover:from-[#e5b955] hover:to-[#f5d57d] hover:!text-[#1e120a] sm:px-6 sm:py-2.5 sm:text-sm"
                          >
                            <span>Explore Our Products</span>
                            <ArrowDown className="h-4 w-4" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Subtle bottom progress indicator hairline */}
          <div className="relative z-20 mx-auto w-full max-w-xs pt-1">
            <div className="h-0.5 w-full overflow-hidden rounded-full bg-parchment-100/20">
              <div
                className="h-full rounded-full bg-gold-400 transition-all duration-300"
                style={{ width: `${((activeIndex + 1) / total) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Why Choose Lakshi Quality Strip — completely transparent over MistBackground */}
      <div className="relative px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-6">
          {WHY_LAKSHI.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex min-w-0 items-center justify-center gap-2 rounded-2xl border border-[#e8c266]/32 bg-forest-950/62 px-3 py-3 text-center shadow-lg shadow-black/30 backdrop-blur-md transition-colors hover:border-[#e8c266]/75 sm:gap-2.5 sm:px-4 sm:py-3.5"
            >
              <Icon className="h-4 w-4 shrink-0 text-[#e8c266]" aria-hidden="true" />
              <span className="text-[11px] font-medium leading-tight tracking-wide text-parchment-50 sm:text-sm">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
