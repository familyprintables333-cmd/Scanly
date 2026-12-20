import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Camera, Check, ChevronLeft, Download, Maximize2, Printer, RotateCcw, Upload, X, ZoomIn, ZoomOut } from 'lucide-react'; import { segmentWithModNet, buildCleanComposite } from './passportMatting'; import { ASSETS } from '../constants/assets';

type SizeSpec = { id: string; label: string; w: number; h: number; note?: string };
const SIZES: SizeSpec[] = [
  { id: 'standard', label: 'Standard 35 × 45 mm — Pakistan, India, UK, EU/Schengen, Australia, Japan', w: 35, h: 45 },
  { id: 'usa', label: 'USA 51 × 51 mm (2 × 2 in)', w: 51, h: 51, note: '2 × 2 in' },
  { id: 'china', label: 'China 33 × 48 mm', w: 33, h: 48 },
  { id: 'canada', label: 'Canada 50 × 70 mm', w: 50, h: 70 },
  { id: 'uae', label: 'UAE 43 × 55 mm', w: 43, h: 55 },
];
const COLORS = [
  { id: 'white', label: 'White', value: '#ffffff' },
  { id: 'light-blue', label: 'Light Blue', value: '#dbeafe' },
  { id: 'blue', label: 'Blue', value: '#2563eb' },
  { id: 'dark-blue', label: 'Dark Blue', value: '#1e3a8a' },
  { id: 'light-grey', label: 'Light Grey', value: '#e5e7eb' },
  { id: 'grey', label: 'Grey', value: '#9ca3af' },
  { id: 'red', label: 'Red', value: '#dc2626' },
  { id: 'original', label: 'Original', value: 'original' },
];
const mmPx = (mm: number) => Math.round((mm / 25.4) * 300);
function makeCanvas(w: number, h: number) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
async function fileToCanvas(file: File): Promise<HTMLCanvasElement> {
  let blob: Blob = file;
  if (/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) {
    const mod: any = await import('heic2any');
    const out = await mod.default({ blob: file, toType: 'image/jpeg', quality: 0.98 });
    blob = Array.isArray(out) ? out[0] : out;
  }
  try {
    const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    const c = makeCanvas(bmp.width, bmp.height); c.getContext('2d')!.drawImage(bmp, 0, 0); bmp.close(); return c;
  } catch {
    const url = URL.createObjectURL(blob);
    try { const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; }); const c = makeCanvas(img.naturalWidth, img.naturalHeight); c.getContext('2d')!.drawImage(img, 0, 0); return c; } finally { URL.revokeObjectURL(url); }
  }
}
let segPromise: Promise<any> | null = null;
function loadSegmenter(): Promise<any> {
  if (segPromise) return segPromise;
  segPromise = new Promise((resolve, reject) => {
    const base = 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/';
    const start = () => { try { const Seg = (window as any).SelfieSegmentation; const s = new Seg({ locateFile: (f: string) => base + f }); s.setOptions({ modelSelection: 0 }); resolve(s); } catch (e) { reject(e); } };
    if ((window as any).SelfieSegmentation) { start(); return; }
    const script = document.createElement('script'); script.src = base + 'selfie_segmentation.js'; script.crossOrigin = 'anonymous'; script.onload = start; script.onerror = () => reject(new Error('load failed')); document.head.appendChild(script);
  });
  return segPromise;
}
async function segmentPerson(source: HTMLCanvasElement, onProgress?: (msg: string) => void): Promise<HTMLCanvasElement> { try { const r = await segmentWithModNet(source, onProgress); (window as any).__scanlyMattingModel = r.model; return r.mask; } catch { (window as any).__scanlyMattingModel = 'MediaPipe fallback'; onProgress?.('Clean-edge model unavailable, using fallback…'); return segmentPersonFallback(source); } } async function segmentPersonFallback(source: HTMLCanvasElement): Promise<HTMLCanvasElement> {
  const seg = await loadSegmenter();
  const scale = Math.min(1, 1600 / Math.max(source.width, source.height));
  const input = makeCanvas(source.width * scale, source.height * scale);
  const ictx = input.getContext('2d')!; ictx.imageSmoothingEnabled = true; ictx.imageSmoothingQuality = 'high'; ictx.drawImage(source, 0, 0, input.width, input.height);
  const mask = await new Promise<HTMLCanvasElement>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('timeout')), 30000);
    seg.onResults((r: any) => { window.clearTimeout(timer); const m = makeCanvas(input.width, input.height); m.getContext('2d')!.drawImage(r.segmentationMask, 0, 0, m.width, m.height); resolve(m); });
    seg.send({ image: input }).catch((e: any) => { window.clearTimeout(timer); reject(e); });
  });
  const ctx = mask.getContext('2d')!; const data = ctx.getImageData(0, 0, mask.width, mask.height); let person = 0;
  for (let i = 0; i < data.data.length; i += 4) { if (data.data[i] > 128) person++; }
  const ratio = person / (mask.width * mask.height);
  if (ratio < 0.04 || ratio > 0.93) throw new Error('no clear person');
  return mask;
}
function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isIOS) { window.open(url, '_blank'); window.setTimeout(() => URL.revokeObjectURL(url), 60000); return; }
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function PassportPhotoTool({ onBackHome }: { onBackHome: () => void }) {
  const [sizeId, setSizeId] = useState('standard');
  const [colorId, setColorId] = useState('white');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  const [zoom, setZoom] = useState(1);
  const [edge, setEdge] = useState(55); const [brightness, setBrightness] = useState(0); const [enhance, setEnhance] = useState(false); const [modelUsed, setModelUsed] = useState('');
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [showSheet, setShowSheet] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false); const [tick, setTick] = useState(0); const [showRewarded, setShowRewarded] = useState(false);   const [zoomPreview, setZoomPreview] = useState<string | null>(null);   const [previewScale, setPreviewScale] = useState(1); const [rewardedMsg, setRewardedMsg] = useState(''); const pendingRef = useRef<(() => void) | null>(null);
  const sourceRef = useRef<HTMLCanvasElement | null>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const compositeRef = useRef<HTMLCanvasElement | null>(null);
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const sheetRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null); const pointersRef = useRef(new Map<number, { x: number; y: number }>()); const pinchRef = useRef<{ dist: number; zoom: number; offset: { x: number; y: number }; mid: { x: number; y: number } } | null>(null);
  const size = SIZES.find((s) => s.id === sizeId) || SIZES[0];
  const color = COLORS.find((c) => c.id === colorId) || COLORS[0];

  function buildComposite() { const src = sourceRef.current; if (!src) return; compositeRef.current = buildCleanComposite(src, maskRef.current, color.value, edge, brightness, enhance); } function buildCompositeLegacy() {
    const src = sourceRef.current; if (!src) return;
    if (color.value === 'original' || !maskRef.current) { const c = makeCanvas(src.width, src.height); c.getContext('2d')!.drawImage(src, 0, 0); compositeRef.current = c; return; }
    const mask = maskRef.current; const mctx = mask.getContext('2d')!;
    const img = mctx.getImageData(0, 0, mask.width, mask.height);
    const alpha = makeCanvas(mask.width, mask.height); const actx = alpha.getContext('2d')!; const out = actx.createImageData(mask.width, mask.height);
    const threshold = 0.48 + (edge / 100) * 0.26;
    for (let i = 0; i < img.data.length; i += 4) { const v = img.data[i] / 255; const a = Math.max(0, Math.min(1, (v - (threshold - (0.44 - (edge / 100) * 0.16) / 2)) / (0.44 - (edge / 100) * 0.16))); out.data[i] = 255; out.data[i + 1] = 255; out.data[i + 2] = 255; out.data[i + 3] = Math.round(a * a * (3 - 2 * a) * 255); }
    actx.putImageData(out, 0, 0); const erodePx = edge < 35 ? 0 : Math.max(1, Math.round(mask.width / 1000)); if (erodePx > 0) { actx.globalCompositeOperation = 'destination-in'; for (const [dx, dy] of [[erodePx, 0], [-erodePx, 0], [0, erodePx], [0, -erodePx]] as const) actx.drawImage(alpha, dx, dy); actx.globalCompositeOperation = 'source-over'; }
    const person = makeCanvas(src.width, src.height); const pctx = person.getContext('2d')!;
    pctx.imageSmoothingEnabled = true; pctx.imageSmoothingQuality = 'high';
    pctx.drawImage(src, 0, 0); pctx.globalCompositeOperation = 'destination-in'; pctx.filter = `blur(${Math.max(1, Math.round(src.width / 1100))}px)`; pctx.drawImage(alpha, 0, 0, src.width, src.height);
    { const sample = makeCanvas(mask.width, mask.height); const sctx = sample.getContext('2d')!; sctx.drawImage(src, 0, 0, mask.width, mask.height); const sd = sctx.getImageData(0, 0, mask.width, mask.height).data; let bgR = 0, bgG = 0, bgB = 0, bgN = 0; for (let i = 0; i < sd.length; i += 68) { if (img.data[i] < 13) { bgR += sd[i]; bgG += sd[i + 1]; bgB += sd[i + 2]; bgN++; } } if (bgN > 40) { bgR /= bgN; bgG /= bgN; bgB /= bgN; pctx.filter = 'none'; const pd = pctx.getImageData(0, 0, src.width, src.height); const d = pd.data; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; if (a > 20 && a < 245) { const af = a / 255; const keep = 1 - af; d[i] += (Math.min(255, Math.max(0, (d[i] - keep * bgR) / af)) - d[i]) * 0.85; d[i + 1] += (Math.min(255, Math.max(0, (d[i + 1] - keep * bgG) / af)) - d[i + 1]) * 0.85; d[i + 2] += (Math.min(255, Math.max(0, (d[i + 2] - keep * bgB) / af)) - d[i + 2]) * 0.85; } } pctx.putImageData(pd, 0, 0); } } const result = makeCanvas(src.width, src.height); const rctx = result.getContext('2d')!;
    rctx.fillStyle = color.value; rctx.fillRect(0, 0, result.width, result.height); rctx.drawImage(person, 0, 0);
    compositeRef.current = result;
  }
  function cropDims(z: number, spec: SizeSpec = size) { const src = sourceRef.current; if (!src) return { w: 1, h: 1 }; const aspect = spec.w / spec.h; let w = src.width; let h = src.width / aspect; if (h > src.height) { h = src.height; w = src.height * aspect; } return { w: w / z, h: h / z }; } function clampOffset(o: { x: number; y: number }, z: number, spec: SizeSpec = size) { const src = sourceRef.current; if (!src) return o; const d = cropDims(z, spec); const mx = Math.max(0, (src.width - d.w) / (2 * src.width)); const my = Math.max(0, (src.height - d.h) / (2 * src.height)); return { x: Math.max(-mx, Math.min(mx, o.x)), y: Math.max(-my, Math.min(my, o.y)) }; } function zoomAtCenter(next: number) { const z = Math.max(1, Math.min(5, next)); setZoom(z); setOffset((o) => clampOffset(o, z)); } function onPreviewPointerDown(e: ReactPointerEvent<HTMLCanvasElement>) { e.currentTarget.setPointerCapture(e.pointerId); pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pointersRef.current.size >= 2) { pinchRef.current = null; dragRef.current = null; } else { dragRef.current = { x: e.clientX, y: e.clientY }; } } function onPreviewPointerMove(e: ReactPointerEvent<HTMLCanvasElement>) { if (!pointersRef.current.has(e.pointerId)) return; pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); const src = sourceRef.current; if (!src) return; const rect = e.currentTarget.getBoundingClientRect(); const pts = Array.from(pointersRef.current.values()); if (pts.length >= 2) { const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y); const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 }; if (!pinchRef.current) { pinchRef.current = { dist: Math.max(1, dist), zoom, offset, mid }; return; } const start = pinchRef.current; const z = Math.max(1, Math.min(5, start.zoom * (dist / start.dist))); const d0 = cropDims(start.zoom); const d1 = cropDims(z); const px = (start.mid.x - rect.left) / rect.width; const py = (start.mid.y - rect.top) / rect.height; const qx = (mid.x - rect.left) / rect.width; const qy = (mid.y - rect.top) / rect.height; const pointX = 0.5 + start.offset.x + (px - 0.5) * (d0.w / src.width); const pointY = 0.5 + start.offset.y + (py - 0.5) * (d0.h / src.height); setZoom(z); setOffset(clampOffset({ x: pointX - (qx - 0.5) * (d1.w / src.width) - 0.5, y: pointY - (qy - 0.5) * (d1.h / src.height) - 0.5 }, z)); return; } if (!dragRef.current) { dragRef.current = { x: e.clientX, y: e.clientY }; return; } const dx = e.clientX - dragRef.current.x; const dy = e.clientY - dragRef.current.y; dragRef.current = { x: e.clientX, y: e.clientY }; const d = cropDims(zoom); setOffset((o) => clampOffset({ x: o.x - (dx / rect.width) * (d.w / src.width), y: o.y - (dy / rect.height) * (d.h / src.height) }, zoom)); } function onPreviewPointerEnd(e: ReactPointerEvent<HTMLCanvasElement>) { pointersRef.current.delete(e.pointerId); pinchRef.current = null; const rest = Array.from(pointersRef.current.values()); dragRef.current = rest.length === 1 ? { x: rest[0].x, y: rest[0].y } : null; } function cropRect() {
    const src = sourceRef.current!;
    const { w: cw, h: ch } = cropDims(zoom);
    // centred crop; zoom is applied inside cropDims
    // centre stays fixed while zooming
    const cx = Math.max(cw / 2, Math.min(src.width - cw / 2, src.width / 2 + offset.x * src.width));
    const cy = Math.max(ch / 2, Math.min(src.height - ch / 2, src.height / 2 + offset.y * src.height));
    return { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch };
  }
  function drawPhoto(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const comp = compositeRef.current; if (!comp) return; const r = cropRect();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(comp, r.x, r.y, r.w, r.h, 0, 0, w, h);
  }
  function singleCanvas() {
    const r = cropRect(); const w = Math.min(3000, Math.max(mmPx(size.w), Math.round(r.w))); const h = Math.round((w * size.h) / size.w);
    const c = makeCanvas(w, h); drawPhoto(c.getContext('2d')!, w, h); return c;
  }
  function sheetCanvas(scale = 1) {
    const W = Math.round(3508 * scale); const H = Math.round(2480 * scale);
    const c = makeCanvas(W, H); const ctx = c.getContext('2d')!; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    const pw = mmPx(size.w) * scale; const ph = mmPx(size.h) * scale;
    const gapX = (W - pw * 4) / 5; const gapY = (H - ph * 2) / 3;
    const photo = makeCanvas(mmPx(size.w), mmPx(size.h)); drawPhoto(photo.getContext('2d')!, photo.width, photo.height);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) {
      const x = gapX + col * (pw + gapX); const y = gapY + row * (ph + gapY);
      ctx.drawImage(photo, x, y, pw, ph); ctx.strokeStyle = '#d1d5db'; ctx.lineWidth = Math.max(1, 2 * scale); ctx.strokeRect(x, y, pw, ph);
    }
    return c;
  }
  useEffect(() => {
    if (!hasPhoto) return; buildComposite();
    const prev = previewRef.current; if (prev) { prev.width = mmPx(size.w) * 2; prev.height = mmPx(size.h) * 2; drawPhoto(prev.getContext('2d')!, prev.width, prev.height); }
    if (showSheet && sheetRef.current) { const s = sheetCanvas(0.5); sheetRef.current.width = s.width; sheetRef.current.height = s.height; sheetRef.current.getContext('2d')!.drawImage(s, 0, 0); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPhoto, colorId, edge, brightness, enhance, zoom, offset, sizeId, showSheet, tick]);

  useEffect(() => { if (!zoomPreview) return; const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setZoomPreview(null); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [zoomPreview]); async function acceptCanvas(canvas: HTMLCanvasElement) {
    sourceRef.current = canvas; maskRef.current = null; compositeRef.current = canvas;
    setZoom(1); setOffset({ x: 0, y: 0 }); setHasPhoto(true); setNotice(''); setBusy('Preparing your photograph and refining the background edges…');
    try { maskRef.current = await segmentPerson(canvas, setBusy); setModelUsed((window as any).__scanlyMattingModel || ''); setColorId('white'); setNotice('Your photograph is ready. Choose a background colour below, drag the picture to align your face and shoulders, and enlarge the preview to inspect it before downloading.'); }
    catch { maskRef.current = null; setColorId('original'); setNotice('We could not clean the background cleanly, so your original photo is shown unchanged. Try a photo with your face and shoulders clearly visible.'); }
    finally { setBusy(''); setTick((t) => t + 1); }
  }
  async function onFile(file: File | undefined) { if (!file) return; setBusy('Opening your photo at full quality…'); try { await acceptCanvas(await fileToCanvas(file)); } catch { setBusy(''); setNotice('That photo could not be opened. Please try a JPG, PNG or HEIC photo.'); } }
  async function openCamera() {
    setCameraOpen(true);
    try { const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false }); streamRef.current = stream; if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); } }
    catch { setNotice('Camera access was not allowed. You can upload a photo instead.'); setCameraOpen(false); }
  }
  function closeCamera() { streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; setCameraOpen(false); }
  async function capture() { const v = videoRef.current; if (!v || !v.videoWidth) return; const c = makeCanvas(v.videoWidth, v.videoHeight); const ctx = c.getContext('2d')!; ctx.translate(c.width, 0); ctx.scale(-1, 1); ctx.drawImage(v, 0, 0); closeCamera(); await acceptCanvas(c); }
  function openZoomPreview() { const c = previewRef.current; if (!c) return; setPreviewScale(1); setZoomPreview(c.toDataURL('image/png')); } function requestDownload(fn: () => void) { const n = Number(localStorage.getItem('scanly-download-count') || '0'); if (n >= 1) { pendingRef.current = fn; setRewardedMsg(''); setShowRewarded(true); return; } localStorage.setItem('scanly-download-count', String(n + 1)); fn(); } function downloadSingle() { singleCanvas().toBlob((b) => { if (b) saveBlob(b, `scanly-passport-photo-${size.w}x${size.h}mm.jpg`); }, 'image/jpeg', 0.96); }
  function downloadSheetJpg() { sheetCanvas(1).toBlob((b) => { if (b) saveBlob(b, 'scanly-passport-photo-a4-sheet.jpg'); }, 'image/jpeg', 0.96); }
  async function downloadSheetPdf() { const { jsPDF } = await import('jspdf'); const img = sheetCanvas(1).toDataURL('image/jpeg', 0.96); const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' }); pdf.addImage(img, 'JPEG', 0, 0, 297, 210); saveBlob(pdf.output('blob'), 'scanly-passport-photo-a4-sheet.pdf'); }
  const sheetLabel = `8 copies · ${size.w} × ${size.h} mm${size.note ? ` (${size.note})` : ''} · Landscape A4`;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-40 pt-6 sm:px-6">
      <button onClick={onBackHome} className="mb-4 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200"><ChevronLeft className="h-4 w-4" /> Home</button>
      <section aria-label="Passport photo maker introduction" className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-[#0e4d7a] px-6 py-9 text-left shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:px-10 sm:py-12"><div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-sky-400/25 blur-3xl" /><div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-cyan-300/15 blur-3xl" /><div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" /><div className="relative"><div className="flex items-start justify-between gap-4"><p className="inline-flex max-w-[calc(100%-4.5rem)] items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-cyan-100 backdrop-blur sm:text-xs"><span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-emerald-300 shadow-[0_0_0_4px_rgba(110,231,183,0.18)]" /> Passport Photo Maker · Works in Your Browser</p><img src={ASSETS.scanlyLogo} alt="Scanly scan app logo for making a passport size photo online and scanning documents to PDF" loading="eager" decoding="async" className="h-14 w-14 shrink-0 rounded-2xl object-contain shadow-xl shadow-black/30 ring-1 ring-white/25 sm:h-16 sm:w-16" /></div><h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl">Create a <span className="bg-gradient-to-r from-cyan-200 via-sky-300 to-emerald-200 bg-clip-text text-transparent">Passport Size Photo</span> Online</h1>
      <p className="mt-5 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg sm:leading-9">Prepare a professional passport photo online from an ordinary portrait in a few guided steps. Choose the correct country dimensions, edit background of photo to a clean white, blue, red or grey backdrop, refine the framing, and download a sharp, print-ready file. Scanly is also a document scanner app, so you can scan to PDF with a free PDF scanner in the same browser workspace.</p>
      <ul className="mt-6 flex flex-wrap gap-2 text-xs font-bold text-white sm:text-sm"><li className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur">✓ No account</li><li className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur">✓ No installation</li><li className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur">✓ No watermark</li><li className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur">✓ Processed on your device</li></ul>
      <ol className="mt-8 grid grid-cols-3 gap-2.5 text-center sm:gap-3"><li className="rounded-2xl border border-white/15 bg-white/10 px-2 py-4 backdrop-blur"><span className="block text-lg font-extrabold text-cyan-200">1</span><span className="mt-1 block text-xs font-extrabold uppercase tracking-wide text-white sm:text-sm">Upload</span><span className="mt-1 hidden text-xs leading-5 text-slate-300 sm:block">Add your portrait</span></li><li className="rounded-2xl border border-white/15 bg-white/10 px-2 py-4 backdrop-blur"><span className="block text-lg font-extrabold text-cyan-200">2</span><span className="mt-1 block text-xs font-extrabold uppercase tracking-wide text-white sm:text-sm">Adjust</span><span className="mt-1 hidden text-xs leading-5 text-slate-300 sm:block">Size and background</span></li><li className="rounded-2xl border border-white/15 bg-white/10 px-2 py-4 backdrop-blur"><span className="block text-lg font-extrabold text-cyan-200">3</span><span className="mt-1 block text-xs font-extrabold uppercase tracking-wide text-white sm:text-sm">Download</span><span className="mt-1 hidden text-xs leading-5 text-slate-300 sm:block">Print-ready file</span></li></ol></div></section>
      <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-sky-800 p-6 shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:p-8"><p className="text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-200">Passport Photo Online</p>
        <h2 className="text-xl font-bold text-slate-900">Upload your photo</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">For the cleanest result, use a recent front-facing portrait with your face, hair and shoulders clearly visible and evenly lit. JPG, PNG and HEIC photographs are supported, including pictures taken on an iPhone.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 font-bold text-white shadow-sm"><Upload className="h-5 w-5" /> Upload Photo</button>
          <button onClick={openCamera} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 font-bold text-white shadow-sm"><Camera className="h-5 w-5" /> Take a Selfie</button>
          <input ref={fileRef} type="file" accept="image/*,.heic,.heif" aria-label="Upload passport photo" className="block w-full max-w-sm rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-bold file:text-white" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        {busy && <p className="mt-4 rounded-2xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800">{busy}</p>}
        {notice && <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900">{notice}</p>}
      </section>
      {hasPhoto && (
        <>
          <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-sky-800 p-6 shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:p-8"><p className="text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-200">Passport Photo Online</p>
            <h2 className="text-xl font-bold text-slate-900">Adjust your photo</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">Drag the photograph to centre the face. Pinch with two fingers, tap + / −, or use the Zoom slider — zoom stays anchored, so the picture will not jump to the side.</p>
            <div className="relative mx-auto mt-5 w-full max-w-[360px]">
              <canvas ref={previewRef} aria-label="Passport photo preview" className="block h-auto w-full cursor-move touch-none rounded-xl shadow-md ring-1 ring-slate-300" style={{ aspectRatio: `${size.w} / ${size.h}` }}
                onPointerDown={onPreviewPointerDown}
                onPointerMove={onPreviewPointerMove}
                onPointerUp={onPreviewPointerEnd} onPointerCancel={onPreviewPointerEnd} /><button type="button" onClick={openZoomPreview} aria-label="Enlarge preview" className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-2 text-xs font-bold text-white shadow-lg backdrop-blur transition hover:bg-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"><Maximize2 className="h-4 w-4" /> Enlarge</button>
            </div>
            <button type="button" onClick={openZoomPreview} className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"><ZoomIn className="h-4 w-4" /> Enlarge preview</button><p className="mt-2 text-center text-xs font-medium text-slate-500">Enlarge the preview to see clearly how your picture is set before downloading.</p><div className="mx-auto mt-5 grid max-w-xl gap-4">
              <div className="text-sm font-semibold text-slate-700"><span>Zoom · {Math.round(zoom * 100)}%</span><span className="float-right flex gap-2"><button type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => zoomAtCenter(zoom - 0.1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-sky-300 disabled:opacity-40"><ZoomOut className="h-4 w-4" /></button><button type="button" aria-label="Zoom in" disabled={zoom >= 5} onClick={() => zoomAtCenter(zoom + 0.1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-sky-300 disabled:opacity-40"><ZoomIn className="h-4 w-4" /></button></span><input aria-label="Zoom" type="range" min="1" max="5" step="0.01" value={zoom} onChange={(e) => zoomAtCenter(Number(e.target.value))} className="mt-2 w-full accent-sky-600" /></div>
              <label className="text-sm font-semibold text-slate-700">Edge Refinement <input aria-label="Edge Refinement" type="range" min="0" max="100" step="1" value={edge} onChange={(e) => setEdge(Number(e.target.value))} className="mt-1 w-full" /></label>
              <button onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }); }} className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700"><RotateCcw className="h-4 w-4" /> Reset position & zoom</button>
            </div>
          </section>
          <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-sky-800 p-6 shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:p-8"><p className="text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-200">Passport Photo Online</p>
            <h2 className="text-xl font-bold text-slate-900">Photo brightness &amp; enhance</h2><p className="mt-1 text-sm leading-6 text-slate-600">Improve a dark or dull photo. This applies to the preview and your download.</p><label className="mt-4 block text-sm font-semibold text-slate-700">Brightness · {brightness > 0 ? '+' + brightness : brightness}<input aria-label="Brightness" type="range" min="-50" max="50" step="1" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="mt-2 w-full accent-blue-600" /></label><div className="mt-3 flex flex-wrap gap-2"><button type="button" aria-pressed={enhance} onClick={() => setEnhance((v) => !v)} className={enhance ? 'rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white' : 'rounded-full bg-slate-100 px-5 py-2.5 text-sm font-bold text-slate-800 ring-1 ring-slate-300'}>{enhance ? 'Auto enhance: On' : 'Auto enhance'}</button><button type="button" onClick={() => { setBrightness(0); setEnhance(false); }} className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-700 ring-1 ring-slate-300">Reset brightness</button></div>{modelUsed && <p className="mt-3 text-xs font-semibold text-slate-500">Clean edges: {modelUsed} matting, processed on your device.</p>}<h2 className="mt-8 text-xl font-bold text-slate-900">Background colour</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">Only the backdrop changes — your face, hair and clothing remain sharp and fully intact. If fine hair needs a softer or cleaner outline, adjust Edge Refinement above.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {COLORS.map((c) => (
                <button key={c.id} onClick={() => setColorId(c.id)} aria-pressed={colorId === c.id} className={`rounded-2xl p-3 text-left ring-2 ${colorId === c.id ? 'ring-blue-600' : 'ring-slate-200'}`}>
                  <span className="block h-12 rounded-xl ring-1 ring-slate-300" style={{ background: c.value === 'original' ? 'linear-gradient(135deg,#fde68a,#93c5fd 55%,#86efac)' : c.value }} />
                  <span className="mt-2 flex items-center gap-1 text-sm font-bold text-slate-800">{colorId === c.id && <Check className="h-4 w-4 text-blue-600" />}{c.label}</span>
                </button>
              ))}
            </div>
          </section>
          <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-sky-800 p-6 shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:p-8"><p className="text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-200">Passport Photo Online</p>
            <h2 className="text-xl font-bold text-slate-900">Standard photo sizes</h2>
            <div className="mt-4 grid gap-3">
              {SIZES.map((s) => (
                <button key={s.id} onClick={() => { setSizeId(s.id); setOffset((o) => clampOffset(o, zoom, s)); }} aria-pressed={sizeId === s.id} className={`rounded-2xl px-4 py-3 text-left text-sm font-semibold leading-6 ring-2 sm:text-base ${sizeId === s.id ? 'bg-blue-50 text-blue-900 ring-blue-600' : 'bg-white text-slate-700 ring-slate-200'}`}>{s.label}</button>
              ))}
            </div>
            <p className="mt-3 text-sm text-slate-600">Selected size: {size.w} × {size.h} mm · {mmPx(size.w)} × {mmPx(size.h)} pixels at 300 DPI.</p>
          </section>
          <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-sky-800 p-6 shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:p-8"><p className="text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-200">Passport Photo Online</p>
            <h2 className="text-xl font-bold text-slate-900">Download</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">Download one sharp passport photo, or a print sheet with eight copies on landscape A4. Your first download is free. Your second download is on Rewarded: watch a rewarded ad to download again.</p>{showRewarded && (<div className="mt-4 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200"><p className="font-bold text-slate-900">Second download — Rewarded</p><p className="mt-1 text-sm leading-6 text-slate-600">Your first download was free. Watch a rewarded ad to download again and support Scanly.</p>{rewardedMsg && <p className="mt-2 text-sm font-semibold text-amber-900">{rewardedMsg}</p>}<div className="mt-3 flex flex-wrap gap-3"><button onClick={() => setRewardedMsg('Rewarded ads are not available yet, so you can continue to your download now.')} className="rounded-full bg-amber-500 px-5 py-3 font-bold text-white">Watch Rewarded Ad</button>{rewardedMsg && <button onClick={() => { const fn = pendingRef.current; setShowRewarded(false); if (fn) fn(); }} className="rounded-full bg-blue-600 px-5 py-3 font-bold text-white">Continue to Download</button>}</div></div>)}<p className="hidden"></p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={() => requestDownload(downloadSingle)} className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 font-bold text-white"><Download className="h-5 w-5" /> Download Photo JPG</button>
              <button onClick={() => setShowSheet((v) => !v)} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 font-bold text-white"><Printer className="h-5 w-5" /> {showSheet ? 'Hide A4 Print Sheet' : 'Preview A4 Print Sheet'}</button>
            </div>
            {showSheet && (
              <div className="mt-6">
                <p className="text-center text-sm font-bold text-slate-800">{sheetLabel}</p>
                <canvas ref={sheetRef} aria-label="A4 print sheet preview with 8 copies" className="mx-auto mt-3 block w-full max-w-3xl rounded-xl bg-white shadow-md ring-1 ring-slate-300" style={{ aspectRatio: '297 / 210' }} />
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <button onClick={() => requestDownload(downloadSheetJpg)} className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 font-bold text-white"><Download className="h-5 w-5" /> Download Sheet JPG</button>
                  <button onClick={() => requestDownload(() => void downloadSheetPdf())} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 font-bold text-white"><Download className="h-5 w-5" /> Download Sheet PDF</button>
                </div>
              </div>
            )}
          </section>
        </>
      )}
      <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-sky-800 p-6 shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:p-8"><p className="text-xs font-extrabold uppercase tracking-[0.22em] text-cyan-200">Passport Photo Online</p>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">How to Make a Passport Size Photo Online</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">Scanly helps you create a passport photo online without visiting a photo studio. Upload a portrait or take a selfie, choose a plain background colour, select the standard photo size for your country, and download your passport size photo ready to print or submit online. Your photo is processed in your browser, so it stays on your device.</p>
      </section>
      {zoomPreview && (<div role="dialog" aria-modal="true" aria-label="Enlarged passport photo preview" className="fixed inset-0 z-[80] flex flex-col bg-slate-950 p-4 pb-24 sm:pb-6" onClick={() => setZoomPreview(null)}><div className="mx-auto flex w-full max-w-3xl flex-nowrap items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}><p className="text-sm font-bold text-white">Passport photo preview</p><div className="flex items-center gap-2"><button type="button" aria-label="Zoom out" disabled={previewScale <= 1} onClick={() => setPreviewScale((s) => Math.max(1, s - 0.5))} className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/25 transition hover:bg-white/20 disabled:opacity-40"><ZoomOut className="h-5 w-5" /></button><span className="min-w-12 text-center text-sm font-bold text-white">{Math.round(previewScale * 100)}%</span><button type="button" aria-label="Zoom in" disabled={previewScale >= 5} onClick={() => setPreviewScale((s) => Math.min(3, s + 0.5))} className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/25 transition hover:bg-white/20 disabled:opacity-40"><ZoomIn className="h-5 w-5" /></button><button type="button" aria-label="Close enlarged preview" onClick={() => setZoomPreview(null)} className="rounded-full bg-white p-2.5 text-slate-900 shadow transition hover:bg-slate-200"><X className="h-5 w-5" /></button></div></div><div className="flex flex-1 items-center justify-center overflow-auto py-4"><img src={zoomPreview} alt="Enlarged passport photo preview" onClick={(e) => { e.stopPropagation(); setPreviewScale((s) => (s > 1 ? 1 : 2)); }} className={previewScale > 1 ? 'max-h-[76vh] w-auto max-w-[min(92vw,560px)] cursor-zoom-out rounded-2xl bg-white shadow-2xl ring-1 ring-white/30 transition-transform duration-200' : 'max-h-[76vh] w-auto max-w-[min(92vw,560px)] cursor-zoom-in rounded-2xl bg-white shadow-2xl ring-1 ring-white/30 transition-transform duration-200'} style={{ transform: `scale(${previewScale})` }} /></div><p className="text-center text-xs font-medium text-slate-300">Tap the photograph to zoom in or out. Tap outside it, or press Escape, to close.</p></div>)} {cameraOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="w-full max-w-md rounded-3xl bg-white p-4">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Take a Selfie</h2><button aria-label="Close camera" onClick={closeCamera} className="rounded-full bg-slate-100 p-2"><X className="h-5 w-5" /></button></div>
            <video ref={videoRef} playsInline muted className="aspect-[3/4] w-full -scale-x-100 rounded-2xl bg-slate-900 object-cover" />
            <button onClick={() => void capture()} className="mt-4 w-full rounded-full bg-blue-600 px-5 py-3 font-bold text-white">Capture Photo</button>
          </div>
        </div>
      )}
    </main>
  );
}
