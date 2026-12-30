import { ChevronLeft } from 'lucide-react';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  onBackHome: () => void;
}

export function LegalPage({ type, onBackHome }: LegalPageProps) {
  const isPrivacy = type === 'privacy';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-12 animate-scanly-in">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 -ml-3 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors mb-6"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to Scanly</span>
      </button>

      <article className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
        <p className="text-sm text-slate-500 pb-6 mb-6 border-b border-slate-100">
          Scanly by Zeenix Technologies · Contact: zeenixtechnologies@gmail.com · Last updated December 2026
        </p>

        {isPrivacy ? (
          <div className="space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">1. Information we process</h2>
              <p>
                Document scans, crops, colour adjustments, passport size photos and print sheets are processed to provide the tools you request. Your photos and downloaded PDF or JPG files are not uploaded to Zeenix Technologies servers for storage or review.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">2. Personal information</h2>
              <p>
                We do not ask for your name, email address, or phone number to use the tools.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">3. Camera permission</h2>
              <p>
                When you choose to take a photo or selfie inside Scanly, you will be asked for permission to access your camera. The live preview is used solely to capture the image you select and stops immediately when you close the camera. You can also upload photos without granting camera access.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">4. Changes to this policy</h2>
              <p>
                Zeenix Technologies may update this Privacy Policy as Scanly evolves. Any changes will be posted on this page with an updated date.
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">1. Free everyday service</h2>
              <p>
                Scanly is provided completely free by Zeenix Technologies for students, offices, and families.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">2. Standard photo sizes</h2>
              <p>
                Scanly provides commonly used standard photo sizes and framing guides. Requirements for passports, visas, and identity cards vary by application and can change over time. Please confirm the latest rules with your issuing office before submitting or printing your final photo.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">3. Responsible use</h2>
              <p>
                You are responsible for the documents and images you scan, edit, or print using Scanly, and for checking that each downloaded file is clear and complete before deleting original copies.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">4. Ownership</h2>
              <p>
                You retain full ownership of every document, photo, and file you work on with Scanly. The Scanly interface, design, and brand identity belong to Zeenix Technologies.
              </p>
            </section>
          </div>
        )}
      </article>
    </div>
  );
}
