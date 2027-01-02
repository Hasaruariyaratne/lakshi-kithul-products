'use client';

import { memo, useState } from 'react';
import dynamic from 'next/dynamic';
import { SlidersHorizontal } from 'lucide-react';

const TuningPanelDrawer = dynamic(
  () => import('./TuningPanelDrawer').then((mod) => mod.TuningPanelDrawer),
  { ssr: false },
);

/**
 * Floating trigger for the 8-tool Visual Tuning Toolkit.
 * Lazy-loads the slider drawer chunk strictly when the user opens it.
 */
export const TuningPanel = memo(function TuningPanel() {
  const [open, setOpen] = useState(false);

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

  return <TuningPanelDrawer onClose={() => setOpen(false)} />;
});
