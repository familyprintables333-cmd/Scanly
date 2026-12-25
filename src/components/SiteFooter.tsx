import { Instagram } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { GuideContent } from './GuideContent';
interface SiteFooterProps { onOpenHome: () => void; onOpenPrivacy: () => void; onOpenTerms: () => void; }
const GUIDE_LINKS = [
  { label: 'Questions about Scanly', href: '/scanly-guide#scanly' },
  { label: 'Scanning questions', href: '/scanly-guide#scanning' },
  { label: 'PDF questions', href: '/scanly-guide#pdf' },
  { label: 'Passport photo questions', href: '/scanly-guide#passport' },
  { label: 'Questions about Saved', href: '/scanly-guide#saved' },
];
export function SiteFooter({ onOpenHome, onOpenPrivacy, onOpenTerms }: SiteFooterProps) {
  const path = typeof window === 'undefined' ? '/' : window.location.pathname;
  const view = path.includes('passport') ? 'passport' : path.includes('pdf') ? 'pdf' : path.includes('saved') ? 'saved' : path.includes('document-scanner') ? 'scanner' : 'home';
  const isGuidePage = path.includes('scanly-guide');
  const isLegalPage = path.includes('privacy') || path.includes('terms');
  return (<>
    {!isGuidePage && !isLegalPage && <GuideContent view={view} />}
    <footer className="border-t border-slate-200 bg-white px-4 pb-10 pt-9">
      <div className="mx-auto grid w-full max-w-4xl gap-8 sm:grid-cols-3">
        <div>
          <button type="button" onClick={onOpenHome} aria-label="Scanly home" className="rounded-full py-1">
            <img src={ASSETS.zeenixLogo} alt="Zeenix" className="h-7 w-auto object-contain opacity-90" />
          </button>
          <p className="mt-3 text-[13px] font-semibold text-slate-700">Scanly by Zeenix</p>
          <p className="mt-1 max-w-xs text-[12px] leading-5 text-slate-500">Clean scans, tidy PDFs and passport photos, ready to send and print.</p>
        </div>
        <nav aria-label="Scanly Guide">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900">Scanly Guide</h2>
          <ul className="mt-3 space-y-2.5 text-[13px] font-medium text-slate-600">
            {GUIDE_LINKS.map((link) => (
              <li key={link.href}><a href={link.href} className="transition hover:text-emerald-700">{link.label}</a></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900">Support</h2>
          <ul className="mt-3 space-y-2.5 text-[13px] font-medium text-slate-600">
            <li><button type="button" onClick={onOpenPrivacy} className="transition hover:text-emerald-700">Privacy</button></li>
            <li><button type="button" onClick={onOpenTerms} className="transition hover:text-emerald-700">Terms</button></li>
          </ul>
          <h2 className="mt-6 text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900">Follow Us</h2>
          <a href="https://www.instagram.com/zeenix_technologies/" target="_blank" rel="noreferrer" aria-label="Zeenix Technologies on Instagram" className="mt-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-violet-600 text-white shadow-sm transition hover:opacity-90">
            <Instagram className="h-5 w-5" />
          </a>
        </div>
      </div>
      <div className="mx-auto mt-8 w-full max-w-4xl border-t border-slate-100 pt-4 text-center text-[11px] text-slate-400">Scanly by Zeenix Technologies</div>
    </footer>
  </>);
}
