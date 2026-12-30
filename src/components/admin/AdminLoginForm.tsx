'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { ASSETS } from '../../config/assets';
import { SITE_CONFIG } from '../../config/site';
import { signInAdmin } from '../../services/storeApi';

interface AdminLoginFormProps {
  nonAdminUserEmail?: string | null;
  onSignOut?: () => Promise<void> | void;
  configError?: boolean;
}

export function AdminLoginForm({
  nonAdminUserEmail,
  onSignOut,
  configError = false,
}: AdminLoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const safeEmailForSql = (nonAdminUserEmail || 'your-email@example.com').replace(/'/g, "''");
  const promoteSql = `UPDATE auth.users
SET raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
WHERE email = '${safeEmailForSql}';`;

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(promoteSql);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInAdmin(trimmedEmail, password);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please check your credentials and try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-forest-950 px-4 py-10 text-parchment-100">
      {/* Ambient emerald & champagne-gold glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 20%, rgba(229, 193, 113, 0.14), transparent 65%), radial-gradient(ellipse 65% 55% at 50% 85%, rgba(31, 52, 42, 0.72), transparent 70%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-gold-400/28 bg-[#15241d]/90 p-6 shadow-2xl shadow-black/65 backdrop-blur-xl sm:p-8">
        {/* Brand Crest Header */}
        <div className="flex flex-col items-center text-center">
          <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-[#f0ca6d]/55 bg-forest-950 p-1 shadow-lg shadow-black/50">
            <img
              src={ASSETS.brand.logo}
              alt={`${SITE_CONFIG.brandName} crest`}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#f0ca6d]/35 bg-[#f0ca6d]/10 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#f0ca6d] uppercase">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Admin Panel
          </span>
          <h1 className="mt-3 font-display text-2xl font-semibold tracking-wide text-parchment-50 sm:text-3xl">
            {SITE_CONFIG.brandName}
          </h1>
          <p className="mt-1 text-xs tracking-[0.16em] text-parchment-100/60 uppercase">
            Kothmale Store Management
          </p>
        </div>

        {/* Supabase Missing Configuration Notice */}
        {configError && (
          <div className="mt-6 rounded-2xl border border-[#f0ca6d]/35 bg-[#f0ca6d]/10 p-4 text-xs leading-relaxed text-parchment-100">
            <div className="flex items-start gap-2.5">
              <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-[#f0ca6d]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#f0ca6d]">Supabase is not connected yet</p>
                <p className="mt-1 text-parchment-100/80">
                  Add <code className="rounded bg-black/35 px-1.5 py-0.5 text-[11px]">VITE_SUPABASE_URL</code>{' '}
                  and{' '}
                  <code className="rounded bg-black/35 px-1.5 py-0.5 text-[11px]">
                    VITE_SUPABASE_ANON_KEY
                  </code>{' '}
                  to your <code className="rounded bg-black/35 px-1.5 py-0.5 text-[11px]">.env</code> file,
                  then run <code className="rounded bg-black/35 px-1.5 py-0.5 text-[11px]">supabase/schema.sql</code>{' '}
                  in the Supabase SQL Editor.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Authenticated Non-Admin Notice */}
        {nonAdminUserEmail ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-sm text-parchment-100">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#f0ca6d]" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="font-semibold text-[#f0ca6d]">Admin access required</p>
                  <p className="text-xs leading-relaxed text-parchment-100/80">
                    Signed in as <span className="font-semibold text-parchment-50">{nonAdminUserEmail}</span>,
                    but this account does not have{' '}
                    <code className="rounded bg-black/35 px-1 py-0.5 text-[11px]">
                      app_metadata.role = &apos;admin&apos;
                    </code>{' '}
                    yet.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-parchment-200/15 bg-forest-950/85 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium tracking-[0.12em] text-[#f0ca6d] uppercase">
                  Supabase SQL Editor Snippet
                </p>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-gold-400/30 bg-forest-900 px-3 text-[11px] font-medium text-parchment-100 transition-colors hover:border-[#f0ca6d] hover:text-[#f0ca6d]"
                >
                  {copiedSql ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy SQL
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-2.5 overflow-x-auto rounded-xl bg-black/45 p-3 text-[11px] leading-relaxed text-parchment-100/90">
                <code>{promoteSql}</code>
              </pre>
              <p className="mt-2 text-[11px] leading-relaxed text-parchment-100/60">
                Paste this snippet (also included at the bottom of{' '}
                <code className="rounded bg-black/35 px-1 py-0.5">supabase/schema.sql</code>) into your
                Supabase SQL Editor, run it, then sign out and sign back in.
              </p>
            </div>

            {onSignOut && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gold-400/40 bg-forest-950 px-5 py-2.5 text-sm font-semibold text-parchment-50 transition-colors hover:border-[#f0ca6d] hover:text-[#f0ca6d]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </button>
            )}
          </div>
        ) : (
          /* Email & Password Login Form */
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-red-400/35 bg-red-950/55 px-3.5 py-3 text-xs leading-relaxed text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-semibold tracking-[0.14em] text-[#e5c171] uppercase"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                disabled={submitting || configError}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lakshikithul.lk"
                className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-forest-950/85 px-3.5 py-2.5 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none disabled:opacity-50"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-semibold tracking-[0.14em] text-[#e5c171] uppercase"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  disabled={submitting || configError}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-200/20 bg-forest-950/85 py-2.5 pl-3.5 pr-12 text-sm text-parchment-50 placeholder:text-parchment-100/35 focus:border-[#f0ca6d] focus:outline-none disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-parchment-100/60 transition-colors hover:text-[#f0ca6d]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || configError}
              className="mt-2 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d6aa4f] via-[#f0ca6d] to-[#d9af57] px-6 py-3 text-sm font-semibold text-[#0c1712] shadow-lg shadow-black/40 transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing In…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        )}

        {/* Back to Storefront Link */}
        <div className="mt-6 border-t border-parchment-200/12 pt-5 text-center">
          <a
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 text-xs font-medium tracking-[0.08em] text-[#e5c171] transition-colors hover:text-[#fcf9f2]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Website
          </a>
        </div>
      </div>
    </div>
  );
}
