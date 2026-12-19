import { useState, useCallback, useEffect } from 'react';
import { FileText, Home, UserCheck } from 'lucide-react';
import { HomePage } from './components/HomePage';
import { DocumentScannerTool } from './components/DocumentScannerTool';
import { PassportPhotoTool } from './components/PassportPhotoTool';
import { LegalPage } from './components/LegalPage';
import { SiteFooter } from './components/SiteFooter';

type AppView = 'home' | 'scanner' | 'passport' | 'privacy' | 'terms';

const VIEW_ROUTES: Record<AppView, { path: string; title: string; description: string }> = {
  home: {
    path: '/',
    title: 'Scanly: Document Scanner & Passport Photo',
    description:
      'Use Scanly, a free PDF scanner and document scanner app to scan to PDF, edit background of photo, and make a passport size photo online with no sign-up required.',
  },
  scanner: {
    path: '/document-scanner',
    title: 'Document Scanner — Scan to PDF | Scanly',
    description:
      'Use this free PDF scanner and document scanner app to straighten pages, enhance text, and scan to PDF or JPG with no sign-up required.',
  },
  passport: {
    path: '/passport-photo',
    title: 'Passport Photo Maker — Edit Background & Sizes | Scanly',
    description:
      'Make a passport size photo online, edit background of photo colours cleanly, and download a sharp 300 DPI photo or an A4 sheet with 8 copies.',
  },
  privacy: {
    path: '/privacy-policy',
    title: 'Privacy Policy | Scanly',
    description:
      'Read how Scanly by Zeenix Technologies keeps your documents and passport photos privately inside your browser.',
  },
  terms: {
    path: '/terms',
    title: 'Terms & Conditions | Scanly',
    description:
      'Read the terms and conditions for using Scanly, a free document scanner and passport photo maker by Zeenix Technologies.',
  },
};

function pathToView(pathname: string): AppView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/document-scanner') return 'scanner';
  if (clean === '/passport-photo') return 'passport';
  if (clean === '/privacy-policy') return 'privacy';
  if (clean === '/terms') return 'terms';
  return 'home';
}

export default function App() {
  const [view, setView] = useState<AppView>(() =>
    typeof window !== 'undefined' ? pathToView(window.location.pathname) : 'home'
  );

  // Sync document SEO title, description, and canonical URL per clean readable route
  useEffect(() => {
    const meta = VIEW_ROUTES[view];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl && typeof window !== 'undefined') {
      canonicalEl.setAttribute('href', `${window.location.origin}${meta.path}`);
    }
  }, [view]);

  useEffect(() => {
    const onPopState = () => setView(pathToView(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((target: AppView, anchorId?: string) => {
    setView(target);
    const nextPath = VIEW_ROUTES[target].path;
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      try {
        window.history.pushState({}, '', nextPath);
      } catch {
        // Ignore history restrictions inside sandboxed iframes
      }
    }
    if (anchorId) {
      window.setTimeout(() => {
        document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Clean 3-zone top bar */}
      <header className="md:sticky md:top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="text-lg font-extrabold tracking-tight text-slate-900 hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Scanly
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => navigateTo('scanner')}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                view === 'scanner' ? 'text-[#1D4ED8] font-semibold' : ''
              }`}
            >
              Scanner
            </button>
            <button
              type="button"
              onClick={() => navigateTo('passport')}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                view === 'passport' ? 'text-[#1D4ED8] font-semibold' : ''
              }`}
            >
              Passport Photo
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'why-scanly')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Why Scanly
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'how-it-works')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigateTo(view === 'scanner' ? 'passport' : 'scanner')}
              className="min-h-[38px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {view === 'scanner' ? 'Passport Photo' : 'Scan Document'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'home' && (
          <HomePage
            onOpenScanner={() => navigateTo('scanner')}
            onOpenPassport={() => navigateTo('passport')}
          />
        )}
        {view === 'scanner' && (
          <DocumentScannerTool onBackHome={() => navigateTo('home')} />
        )}
        {view === 'passport' && (
          <PassportPhotoTool onBackHome={() => navigateTo('home')} />
        )}
        {view === 'privacy' && (
          <LegalPage type="privacy" onBackHome={() => navigateTo('home')} />
        )}
        {view === 'terms' && (
          <LegalPage type="terms" onBackHome={() => navigateTo('home')} />
        )}
      </main>

      <SiteFooter
        onOpenHome={() => navigateTo('home')}
        onOpenPrivacy={() => navigateTo('privacy')}
        onOpenTerms={() => navigateTo('terms')}
      />

      {/* Mobile Thumb-Zone Bottom Tab Bar with safe-area padding for iPhone home indicator */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-3 h-14 items-center">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
              view === 'home' || view === 'privacy' || view === 'terms'
                ? 'text-[#1D4ED8]'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-medium leading-none">Home</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('scanner')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
              view === 'scanner' ? 'text-[#1D4ED8]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-[11px] font-medium leading-none">Scanner</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('passport')}
            className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
              view === 'passport' ? 'text-[#1D4ED8]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserCheck className="w-5 h-5" />
            <span className="text-[11px] font-medium leading-none">Passport</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
