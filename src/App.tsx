import { useCallback, useEffect, useState } from 'react';
import { BookOpen, FileImage, FilePlus2, FileScan, FolderOpen, Home, Image, Menu, QrCode, ScanBarcode, ScanLine, UserRound, X } from 'lucide-react';
import HomePage from './components/HomePage';
import { DocumentScannerTool } from './components/DocumentScannerTool';
import PdfMakerTool from './components/PdfMakerTool';
import { PassportPhotoTool } from './components/PassportPhotoTool';
import SavedDocumentsTool from './components/SavedDocumentsTool';
import { LegalPage } from './components/LegalPage';
import { SiteFooter } from './components/SiteFooter';
import { ScanlyGuidePage } from './components/GuideContent';
import { ASSETS } from './constants/assets';
import { CodeScannerTool } from './components/CodeScannerTool';
type AppView = 'home' | 'scanner' | 'image-scanner' | 'online-scanner' | 'pdf-maker' | 'scan-to-pdf' | 'passport' | 'qr' | 'barcode' | 'saved' | 'guide' | 'privacy' | 'terms';
const SITE = 'https://scanly-personal-28ca.vercel.app';
const ROUTES: Record<AppView, { path: string; title: string; description: string }> = {
  home: { path: '/', title: 'Scanly — Scan App, PDF Maker, Scan to PDF & Passport Photo', description: 'Scanly is a friendly scan app for clean document scans, tidy PDFs from your images and a passport size photo prepared as a passport photo online, ready to send and print.' },
  scanner: { path: '/document-scanner', title: 'Document Scanner — Scan Documents Online | Scanly', description: 'Scan letters, receipts, bills and signed forms with straight edges and readable text, then download a clean, print-ready document from the Scanly scan app.' },
  'image-scanner': { path: '/image-scanner', title: 'Image Scanner — Scan an Image Online | Scanly', description: 'Use the Image Scanner to turn a photo of a page into a straight, readable scan. Adjust the crop, clean up the contrast and download a tidy result ready to share.' },
  'online-scanner': { path: '/online-document-image-scanner', title: 'Online Document Image Scanner | Scanly', description: 'The Online Document Image Scanner turns document photos into clean, straight pages with readable text, ready to download, send or print from the Scanly scan app.' },
  'pdf-maker': { path: '/pdf-maker', title: 'PDF Maker — Turn Images to PDF Online | Scanly', description: 'Turn images and page photos into one tidy PDF with PDF Maker. Arrange every page in order, rotate sideways pages, name the file and download it ready to send.' },
  'scan-to-pdf': { path: '/scan-image-to-pdf', title: 'Scan Image to PDF Online | Scanly', description: 'Scan image to PDF with Scanly by adding page photos, arranging them in reading order, naming the file and downloading one tidy PDF ready to send and print.' },
  passport: { path: '/passport-photo', title: 'Passport Photo Online — Passport Size Photo Maker | Scanly', description: 'Prepare a passport photo online from a clear portrait, edit background of photo colours to a clean shade, check the passport size photo framing and download it print-ready.' },
  qr: { path: '/qr-code-scanner', title: 'QR Code Scanner Online | Scanly', description: 'Scan a QR code with your camera or from an image, see the result clearly, copy it, and open links only when you choose to tap them.' },
  barcode: { path: '/barcode-scanner', title: 'Barcode Scanner Online | Scanly', description: 'Scan a product, book or parcel barcode with your camera or from an image, see the number clearly and copy it ready to use.' },
  saved: { path: '/saved', title: 'Saved Documents | Scanly', description: 'Find your finished scans, PDFs and passport photos in Saved, check each file before you send it, and download another copy whenever you need one.' },
  guide: { path: '/scanly-guide', title: 'Scanly Guide — Questions and Answers | Scanly', description: 'The Scanly Guide answers questions about scanning documents, making PDFs, preparing a passport size photo and finding finished files in Saved.' },
  privacy: { path: '/privacy-policy', title: 'Privacy Policy | Scanly', description: 'How Scanly handles your information when you scan documents, make PDFs and prepare passport photos.' },
  terms: { path: '/terms-and-conditions', title: 'Terms and Conditions | Scanly', description: 'The terms for using Scanly document scanning, PDF Maker and passport photo tools.' },
};
function viewFromPath(path: string): AppView {
  if (path.startsWith('/online-document-image-scanner')) return 'online-scanner';
  if (path.startsWith('/image-scanner')) return 'image-scanner';
  if (path.startsWith('/document-scanner')) return 'scanner';
  if (path.startsWith('/scan-image-to-pdf')) return 'scan-to-pdf';
  if (path.startsWith('/pdf-maker')) return 'pdf-maker';
  if (path.startsWith('/passport-photo')) return 'passport';
  if (path.startsWith('/qr-code-scanner')) return 'qr';
  if (path.startsWith('/barcode-scanner')) return 'barcode';
  if (path.startsWith('/saved') || path.startsWith('/my-documents')) return 'saved';
  if (path.startsWith('/scanly-guide')) return 'guide';
  if (path.startsWith('/privacy')) return 'privacy';
  if (path.startsWith('/terms')) return 'terms';
  return 'home';
}
function setMeta(selector: string, attr: string, value: string) { const el = document.head.querySelector(selector); if (el) el.setAttribute(attr, value); }
const MENU: { view: AppView; label: string; icon: typeof Home }[] = [
  { view: 'home', label: 'Home', icon: Home },
  { view: 'scanner', label: 'Scanner', icon: ScanLine },
  { view: 'image-scanner', label: 'Image Scanner', icon: Image },
  { view: 'online-scanner', label: 'Online Document Image Scanner', icon: FileScan },
  { view: 'pdf-maker', label: 'PDF Maker', icon: FilePlus2 },
  { view: 'scan-to-pdf', label: 'Scan Image to PDF', icon: FileImage },
  { view: 'passport', label: 'Passport', icon: UserRound },
  { view: 'qr', label: 'QR Code Scanner', icon: QrCode },
  { view: 'barcode', label: 'Barcode Scanner', icon: ScanBarcode },
  { view: 'saved', label: 'Saved', icon: FolderOpen },
  { view: 'guide', label: 'Scanly Guide', icon: BookOpen },
];
function ToolIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (<section className="mx-auto w-full max-w-3xl px-4 pt-6"><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">{eyebrow}</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{title}</h1><p className="mt-3 max-w-2xl text-[15px] leading-7 text-slate-600">{text}</p></section>);
}
export default function App() {
  const [view, setView] = useState<AppView>(() => viewFromPath(window.location.pathname));
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useCallback((next: AppView) => { setView(next); setMenuOpen(false); const path = ROUTES[next].path; if (window.location.pathname !== path) window.history.pushState({}, '', path); window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);
  useEffect(() => { const onPop = () => setView(viewFromPath(window.location.pathname)); window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop); }, []);
  useEffect(() => { const route = ROUTES[view]; document.title = route.title; setMeta('meta[name="description"]', 'content', route.description); setMeta('meta[property="og:title"]', 'content', route.title); setMeta('meta[property="og:description"]', 'content', route.description); setMeta('meta[property="og:url"]', 'content', SITE + route.path); setMeta('link[rel="canonical"]', 'href', SITE + route.path); }, [view]);
  const goHome = () => navigate('home');
  return (
    <div className="min-h-screen bg-[#f7f8f7] font-sans text-slate-900">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-[0_1px_12px_rgba(15,23,42,0.05)] backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4">
          <button type="button" onClick={goHome} aria-label="Scanly home" className="flex items-center gap-2.5">
            <img src={ASSETS.scanlyLogo} alt="Scanly" className="h-11 w-11 rounded-xl object-contain" />
            <span className="text-left leading-tight"><span className="block text-[19px] font-extrabold tracking-tight text-slate-900">Scanly</span><span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700">by Zeenix</span></span>
          </button>
          <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition hover:bg-emerald-50"><Menu className="h-5 w-5" /></button>
        </div>
      </header>
      {menuOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Scanly menu">
          <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} className="absolute inset-0 h-full w-full bg-slate-950/45" />
          <aside className="absolute right-0 top-0 flex h-full w-[86%] max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <span className="flex items-center gap-2.5"><img src={ASSETS.scanlyLogo} alt="Scanly" className="h-10 w-10 rounded-xl object-contain" /><span className="text-[18px] font-extrabold tracking-tight">Scanly</span></span>
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700"><X className="h-5 w-5" /></button>
            </div>
            <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {MENU.map((item) => { const Icon = item.icon; const active = view === item.view; return (<button key={item.view} type="button" onClick={() => navigate(item.view)} className={active ? 'flex w-full items-center gap-3 rounded-2xl bg-emerald-600 px-4 py-3 text-left text-[15px] font-bold text-white shadow-sm' : 'flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[15px] font-semibold text-slate-700 transition hover:bg-emerald-50'}><Icon className="h-5 w-5 shrink-0" />{item.label}</button>); })}
            </nav>
            <p className="border-t border-slate-100 px-5 py-4 text-[12px] leading-5 text-slate-500">Clean scans, tidy PDFs and passport photos, ready to send and print.</p>
          </aside>
        </div>
      )}
      <div className="pt-16">
        {view === 'home' && <HomePage onOpenScanner={() => navigate('scanner')} onOpenPdfMaker={() => navigate('pdf-maker')} onOpenPassport={() => navigate('passport')} onOpenSaved={() => navigate('saved')} onOpenQr={() => navigate('qr')} onOpenBarcode={() => navigate('barcode')} onOpenImageScanner={() => navigate('image-scanner')} onOpenOnlineScanner={() => navigate('online-scanner')} onOpenScanToPdf={() => navigate('scan-to-pdf')} />}
        {view === 'scanner' && <DocumentScannerTool onBackHome={goHome} />}
        {view === 'image-scanner' && (<><ToolIntro eyebrow="Image scanner" title="Image Scanner" text="Turn a photo of a letter, receipt, certificate or form into a straight, readable scan with the same careful crop and contrast tools as the main Scanner. Choose an image or take a fresh photo, line up the corners, and check the smallest print in the preview before downloading. It is a calm, practical part of the Scanly scan app for paperwork that starts life as a picture rather than a paper page in front of you." /><DocumentScannerTool onBackHome={goHome} /></>)}
        {view === 'online-scanner' && (<><ToolIntro eyebrow="Document image scanner" title="Online Document Image Scanner" text="Photograph a document or choose a page image and let the Online Document Image Scanner straighten the edges, lift the contrast and present the text clearly. It suits bills, signed forms, school notes and letters that need to look tidy when they are sent to someone else or printed later. Check each page in the preview, adjust a corner if needed, and download a clean result from this scan app in a few unhurried steps." /><DocumentScannerTool onBackHome={goHome} /></>)}
        {view === 'pdf-maker' && <PdfMakerTool onBack={goHome} onOpenSaved={() => navigate('saved')} />}
        {view === 'scan-to-pdf' && (<><ToolIntro eyebrow="Scan to PDF" title="Scan Image to PDF" text="Gather page photos and images, arrange them in the order they should be read, and scan image to PDF as one tidy file that is easy to attach, send and print. Turn any sideways page the right way up, remove a duplicate, and give the document a clear filename before downloading. It is the simplest route from a handful of pictures to a single PDF that reads from the first page to the last without any guessing." /><PdfMakerTool onBack={goHome} onOpenSaved={() => navigate('saved')} /></>)}
        {view === 'passport' && <PassportPhotoTool onBackHome={goHome} onOpenSaved={() => navigate('saved')} />}
        {view === 'qr' && <CodeScannerTool mode="qr" onBack={goHome} />}
        {view === 'barcode' && <CodeScannerTool mode="barcode" onBack={goHome} />}
        {view === 'saved' && <SavedDocumentsTool onBack={goHome} onOpenScanner={() => navigate('scanner')} onOpenPdfMaker={() => navigate('pdf-maker')} />}
        {view === 'guide' && <ScanlyGuidePage />}
        {view === 'privacy' && <LegalPage type="privacy" onBackHome={goHome} />}
        {view === 'terms' && <LegalPage type="terms" onBackHome={goHome} />}
        <SiteFooter onOpenHome={goHome} onOpenPrivacy={() => navigate('privacy')} onOpenTerms={() => navigate('terms')} />
      </div>
    </div>
  );
}
