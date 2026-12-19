import { ArrowRight, CheckCircle2, FileText, LockOpen, ShieldCheck, Smartphone, UserCheck, Zap } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { ResilientImage } from './ResilientImage';

interface HomePageProps { onOpenScanner: () => void; onOpenPassport: () => void; }
const WHY = [
  { title: 'Completely free', body: 'Use every feature of this free PDF scanner and passport photo maker without fees, trials or hidden charges.', Icon: CheckCircle2 },
  { title: 'No sign-up required. No watermarks.', body: 'Open Scanly and download clean, professional files straight away, without creating an account.', Icon: LockOpen },
  { title: 'Fast and easy', body: 'Clear, guided controls help you scan to PDF or prepare a passport size photo online in moments.', Icon: Zap },
  { title: 'Designed for everyday use', body: 'Scanly works smoothly on iPhone, Android, tablets and desktop browsers, wherever you are.', Icon: Smartphone },
  { title: 'Private by design', body: 'Your documents and photos are processed in your browser, so your files stay on your device.', Icon: ShieldCheck },
];
const STEPS = [
  { num: '01', title: 'Upload or take a photo', body: 'Choose a document or portrait from your device, or use your camera to capture it clearly.' },
  { num: '02', title: 'Adjust and enhance', body: 'Straighten pages, refine edges, improve clarity, or edit the background of your photo to a clean plain colour.' },
  { num: '03', title: 'Download and share', body: 'Save a sharp PDF or JPG file, ready to print, email or submit online with confidence.' },
];

export function HomePage({ onOpenScanner, onOpenPassport }: HomePageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <section className="text-center">
        <ResilientImage src={ASSETS.scanlyLogo} alt="Scanly document scanner and passport photo maker logo" className="mx-auto h-24 w-24 rounded-[1.75rem] object-cover shadow-lg ring-1 ring-slate-200 sm:h-28 sm:w-28" fallbackLabel="Scanly" />
        <h1 className="mt-5 text-5xl font-extrabold tracking-tight text-slate-950 sm:text-6xl">Scanly</h1>
        <p className="mx-auto mt-4 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">Scanly is a beautifully simple scan app and document scanner app that helps you scan to PDF in seconds, and a refined passport photo online studio where you can create a passport size photo and edit the background of your photo to a clean, professional finish — completely free, with no sign-up and no watermarks.</p>
        <p className="mt-3 text-sm font-bold uppercase tracking-[0.18em] text-blue-700">No sign-up required · No watermarks · Completely free</p>
      </section>
      <section className="mt-10 grid gap-5 md:grid-cols-2">
        <article className="overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/70 ring-1 ring-slate-200">
          <ResilientImage src={ASSETS.docScanner3d} alt="Document scanner app scanning a document to PDF" className="h-52 w-full object-cover sm:h-60" fallbackLabel="Document Scanner" />
          <div className="p-6 sm:p-8">
            <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-blue-700"><FileText className="h-5 w-5" /> Free PDF Scanner</p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-950">Document Scanner</h2>
            <p className="mt-3 leading-7 text-slate-600">Turn paper into polished digital files. Scan documents, straighten pages, enhance clarity and scan to PDF or JPG with this free PDF scanner.</p>
            <button onClick={onOpenScanner} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-4 font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 sm:w-auto">Scan a Document <ArrowRight className="h-5 w-5" /></button>
          </div>
        </article>
        <article className="overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/70 ring-1 ring-slate-200">
          <ResilientImage src={ASSETS.passportPhoto3d} alt="Passport size photo created online with a clean background" className="h-52 w-full object-cover sm:h-60" fallbackLabel="Passport Photo" />
          <div className="p-6 sm:p-8">
            <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-emerald-700"><UserCheck className="h-5 w-5" /> Passport Photo Online</p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-950">Passport Photo Maker</h2>
            <p className="mt-3 leading-7 text-slate-600">Create a passport size photo online from any clear portrait. Edit the background of your photo, choose the correct standard size and download a sharp print-ready file.</p>
            <button onClick={onOpenPassport} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-6 py-4 font-bold text-white shadow-lg shadow-slate-950/20 transition hover:bg-slate-800 sm:w-auto">Make a Passport Photo <ArrowRight className="h-5 w-5" /></button>
          </div>
        </article>
      </section>
      <section className="mt-10 rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-6 text-white shadow-xl sm:p-10">
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-blue-300">Welcome to Scanly</p>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">Professional scanning and passport photos, made beautifully simple.</h2>
        <div className="mt-5 grid gap-5 text-base leading-8 text-slate-200 lg:grid-cols-2">
          <p>Scanly brings two essential everyday tools together in one elegant scan app. As a document scanner app, it helps you capture letters, receipts, certificates and forms, straighten each page and scan to PDF with clear, readable results. As a free PDF scanner, it gives you professional files without complicated software, subscriptions or watermarks.</p>
          <p>When you need a passport size photo, Scanly lets you create your passport photo online from a selfie or portrait. You can edit the background of your photo to a clean plain colour, select the standard size for countries including Australia, the United States, the United Kingdom and Pakistan, and download a sharp photo or an A4 print sheet ready for use.</p>
        </div>
      </section>
      <section className="mt-10 rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200/70 ring-1 ring-slate-200 sm:p-10">
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-blue-700">Simple from start to finish</p>
        <h2 className="mt-2 text-3xl font-extrabold text-slate-950">How It Works</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <article key={s.num} className="rounded-3xl bg-gradient-to-b from-blue-50 to-white p-6 ring-1 ring-blue-100">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/25">{s.num}</span>
              <h3 className="mt-4 text-lg font-extrabold text-slate-950">{s.title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">{s.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-10 rounded-[2rem] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-xl sm:p-10">
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-blue-100">Trusted for everyday documents</p>
        <h2 className="mt-2 text-3xl font-extrabold">Why people choose Scanly</h2>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map(({ title, body, Icon }) => (
            <article key={title} className="rounded-3xl bg-white/10 p-6 ring-1 ring-white/25 backdrop-blur">
              <Icon className="h-8 w-8 text-white" />
              <h3 className="mt-4 text-lg font-extrabold leading-snug">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-blue-50">{body}</p>
            </article>
          ))}
          <article className="rounded-3xl bg-white p-6 text-slate-900 shadow-lg">
            <h3 className="text-lg font-extrabold">Ready when you are</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">Scan a document to PDF or create your passport photo online in just a few taps.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button onClick={onOpenScanner} className="rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white">Scan a Document</button>
              <button onClick={onOpenPassport} className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">Passport Photo</button>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
