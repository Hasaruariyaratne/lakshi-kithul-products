import { useState } from 'react';
import { Activity, HeartPulse, ShieldCheck, Zap } from 'lucide-react';

const BENEFITS = [
  {
    icon: Activity,
    title: 'May Support Blood Sugar Management',
    body: 'Pure Kithul Treacle is reported to have a lower Glycemic Index compared to refined white sugar, potentially resulting in a slower rise in blood glucose levels. However, it still contains natural sugars and should be consumed in moderation.',
  },
  {
    icon: HeartPulse,
    title: 'Potential Cardiovascular Benefits',
    body: 'Certain preliminary studies and traditional nutritional observations suggest that Kithul-based products may contain compounds associated with maintaining healthy cholesterol levels and supporting cardiovascular health.',
  },
  {
    icon: ShieldCheck,
    title: 'Naturally Occurring Antioxidants',
    body: 'Contains naturally occurring plant compounds, including phenolic compounds and flavonoids, which are known for their antioxidant properties and may help protect cells against oxidative stress.',
  },
  {
    icon: Zap,
    title: 'A Natural Source of Energy',
    body: 'Its naturally occurring carbohydrates provide the body with a readily available source of energy.',
  },
];

/**
 * Interactive Benefit Cards:
 * Hover, focus, OR tap/click any card to highlight it, its icon badge,
 * and its title in radiant Lakshi Gold (`#f0ca6d`).
 */
export function BenefitsSection() {
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);

  return (
    <section
      id="benefits"
      className="relative scroll-mt-20 px-4 py-16 sm:px-6 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Heading & Intro */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.24em] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:gap-3 sm:text-[11px] sm:tracking-[0.28em]">
            <span className="h-px w-6 bg-[#f0ca6d]/80 sm:w-8" aria-hidden="true" />
            <span style={{ forcedColorAdjust: 'none', color: '#f0ca6d' }}>
              Pure Nutritional Goodness
            </span>
            <span className="h-px w-6 bg-[#f0ca6d]/80 sm:w-8" aria-hidden="true" />
          </div>

          <h2 className="mt-3 font-display text-[1.75rem] font-semibold leading-tight text-parchment-50 drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] sm:text-4xl lg:text-[2.75rem]">
            Health &amp; Nutritional Benefits of Pure Kithul Treacle
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-parchment-50/90 drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)] sm:text-base">
            Pure Kithul Treacle is more than a traditional Sri Lankan natural sweetener. It is a
            naturally derived source of sweetness, valued for its nutritional properties and
            traditional heritage. It is often reported to have a relatively low Glycemic Index
            (GI),{' '}
            <strong
              style={{ forcedColorAdjust: 'none', color: '#f0ca6d' }}
              className="font-semibold"
            >
              approximately 35
            </strong>
            , along with naturally occurring antioxidant compounds.
          </p>
        </div>

        {/* 4 Interactive Key Benefits Cards */}
        <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:gap-6">
          {BENEFITS.map(({ icon: Icon, title, body }) => {
            const isSelected = selectedTitle === title;
            return (
              <button
                key={title}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedTitle((prev) => (prev === title ? null : title))}
                style={{
                  forcedColorAdjust: 'none',
                  borderColor: isSelected ? '#f0ca6d' : undefined,
                  backgroundColor: isSelected ? 'rgba(30, 44, 34, 0.88)' : undefined,
                }}
                className="group min-w-0 cursor-pointer rounded-2xl border border-parchment-200/18 bg-forest-950/68 p-5 text-left shadow-2xl shadow-black/35 backdrop-blur-md transition-all duration-300 hover:border-[#f0ca6d] hover:bg-forest-900/80 focus-visible:border-[#f0ca6d] focus-visible:outline-none sm:p-7"
              >
                <div className="flex items-start gap-3.5 sm:gap-4">
                  <span
                    style={{
                      backgroundColor: isSelected ? '#f0ca6d' : undefined,
                      borderColor: isSelected ? '#f0ca6d' : undefined,
                      color: isSelected ? '#23160c' : '#f0ca6d',
                    }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f0ca6d]/45 bg-[#f0ca6d]/12 transition-colors group-hover:border-[#f0ca6d] group-hover:bg-[#f0ca6d] group-hover:!text-[#23160c] sm:h-11 sm:w-11"
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3
                      style={{ color: isSelected ? '#f0ca6d' : undefined }}
                      className="font-display text-lg font-semibold leading-snug text-parchment-50 transition-colors group-hover:text-[#f0ca6d] sm:text-xl"
                    >
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-parchment-100/82 sm:mt-2.5">{body}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Signature Closing Tagline */}
        <div className="mt-14 flex flex-col items-center text-center">
          <div
            className="h-px w-24 bg-gradient-to-r from-transparent via-[#f0ca6d]/80 to-transparent"
            aria-hidden="true"
          />
          <p
            style={{ forcedColorAdjust: 'none', color: '#f0ca6d' }}
            className="mt-5 font-display text-xl font-medium tracking-wide drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)] sm:text-2xl"
          >
            A Taste of Nature. A Tradition of Goodness.
          </p>
        </div>
      </div>
    </section>
  );
}
