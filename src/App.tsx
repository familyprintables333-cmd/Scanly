import { useCallback, useEffect, useState } from 'react';
import { FileText, Home, UserCheck } from 'lucide-react';
import { HomePage } from './components/HomePage';
import { DocumentScannerTool } from './components/DocumentScannerTool';
import { PassportPhotoTool } from './components/PassportPhotoTool';
import { LegalPage } from './components/LegalPage';
import { SiteFooter } from './components/SiteFooter'; import { ASSETS } from './constants/assets';

type AppView = 'home' | 'scanner' | 'passport' | 'privacy' | 'terms';
const SITE = 'https://scanly-personal-28ca.vercel.app';
const ROUTES: Record<AppView, { path: string; title: string; description: string }> = {
  home: { path: '/', title: 'Scanly — Document Scanner App, Scan to PDF & Passport Photo', description: 'Scanly is a document scanner app and free PDF scanner to scan to PDF, plus a passport photo maker to create a passport size photo online.' },
  scanner: { path: '/document-scanner', title: 'Document Scanner App — Scan to PDF Free | Scanly', description: 'Use Scanly as a free PDF scanner and document scanner app to scan to PDF, straighten pages and download clear, shareable files.' },
  passport: { path: '/passport-photo', title: 'Passport Size Photo Online — Passport Photo Maker | Scanly', description: 'Create a passport size photo online with Scanly: edit background of photo, choose the correct country size and download a print-ready passport photo.' },
  privacy: { path: '/privacy-policy', title: 'Privacy Policy | Scanly', description: 'Read how Scanly protects your privacy. Your documents and photos are processed in your browser and are not uploaded to our servers.' },
  terms: { path: '/terms-and-conditions', title: 'Terms & Conditions | Scanly', description: 'Read the terms and conditions for using Scanly, the free document scanner and passport photo maker by Zeenix Technologies.' },
};
function viewFromPath(path: string): AppView {
  if (path.startsWith('/document-scanner')) return 'scanner';
  if (path.startsWith('/passport-photo')) return 'passport';
  if (path.startsWith('/privacy')) return 'privacy';
  if (path.startsWith('/terms')) return 'terms';
  return 'home';
}
function setMeta(selector: string, attr: string, value: string) { document.querySelector(selector)?.setAttribute(attr, value); }

export default function App() {
  const [view, setView] = useState<AppView>(() => viewFromPath(window.location.pathname)); const [showSplash, setShowSplash] = useState(true); useEffect(() => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShowSplash(false); return; } const t = window.setTimeout(() => setShowSplash(false), 1500); return () => window.clearTimeout(t); }, []);
  const navigate = useCallback((next: AppView) => {
    setView(next);
    const path = ROUTES[next].path;
    if (window.location.pathname !== path) window.history.pushState(null, '', path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  useEffect(() => {
    const onPop = () => setView(viewFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    const route = ROUTES[view];
    document.title = route.title;
    setMeta('meta[name="description"]', 'content', route.description);
    setMeta('link[rel="canonical"]', 'href', SITE + route.path);
    setMeta('meta[property="og:title"]', 'content', route.title);
    setMeta('meta[property="og:description"]', 'content', route.description);
    setMeta('meta[property="og:url"]', 'content', SITE + route.path);
    setMeta('meta[name="twitter:title"]', 'content', route.title);
    setMeta('meta[name="twitter:description"]', 'content', route.description); setMeta('meta[name="keywords"]', 'content', view === 'passport' ? 'passport size photo, passport photo online, edit background of photo, passport photo maker, scan app, document scanner app, scan to PDF, free PDF scanner' : view === 'scanner' ? 'scan app, document scanner app, scan to PDF, free PDF scanner, passport size photo, passport photo online' : 'passport size photo, scan app, passport photo online, edit background of photo, document scanner app, scan to PDF, free PDF scanner'); setMeta('meta[property="og:image"]', 'content', SITE + '/scanly-logo.jpg'); setMeta('meta[property="og:image:alt"]', 'content', 'Scanly logo for a document scanner app, free PDF scanner and passport photo maker'); setMeta('meta[name="twitter:image"]', 'content', SITE + '/scanly-logo.jpg'); setMeta('meta[name="twitter:image:alt"]', 'content', 'Scanly logo for a document scanner app, free PDF scanner and passport photo maker'); setMeta('meta[name="robots"]', 'content', 'index, follow, max-image-preview:large');
  }, [view]);
  const nav = [
    { view: 'home' as AppView, label: 'Home', Icon: Home },
    { view: 'scanner' as AppView, label: 'Scanner', Icon: FileText },
    { view: 'passport' as AppView, label: 'Passport', Icon: UserCheck },
  ];
  return (
    <div className="min-h-screen bg-[#eef4fa] font-sans text-slate-900 antialiased">{showSplash && (<div aria-hidden="true" className="scanly-splash pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-b from-white via-[#eef6ff] to-[#dbeafe]"><div className="flex flex-col items-center px-6 text-center"><div className="scanly-splash-logo relative overflow-hidden rounded-[2rem] shadow-2xl shadow-sky-900/20 ring-1 ring-sky-100"><img src={ASSETS.scanlyLogo} alt="" className="block h-32 w-32 object-contain sm:h-36 sm:w-36" /><span className="scanly-scan-line absolute left-3 right-3 top-0 h-1 rounded-full bg-gradient-to-r from-transparent via-sky-500 to-transparent shadow-[0_0_18px_rgba(14,165,233,0.9)]" /></div><p className="mt-6 text-3xl font-extrabold tracking-tight text-slate-950">Scanly</p><p className="mt-2 text-sm font-semibold text-slate-600">Document Scanner &amp; Passport Photo</p></div></div>)}
      <div className="pb-28">
        {view === 'home' && <HomePage onOpenScanner={() => navigate('scanner')} onOpenPassport={() => navigate('passport')} />}
        {view === 'scanner' && <DocumentScannerTool onBackHome={() => navigate('home')} />}
        {view === 'passport' && <PassportPhotoTool onBackHome={() => navigate('home')} />}
        {view === 'privacy' && <LegalPage type="privacy" onBackHome={() => navigate('home')} />}
        {view === 'terms' && <LegalPage type="terms" onBackHome={() => navigate('home')} />}
        <SiteFooter onOpenHome={() => navigate('home')} onOpenPrivacy={() => navigate('privacy')} onOpenTerms={() => navigate('terms')} />
      </div>
      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="mx-auto grid max-w-md grid-cols-3">
          {nav.map(({ view: v, label, Icon }) => (
            <button key={v} onClick={() => navigate(v)} aria-current={view === v ? 'page' : undefined} className={`flex flex-col items-center gap-1 py-3 text-xs font-bold ${view === v ? 'text-blue-700' : 'text-slate-500'}`}>
              <Icon className="h-6 w-6" />{label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
