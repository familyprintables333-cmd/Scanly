import { useCallback, useEffect, useState } from 'react';
import { FileText, Home, UserCheck } from 'lucide-react';
import { HomePage } from './components/HomePage';
import { DocumentScannerTool } from './components/DocumentScannerTool';
import { PassportPhotoTool } from './components/PassportPhotoTool';
import { LegalPage } from './components/LegalPage';
import { SiteFooter } from './components/SiteFooter';

type AppView = 'home' | 'scanner' | 'passport' | 'privacy' | 'terms';
const SITE = 'https://scanly-personal-28ca.vercel.app';
const ROUTES: Record<AppView, { path: string; title: string; description: string }> = {
  home: { path: '/', title: 'Scanly — Document Scanner & Passport Photo', description: 'Use Scanly, a free PDF scanner and document scanner app, to scan to PDF or create a passport size photo online and edit the background of your photo.' },
  scanner: { path: '/document-scanner', title: 'Document Scanner — Scan to PDF Free | Scanly', description: 'Use this free PDF scanner and document scanner app to scan documents, straighten pages, enhance them clearly, and download a clean PDF or JPG.' },
  passport: { path: '/passport-photo', title: 'Passport Photo Online — Passport Size Photo Maker | Scanly', description: 'Create a passport size photo online, edit the background of your photo to a clean plain colour, choose the correct standard size, and download a sharp print-ready photo.' },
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
  const [view, setView] = useState<AppView>(() => viewFromPath(window.location.pathname));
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
    setMeta('meta[name="twitter:description"]', 'content', route.description);
  }, [view]);
  const nav = [
    { view: 'home' as AppView, label: 'Home', Icon: Home },
    { view: 'scanner' as AppView, label: 'Scanner', Icon: FileText },
    { view: 'passport' as AppView, label: 'Passport', Icon: UserCheck },
  ];
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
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
