import React, { useRef, useState } from 'react';
import { ArrowLeft, Camera, CheckCircle2, ChevronDown, ChevronUp, Download, FileText, FolderOpen, ImagePlus, Loader2, Play, RotateCw, Trash2, X } from 'lucide-react';
import { downloadBlob, isSupportedImageFile, loadOrientedImage, sanitizeFileName } from '../utils/fileHelpers';
import { buildPdfBlob, saveDocument } from '../utils/savedDocuments'; import PdfMakerBanner3D from './PdfMakerBanner3D';

interface PdfPage { id: string; src: string; label: string; }
interface Props { onBack: () => void; onOpenSaved: () => void; }

const DOWNLOAD_KEY = 'scanly_download_count';

function canvasToPage(canvas: HTMLCanvasElement): string {
  const max = 2200;
  const scale = Math.min(1, max / Math.max(canvas.width, canvas.height));
  if (scale === 1) return canvas.toDataURL('image/jpeg', 0.88);
  const out = document.createElement('canvas');
  out.width = Math.round(canvas.width * scale);
  out.height = Math.round(canvas.height * scale);
  const ctx = out.getContext('2d');
  if (!ctx) return canvas.toDataURL('image/jpeg', 0.88);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(canvas, 0, 0, out.width, out.height);
  return out.toDataURL('image/jpeg', 0.88);
}

async function rotatePage(src: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalHeight;
  canvas.height = img.naturalWidth;
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return canvas.toDataURL('image/jpeg', 0.88);
}

export default function PdfMakerTool({ onBack, onOpenSaved }: Props) {
  const [pages, setPages] = useState<PdfPage[]>([]);
  const [fileName, setFileName] = useState('Scanly-PDF');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [showRewarded, setShowRewarded] = useState(false);
  const [pending, setPending] = useState<{ blob: Blob; name: string } | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const savedIdRef = useRef<string | undefined>(undefined);
  const savedCreatedRef = useRef<number | undefined>(undefined);

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const added: PdfPage[] = [];
      for (const file of Array.from(files)) {
        if (!isSupportedImageFile(file)) continue;
        const loaded = await loadOrientedImage(file, null); const canvas = loaded.canvas;
        added.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, src: canvasToPage(canvas), label: file.name });
      }
      if (!added.length) throw new Error('Choose image files to turn into a PDF.');
      setPages((current) => [...current, ...added]);
      setSaved(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Those images could not be opened. Please try different files.');
    } finally {
      setBusy(false);
    }
  };

  const move = (index: number, direction: -1 | 1) => {
    setPages((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setSaved(false);
  };

  const finishDownload = (blob: Blob, name: string) => {
    downloadBlob(blob, name);
    try {
      const count = Number(localStorage.getItem(DOWNLOAD_KEY) || '0');
      localStorage.setItem(DOWNLOAD_KEY, String(count + 1));
    } catch { /* download still works if storage is unavailable */ }
    setMessage(`${name} is ready. It is ready to send, upload or print.`);
  };

  const createPdf = async () => {
    if (!pages.length || busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    const cleanName = sanitizeFileName(fileName, 'Scanly-PDF');
    const downloadName = `${cleanName}.pdf`;
    try {
      const pageImages = pages.map((page) => page.src);
      const blob = await buildPdfBlob(pageImages);
      try {
        const doc = await saveDocument({ id: savedIdRef.current, createdAt: savedCreatedRef.current, name: cleanName, pages: pageImages, source: 'pdf-maker' });
        savedIdRef.current = doc.id;
        savedCreatedRef.current = doc.createdAt;
        setSaved(true);
      } catch (saveError) {
        setSaved(false);
        setError(saveError instanceof Error ? saveError.message : 'This PDF could not be saved inside Scanly.');
      }
      let count = 0;
      try { count = Number(localStorage.getItem(DOWNLOAD_KEY) || '0'); } catch { count = 0; }
      if (count >= 1) {
        setPending({ blob, name: downloadName });
        setShowRewarded(true);
      } else {
        finishDownload(blob, downloadName);
      }
    } catch {
      setError('The PDF could not be created. Please check the pages and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-5 sm:px-6">
        <button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="overflow-hidden rounded-[2rem] bg-[#06394a] text-white shadow-xl ring-1 ring-teal-900/20"><PdfMakerBanner3D className="block aspect-[40/21] w-full" />
           
            <div className="px-5 py-5 sm:px-7">
            <div>
              <h1 className="text-3xl font-black tracking-tight">PDF Maker</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-teal-50/85">Turn images into one PDF by adding page photos in reading order, turning any sideways page the right way up, and removing duplicates as you go. Give the file a clear name, check the sequence once more, then download a single tidy document that is easy to attach, upload or print.</p>
            </div>
          </div>
        </div>

        {error && <div role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-800 ring-1 ring-red-200">{error}</div>}
        {message && <div className="mt-5 flex gap-3 rounded-2xl bg-emerald-50 p-4 text-sm font-medium text-emerald-900 ring-1 ring-emerald-200"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /><span>{message}</span></div>}

        <section className="mt-6 rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
          <h2 className="text-lg font-extrabold text-slate-900">Add your pages</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">Choose several images at once, or take a photo of each page.</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => uploadRef.current?.click()} className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-violet-300 bg-violet-50 px-3 py-4 text-sm font-bold text-violet-900">
              <ImagePlus className="h-7 w-7" /> Add images
            </button>
            <button type="button" onClick={() => cameraRef.current?.click()} className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm font-bold text-slate-800">
              <Camera className="h-7 w-7" /> Take a photo
            </button>
          </div>
          <input ref={uploadRef} type="file" accept="image/*" multiple aria-label="Add images for PDF" className="mt-4 block w-full rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-violet-700 file:px-4 file:py-2 file:font-bold file:text-white" onChange={(event) => { void addFiles(event.target.files); event.target.value = ''; }} />
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" aria-label="Take a photo for PDF" className="sr-only" onChange={(event) => { void addFiles(event.target.files); event.target.value = ''; }} />
          {busy && <p className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-600"><Loader2 className="h-4 w-4 animate-spin" /> Working on your pages…</p>}
        </section>

        {pages.length > 0 && (
          <section className="mt-6 rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-slate-900">Pages in order</h2>
              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">{pages.length} {pages.length === 1 ? 'page' : 'pages'}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">Use the arrows to move a page earlier or later in the PDF.</p>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {pages.map((page, index) => (
                <article key={page.id} className="overflow-hidden rounded-3xl bg-slate-50 ring-1 ring-slate-200">
                  <div className="relative aspect-[3/4] bg-white">
                    <img src={page.src} alt={`Page ${index + 1}`} className="h-full w-full object-contain" />
                    <span className="absolute left-2 top-2 rounded-full bg-slate-900/85 px-2.5 py-1 text-xs font-bold text-white">{index + 1}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 p-2">
                    <button type="button" aria-label={`Move page ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)} className="rounded-xl bg-white p-2 text-slate-700 ring-1 ring-slate-200 disabled:opacity-35"><ChevronUp className="mx-auto h-4 w-4" /></button>
                    <button type="button" aria-label={`Move page ${index + 1} down`} disabled={index === pages.length - 1} onClick={() => move(index, 1)} className="rounded-xl bg-white p-2 text-slate-700 ring-1 ring-slate-200 disabled:opacity-35"><ChevronDown className="mx-auto h-4 w-4" /></button>
                    <button type="button" aria-label={`Rotate page ${index + 1}`} onClick={() => { void rotatePage(page.src).then((src) => setPages((current) => current.map((item) => item.id === page.id ? { ...item, src } : item))); setSaved(false); }} className="rounded-xl bg-white p-2 text-slate-700 ring-1 ring-slate-200"><RotateCw className="mx-auto h-4 w-4" /></button>
                    <button type="button" aria-label={`Remove page ${index + 1}`} onClick={() => { setPages((current) => current.filter((item) => item.id !== page.id)); setSaved(false); }} className="rounded-xl bg-white p-2 text-red-600 ring-1 ring-slate-200"><Trash2 className="mx-auto h-4 w-4" /></button>
                  </div>
                </article>
              ))}
            </div>
            <label className="mt-6 block text-sm font-bold text-slate-800" htmlFor="pdf-file-name">File name</label>
            <div className="mt-2 flex items-center rounded-2xl bg-slate-50 px-4 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-violet-500">
              <input id="pdf-file-name" value={fileName} onChange={(event) => setFileName(event.target.value)} className="min-w-0 flex-1 bg-transparent py-3.5 font-semibold text-slate-900 outline-none" />
              <span className="text-sm font-semibold text-slate-500">.pdf</span>
            </div>
            <button type="button" disabled={busy} onClick={() => void createPdf()} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 px-5 py-4 text-base font-extrabold text-white shadow-lg shadow-violet-700/20 disabled:opacity-50">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
              Create PDF and download
            </button>
            <p className="mt-3 text-center text-xs leading-5 text-slate-500">Your finished PDF is ready to send, upload or print on this device only. It is not uploaded to a server.</p>
            {saved && <button type="button" onClick={onOpenSaved} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 font-bold text-white"><FolderOpen className="h-5 w-5" /> View My Documents</button>}
          </section>
        )}
      </div>

      {showRewarded && pending && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Rewarded download">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <span className="rounded-2xl bg-violet-100 p-3 text-violet-800"><Play className="h-6 w-6" /></span>
              <button type="button" aria-label="Close" onClick={() => setShowRewarded(false)} className="rounded-full bg-slate-100 p-2 text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900">Your PDF is ready</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Ads are not available right now, so you can continue straight to your download. The file is also saved in My Documents on this device.</p>
            <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">{pending.name} · PDF</p>
            <button type="button" onClick={() => { const item = pending; setShowRewarded(false); setPending(null); finishDownload(item.blob, item.name); }} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 px-5 py-4 font-extrabold text-white"><Download className="h-5 w-5" /> Continue to download</button>
          </div>
        </div>
      )}
    </div>
  );
}
