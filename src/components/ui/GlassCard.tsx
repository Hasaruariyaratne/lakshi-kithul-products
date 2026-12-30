import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

/**
 * Reusable dark-emerald glassmorphism surface with subtle gold hover ring.
 */
export function GlassCard({ children, className = '', interactive = false }: GlassCardProps) {
  return (
    <div
      className={`rounded-3xl border border-parchment-200/18 bg-forest-950/68 shadow-2xl shadow-black/40 backdrop-blur-md transition-all duration-300 ${
        interactive ? 'hover:border-[#e8c266]/65 hover:bg-forest-900/78' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
