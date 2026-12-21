import { useCallback, useEffect, useState } from 'react';
import { FilePlus2, FileText, FolderOpen, Home, UserCheck } from 'lucide-react';
import { HomePage } from './components/HomePage';
import { DocumentScannerTool } from './components/DocumentScannerTool';
import { PassportPhotoTool } from './components/PassportPhotoTool'; import PdfMakerTool from './components/PdfMakerTool'; import SavedDocumentsTool from './components/SavedDocumentsTool';
import { LegalPage } from './components/LegalPage';
import { SiteFooter } from './components/SiteFooter'; import { AnimatedScanlyLogo } from './components/AnimatedScanlyLogo';

type AppView = 'home' | 'scanner' | 'pdf-maker' | 'saved' | 'passport' | 'privacy' | 'terms';
const SITE = 'https://scanly-personal-28ca.vercel.app';
const ROUTES: Record<AppView, { path: string; title: string; description: string }> = {
  home: { path: '/', title: 'Scanly — Scan App, PDF Maker, Scan to PDF & Passport Photo', description: 'Scanly is a document scanner app and free PDF scanner to scan to PDF, plus a passport photo maker to create a passport size photo online.' },
  scanner: { path: '/document-scanner', title: 'Document Scanner App — Scan to PDF Free | Scanly', description: 'Use Scanly as a free PDF scanner and document scanner app to scan to PDF, straighten pages and download clear, shareable files.' },
  passport: { path: '/passport-photo', title: 'Passport Size Photo Online — Passport Photo Maker | Scanly', description: 'Create a passport size photo online with Scanly: edit background of photo, choose the correct country size and download a print-ready passport photo.' }, 'pdf-maker': { path: '/pdf-maker', title: 'PDF Maker — Turn Images to PDF Online | Scanly', description: 'Use the Scanly PDF maker to turn images to PDF in the order you choose, download one PDF file, and keep a copy in My Documents on your device.' }, saved: { path: '/my-documents', title: 'My Documents — Saved Scans and PDFs | Scanly', description: 'Open scans and PDFs saved inside Scanly on this device, then download them again as a PDF or JPG whenever you need them.' },
  privacy: { path: '/privacy-policy', title: 'Privacy Policy | Scanly', description: 'Read how Scanly protects your privacy. Your documents and photos are processed in your browser and are not uploaded to our servers.' },
  terms: { path: '/terms-and-conditions', title: 'Terms & Conditions | Scanly', description: 'Read the terms and conditions for using Scanly, the free document scanner and passport photo maker by Zeenix Technologies.' },
};
function viewFromPath(path: string): AppView {
  if (path.startsWith('/document-scanner')) return 'scanner';
  if (path.startsWith('/pdf-maker')) return 'pdf-maker'; if (path.startsWith('/my-documents') || path.startsWith('/saved')) return 'saved'; if (path.startsWith('/passport-photo')) return 'passport';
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
    setMeta('meta[name="twitter:description"]', 'content', route.description); setMeta('meta[name="keywords"]', 'content', view === 'passport' ? 'passport size photo, passport photo online, edit background of photo, passport photo maker, scan app, document scanner app, scan to PDF, free PDF scanner' : view === 'scanner' ? 'scan app, document scanner app, scan to PDF, free PDF scanner, passport size photo, passport photo online' : 'pdf maker, images to PDF, scan to PDF, passport size photo, scan app, passport photo online, edit background of photo, document scanner app'); setMeta('meta[property="og:image"]', 'content', SITE + '/scanly-logo.jpg'); setMeta('meta[property="og:image:alt"]', 'content', 'Scanly logo for a document scanner app, free PDF scanner and passport photo maker'); setMeta('meta[name="twitter:image"]', 'content', SITE + '/scanly-logo.jpg'); setMeta('meta[name="twitter:image:alt"]', 'content', 'Scanly logo for a document scanner app, free PDF scanner and passport photo maker'); setMeta('meta[name="robots"]', 'content', 'index, follow, max-image-preview:large');
  }, [view]);
  const nav = [
    { view: 'home' as AppView, label: 'Home', Icon: Home },
    { view: 'scanner' as AppView, label: 'Scanner', Icon: FileText }, { view: 'pdf-maker' as AppView, label: 'PDF Maker', Icon: FilePlus2 }, { view: 'saved' as AppView, label: 'Saved', Icon: FolderOpen },
    { view: 'passport' as AppView, label: 'Passport', Icon: UserCheck },
  ];
  return (
    <div className="min-h-screen bg-[#eef4fa] font-sans text-slate-900 antialiased">{false && (<div aria-hidden="true" className="scanly-splash pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-white"><AnimatedScanlyLogo src="/scanly-logo.jpg" alt="Scanly" lineClassName="scanly-scan-line" className="scanly-splash-logo h-44 w-44 rounded-[2rem] sm:h-48 sm:w-48" /> </div>)}
      <div className="pb-28">
        {view === 'home' && <HomePage onOpenScanner={() => navigate('scanner')} onOpenPassport={() => navigate('passport')} onOpenPdfMaker={() => navigate('pdf-maker')} onOpenSaved={() => navigate('saved')} />}
        {view === 'scanner' && <DocumentScannerTool onBackHome={() => navigate('home')} />}
        {view === 'pdf-maker' && <PdfMakerTool onBack={() => navigate('home')} onOpenSaved={() => navigate('saved')} />} {view === 'saved' && <SavedDocumentsTool onBack={() => navigate('home')} onOpenScanner={() => navigate('scanner')} onOpenPdfMaker={() => navigate('pdf-maker')} />} {view === 'passport' && <PassportPhotoTool onBackHome={() => navigate('home')} />}
        {view === 'privacy' && <LegalPage type="privacy" onBackHome={() => navigate('home')} />}
        {view === 'terms' && <LegalPage type="terms" onBackHome={() => navigate('home')} />}
        <SiteFooter onOpenHome={() => navigate('home')} onOpenPrivacy={() => navigate('privacy')} onOpenTerms={() => navigate('terms')} />
      </div>
      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="mx-auto grid max-w-xl grid-cols-5">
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
