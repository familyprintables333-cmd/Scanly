import { ASSETS } from '../constants/assets';
import { GuideContent } from './GuideContent';
interface SiteFooterProps { onOpenPrivacy: () => void; onOpenTerms: () => void; onOpenHome: () => void; }
export function SiteFooter({ onOpenPrivacy, onOpenTerms, onOpenHome }: SiteFooterProps) {
  const path = typeof window === 'undefined' ? '/' : window.location.pathname;
  const view = path.includes('passport') ? 'passport' : path.includes('pdf') ? 'pdf' : path.includes('saved') || path.includes('documents') ? 'saved' : path.includes('scan') ? 'scanner' : path === '/' ? 'home' : '';
  return (<>
    <GuideContent view={view} />
    <footer className="border-t border-slate-800 bg-[#071426] pb-mobile-nav-clear">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-5 py-6 text-center sm:px-8">
        <button type="button" onClick={onOpenHome} aria-label="Zeenix Technologies home" className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
          <img src={ASSETS.zeenixLogo} alt="Zeenix Technologies circular logo" loading="lazy" decoding="async" className="h-11 w-11 rounded-full object-cover ring-1 ring-white/20" />
        </button>
        <p className="mt-3 text-[13px] font-semibold leading-5 text-white">© 2026 Zeenix Technologies — Innovating Beyond Limits.</p>
        <p className="mt-1 max-w-xl text-[11px] leading-5 text-slate-400">Worldwide: United States · United Kingdom · Canada · Australia · UAE · Saudi Arabia · Pakistan · India</p>
        <nav aria-label="Legal" className="mt-3 flex items-center justify-center gap-2 text-[12px] font-medium text-slate-300">
          <button type="button" onClick={onOpenPrivacy} className="underline-offset-4 transition hover:text-white hover:underline">Privacy Policy</button>
          <span aria-hidden="true" className="text-slate-600">•</span>
          <button type="button" onClick={onOpenTerms} className="underline-offset-4 transition hover:text-white hover:underline">Terms</button>
        </nav>
      </div>
    </footer>
  </>);
}
