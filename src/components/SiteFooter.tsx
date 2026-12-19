import { ASSETS } from '../constants/assets';

interface SiteFooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onOpenHome: () => void;
}

export function SiteFooter({ onOpenPrivacy, onOpenTerms, onOpenHome }: SiteFooterProps) {
  return (
    <footer className="relative overflow-hidden border-t border-slate-800 bg-[#071426] pb-mobile-nav-clear text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-28 left-1/2 h-56 w-[34rem] max-w-none -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="relative mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-14">
        <section aria-label="About Scanly" className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <button type="button" onClick={onOpenHome} aria-label="Scanly home" className="group flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071426]">
            <img src={ASSETS.scanlyLogo} alt="Scanly logo" loading="lazy" decoding="async" className="h-12 w-12 rounded-2xl object-contain shadow-lg shadow-black/30 ring-1 ring-white/15 transition-transform group-hover:scale-[1.03]" />
            <span className="text-left">
              <span className="block text-2xl font-extrabold leading-none tracking-tight">Scanly</span>
              <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-300">Scan · Prepare · Share</span>
            </span>
          </button>
          <p className="mt-5 text-sm leading-7 text-slate-300 sm:text-[15px]">Scanly brings document scanning and passport photo preparation together in one fast, private workspace that runs entirely in your browser. Capture clear scans, prepare a correctly sized passport photo, and export polished PDF or image files — no installation and no account required.</p>
          <ul className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-200">
            <li className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5">Document Scanner</li>
            <li className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5">Passport Photo Maker</li>
            <li className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5">PDF &amp; Image Export</li>
          </ul>
        </section>
        <div aria-hidden="true" className="mx-auto my-10 h-px max-w-3xl bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        <section aria-label="Zeenix Technologies" className="mx-auto max-w-2xl rounded-[1.75rem] border border-white/10 bg-white/[0.04] px-5 py-8 text-center shadow-2xl shadow-black/20 backdrop-blur sm:px-10 sm:py-9">
          <button type="button" onClick={onOpenHome} aria-label="Zeenix Technologies home" className="mx-auto block rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071426]">
            <img src={ASSETS.zeenixLogo} alt="Zeenix Technologies circular logo" loading="eager" decoding="async" className="block h-24 w-24 rounded-full object-contain shadow-xl shadow-black/35 ring-1 ring-white/20 transition-transform hover:scale-[1.03] sm:h-28 sm:w-28" />
          </button>
          <p className="mt-5 text-base font-bold leading-snug tracking-tight text-white sm:text-lg">© 2026 Zeenix Technologies — Innovating Beyond Limits.</p>
          <p className="mx-auto mt-2 max-w-xl text-[13px] leading-6 text-slate-300 sm:text-sm">Worldwide: United States of America, United Kingdom, Canada, Australia, Brazil, Turkey.</p>
        </section>
        <nav aria-label="Legal" className="mt-9 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-sm font-medium text-slate-300">
          <button type="button" onClick={onOpenPrivacy} className="rounded-md px-1 py-1 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">Privacy Policy</button>
          <span aria-hidden="true" className="text-slate-500">•</span>
          <button type="button" onClick={onOpenTerms} className="rounded-md px-1 py-1 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">Terms &amp; Conditions</button>
        </nav>
      </div>
    </footer>
  );
}
