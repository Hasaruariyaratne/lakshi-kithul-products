'use client';

import { memo } from 'react';
import { MessageCircle } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { buildWhatsAppUrl, SITE_CONFIG } from '../config/site';
import { useStoreData } from '../context/StoreDataContext';

export const Footer = memo(function Footer() {
  const { settings } = useStoreData();
  const helloUrl = buildWhatsAppUrl(
    'Hello Lakshi Kithul Products! I would like to inquire about your products.',
    settings.whatsappNumber,
  );

  return (
    <footer className="relative border-t border-parchment-200/10 bg-forest-950/55 px-4 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-md sm:px-6 md:pb-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-8">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-gold-400/45 bg-parchment-100">
            <img
              src={ASSETS.brand.logo}
              alt="Lakshi Kithul logo"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="font-display text-base font-semibold tracking-[0.12em] text-parchment-50">
              {SITE_CONFIG.brandName}
            </p>
            <p className="mt-0.5 text-xs text-parchment-100/65">{settings.address}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-parchment-100/75 sm:gap-x-6">
          <a href="#intro" className="transition-colors hover:text-gold-400">
            Intro
          </a>
          <a href="#journey" className="transition-colors hover:text-gold-400">
            Journey
          </a>
          <a href="#products" className="transition-colors hover:text-gold-400">
            Products
          </a>
          <a href="#benefits" className="transition-colors hover:text-gold-400">
            Benefits
          </a>
          <a href="#contact" className="transition-colors hover:text-gold-400">
            Contact
          </a>
          <a
            href={helloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full border border-gold-400/35 bg-forest-900/60 px-4 py-2 font-medium text-gold-400 transition-colors hover:border-gold-400 hover:bg-gold-400 hover:text-bark-900 sm:min-h-0 sm:w-auto sm:px-3.5 sm:py-1.5"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{settings.whatsappDisplay}</span>
          </a>
        </div>
      </div>

      <div className="mx-auto mt-6 flex max-w-6xl flex-col gap-2 border-t border-parchment-200/10 pt-5 text-[11px] text-parchment-100/50 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {SITE_CONFIG.brandName}. {SITE_CONFIG.origin}.</p>
        <div className="flex flex-wrap items-center gap-3">
          <p>100% Pure Kithul Palm Sap • No Added Sugar or Preservatives</p>
          <a
            href="/admin"
            className="text-parchment-100/35 underline decoration-parchment-100/20 underline-offset-4 transition-colors hover:text-gold-400"
          >
            Admin
          </a>
        </div>
      </div>
    </footer>
  );
});
