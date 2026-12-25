import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, BrowserQRCodeReader } from '@zxing/browser';
import { BarcodeFormat } from '@zxing/library';
import { ArrowLeft, Camera, Check, Copy, ExternalLink, ImageUp, QrCode, ScanBarcode, Square } from 'lucide-react';
interface Props { mode: 'qr' | 'barcode'; onBack: () => void; }
export function CodeScannerTool({ mode, onBack }: Props) {
  const isQr = mode === 'qr';
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState('');
  const [format, setFormat] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const stop = () => { controlsRef.current?.stop(); controlsRef.current = null; setScanning(false); };
  useEffect(() => () => { controlsRef.current?.stop(); }, []);
  const accept = (text: string, fmt: BarcodeFormat) => {
    const isQrResult = fmt === BarcodeFormat.QR_CODE;
    if (isQr !== isQrResult) return false;
    setResult(text); setFormat(BarcodeFormat[fmt].replace(/_/g, ' ')); setError(''); stop(); return true;
  };
  const startCamera = async () => {
    setError(''); setResult(''); setCopied(false);
    try {
      const reader = isQr ? new BrowserQRCodeReader() : new BrowserMultiFormatReader();
      setScanning(true);
      const controls = await reader.decodeFromConstraints({ video: { facingMode: 'environment' } }, videoRef.current ?? undefined, (res) => {
        if (res) accept(res.getText(), res.getBarcodeFormat());
      });
      controlsRef.current = controls;
    } catch {
      setScanning(false);
      setError('The camera could not be started. Check camera permission, or choose an image below instead.');
    }
  };
  const decodeFile = async (file: File) => {
    setError(''); setResult(''); setCopied(false); stop();
    const url = URL.createObjectURL(file);
    try {
      const reader = isQr ? new BrowserQRCodeReader() : new BrowserMultiFormatReader();
      const res = await reader.decodeFromImageUrl(url);
      if (!accept(res.getText(), res.getBarcodeFormat())) setError(isQr ? 'That image holds a barcode rather than a QR code. Try the Barcode Scanner for it.' : 'That image holds a QR code rather than a barcode. Try the QR Code Scanner for it.');
    } catch {
      setError('No clear code was found in that image. Try a sharper, closer picture with the whole code in frame.');
    } finally { URL.revokeObjectURL(url); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(result); setCopied(true); } catch { setCopied(false); } };
  const isLink = /^https?:\/\//i.test(result);
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-12 pt-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-[14px] font-bold text-emerald-700"><ArrowLeft className="h-4 w-4" /> Back</button>
      <section className="relative mt-4 overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-500 px-5 py-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/15 blur-xl" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[22px] bg-white/95 text-emerald-700 shadow-[inset_0_2px_6px_rgba(255,255,255,0.9),0_14px_28px_rgba(0,0,0,0.22)] animate-bounce [animation-duration:3.2s]">
            {isQr ? <QrCode className="h-11 w-11" /> : <ScanBarcode className="h-11 w-11" />}
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-100">{isQr ? 'QR code scanner' : 'Barcode scanner'}</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{isQr ? 'QR Code Scanner' : 'Barcode Scanner'}</h1>
          </div>
        </div>
        <p className="relative mt-5 max-w-xl text-[15px] leading-7 text-emerald-50">
          {isQr ? 'Point the camera at a QR code on a poster, menu, parcel or document, or choose a picture that already holds one, and Scanly will read it for you in moments. The result appears clearly below with a copy button, and links are only opened when you tap them yourself. It sits happily beside the scan app tools you already use for letters and forms, so everyday codes and paperwork can be handled in one place.' : 'Point the camera at the barcode on a product, book, parcel or ticket, or choose a picture that already holds one, and Scanly will read the number for you in moments. The result appears clearly below with a copy button, ready to paste into a message, a note or a search. It sits happily beside the scan app tools you already use for documents, so labels and paperwork can be handled in one place.'}
        </p>
      </section>
      <section className="mt-5 overflow-hidden rounded-[24px] border border-slate-200 bg-slate-950 shadow-sm">
        <div className="relative aspect-[4/3] w-full">
          <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />
          {!scanning && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950 px-6 text-center text-white">{isQr ? <QrCode className="h-14 w-14 text-emerald-300" /> : <ScanBarcode className="h-14 w-14 text-emerald-300" />}<p className="max-w-sm text-[14px] leading-6 text-slate-300">Start the camera and hold the code steady inside the frame, in good light, until it is read.</p></div>}
          {scanning && <div className="pointer-events-none absolute inset-8 rounded-3xl border-2 border-emerald-300/90 shadow-[0_0_0_999px_rgba(2,6,23,0.25)]" />}
        </div>
      </section>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {scanning ? (
          <button type="button" onClick={stop} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-4 text-[15px] font-bold text-white shadow-sm"><Square className="h-5 w-5" /> Stop camera</button>
        ) : (
          <button type="button" onClick={startCamera} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-4 text-[15px] font-bold text-white shadow-sm transition hover:bg-emerald-700"><Camera className="h-5 w-5" /> Scan with camera</button>
        )}
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-white px-5 py-4 text-[15px] font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50"><ImageUp className="h-5 w-5" /> Choose an image</button>
        <input ref={fileRef} type="file" accept="image/*,.heic,.heif" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void decodeFile(f); e.target.value = ''; }} />
      </div>
      {error && <p role="alert" className="mt-4 rounded-2xl bg-amber-50 p-4 text-[14px] leading-6 text-amber-900">{error}</p>}
      {result && (
        <section className="mt-5 rounded-[24px] border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-700">Result{format ? ' · ' + format : ''}</p>
          <p className="mt-2 break-words text-[17px] font-bold leading-7 text-slate-900">{result}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-[14px] font-bold text-white">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? 'Copied' : 'Copy result'}</button>
            {isLink && <a href={result} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-3 text-[14px] font-bold text-emerald-800"><ExternalLink className="h-4 w-4" /> Open link</a>}
          </div>
        </section>
      )}
    </main>
  );
}
