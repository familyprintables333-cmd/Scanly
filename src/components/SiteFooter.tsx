import { ASSETS } from '../constants/assets';
import { GuideContent } from './GuideContent';
interface SiteFooterProps { onOpenPrivacy: () => void; onOpenTerms: () => void; onOpenAbout?: () => void; }
const GUIDE_LINKS = [
  { label: 'Questions about Scanly', href: '/scanly-guide#scanly' },
  { label: 'Scanning questions', href: '/scanly-guide#scanning' },
  { label: 'PDF questions', href: '/scanly-guide#pdf' },
  { label: 'Passport photo questions', href: '/scanly-guide#passport' },
  { label: 'Questions about Saved', href: '/scanly-guide#saved' },
];
export function SiteFooter({ onOpenPrivacy, onOpenTerms, onOpenAbout }: SiteFooterProps) {
  const path = typeof window === 'undefined' ? '/' : window.location.pathname;
  const view = path.includes('passport') ? 'passport' : path.includes('pdf') ? 'pdf' : path.includes('saved') ? 'saved' : path.includes('scan') ? 'scanner' : 'home';
  const isGuidePage = path.includes('scanly-guide');
  return (<>
    {!isGuidePage && <GuideContent view={view} />}
    <footer className="border-t border-slate-200 bg-white px-4 pb-28 pt-8 text-center sm:pb-10">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        <button type="button" onClick={onOpenAbout} aria-label="About Zeenix" className="rounded-full px-2 py-1 transition hover:bg-slate-50">
          <img src={ASSETS.zeenixLogo} alt="Zeenix" className="h-7 w-auto object-contain opacity-90" />
        </button>
        <p className="mt-3 text-[13px] font-semibold text-slate-700">Scanly by Zeenix</p>
        <p className="mt-1 max-w-xl text-[11px] leading-5 text-slate-500">Clean scans, tidy PDFs and passport photos, ready to share and print.</p>
        <nav aria-label="Scanly Guide" className="mt-4 flex max-w-xl flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px] font-semibold text-slate-600">
          {GUIDE_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-emerald-700">{link.label}</a>
          ))}
        </nav>
        <nav aria-label="Legal" className="mt-4 flex items-center justify-center gap-3 text-[12px] font-semibold text-slate-600">
          <button type="button" onClick={onOpenPrivacy} className="transition hover:text-emerald-700">Privacy</button>
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-slate-300" />
          <button type="button" onClick={onOpenTerms} className="transition hover:text-emerald-700">Terms</button>
        </nav>
      </div>
    </footer>
  </>);
}
