import { Download, ExternalLink, MapPin, MessageCircle, QrCode } from 'lucide-react';
import { ASSETS } from '../config/assets';
import { buildWhatsAppUrl, SITE_CONFIG } from '../config/site';
import { useStoreData } from '../context/StoreDataContext';

function FacebookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
    </svg>
  );
}

/**
 * Contact Us Section:
 * - Both QR cards and ALL action buttons start neutral dark-glass with crisp ivory/gold text
 *   (NO automatic green or blue fills, NO Chrome default blue link colors!)
 * - Hover / focus / click highlights WhatsApp controls in WhatsApp GREEN (`#25D366`)
 *   and Facebook controls in Facebook BLUE (`#1877F2`).
 */
export function ContactSection() {
  const { settings } = useStoreData();
  const helloUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.brandName}! I would like to know more about your Kithul products.`,
    settings.whatsappNumber,
  );

  return (
    <section
      id="contact"
      className="relative scroll-mt-20 px-4 py-16 sm:px-6 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-4xl">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.24em] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:gap-3 sm:text-[11px] sm:tracking-[0.28em]">
            <span className="h-px w-6 bg-[#f0ca6d]/80 sm:w-8" aria-hidden="true" />
            <span style={{ forcedColorAdjust: 'none', color: '#f0ca6d' }}>Get In Touch</span>
            <span className="h-px w-6 bg-[#f0ca6d]/80 sm:w-8" aria-hidden="true" />
          </div>
          <h2 className="mt-3 font-display text-[1.75rem] font-semibold text-parchment-50 drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] sm:text-4xl lg:text-[2.75rem]">
            Contact Us
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-parchment-50/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:text-base">
            Order directly on WhatsApp, scan our QR codes, or visit us in Gampaha.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-5 sm:mt-10 sm:gap-6">
          {/* Brand Logo + Address + Direct Buttons (Neutral dark-glass at rest!) */}
          <div className="flex flex-col items-center gap-5 rounded-3xl border border-parchment-200/18 bg-forest-950/68 p-5 text-center shadow-2xl shadow-black/40 backdrop-blur-md sm:flex-row sm:items-center sm:p-8 sm:text-left">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#f0ca6d]/80 bg-parchment-100 p-1 shadow-xl shadow-black/45 sm:h-24 sm:w-24">
              <img
                src={ASSETS.brand.logo}
                alt="Lakshi Kithul Products logo"
                className="h-full w-full rounded-full object-cover"
              />
            </div>

            <div className="w-full min-w-0 flex-1">
              <h3 className="font-display text-2xl font-semibold tracking-wide text-parchment-50 sm:text-3xl">
                {SITE_CONFIG.brandName}
              </h3>
              <p className="mt-2 flex items-center justify-center gap-2 text-sm text-parchment-100/88 sm:justify-start">
                <MapPin className="h-4 w-4 shrink-0 text-[#f0ca6d]" aria-hidden="true" />
                <span>{settings.address}</span>
              </p>

              <div className="mt-5 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-start">
                <a
                  href={helloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lakshi-wa-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:w-auto sm:text-sm"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp {settings.whatsappDisplay}</span>
                </a>

                {settings.facebookPageUrl ? (
                  <a
                    href={settings.facebookPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lakshi-fb-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:w-auto sm:text-sm"
                  >
                    <FacebookIcon className="h-4 w-4 shrink-0" />
                    <span>{settings.facebookPageName}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-parchment-200/20 bg-forest-900/55 px-4 py-2 text-xs text-parchment-100/75 sm:w-auto">
                    <FacebookIcon className="h-4 w-4 shrink-0" />
                    <span>{settings.facebookPageName}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Dual QR Cards — BOTH neutral dark-glass at rest, brand-colored on hover/click! */}
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
            {/* WhatsApp QR Card */}
            <div className="group flex flex-col items-center rounded-3xl border border-parchment-200/18 bg-forest-950/68 p-5 text-center shadow-2xl shadow-black/40 backdrop-blur-md transition-all duration-300 hover:border-[#25D366]/70 sm:p-7">
              <div
                style={{ forcedColorAdjust: 'none', color: '#f0ca6d' }}
                className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase transition-colors group-hover:!text-[#25D366]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp QR</span>
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl bg-white p-3 shadow-xl shadow-black/45 sm:p-3.5">
                <img
                  src={SITE_CONFIG.whatsappQrPath}
                  alt={`Scan to message ${SITE_CONFIG.brandName} on WhatsApp (${settings.whatsappDisplay})`}
                  className="h-40 w-40 object-contain sm:h-48 sm:w-48"
                />
              </div>

              <p className="mt-3 text-xs font-medium text-parchment-100/82">
                {settings.whatsappDisplay}
              </p>

              <a
                href={SITE_CONFIG.whatsappQrPath}
                download="lakshi-kithul-whatsapp-qr.jpg"
                className="lakshi-wa-btn mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold sm:text-sm"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Download WhatsApp QR</span>
              </a>
            </div>

            {/* Facebook QR Card — neutral at rest, turns Facebook BLUE on hover/click! */}
            <div className="group flex flex-col items-center rounded-3xl border border-parchment-200/18 bg-forest-950/68 p-5 text-center shadow-2xl shadow-black/40 backdrop-blur-md transition-all duration-300 hover:border-[#1877F2]/80 sm:p-7">
              <div
                style={{ forcedColorAdjust: 'none', color: '#f0ca6d' }}
                className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase transition-colors group-hover:!text-[#4c9bff]"
              >
                <FacebookIcon className="h-4 w-4" />
                <span>Facebook QR</span>
              </div>

              {SITE_CONFIG.facebookQrPath ? (
                <div className="mt-4 overflow-hidden rounded-2xl bg-white p-3 shadow-xl shadow-black/45 sm:p-3.5">
                  <img
                    src={SITE_CONFIG.facebookQrPath}
                    alt={`Scan to follow ${settings.facebookPageName} on Facebook`}
                    className="h-40 w-40 object-contain sm:h-48 sm:w-48"
                  />
                </div>
              ) : (
                <div className="mt-4 flex h-[184px] w-[184px] flex-col items-center justify-center rounded-2xl border border-dashed border-parchment-200/25 bg-white/10 px-4 sm:h-[220px] sm:w-[220px]">
                  <QrCode className="h-10 w-10 text-parchment-100/70" aria-hidden="true" />
                </div>
              )}

              <p className="mt-3 text-xs font-medium text-parchment-100/82">
                {settings.facebookPageName}
              </p>

              {SITE_CONFIG.facebookQrPath && (
                <a
                  href={SITE_CONFIG.facebookQrPath}
                  download="lakshi-kithul-facebook-qr.jpg"
                  className="lakshi-fb-btn mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Download Facebook QR</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
