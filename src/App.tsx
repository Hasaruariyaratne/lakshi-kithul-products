import { useEffect, useState } from 'react';
import { BenefitsSection } from './components/BenefitsSection';
import { CartDrawer } from './components/CartDrawer';
import { CartToast } from './components/CartToast';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header, type NavSectionId } from './components/Header';
import { HeritageJourneySection } from './components/HeritageJourneySection';
import { HeroStoryStage } from './components/HeroStoryStage';
import { MistBackground } from './components/MistBackground';
import { MobileQuickBar } from './components/MobileQuickBar';
import { ProductsSection } from './components/ProductsSection';
import { ScrollReveal } from './components/ScrollReveal';
import { TuningPanel } from './components/TuningPanel';
import { CartProvider } from './context/CartContext';
import { StoreDataProvider } from './context/StoreDataContext';
import { TuningProvider, useTuning } from './context/TuningContext';
import { useLenisSmoothScroll } from './hooks/useLenisSmoothScroll';
import { AdminPage } from './pages/AdminPage';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const normalizedPath = window.location.pathname.replace(/\/+$/, '');
  return normalizedPath === '/admin' || window.location.hash === '#/admin';
}

const OBSERVED_SECTIONS: { id: string; nav: NavSectionId }[] = [
  { id: 'intro', nav: 'intro' },
  { id: 'story', nav: 'intro' },
  { id: 'journey', nav: 'journey' },
  { id: 'products', nav: 'products' },
  { id: 'benefits', nav: 'benefits' },
  { id: 'contact', nav: 'contact' },
];

function AppShell() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('intro');
  const { values } = useTuning();

  useLenisSmoothScroll(values.scrollLerp);

  useEffect(() => {
    let rafId = 0;

    const updateActiveNav = () => {
      rafId = 0;
      // When scrolled near the very bottom, always highlight Contact
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (atBottom) {
        setActiveSection('contact');
        return;
      }

      const probeY = window.innerHeight * 0.36;
      let current: NavSectionId = 'intro';

      for (const { id, nav } of OBSERVED_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = nav;
        }
      }

      setActiveSection(current);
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
    };
  }, []);

  return (
    <div className="relative min-h-svh text-parchment-100">
      {/* Continuous misty mountain & brisk live fog behind lower sections */}
      <MistBackground />

      {/* Minimal floating top header: Intro, Journey, Products, Benefits, Contact */}
      <Header activeSection={activeSection} />

      {/* Seamless scroll-driven flow */}
      <main className="relative z-10">
        {/* Intro: Unified sticky crossfade (Misty mountains -> Full-screen pour video) */}
        <HeroStoryStage />

        {/* Journey: Alternating left/right 7-step story with top rail & live background mist */}
        <HeritageJourneySection />

        {/* Products: Single-shot Kothmale scene photography & crisp Quick-View */}
        <ScrollReveal>
          <ProductsSection />
        </ScrollReveal>

        {/* Benefits: Health & nutritional benefits of pure Kithul treacle */}
        <ScrollReveal delayMs={60}>
          <BenefitsSection />
        </ScrollReveal>

        {/* Contact: Brand details, Gampaha address, downloadable WhatsApp QR, Facebook QR slot & label preview */}
        <ScrollReveal delayMs={60}>
          <ContactSection />
        </ScrollReveal>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

      {/* Mobile sticky bottom quick-bar */}
      <MobileQuickBar activeSection={activeSection} />

      {/* Add-to-cart confirmation toast */}
      <CartToast />

      {/* Slide-over cart drawer (desktop) / bottom sheet (mobile) with subtle mist */}
      <CartDrawer />

      {/* 4-Tool visual tuning panel */}
      <TuningPanel />
    </div>
  );
}

export default function App() {
  const [showAdmin, setShowAdmin] = useState<boolean>(isAdminRoute);

  useEffect(() => {
    const syncRoute = () => setShowAdmin(isAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  return (
    <StoreDataProvider>
      {showAdmin ? (
        <AdminPage />
      ) : (
        <TuningProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </TuningProvider>
      )}
    </StoreDataProvider>
  );
}
