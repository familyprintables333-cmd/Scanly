import { Instagram, Facebook, Youtube } from 'lucide-react';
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
  const view = path.includes('passport') ? 'passport' : path.includes('pdf') ? 'pdf' : path.includes('saved') || path.includes('my-documents') ? 'saved' : path.includes('scanner') ? 'scanner' : 'home';
  const hideGuide = path.includes('scanly-guide') || path.includes('privacy') || path.includes('terms') || path.includes('qr-code') || path.includes('barcode');
  return (<>
    {!hideGuide && <GuideContent view={view} />}
    <footer className="border-t border-slate-200 bg-white px-5 pb-8 pt-12">
      <div className="mx-auto grid w-full max-w-5xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.7fr_0.7fr]">
        <div>
          <button type="button" onClick={onOpenHome} aria-label="Scanly home" className="inline-flex items-center gap-3 text-left">
            <img src={ASSETS.zeenixLogo} alt="Zeenix Technologies" className="h-10 w-auto object-contain" />
            <span className="text-[17px] font-extrabold tracking-tight text-slate-900">Zeenix Technologies</span>
          </button>
          <p className="mt-4 max-w-sm text-[13px] leading-6 text-slate-600">Zeenix Technologies builds simple, polished digital tools for everyday work. Scanly brings document scanning, tidy PDFs, passport photos and code scanning together in one calm place, with clear steps and print-ready results.</p>
        </div>
        <nav aria-label="Scanly Guide">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-900">Scanly Guide</h2>
          <ul className="mt-4 space-y-3 text-[14px] font-medium text-slate-600">
            {GUIDE_LINKS.map((link) => (<li key={link.href}><a href={link.href} className="transition hover:text-emerald-700">{link.label}</a></li>))}
          </ul>
        </nav>
        <nav aria-label="Support">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-900">Support</h2>
          <ul className="mt-4 space-y-3 text-[14px] font-medium text-slate-600">
            <li><button type="button" onClick={onOpenPrivacy} className="transition hover:text-emerald-700">Privacy</button></li>
            <li><button type="button" onClick={onOpenTerms} className="transition hover:text-emerald-700">Terms</button></li>
          </ul>
        </nav>
        <div>
          <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-900">Follow Us</h2>
          <div className="mt-4 flex items-center gap-3"><a href="https://www.instagram.com/zeenix_technologies/" target="_blank" rel="noreferrer" aria-label="Zeenix Technologies on Instagram" className="inline-flex"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] text-white shadow-sm"><Instagram className="h-5 w-5" /></span></a><a href="https://www.facebook.com/profile.php?id=61597232351770" target="_blank" rel="noopener noreferrer" aria-label="Zeenix Technologies on Facebook" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-sm"><Facebook className="h-5 w-5" /></a><span role="img" aria-label="YouTube" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FF0000] text-white shadow-sm"><Youtube className="h-5 w-5" /></span><span role="img" aria-label="Twitter / X" className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-white shadow-sm"><svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.2l7.3-8.3L1.6 2H8l4.4 5.9L18.9 2zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20z" /></svg></span></div>

        </div>
      </div>
      <div className="mx-auto mt-10 w-full max-w-5xl border-t border-slate-100 pt-5 text-center">
        <p className="text-[12px] font-semibold text-slate-600">© 2026 Zeenix Technologies — Innovating Beyond Limits</p>
        <p className="mt-1 text-[11px] text-slate-400">Available worldwide.</p>
      </div>
    </footer>
  </>);
}
