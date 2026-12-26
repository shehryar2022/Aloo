import React from 'react';
import { ShieldCheck, UserRound } from 'lucide-react';
import { EMPIRE_SKYLINE_IMAGE } from '../assetsMap';

interface LoginScreenProps {
  onGuestLogin: () => Promise<void>;
  onGoogleLogin: () => Promise<void>;
  busy: boolean;
  error: string | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onGuestLogin,
  onGoogleLogin,
  busy,
  error,
}) => {
  return (
    <div className="min-h-screen w-full be-navy-canvas text-[#f3f5f8] flex flex-col lg:grid lg:grid-cols-[1.3fr_1fr]">
      {/* Architectural Skyline Hero */}
      <div className="relative h-64 sm:h-80 lg:h-full w-full overflow-hidden bg-[#090c12] shrink-0">
        <img
          src={EMPIRE_SKYLINE_IMAGE}
          alt="Business Empire obsidian financial skyline"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-[#090c12]/55 to-black/30 lg:bg-gradient-to-r lg:from-black/35 lg:via-[#090c12]/50 lg:to-[#090c12]" />

        <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-10 lg:p-14">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-[#161d2b]/90 border border-[#e5b85c]/45 flex items-center justify-center font-[Outfit,sans-serif] text-xs font-bold text-[#e5b85c]">
              BE
            </span>
            <span className="text-sm font-medium text-[#e2e8f0]">By Downfall</span>
          </div>

          <div className="max-w-xl">
            <h1 className="font-[Outfit,sans-serif] text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
              Build Your Empire. Invest Smart. Grow Rich.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#cbd5e1] max-w-lg leading-relaxed">
              Run ten commercial sectors, lease NPC estates, trade live equity and crypto markets, and manage deals inside your personal Downfall smartphone.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-[#94a3b8]">
              <span>Black Cash</span>
              <span aria-hidden="true">·</span>
              <span>White Cash</span>
              <span aria-hidden="true">·</span>
              <span>BE Currency</span>
              <span aria-hidden="true">·</span>
              <span>100 BC = 25 WC (2% Tax)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Authentication Surface */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md be-glass rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <div className="text-xs font-medium text-[#e5b85c]">Business Empire</div>
            <h2 className="font-[Outfit,sans-serif] text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
              Sign in to continue
            </h2>
            <p className="mt-2 text-sm text-[#94a3b8] leading-relaxed">
              Existing Google profiles preserve their Firebase UID, assets, deeds, and read-only legacy archive. Guest accounts can link to Google anytime in Profile Settings.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#261216] border border-[#e05d5d]/35 text-sm text-[#fca5a5]"
            >
              {error}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void onGoogleLogin()}
              className="be-clay-btn w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#f8fafc] text-[#090c12] font-semibold text-sm flex items-center justify-center gap-3 hover:bg-white transition disabled:opacity-60"
            >
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
                <path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z" />
                <path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.5-5.8c-2.1 1.4-4.7 2.3-7.7 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
              </svg>
              <span>{busy ? 'Connecting…' : 'Continue with Google'}</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void onGuestLogin()}
              className="be-gold-btn w-full min-h-[48px] px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition disabled:opacity-60"
            >
              <UserRound size={18} />
              <span>Play as Guest · BC 10,000 Start</span>
            </button>
          </div>

          <div className="pt-5 border-t border-white/[0.08] space-y-2 text-xs text-[#94a3b8]">
            <div className="flex items-start gap-2.5">
              <ShieldCheck size={15} className="text-[#e5b85c] shrink-0 mt-0.5" />
              <span>
                Server-verified trades, signed deeds, and live 60-second market ticks across mobile and desktop.
              </span>
            </div>
            <div className="pl-[23px] font-mono tabular-nums text-[11px] text-[#64748b]">
              Daily exchange cap: BC 500,000 · Base vault rate: 0.20%/hr
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
