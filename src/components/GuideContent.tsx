type Guide = { eyebrow: string; title: string; intro: string; stepsTitle: string; steps: string[]; tipsTitle: string; tips: string[]; faqs: [string, string][] };

const GUIDES: Record<string, Guide> = {
  home: {
    eyebrow: 'Scanly guide', title: 'One scan app for documents, PDFs and passport photos',
    intro: 'Scanly brings everyday paperwork into one place on your phone. Photograph a page to make a clear scan, gather images into a PDF, or prepare a passport size photo with a plain background. Each tool follows the same simple pattern: add your file, check the result, then download it.',
    stepsTitle: 'Choosing the right tool', steps: ['Use Scanner for letters, receipts, notes, forms and printed pages you want to keep as a scan or PDF.', 'Use PDF Maker when several photos or pages belong together in one ordered document.', 'Use Passport when you need a passport photo online with the right crop and a clean background.', 'Open Saved whenever you want to find a scan or PDF again on this device.'],
    tipsTitle: 'Before you start', tips: ['Place paper on a flat, darker surface so its edges stand out.', 'Use even daylight and keep shadows from your hand or phone off the page.', 'Hold the phone parallel to the document to reduce stretched text.', 'Check names, dates and numbers in the preview before downloading.'],
    faqs: [['Do I need to install anything?', 'No. Scanly runs in your mobile browser, so you can open a tool and start with a photo or file already on your phone.'], ['Where do my finished files go?', 'Downloads are saved by your browser, and recent scans and PDFs also appear under Saved on this device.'], ['Can I scan more than one page?', 'Yes. Add each page in order, review the sequence, and export the pages together as a multi-page PDF.']],
  },
  scanner: {
    eyebrow: 'Document scanning guide', title: 'How document scanning works in Scanly',
    intro: 'A good scan starts with a steady, well-lit photo. Scanly then looks for the page edges, straightens the view and cleans up contrast so text is easier to read. You stay in control of the crop and finish before anything is downloaded.',
    stepsTitle: 'Scan a document in three steps', steps: ['Upload: take a photo of the page or choose an existing image or file from your device.', 'Adjust: check the detected corners, move any corner that misses the page edge, then pick colour, greyscale or a cleaner document look.', 'Download: save a single page as an image, or add more pages and export them together as one PDF.'],
    tipsTitle: 'Tips for a sharper scan', tips: ['Flatten curled corners and keep the whole page inside the frame.', 'Avoid flash glare on glossy paper, cards and laminated documents.', 'Fill most of the frame with the page while leaving a small border around it.', 'For faint print, choose greyscale or the document filter and compare the preview.'],
    faqs: [['What if the edges are detected incorrectly?', 'Drag the corner points to the real corners of the page. A small margin outside the paper is fine and can be trimmed in the preview.'], ['Should I choose colour or greyscale?', 'Colour suits stamps, signatures and highlighted notes. Greyscale often gives smaller files and stronger contrast for plain text.'], ['Can I combine pages into one file?', 'Yes. Keep adding pages in reading order, then download them as a multi-page PDF.']],
  },
  pdf: {
    eyebrow: 'PDF Maker guide', title: 'How PDF Maker turns pages into one document',
    intro: 'PDF Maker is for the moments when separate photos or pages need to travel together: an application with attachments, class notes, invoices, or a signed form with supporting pages. You arrange the order first, so the finished PDF reads exactly as intended.',
    stepsTitle: 'Make a PDF step by step', steps: ['Add your pages: choose photos or files from your device, one set at a time.', 'Arrange the order: move pages until the document reads from first to last without gaps.', 'Review each page: remove duplicates, check that nothing is cut off, and confirm text is readable.', 'Download the PDF and keep it in Saved for quick access on this device.'],
    tipsTitle: 'Preparing pages for PDF', tips: ['Use the Scanner first when a page is skewed or shadowed; a clean scan makes a cleaner PDF page.', 'Keep related pages in one PDF instead of sending many separate images.', 'Give the downloaded file a clear name on your device so it is easy to find later.', 'Open the finished PDF once to confirm every page is present and in order.'],
    faqs: [['What can I put in a PDF?', 'Photos of documents, scanned pages and image files work well, including forms, notes, receipts and certificates.'], ['Can I change the page order?', 'Yes. Reorder pages before downloading so the final document follows the sequence you choose.'], ['Where is the PDF kept afterwards?', 'It downloads through your browser and also appears under Saved on this device.']],
  },
  passport: {
    eyebrow: 'Passport photo guide', title: 'How to make a passport size photo online',
    intro: 'A passport photo needs a clear face, a plain background and the correct crop. Scanly helps you frame the portrait, edit background of photo to a clean colour, and prepare a passport size photo you can download or print.',
    stepsTitle: 'Prepare your photo in order', steps: ['Start with a recent, front-facing photo where your face is evenly lit and fully visible.', 'Position your head and shoulders inside the guide so the crop leaves balanced space around your face.', 'Choose a plain background colour that suits the requirement you are applying for.', 'Check the preview at full size, then download the single photo or a print sheet.'],
    tipsTitle: 'Getting the portrait right', tips: ['Face the camera directly with a neutral expression and both eyes open.', 'Remove hats and tinted glasses unless they are worn for religious or medical reasons.', 'Stand away from the wall behind you to reduce harsh shadows.', 'Always confirm the size and background colour in the official instructions for your application.'],
    faqs: [['Which background colour should I pick?', 'Requirements differ by country and document type. White is common, but follow the instructions given for your specific application.'], ['Can I use a photo already on my phone?', 'Yes. Upload a clear portrait and adjust the crop and background in the tool.'], ['What should I check before downloading?', 'Look for sharp focus, natural skin tones, no shadows across the face, and enough space above your head.']],
  },
  saved: {
    eyebrow: 'Saved guide', title: 'Finding your scans and PDFs again',
    intro: 'Saved keeps recent scans and PDFs together on this device, so you do not need to hunt through downloads when you need a document again. Open an item to view it, share it, or download another copy.',
    stepsTitle: 'Using Saved', steps: ['Tap Saved in the bottom navigation to see documents stored on this device.', 'Open a scan or PDF to check its pages before sending it anywhere.', 'Download a fresh copy whenever you need the file in another app.', 'Remove items you no longer need to keep the list short and easy to scan.'],
    tipsTitle: 'Keeping documents organised', tips: ['Download important PDFs to your usual files folder as a second copy.', 'Clearing browser data can remove on-device items, so keep copies of anything essential.', 'Check the date on similar documents to pick the latest version.', 'Review Saved after each scanning session while the pages are fresh in mind.'],
    faqs: [['Are saved documents on this device only?', 'Yes. Items under Saved stay in this browser on this device rather than in an account.'], ['What happens if I clear my browser data?', 'On-device items may be removed, which is why downloading important files is recommended.'], ['Can I download a saved item again?', 'Yes. Open the item in Saved and download another copy at any time.']],
  },
};

export function GuideContent({ view }: { view: string }) {
  const guide = GUIDES[view]; const THEMES: Record<string, any> = { home:{wrap:'border-cyan-100 bg-gradient-to-b from-cyan-50 to-white',eyebrow:'text-cyan-700',steps:'mt-3 grid gap-3 sm:grid-cols-2',step:'bg-white ring-1 ring-cyan-100',num:'rounded-full bg-cyan-600',tips:'mt-3 grid gap-2 sm:grid-cols-2',faq:'Questions about Scanly'}, scanner:{wrap:'border-blue-200 bg-blue-50/70',eyebrow:'text-blue-700',steps:'mt-3 grid gap-2',step:'rounded-l-none border-l-4 border-blue-600 bg-white',num:'rounded-lg bg-blue-700',tips:'mt-3 grid gap-2',faq:'Scanning questions'}, pdf:{wrap:'border-rose-200 bg-gradient-to-b from-rose-50 to-white',eyebrow:'text-rose-700',steps:'mt-3 grid gap-3 sm:grid-cols-2',step:'bg-rose-50 ring-1 ring-rose-100',num:'rounded-full bg-rose-600',tips:'mt-3 grid gap-3 sm:grid-cols-2',faq:'PDF questions'}, passport:{wrap:'border-emerald-200 bg-emerald-50/60',eyebrow:'text-emerald-700',steps:'mt-3 grid gap-3 sm:grid-cols-3',step:'bg-white shadow-sm ring-1 ring-emerald-100',num:'rounded-full bg-emerald-600',tips:'mt-3 grid gap-2',faq:'Passport photo questions'}, saved:{wrap:'border-amber-200 bg-amber-50/70',eyebrow:'text-amber-800',steps:'mt-3 grid gap-2 sm:grid-cols-2',step:'bg-white ring-1 ring-amber-200',num:'rounded-md bg-slate-800',tips:'mt-3 grid gap-2 sm:grid-cols-2',faq:'Questions about Saved'} }; const theme = THEMES[view] || THEMES.home;
  if (!guide) return null;
  return (
    <section aria-label={guide.title} className="mx-auto w-full max-w-5xl px-5 pb-10 pt-2 sm:px-8">
      <div className={'rounded-[1.75rem] border p-5 shadow-sm sm:p-8 ' + theme.wrap}>
        <p className={'text-[11px] font-bold uppercase tracking-[0.18em] ' + theme.eyebrow}>{guide.eyebrow}</p>
        <h2 className="mt-2 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">{guide.title}</h2>
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-slate-600">{guide.intro}</p>
        <h3 className="mt-7 text-lg font-bold text-slate-900">{guide.stepsTitle}</h3>
        <ol className={theme.steps}>
          {guide.steps.map((step, i) => (
            <li key={step} className={'flex gap-3 rounded-2xl p-4 ' + theme.step + ' text-[14px] leading-6 text-slate-700">
              <span className={'flex h-7 w-7 shrink-0 items-center justify-center ' + theme.num + ' text-[13px] font-bold text-white">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <h3 className="mt-7 text-lg font-bold text-slate-900">{guide.tipsTitle}</h3>
        <ul className={theme.tips}>
          {guide.tips.map((tip) => (
            <li key={tip} className="flex gap-2 text-[14px] leading-6 text-slate-600"><span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />{tip}</li>
          ))}
        </ul>
        <h3 className="mt-7 text-lg font-bold text-slate-900">{theme.faq}</h3>
        <div className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-100">
          {guide.faqs.map(([q, a]) => (
            <details key={q} className="group px-4 py-3">
              <summary className="cursor-pointer list-none text-[15px] font-semibold text-slate-800">{q}</summary>
              <p className="mt-2 text-[14px] leading-6 text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
