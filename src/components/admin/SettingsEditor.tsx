'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Save,
} from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import {
  updateSiteSettings,
  type LiveSiteSettings,
} from '../../services/storeApi';

interface SettingsEditorProps {
  onSaved?: (settings: LiveSiteSettings) => void;
}

export function SettingsEditor({ onSaved }: SettingsEditorProps) {
  const { settings, refreshStoreData } = useStoreData();

  const [form, setForm] = useState<LiveSiteSettings>(settings);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) {
      setForm(settings);
    }
  }, [settings, dirty]);

  const updateField = <K extends keyof LiveSiteSettings>(
    field: K,
    value: LiveSiteSettings[K],
  ) => {
    setDirty(true);
    setSavedBanner(false);
    setError(null);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const sanitizedWhatsapp = form.whatsappNumber.replace(/\D/g, '');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSavedBanner(false);

    if (!sanitizedWhatsapp || sanitizedWhatsapp.length < 8) {
      setError('Please enter a valid WhatsApp number with country code (digits only, e.g. 94788100755).');
      return;
    }

    const trimmedUrl = form.facebookPageUrl.trim();
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      setError('Facebook Page URL should start with https:// or http://.');
      return;
    }

    const payload: LiveSiteSettings = {
      whatsappNumber: sanitizedWhatsapp,
      whatsappDisplay: form.whatsappDisplay.trim() || `+${sanitizedWhatsapp}`,
      address: form.address.trim(),
      facebookPageName: form.facebookPageName.trim(),
      facebookPageUrl: trimmedUrl,
      deliveryNote: form.deliveryNote.trim(),
    };

    setSaving(true);
    try {
      const updated = await updateSiteSettings(payload);
      setForm(updated);
      setDirty(false);
      setSavedBanner(true);
      await refreshStoreData();
      onSaved?.(updated);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to save store settings. Confirm Supabase tables are created.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-2xl rounded-3xl border border-gold-400/22 bg-[#15241d]/80 p-5 shadow-xl shadow-black/40 sm:p-7"
      noValidate
    >
      <div className="border-b border-parchment-200/12 pb-4">
        <h2 className="font-display text-2xl font-semibold text-parchment-50">
          Store Contact &amp; Checkout Settings
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-parchment-100/65">
          Changes update the WhatsApp checkout button, contact section, Facebook link, and Cart
          Drawer delivery note immediately.
        </p>
      </div>

      {savedBanner && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2.5 rounded-2xl border border-emerald-400/35 bg-emerald-950/55 px-4 py-3 text-xs font-medium text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          Store settings saved and synced to the live website.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-400/35 bg-red-950/55 px-4 py-3 text-xs leading-relaxed text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-wa-number"
              className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
            >
              WhatsApp Number (digits only) *
            </label>
            <input
              id="settings-wa-number"
              type="tel"
              inputMode="numeric"
              required
              value={form.whatsappNumber}
              onChange={(e) => updateField('whatsappNumber', e.target.value.replace(/\D/g, ''))}
              placeholder="94788100755"
              className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-forest-950/85 px-3.5 font-mono text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
            />
            <p className="text-[11px] text-parchment-100/50">
              Preview:{' '}
              <span className="font-mono text-parchment-100/75">
                wa.me/{sanitizedWhatsapp || '94XXXXXXXXX'}
              </span>
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="settings-wa-display"
              className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
            >
              WhatsApp Display String
            </label>
            <input
              id="settings-wa-display"
              type="text"
              value={form.whatsappDisplay}
              onChange={(e) => updateField('whatsappDisplay', e.target.value)}
              placeholder="+94 78 810 0755"
              className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-forest-950/85 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="settings-address"
            className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
          >
            Store Address
          </label>
          <input
            id="settings-address"
            type="text"
            value={form.address}
            onChange={(e) => updateField('address', e.target.value)}
            placeholder="32/3A, Siyane Road, Gampaha, Sri Lanka"
            className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-forest-950/85 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-fb-name"
              className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
            >
              Facebook Page Name
            </label>
            <input
              id="settings-fb-name"
              type="text"
              value={form.facebookPageName}
              onChange={(e) => updateField('facebookPageName', e.target.value)}
              placeholder="Lakshi Kithul Products"
              className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-forest-950/85 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="settings-fb-url"
              className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
            >
              Facebook Page URL
            </label>
            <div className="flex gap-2">
              <input
                id="settings-fb-url"
                type="url"
                value={form.facebookPageUrl}
                onChange={(e) => updateField('facebookPageUrl', e.target.value)}
                placeholder="https://www.facebook.com/..."
                className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-parchment-200/20 bg-forest-950/85 px-3.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
              />
              {form.facebookPageUrl.trim() && /^https?:\/\//i.test(form.facebookPageUrl.trim()) && (
                <a
                  href={form.facebookPageUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Facebook page"
                  className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border border-parchment-200/20 bg-forest-950/85 text-parchment-100 transition-colors hover:border-[#f0ca6d] hover:text-[#f0ca6d]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="settings-delivery-note"
            className="block text-[11px] font-semibold tracking-[0.12em] text-[#e5c171] uppercase"
          >
            Delivery Note (shown in Cart Drawer)
          </label>
          <textarea
            id="settings-delivery-note"
            rows={3}
            value={form.deliveryNote}
            onChange={(e) => updateField('deliveryNote', e.target.value)}
            placeholder="Delivery fee confirmed directly on WhatsApp."
            className="w-full rounded-xl border border-parchment-200/20 bg-forest-950/85 px-3.5 py-2.5 text-sm leading-relaxed text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-parchment-200/12 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-parchment-100/50">
          {dirty ? 'You have unsaved changes.' : 'All changes are synced.'}
        </p>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d6aa4f] via-[#f0ca6d] to-[#d9af57] px-7 text-sm font-semibold text-[#0c1712] shadow-lg shadow-black/35 transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-55"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving Settings…
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Settings
            </>
          )}
        </button>
      </div>
    </form>
  );
}
