import { ArrowRight, FileText, UserCheck, Smartphone, LockOpen, Zap, CheckCircle2 } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { ResilientImage } from './ResilientImage';

interface HomePageProps {
  onOpenScanner: () => void;
  onOpenPassport: () => void;
}

const WHY_ITEMS = [
  {
    title: 'Completely free',
    body: 'Use every feature in this free PDF scanner and passport photo tool with no fees and no download limits.',
    icon: CheckCircle2,
  },
  {
    title: 'No sign-up required. No watermarks.',
    body: 'Open Scanly and download clean files straight away without creating an account or entering an email address.',
    icon: LockOpen,
  },
  {
    title: 'Fast and easy',
    body: 'Simple controls help you scan to PDF or prepare a passport size photo online in moments.',
    icon: Zap,
  },
  {
    title: 'Designed for everyday use',
    body: 'Built to work smoothly on iPhone, Android, tablets, and desktop browsers with large clear buttons.',
    icon: Smartphone,
  },
];

const SCANNER_STEPS = [
  {
    num: '01.',
    title: 'Upload or take a photo',
    body: 'Capture a page with your camera or select photos from your phone, including iPhone HEIC files.',
  },
  {
    num: '02.',
    title: 'Enhance and crop',
    body: 'Adjust the detected corners to straighten the page, then pick Magic Colour, Black & White, Greyscale, or Original.',
  },
  {
    num: '03.',
    title: 'Download and print',
    body: 'Order multiple pages, choose a file name, and scan to PDF or save each page as a clear JPG image.',
  },
];

const PASSPORT_STEPS = [
  {
    num: '01.',
    title: 'Take a selfie or upload',
    body: 'Stand against a plain wall using the face guide, or upload a front-facing portrait from your device.',
  },
  {
    num: '02.',
    title: 'Edit background and size',
    body: 'Choose from standard photo sizes, edit background of photo colour, and drag the photo inside the frame to fit.',
  },
  {
    num: '03.',
    title: 'Download and print',
    body: 'Save a sharp 300 DPI single photo or an A4 sheet with eight copies ready to print at home or a print shop.',
  },
];

export function HomePage({ onOpenScanner, onOpenPassport }: HomePageProps) {
  return (
    <div className="animate-scanly-in">
      {/* Compact Premium Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8 sm:pb-10 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden mb-4">
          <ResilientImage
            src={ASSETS.scanlyLogo}
            alt="Scanly document scanner and passport photo logo"
            className="w-full h-full object-cover"
            fallbackIcon={<FileText className="w-7 h-7 text-[#1D4ED8]" />}
          />
        </div>

        <h1 className="text-[clamp(2rem,4.5vw,3.15rem)] font-extrabold tracking-tight text-slate-900 leading-[1.08] mb-2.5">
          Scanly
        </h1>
        <p className="text-base sm:text-xl font-semibold text-slate-700 max-w-2xl mx-auto leading-snug">
          Scan Documents &amp; Make Passport Photos in Seconds
        </p>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Use this free scan app to scan documents and save them as PDF, or make a passport size photo online in minutes. For students, offices, and families — completely free, no sign-up required, no watermarks.
        </p>
      </section>

      {/* Two Large Tool Cards */}
      <section id="tools" className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {/* Document Scanner Card */}
          <article className="group bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col">
            <div className="relative aspect-[4/3] w-full bg-[#F1F5F9] overflow-hidden border-b border-slate-100">
              <ResilientImage
                src={ASSETS.docScanner3d}
                alt="Scanly document scanner app straightening a printed page with a smartphone"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                fallbackIcon={<FileText className="w-12 h-12 text-[#1D4ED8]" />}
                fallbackLabel="Document Scanner"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col flex-1">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
                Document Scanner
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 flex-1">
                A fast, reliable document scanner app for everyday paperwork. Straighten skewed pages automatically, enhance text clarity, combine multiple pages, and scan to PDF or JPG directly in your browser.
              </p>
              <button
                type="button"
                onClick={onOpenScanner}
                className="w-full min-h-[52px] px-6 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] active:scale-[0.99] text-white text-base font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Open Document Scanner</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </article>

          {/* Passport Photo Maker Card */}
          <article className="group bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col">
            <div className="relative aspect-[4/3] w-full bg-[#F1F5F9] overflow-hidden border-b border-slate-100">
              <ResilientImage
                src={ASSETS.passportPhoto3d}
                alt="Scanly passport photo maker showing crisp printed passport size photos"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                fallbackIcon={<UserCheck className="w-12 h-12 text-[#1D4ED8]" />}
                fallbackLabel="Passport Photo Maker"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col flex-1">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
                Passport Photo Maker
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 flex-1">
                Create a crisp passport photo online using standard photo sizes. Edit background of photo colours from white to dark blue, light grey, grey, or red, and download a single 300 DPI photo or an A4 sheet with eight copies.
              </p>
              <button
                type="button"
                onClick={onOpenPassport}
                className="w-full min-h-[52px] px-6 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-900 text-base font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Open Passport Photo Maker</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Why Scanly */}
      <section id="why-scanly" className="border-t border-slate-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2.5">
              Why Scanly
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              For students, offices, and families looking for a clean free PDF scanner and photo maker without distractions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="pt-5 border-t border-slate-200">
                  <Icon className="w-5 h-5 text-[#1D4ED8] mb-3.5" aria-hidden="true" />
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-1.5 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-slate-200/80 bg-[#F8FAFC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2.5">
              How It Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Follow three simple steps — Upload, Adjust, and Download — for clean, print-ready files.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between pb-5 mb-6 border-b border-slate-100">
                <h3 className="text-xl font-bold text-slate-900">Document Scanner</h3>
                <button
                  type="button"
                  onClick={onOpenScanner}
                  className="text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap min-h-[40px] px-1"
                >
                  Start now
                </button>
              </div>
              <ol className="space-y-6">
                {SCANNER_STEPS.map((step) => (
                  <li key={step.num} className="flex items-start gap-4">
                    <span className="font-mono text-sm font-medium text-[#1D4ED8] tabular-nums pt-0.5 shrink-0">
                      {step.num}
                    </span>
                    <div>
                      <h4 className="text-base font-semibold text-slate-900 mb-1">{step.title}</h4>
                      <p className="text-sm text-slate-600 leading-relaxed">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between pb-5 mb-6 border-b border-slate-100">
                <h3 className="text-xl font-bold text-slate-900">Passport Photo Maker</h3>
                <button
                  type="button"
                  onClick={onOpenPassport}
                  className="text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap min-h-[40px] px-1"
                >
                  Start now
                </button>
              </div>
              <ol className="space-y-6">
                {PASSPORT_STEPS.map((step) => (
                  <li key={step.num} className="flex items-start gap-4">
                    <span className="font-mono text-sm font-medium text-[#1D4ED8] tabular-nums pt-0.5 shrink-0">
                      {step.num}
                    </span>
                    <div>
                      <h4 className="text-base font-semibold text-slate-900 mb-1">{step.title}</h4>
                      <p className="text-sm text-slate-600 leading-relaxed">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
