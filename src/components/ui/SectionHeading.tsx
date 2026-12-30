import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'center' | 'left';
  children?: ReactNode;
}

/**
 * Reusable gold-accented editorial section header for consistent typography & spacing.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  children,
}: SectionHeadingProps) {
  const isCentered = align === 'center';

  return (
    <div className={isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
      <div
        className={`inline-flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.24em] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:gap-3 sm:text-[11px] sm:tracking-[0.28em] ${
          isCentered ? 'justify-center' : ''
        }`}
      >
        <span className="h-px w-6 bg-[#f0ca6d]/80 sm:w-8" aria-hidden="true" />
        <span style={{ forcedColorAdjust: 'none', color: '#f0ca6d' }}>{eyebrow}</span>
        <span className="h-px w-6 bg-[#f0ca6d]/80 sm:w-8" aria-hidden="true" />
      </div>

      <h2 className="mt-3 font-display text-[1.75rem] font-semibold text-parchment-50 drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>

      {description && (
        <p className="mt-3 text-sm leading-relaxed text-parchment-50/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:text-base">
          {description}
        </p>
      )}

      {children}
    </div>
  );
}
