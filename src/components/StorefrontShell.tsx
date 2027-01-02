'use client';

import { useEffect, useState } from 'react';
import { BenefitsSection } from './BenefitsSection';
import { CartDrawer } from './CartDrawer';
import { CartToast } from './CartToast';
import { ContactSection } from './ContactSection';
import { Footer } from './Footer';
import { Header, type NavSectionId } from './Header';
import { HeritageJourneySection } from './HeritageJourneySection';
import { HeroStoryStage } from './HeroStoryStage';
import { MistBackground } from './MistBackground';
import { MobileQuickBar } from './MobileQuickBar';
import { ProductsSection } from './ProductsSection';
import { ScrollReveal } from './ScrollReveal';
import { TuningPanel } from './TuningPanel';
import { CartProvider } from '../context/CartContext';
import { TuningProvider, useTuning } from '../context/TuningContext';
import { useLenisSmoothScroll } from '../hooks/useLenisSmoothScroll';

const OBSERVED_SECTIONS: { id: string; nav: NavSectionId }[] = [
  { id: 'intro', nav: 'intro' },
  { id: 'story', nav: 'intro' },
  { id: 'journey', nav: 'journey' },
  { id: 'products', nav: 'products' },
  { id: 'benefits', nav: 'benefits' },
  { id: 'contact', nav: 'contact' },
];

/** Isolates Lenis + TuningContext subscription so slider changes don't re-render the full shell */
function LenisController() {
  const { values } = useTuning();
  useLenisSmoothScroll(values.scrollLerp);
  return null;
}

function StorefrontContent() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('intro');

  useEffect(() => {
    let rafId = 0;
    let cachedNodes: { el: HTMLElement | null; nav: NavSectionId; id: string }[] =
      OBSERVED_SECTIONS.map(({ id, nav }) => ({
        id,
        nav,
        el: document.getElementById(id),
      }));

    const updateActiveNav = () => {
      rafId = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (atBottom) {
        setActiveSection((prev) => (prev === 'contact' ? prev : 'contact'));
        return;
      }

      const probeY = window.innerHeight * 0.36;
      let current: NavSectionId = 'intro';

      for (let i = 0; i < cachedNodes.length; i++) {
        const entry = cachedNodes[i];
        if (!entry.el || !entry.el.isConnected) {
          entry.el = document.getElementById(entry.id);
        }
        if (!entry.el) continue;
        if (entry.el.getBoundingClientRect().top <= probeY) {
          current = entry.nav;
        }
      }

      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateActiveNav);
    };

    updateActiveNav();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cachedNodes = [];
    };
  }, []);

  return (
    <div className="relative min-h-svh text-parchment-100">
      <LenisController />
      <MistBackground />
      <Header activeSection={activeSection} />

      <main className="relative z-10">
        <HeroStoryStage />
        <HeritageJourneySection />

        <ScrollReveal>
          <ProductsSection />
        </ScrollReveal>

        <ScrollReveal delayMs={60}>
          <BenefitsSection />
        </ScrollReveal>

        <ScrollReveal delayMs={60}>
          <ContactSection />
        </ScrollReveal>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

      <MobileQuickBar activeSection={activeSection} />
      <CartToast />
      <CartDrawer />
      <TuningPanel />
    </div>
  );
}

export function StorefrontShell() {
  return (
    <TuningProvider>
      <CartProvider>
        <StorefrontContent />
      </CartProvider>
    </TuningProvider>
  );
}
