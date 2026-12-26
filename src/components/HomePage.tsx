import { ArrowRight, CheckCircle2, FileText, ScanLine, ShieldCheck, Smartphone, UserCheck, Zap, FilePlus2, Download, SlidersHorizontal, Upload } from 'lucide-react';
 
 import PdfMakerBanner3D from './PdfMakerBanner3D'; import { AnimatedScanlyLogo } from './AnimatedScanlyLogo'; import { ASSETS } from '../constants/assets'; import { ResilientImage } from './ResilientImage';

interface HomePageProps { onOpenScanner: () => void; onOpenPassport: () => void; onOpenPdfMaker?: () => void; onOpenSaved?: () => void; onOpenQr?: () => void; onOpenBarcode?: () => void; onOpenImageScanner?: () => void; onOpenOnlineScanner?: () => void; onOpenScanToPdf?: () => void; onOpenQr?: () => void; onOpenBarcode?: () => void; onOpenImageScanner?: () => void; onOpenOnlineScanner?: () => void; onOpenScanToPdf?: () => void; }

const WHY = [
  { icon: Zap, title: 'Clear, step by step', body: 'Each tool in this document scanner guides you from start to finish, so you always know what comes next.' },
  { icon: ShieldCheck, title: 'Clean, careful results', body: 'Smart image cleanup helps create straight edges, even contrast, and a tidy background, so finished pages look polished and professional. Check every preview before downloading, adjust a corner or a color where the tool allows it, and send a result that reads clearly on screen and in print.' },
  { icon: Smartphone, title: 'Works well on your phone', body: 'This scan app is designed for phones first, and it works just as smoothly on a tablet or computer.' },
  { icon: CheckCircle2, title: 'Ready to send or print', body: 'Download all your scanned pages in one tidy PDF, or save a passport size photo as a JPG that is ready to print or share.' },
];
const STEPS = [
  { num: '01', icon: Upload, title: 'Add your file', body: 'Choose a document for the document scanner, images for a PDF, or a portrait for your passport photo online.' },
  { num: '02', icon: SlidersHorizontal, title: 'Adjust it', body: 'Use the modern editing tools to straighten each page, put images in order, or set the photo size and background.' },
  { num: '03', icon: Download, title: 'Download it', body: 'Save the finished PDF or JPG from this scan app, and give it a clear filename and open it once to confirm every page is present and readable before you send, upload or print it.' },
];

export default function HomePage({ onOpenScanner, onOpenPassport, onOpenPdfMaker = onOpenScanner, onOpenSaved, onOpenQr = onOpenScanner, onOpenBarcode = onOpenScanner, onOpenImageScanner = onOpenScanner, onOpenOnlineScanner = onOpenScanner, onOpenScanToPdf = onOpenPdfMaker }: HomePageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-[#0e4d7a] px-6 py-10 text-center shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:px-10 sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-sky-400/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-cyan-300/15 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
        <div className="relative">
          <AnimatedScanlyLogo alt="Scanly scan app logo for scanning documents to PDF and making passport size photos online" className="mx-auto h-24 w-24 rounded-[1.6rem] shadow-2xl shadow-black/35 ring-1 ring-white/25 sm:h-28 sm:w-28" />
          <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-200">Scanly · Scan App, PDF Maker &amp; Passport Photo Online</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">Scan, Prepare and Share — <span className="bg-gradient-to-r from-cyan-200 via-sky-300 to-emerald-200 bg-clip-text text-transparent">with a polished finish.</span></h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">Scan documents, turn images into a PDF, or make a passport photo, all from your phone.</p>
          <div className="mt-8 flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
            <button onClick={onOpenScanner} className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-extrabold text-slate-950 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-cyan-50"><ScanLine className="h-5 w-5" /> Start scanning <ArrowRight className="h-4 w-4" /></button>
            <button onClick={onOpenPassport} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 font-extrabold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15"><UserCheck className="h-5 w-5" /> Make a passport photo</button>             <button onClick={onOpenPdfMaker} className="inline-flex items-center justify-center gap-2 rounded-full bg-violet-700 px-6 py-3.5 font-semibold text-white shadow-lg shadow-violet-700/25 transition hover:bg-violet-800"><FilePlus2 className="h-5 w-5" /> Make a PDF</button>             
          </div>
        </div>
      </section>

      <section aria-label="Scanly tools" className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <article className="group relative overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/80 ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-2xl">
          <DocumentScannerBanner />
          <div className="p-6 sm:p-8">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700"><FileText className="h-4 w-4" /> Scan to PDF</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">Document Scanner</h2>
            <p className="mt-3 leading-7 text-slate-600">Photograph receipts, notes and ID cards, tidy each page, and save them together as one PDF.</p>
            <button type="button" onClick={onOpenScanner} aria-label="Open document scanner" className="absolute inset-0 rounded-[2rem] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/60" />
          </div>
        </article>
        <article className="group relative overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/80 ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-2xl">
          <PdfMakerBanner3D className="block aspect-[40/21] w-full" />             <div className="p-6 sm:p-8">               <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-violet-700"><FilePlus2 className="h-4 w-4" /> Images to PDF</p>               <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">PDF Maker</h2>               <p className="mt-3 leading-7 text-slate-600">Add several images, arrange every page in order, and download one PDF. Check the page order, turn any sideways page the right way up, and give the file a clear name before downloading.</p>               <button type="button" onClick={onOpenPdfMaker} aria-label="Open PDF maker" className="absolute inset-0 rounded-[2rem] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-500/60" />             </div>           </article>            <article className="group relative overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/80 ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-2xl">             <PassportSizeBanner /> 
          <div className="p-6 sm:p-8">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700"><UserCheck className="h-4 w-4" /> Passport photo online</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">Passport Photo Maker</h2>
            <p className="mt-3 leading-7 text-slate-600">Pick the size for your country, set a plain background, and download a print-ready photo.</p>
            <button type="button" onClick={onOpenPassport} aria-label="Create passport photo" className="absolute inset-0 rounded-[2rem] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/60" />
          </div>
        </article>
      </section>

      <section className="mt-12">
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-blue-700">How Scanly works</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Three Steps, Start to Finish</h2>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.num} className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-white to-slate-50 p-6 text-left shadow-xl shadow-slate-200/70 ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-sky-950/10">
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 via-blue-600 to-cyan-300" /><div className="flex items-center justify-between gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#0b2a52] to-sky-600 text-white shadow-lg shadow-sky-900/25 ring-1 ring-white/20"><s.icon className="h-5 w-5" /></span><span className="text-sm font-black tracking-[0.24em] text-sky-600">{s.num}</span></div>
              <h3 className="mt-5 text-xl font-extrabold text-slate-950">{s.title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative mt-12 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-sky-800 p-6 shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-200">Why Scanly</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Simple tools for documents and photos</h2>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {WHY.map((w) => (
            <article key={w.title} className="rounded-[1.6rem] bg-white/[0.08] p-6 shadow-lg shadow-black/10 ring-1 ring-white/15 backdrop-blur transition hover:-translate-y-1 hover:bg-white/[0.12]">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-950/30"><w.icon className="h-6 w-6" /></span>
              <h3 className="mt-5 text-xl font-extrabold tracking-tight text-white">{w.title}</h3>
              <p className="mt-2 text-[15px] leading-7 text-sky-50/85">{w.body}</p>
            </article>
          ))}
        </div>
      </section>
    <section className="mt-12"><p className="text-xs font-extrabold uppercase tracking-[0.22em] text-emerald-700">More Scanly tools</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">More ways to scan and tidy paperwork</h2><p className="mt-3 max-w-3xl text-[15px] leading-7 text-slate-600">Alongside the main Scanner, PDF Maker and Passport tools, Scanly can read QR codes and barcodes, scan a single image into a clean page, and turn page pictures into one PDF. Each tool follows the same calm pattern: add a clear image, check the preview, and finish with a result that is ready to copy, send or print.</p><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[{label:'Image Scanner',body:'Turn a photo of a letter, receipt or certificate into a straight, readable scan. Adjust the corners, lift the contrast and download a tidy page that is ready to share.',action:onOpenImageScanner},{label:'Online Document Image Scanner',body:'Photograph a document or choose a page image and let Scanly straighten the edges and present the text clearly for sending, filing or printing.',action:onOpenOnlineScanner},{label:'Scan Image to PDF',body:'Gather page photos in reading order, turn sideways pages the right way up, name the file clearly and download one PDF that reads from first page to last.',action:onOpenScanToPdf},{label:'QR Code Scanner',body:'Read a QR code with the camera or from a picture, see the result clearly, copy it, and open links only when you tap them yourself.',action:onOpenQr},{label:'Barcode Scanner',body:'Read the barcode on a product, book, parcel or ticket with the camera or from a picture, then copy the number ready to paste wherever you need it.',action:onOpenBarcode},{label:'Saved',body:'Find finished scans, PDFs and passport photos, check each file before sending it, and download another copy whenever a document is needed again.',action:onOpenSaved}].map((tool)=>(<article key={tool.label} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-lg font-extrabold text-slate-900">{tool.label}</h3><p className="mt-2 text-[14px] leading-6 text-slate-600">{tool.body}</p><button type="button" onClick={tool.action} className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-[14px] font-bold text-white">Open {tool.label}<ArrowRight className="h-4 w-4" /></button></article>))}</div></section><section className="mt-12 rounded-[28px] border border-emerald-100 bg-emerald-50 p-6"><p className="text-xs font-extrabold uppercase tracking-[0.22em] text-emerald-700">Supported documents</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">Supported documents and images</h2><p className="mt-3 max-w-3xl text-[15px] leading-7 text-slate-700">Scanly works with clear images of letters, receipts, bills, signed forms, certificates, school notes, page photos and portraits, as well as pictures that hold a QR code or barcode. You can add JPG, PNG, WebP, HEIC and HEIF images in the scanning, PDF and passport tools, then download finished scans and passport photos as images or gather pages into a PDF. For the sharpest result, use even light, keep the whole page in frame, and check small print in the preview before downloading.</p><div className="mt-5 flex flex-wrap gap-2">{['JPG','PNG','WebP','HEIC','HEIF','Letters','Receipts','Forms','Certificates','Portraits','QR codes','Barcodes'].map((item)=>(<span key={item} className="rounded-full bg-white px-3.5 py-2 text-[13px] font-bold text-emerald-800 shadow-sm">{item}</span>))}</div></section></main>
  );
}


function PassportSizeBanner() { return (<div className="relative h-56 overflow-hidden bg-[#dbeafe] sm:h-64"><ResilientImage src={ASSETS.passportPhoto3d} fallbackIcon={<UserCheck className="h-14 w-14" aria-hidden="true" />} fallbackLabel="Passport Photo Maker" alt="Passport photo online maker showing 3D passport size photo prints in 35 by 45 millimetre, 2 by 2 inch USA and A4 print sheet sizes" className="scanly-kenburns absolute inset-0 h-full w-full object-cover" /><div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071426]/70 via-transparent to-sky-900/10" /> <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-2 sm:inset-x-5 sm:bottom-4 sm:gap-2.5"><span className="scanly-float rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-black tracking-wide text-slate-800 shadow-lg shadow-black/25 ring-1 ring-white sm:text-xs">35 × 45 mm</span><span className="scanly-float-delay rounded-full bg-sky-600 px-3 py-1.5 text-[10px] font-black tracking-wide text-white shadow-lg shadow-black/25 ring-1 ring-white/40 sm:text-xs">2 × 2 in · USA</span><span className="scanly-float-slow rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-black tracking-wide text-slate-800 shadow-lg shadow-black/25 ring-1 ring-white sm:text-xs">A4 print sheet</span></div></div>); } function PdfMakerBanner() { return (<div className="relative h-56 overflow-hidden bg-gradient-to-br from-[#2e1065] via-violet-800 to-indigo-950" aria-hidden="true"><div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-fuchsia-400/25 blur-3xl" /><div className="absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" /><div className="relative flex h-full items-center justify-between gap-5 px-6 sm:px-8"><div className="relative h-40 w-36 shrink-0"><div className="absolute left-0 top-3 h-36 w-28 -rotate-6 rounded-xl bg-white/70 shadow-2xl ring-1 ring-white/40"><div className="mx-4 mt-5 h-2 rounded bg-slate-400/60" /><div className="mx-4 mt-3 h-2 rounded bg-slate-300/70" /><div className="mx-4 mt-3 h-2 w-2/3 rounded bg-slate-300/70" /><span className="absolute bottom-3 left-3 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-black text-white">1</span></div><div className="absolute left-10 top-0 h-40 w-28 rotate-3 rounded-xl bg-white shadow-[0_24px_50px_rgba(0,0,0,0.35)] ring-1 ring-white"><div className="mx-4 mt-5 h-14 rounded-lg bg-gradient-to-br from-violet-100 to-indigo-200" /><div className="mx-4 mt-4 h-2 rounded bg-slate-300" /><div className="mx-4 mt-3 h-2 w-3/4 rounded bg-slate-200" /><span className="absolute bottom-3 left-3 flex h-6 w-6 items-center justify-center rounded-full bg-violet-700 text-[11px] font-black text-white">2</span></div></div><div className="min-w-0 text-white"><p className="text-[11px] font-black uppercase tracking-[0.24em] text-violet-200">Multi-page</p><p className="mt-2 text-[28px] font-black leading-[1.05] tracking-tight">One PDF file</p><p className="mt-2 text-sm leading-5 text-violet-100">Pages in your order</p><span className="mt-4 inline-flex whitespace-nowrap rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-violet-900 shadow-lg">Every page, one file</span></div></div></div>); } function DocumentScannerBanner() {
  return (
    <div role="img" aria-label="Document scanner app scanning a paper document to PDF with a blue scanning line" className="relative flex h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-[#071426] via-[#0b2a52] to-sky-700 px-4 py-6 sm:h-64 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute -left-12 -top-16 h-44 w-44 rounded-full bg-sky-400/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-10 h-44 w-44 rounded-full bg-cyan-300/20 blur-3xl" />
      
      
      <div className="relative [perspective:900px]">
        <div aria-hidden="true" className="absolute inset-0 translate-x-4 translate-y-2 rotate-[5deg] rounded-2xl bg-sky-100/70 shadow-[0_20px_38px_rgba(0,0,0,0.35)]" />
        <div className="scanly-float relative w-32 -rotate-3 rounded-2xl bg-white p-4 shadow-[0_26px_48px_rgba(0,0,0,0.55)] ring-1 ring-white/70 sm:w-36">
          <div className="h-2.5 w-2/3 rounded-full bg-slate-800/85" />
          <div className="mt-2 h-2 w-1/2 rounded-full bg-sky-400" />
          <div className="relative mt-3 h-14 overflow-hidden rounded-xl bg-gradient-to-b from-slate-50 to-blue-50 ring-1 ring-slate-200/80">
            <span className="absolute bottom-2 left-3 block h-5 w-3 rounded-t-md bg-sky-400" />
            <span className="absolute bottom-2 left-8 block h-8 w-3 rounded-t-md bg-blue-600" />
            <span className="absolute bottom-2 left-[52px] block h-11 w-3 rounded-t-md bg-cyan-500" /><span className="absolute bottom-2 left-[72px] block h-7 w-3 rounded-t-md bg-slate-300" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1.5 rounded-full bg-slate-200" />
            <div className="h-1.5 w-5/6 rounded-full bg-slate-200" />
            <div className="h-1.5 w-2/3 rounded-full bg-slate-200" />
          </div>
          <span aria-hidden="true" className="scanly-doc-scan-line pointer-events-none absolute left-3 right-3 top-0 h-1 rounded-full bg-gradient-to-r from-transparent via-sky-500 to-transparent shadow-[0_0_18px_rgba(14,165,233,0.95)]" />
        </div>
        <span aria-hidden="true" className="absolute -left-3 -top-3 h-7 w-7 rounded-tl-xl border-l-4 border-t-4 border-cyan-300" />
        <span aria-hidden="true" className="absolute -right-3 -top-3 h-7 w-7 rounded-tr-xl border-r-4 border-t-4 border-cyan-300" />
        <span aria-hidden="true" className="absolute -bottom-3 -left-3 h-7 w-7 rounded-bl-xl border-b-4 border-l-4 border-cyan-300" />
        <span aria-hidden="true" className="absolute -bottom-3 -right-3 h-7 w-7 rounded-br-xl border-b-4 border-r-4 border-cyan-300" />
        <span aria-hidden="true" className="scanly-float-delay absolute -right-9 top-5 rotate-6 rounded-full bg-white px-2.5 py-1 text-[10px] font-black tracking-wide text-blue-700 shadow-lg shadow-black/30 ring-1 ring-sky-100">PDF</span>
        <span aria-hidden="true" className="scanly-float-slow absolute -left-10 bottom-6 -rotate-6 rounded-full bg-sky-500 px-2.5 py-1 text-[10px] font-black tracking-wide text-white shadow-lg shadow-black/30 ring-1 ring-white/30">SCAN</span>
      </div>
    </div>
  );
}
