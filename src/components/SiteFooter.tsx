import { ASSETS } from '../constants/assets';

interface SiteFooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onOpenHome: () => void;
}

export function SiteFooter({ onOpenPrivacy, onOpenTerms, onOpenHome }: SiteFooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white pb-mobile-nav-clear">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-9 sm:py-11 flex flex-col items-center text-center">
        {/* Original attached circular Zeenix Technologies logo — unchanged, high resolution */}
        <button
          type="button"
          onClick={onOpenHome}
          aria-label="Zeenix Technologies home"
          className="mb-3 rounded-full focus-visible:outline-[#1D4ED8] transition-transform hover:scale-[1.03]"
        >
          <img
            src={ASSETS.zeenixLogo}
            alt="Zeenix Technologies circular logo"
            loading="eager"
            decoding="async"
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-contain block"
          />
        </button>

        <p className="text-sm font-semibold text-slate-900 leading-snug">
          © 2026 Zeenix Technologies — Innovating Beyond Limits.
        </p>

        <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
          Worldwide: United States of America, United Kingdom, Canada, Australia, Brazil, Turkey.
        </p>

        <nav
          aria-label="Legal"
          className="mt-2 flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-600"
        >
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="min-h-[44px] px-2 hover:text-slate-900 hover:underline transition-colors whitespace-nowrap"
          >
            Privacy Policy
          </button>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <button
            type="button"
            onClick={onOpenTerms}
            className="min-h-[44px] px-2 hover:text-slate-900 hover:underline transition-colors whitespace-nowrap"
          >
            Terms &amp; Conditions
          </button>
        </nav>
      </div>
    </footer>
  );
}
