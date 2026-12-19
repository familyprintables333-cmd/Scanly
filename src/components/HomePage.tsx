import { ArrowRight, CheckCircle2, FileText, ScanLine, ShieldCheck, Smartphone, UserCheck, Zap } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { ResilientImage } from './ResilientImage';

interface HomePageProps { onOpenScanner: () => void; onOpenPassport: () => void; }

const WHY = [
  { icon: Zap, title: 'Guided, not complicated', body: 'Each tool follows a clear sequence, so you always know the next step.' },
  { icon: ShieldCheck, title: 'Private by design', body: 'Documents and portraits are handled in your browser on your device.' },
  { icon: Smartphone, title: 'Made for mobile first', body: 'Large touch targets and a focused layout work beautifully on phones, tablets and desktop.' },
  { icon: CheckCircle2, title: 'Ready to use', body: 'Export polished PDF and JPG files for printing, email and online submission.' },
];
const STEPS = [
  { num: '01', title: 'Add your file', body: 'Upload a document or portrait, or capture one with your camera.' },
  { num: '02', title: 'Refine it', body: 'Straighten pages, improve clarity, or set the correct photo size and backdrop.' },
  { num: '03', title: 'Save and share', body: 'Download a crisp file that is ready for the next step.' },
];

export function HomePage({ onOpenScanner, onOpenPassport }: HomePageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-[#0e4d7a] px-6 py-10 text-center shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:px-10 sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-sky-400/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-cyan-300/15 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
        <div className="relative">
          <ResilientImage src={ASSETS.scanlyLogo} alt="Scanly scan app logo for scanning documents to PDF and making passport size photos online" className="mx-auto h-24 w-24 rounded-[1.6rem] object-contain shadow-2xl shadow-black/35 ring-1 ring-white/25 sm:h-28 sm:w-28" />
          <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-200">Scanly · Document Scanner &amp; Passport Photo</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">Scan, prepare and share — <span className="bg-gradient-to-r from-cyan-200 via-sky-300 to-emerald-200 bg-clip-text text-transparent">beautifully simple.</span></h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">Scanly is a document scanner app and passport photo maker in one browser workspace. Scan to PDF with a free PDF scanner, or create a passport size photo online and edit background of photo in minutes.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button onClick={onOpenScanner} className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-extrabold text-slate-950 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-cyan-50"><ScanLine className="h-5 w-5" /> Start scanning <ArrowRight className="h-4 w-4" /></button>
            <button onClick={onOpenPassport} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 font-extrabold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15"><UserCheck className="h-5 w-5" /> Make a passport photo</button>
          </div>
        </div>
      </section>

      <section aria-label="Scanly tools" className="mt-8 grid gap-5 md:grid-cols-2">
        <article className="group overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/80 ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-2xl">
          <ResilientImage src={ASSETS.docScanner3d} fallbackIcon={<FileText className="h-14 w-14" aria-hidden="true" />} fallbackLabel="Document Scanner" alt="Document scanner app scanning a paper document to PDF" className="h-56 w-full object-cover sm:h-64" />
          <div className="p-6 sm:p-8">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700"><FileText className="h-4 w-4" /> Scan to PDF</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">Document Scanner</h2>
            <p className="mt-3 leading-7 text-slate-600">Capture documents, receipts, notes and ID cards, then combine pages into a clean, shareable PDF.</p>
            <button onClick={onOpenScanner} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3.5 font-extrabold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700">Open document scanner <ArrowRight className="h-4 w-4" /></button>
          </div>
        </article>
        <article className="group overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/80 ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-2xl">
          <ResilientImage src={ASSETS.passportPhoto3d} fallbackIcon={<UserCheck className="h-14 w-14" aria-hidden="true" />} fallbackLabel="Passport Photo Maker" alt="Passport photo online maker preparing a passport size photo with a clean background" className="h-56 w-full object-cover sm:h-64" />
          <div className="p-6 sm:p-8">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700"><UserCheck className="h-4 w-4" /> Passport photo online</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">Passport Photo Maker</h2>
            <p className="mt-3 leading-7 text-slate-600">Choose a country size, replace the backdrop and download a single photo or a print-ready sheet.</p>
            <button onClick={onOpenPassport} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-6 py-3.5 font-extrabold text-white shadow-lg shadow-slate-950/20 transition hover:bg-slate-800">Create passport photo <ArrowRight className="h-4 w-4" /></button>
          </div>
        </article>
      </section>

      <section className="mt-12">
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-blue-700">How Scanly works</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Three steps, start to finish</h2>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.num} className="rounded-[1.6rem] bg-white p-6 shadow-lg shadow-slate-200/70 ring-1 ring-slate-200/80">
              <span className="text-sm font-extrabold tracking-[0.2em] text-blue-600">{s.num}</span>
              <h3 className="mt-3 text-xl font-extrabold text-slate-950">{s.title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-200/80 ring-1 ring-slate-200/80 sm:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-blue-700">Why Scanly</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Professional tools, without the clutter</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {WHY.map((w) => (
            <article key={w.title} className="rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-200/70">
              <w.icon className="h-7 w-7 text-blue-600" />
              <h3 className="mt-4 text-lg font-extrabold text-slate-950">{w.title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{w.body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
