import { useEffect } from 'react';
type Guide = { eyebrow: string; title: string; intro: string; stepsTitle: string; steps: string[]; tipsTitle: string; tips: string[]; faqs: [string, string][] };
const GUIDES: Record<string, Guide> = {
  home: {
    eyebrow: 'Scanly guide', title: 'One scan app for everyday paperwork',
    intro: 'Scanly brings everyday paperwork together in one calm scan app, so a receipt, a signed form, a set of page photos or a passport size photo can each be finished without hunting through separate tools. Choose the job you have in front of you, follow the short steps on that screen, and check the result before you share or print it. The tools are made to feel familiar from the first tap, whether you scan once a month or several times a week.',
    stepsTitle: 'Choosing the right tool',
    steps: [
      'Use Scanner when a paper page needs straight edges and readable text. It is the right choice for letters, bills, school notes and signed forms, because the crop and contrast tools help the finished page look neat when it is sent to someone else or printed later.',
      'Use PDF Maker when several images belong together as one document. Add the pages in the order they should be read, turn any sideways page the right way up, give the file a clear name, and download a single PDF instead of sending a long trail of separate pictures.',
      'Use Passport Photo when you need a passport size photo with a clean background and the right proportions. You can prepare a passport photo online from a clear portrait, edit background of photo colours where the tool offers them, and check the framing carefully before downloading the finished image.',
    ],
    tipsTitle: 'Before you start',
    tips: [
      'Put the page on a plain, darker surface so its edges stand out clearly. Smooth out folds, keep fingers away from the corners, and leave a small border around the paper so nothing important is trimmed away when the crop is applied.',
      'Bright, even daylight usually gives the clearest result. Avoid harsh shadows across the page and turn off any lamp that reflects on glossy paper, because glare can hide small print and make signatures or stamps difficult to read.',
      'Give each finished file a name you will recognise later, such as the sender, subject or date. A clear filename makes the document easier to find, easier to attach to a message, and less likely to be confused with an older version.',
    ],
    faqs: [
      ['Which Scanly tool should I choose?', 'Start with the result you need. Scanner suits a single paper page that must look straight and readable, PDF Maker suits several images that belong in one file, and Passport Photo suits a portrait that needs a tidy background and passport proportions, while the QR Code Scanner and Barcode Scanner read codes from the camera or from a picture and show the result ready to copy. If you are unsure, scan the page first, look at the preview, and then decide whether it needs more pages added.'],
      ['What makes a scan easy to read?', 'Even light, a flat page and a steady hand make the biggest difference. Keep the whole page inside the frame, avoid shadows falling across the text, and check small print in the preview before downloading. If a line looks faint, retake the picture closer to a window rather than trying to fix a dark image afterwards.'],
      ['Can I make a multi-page document?', 'Yes. Add each page in reading order, then check the sequence before creating the file. You can move pages up or down, rotate a page that came in sideways, and remove a duplicate without starting again. A quick scroll through the order at the end helps you spot a missing page while it is still easy to add.'],
    ],
  },
  scanner: {
    eyebrow: 'Document scanning guide', title: 'How to scan a document clearly',
    intro: 'A good scan starts with a steady, well-lit photo of the page. Place the document flat, keep all four corners in view, and let the scanner find the edges before you adjust the crop by hand. Taking a few seconds over the light and angle at this stage saves retakes later, and the finished page is far easier for the person receiving it to read, print or file.',
    stepsTitle: 'Scan a document in three steps',
    steps: [
      'Place the page flat on a table and smooth out any curls at the corners. A darker background helps the scanner see where the paper ends, while a plain surface keeps the edge detection from being distracted by patterns, table lines or other papers nearby.',
      'Hold the camera directly above the page so the top and bottom edges look parallel. Move close enough that the text fills the frame, wait for the focus to settle, and keep your shadow off the paper before you take the picture.',
      'Check the crop corners and the preview before you finish. Drag a corner if part of the page has been cut off, straighten a tilted scan, and zoom in on the smallest print to be sure names, dates and amounts are still clear.',
    ],
    tipsTitle: 'Tips for a sharper scan',
    tips: [
      'Daylight from a window gives soft, even light across the page. If the room is dim, use two lamps from opposite sides rather than one bright light overhead, which can leave a hard shadow and a bright patch in the middle of the text.',
      'Keep the page still and your hands steady for a moment after tapping capture. A slight movement is enough to soften small print, so brace your elbows on the table and check the preview closely before moving on to the next page.',
      'For receipts and narrow slips, move closer instead of cropping a distant photo. Filling the frame with the paper gives the scanner more detail to work with, so totals, dates and reference numbers stay readable in the finished file.',
    ],
    faqs: [
      ['What if the edges are detected wrongly?', 'Drag each crop corner to the true corner of the page and check the preview again. A plain, darker background usually helps the scanner separate paper from table, and flattening curled corners makes the outline easier to follow. If one edge keeps jumping to a table line, move the page and take the picture again.'],
      ['Why does my scan look dark or grey?', 'The light in the room is usually the reason. Move nearer to a window, turn the page so no shadow falls across it, and avoid a single overhead lamp that leaves the edges dull. The contrast tools can lift a slightly grey page, but a brighter original photo will always give a cleaner result.'],
      ['Can I scan several pages together?', 'Yes, you can add page after page and keep them in reading order. Scan the pages in sequence, check each preview as you go, and reorder or remove a page if one comes out blurred. Building the document in one sitting keeps related pages together and makes the final file easier to name and send.'],
    ],
  },
  pdf: {
    eyebrow: 'PDF Maker guide', title: 'How PDF Maker works',
    intro: 'PDF Maker is for the moments when several images need to travel together as one tidy document. Add scans, photos of pages or screenshots, arrange them in the order they should be read, and name the file clearly before downloading. One PDF is easier to attach, print and file than a handful of loose images, and the person receiving it can read from the first page to the last without guessing the order.',
    stepsTitle: 'Make a PDF step by step',
    steps: [
      'Add your images or take a photo of each page, starting with the first page of the document. Adding pages in reading order from the beginning saves rearranging later, although you can still move any page up or down before the PDF is created.',
      'Look through the page list and turn any sideways image the right way up. Remove duplicates, retake a blurred page while the paper is still in front of you, and check that no page from a different document has slipped into the set.',
      'Give the PDF a clear filename that says what it contains, then create and download it. A name with the subject and date, such as a bill or application form, makes the file easy to recognise when you attach it to a message or print it.',
    ],
    tipsTitle: 'Preparing pages for PDF',
    tips: [
      'Crop each page before adding it so the PDF does not carry wide borders of table or wall. A close, straight crop keeps the text larger on the page and makes the finished document look deliberate rather than like a quick snapshot.',
      'Keep pages from the same document together and finish one PDF at a time. Mixing two sets of pages is the most common cause of a missing or repeated page, so a final scroll through the order is well worth the few seconds it takes.',
      'Check the smallest print on the last page as carefully as the first. Totals, signatures and reference numbers often sit at the foot of a document, and confirming they are readable before downloading saves you from rebuilding the file later.',
    ],
    faqs: [
      ['What can I put in a PDF?', 'Photos of pages, scanned documents, receipts, certificates and screenshots can all sit in the same PDF. Add them in the order they should be read, rotate anything sideways, and remove a page if it does not belong. Clear, well-lit images give the sharpest result, especially where small print needs to stay readable.'],
      ['Can I change the page order?', 'Yes. Move any page up or down until the document reads in the right sequence, and check the list once more before creating the PDF. This is handy when pages were photographed out of order or when a covering page needs to move to the front of the set.'],
      ['What filename should I use?', 'Choose a short name that describes the contents, such as the document type, who it is for, or the date. Clear names help the person receiving the PDF file it correctly, and they help you tell this version apart from an earlier one when you look back through your downloads.'],
    ],
  },
  passport: {
    eyebrow: 'Passport photo guide', title: 'Ready to send and print',
    intro: 'A passport size photo needs a clear face, even light and a plain background, and Scanly helps you prepare that passport photo online from a portrait you already have. You can edit background of photo colours to a clean, even shade, adjust the framing so the head and shoulders sit correctly, and download a print-ready image. Take a moment to check the preview against the photo rules for your application before you send it.',
    stepsTitle: 'Prepare your passport photo',
    steps: [
      'Choose a recent portrait taken facing the camera, with your face fully visible and a natural expression. Hair should not cover the eyes, glasses should not hide them behind glare, and the picture should be sharp enough that facial features are clear at passport size.',
      'Select the background colour your application asks for and check the edges around hair and shoulders. A clean, even background helps the portrait stand out, and a quick look at the outline will show whether any part of the original room is still visible.',
      'Adjust the framing so the head is centred with the right amount of space above it. Compare the preview with the size and head-height guidance for your document, then download the finished passport size photo ready to upload, send or print.',
    ],
    tipsTitle: 'Getting the portrait right',
    tips: [
      'Stand facing a window so soft daylight falls evenly across your face. Avoid a bright light behind you, which darkens the face, and avoid harsh overhead light, which leaves shadows under the eyes and chin in the finished photo.',
      'Wear plain clothing that contrasts with the background colour you choose. Busy patterns can distract from the face, and a top the same colour as the background can make the shoulders blend into it, which looks untidy at small sizes.',
      'Keep the camera at eye level and look straight into the lens. A photo taken from above or below changes the proportions of the face, while a level portrait with a neutral expression matches what passport and identity applications usually expect.',
    ],
    faqs: [
      ['Which background colour should I pick?', 'Follow the guidance for the document you are applying for, because requirements differ between countries and application types. White and light grey are common choices, but the official instructions always come first. Once you have chosen, check the edges of the portrait to be sure the background looks even all the way around.'],
      ['Can I use a photo I already have?', 'Yes, a clear recent portrait can work well if you are facing the camera and the light is even. The face should be sharp, unobstructed and large enough in the frame to crop to passport proportions without becoming blurry. If the original is dark, tilted or taken from a distance, a fresh portrait will give a better result.'],
      ['How do I check the size and framing?', 'Compare the preview with the size and head-height rules in your application guidance before downloading. The head should be centred, neither too small nor filling the whole frame, with a little space above it. Checking at this stage is far easier than discovering a framing problem after the photo has been submitted.'],
    ],
  },
  saved: {
    eyebrow: 'Saved guide', title: 'Finding your finished files',
    intro: 'Saved gathers the scans, PDFs and passport photos you have finished, so related work is easy to pick up again. Open a file to check it, download another copy when you need to send it somewhere new, or clear out older versions you no longer need. Keeping filenames clear and removing duplicates as you go makes the list quick to scan, even after several weeks of paperwork.',
    stepsTitle: 'Using Saved well',
    steps: [
      'Open Saved from the menu at the top of the screen whenever you need a finished scan, PDF or passport photo. Look for the filename and date first, then open the file to confirm it is the version you meant to send before you share it.',
      'Download a fresh copy whenever a document needs to go to a new place, such as an application, an email or a printer. Checking the preview first takes only a moment and confirms every page is present and readable in the right order.',
      'Remove files you no longer need, especially older drafts and duplicates. A shorter, well-named list is easier to search, and clearing finished paperwork regularly means the documents that matter stand out when you come back to them later.',
    ],
    tipsTitle: 'Keeping Saved tidy',
    tips: [
      'Name files by subject and date so similar documents are easy to tell apart. A bill, a signed form and a certificate from the same month can look alike in a list, and a clear name saves opening each one to check.',
      'After downloading a file for an important application, open it once to confirm the pages are complete. Checking the first and last page, plus any page with a signature or total, catches most problems while they are still simple to fix.',
      'Clear out test scans and blurred retakes as soon as the good version is finished. Keeping only the final copy avoids sending the wrong file by mistake and keeps Saved feeling like a tidy folder rather than a drawer of drafts.',
    ],
    faqs: [
      ['How do I find a finished file?', 'Open Saved from the menu at the top of the screen and look through the list by filename and date. Clear names make this much quicker, so it is worth naming each scan or PDF for its subject when you create it. Open the file to check the pages before you download or share it again.'],
      ['Can I download a file again?', 'Yes. Open the file in Saved, check the preview to be sure it is the right version, and download another copy for your message, application or printer. This is useful when the same document is needed in more than one place, or when an earlier download has been mislaid.'],
      ['How do I remove a file I no longer need?', 'Use the remove option for that file in Saved, and take a moment to confirm you have chosen the right one before deleting it. Clearing duplicates and old drafts regularly keeps the list short, and it reduces the chance of sending an outdated version by mistake.'],
    ],
  },
};
const FAQ_GROUPS: { id: string; title: string; view: string }[] = [
  { id: 'scanly', title: 'Questions about Scanly', view: 'home' },
  { id: 'scanning', title: 'Scanning questions', view: 'scanner' },
  { id: 'pdf', title: 'PDF questions', view: 'pdf' },
  { id: 'passport', title: 'Passport photo questions', view: 'passport' },
  { id: 'saved', title: 'Questions about Saved', view: 'saved' },
];
export function GuideContent({ view }: { view: string }) {
  const guide = GUIDES[view] || GUIDES.home;
  return (
    <section className="mx-auto w-full max-w-3xl px-4 pb-10 pt-2">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">{guide.eyebrow}</p>
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{guide.title}</h2>
      <p className="mt-3 text-[15px] leading-7 text-slate-600">{guide.intro}</p>
      <h3 className="mt-8 text-lg font-bold text-slate-900">{guide.stepsTitle}</h3>
      <ol className="mt-4 space-y-3">
        {guide.steps.map((step, index) => (
          <li key={step} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[13px] font-bold text-white">{index + 1}</span>
            <p className="text-[14px] leading-6 text-slate-600">{step}</p>
          </li>
        ))}
      </ol>
      <h3 className="mt-8 text-lg font-bold text-slate-900">{guide.tipsTitle}</h3>
      <ul className="mt-4 space-y-3">
        {guide.tips.map((tip) => (
          <li key={tip} className="rounded-2xl bg-emerald-50 p-4 text-[14px] leading-6 text-slate-700">{tip}</li>
        ))}
      </ul>
    </section>
  );
}
export function ScanlyGuidePage() {
  useEffect(() => {
    const id = window.location.hash.replace('#', '');
    if (id) {
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, []);
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-12 pt-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">Questions and answers</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Scanly Guide</h1>
      <p className="mt-3 text-[15px] leading-7 text-slate-600">Everything worth knowing about scanning documents, building a tidy PDF, preparing a passport size photo and finding finished files in Saved is gathered here in one place. Choose a group below, open the question that matches what you are doing, and follow the guidance at your own pace. Each answer is written for the moment you are in the middle of a job, so you can get back to your paperwork quickly.</p>
      {FAQ_GROUPS.map((group) => {
        const guide = GUIDES[group.view];
        return (
          <section key={group.id} id={group.id} className="mt-10 scroll-mt-24">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">{group.title}</h2>
            <div className="mt-4 space-y-3">
              {guide.faqs.map(([question, answer]) => (
                <details key={question} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <summary className="cursor-pointer text-[15px] font-bold text-slate-800">{question}</summary>
                  <p className="mt-3 text-[14px] leading-6 text-slate-600">{answer}</p>
                </details>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
