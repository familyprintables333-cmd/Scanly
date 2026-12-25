import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Camera,
  Upload,
  Crop,
  SlidersHorizontal,
  Layers,
  RotateCw,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Image as ImageIcon,
  Plus,
  Check,
  Maximize2,
  Scan,
} from 'lucide-react';
import { CameraModal } from './CameraModal';
import { CornerCropper } from './CornerCropper';
import {
  buildMultiPagePdf,
  cloneCorners,
  detectDocumentCorners,
  processDocumentCanvas,
  type EnhanceFilter,
  type EnhanceSettings,
  type QuadCorners,
  type ScannedPage,
} from '../utils/documentProcessor';
import {
  canvasToBlob,
  downloadBlob,
  isSupportedImageFile,
  loadOrientedImage,
  sanitizeFileName,
} from '../utils/fileHelpers'; import { saveDocument } from '../utils/savedDocuments';

interface DocumentScannerToolProps {
  onBackHome: () => void; title?: string; eyebrow?: string; subtitle?: string; embedded?: boolean;
}

const FILTER_OPTIONS: Array<{ id: EnhanceFilter; label: string; hint: string }> = [
  { id: 'magic', label: 'Magic Colour', hint: 'Bright white paper, clear colour ink' },
  { id: 'bw', label: 'Black & White', hint: 'Sharp high-contrast text' },
  { id: 'greyscale', label: 'Greyscale', hint: 'Clean balanced greyscale tones' },
  { id: 'original', label: 'Original', hint: 'Natural photo tones' },
];

export function DocumentScannerTool({ onBackHome, title = 'Scanner', eyebrow = 'Document scanner', subtitle = 'Scan a page, straighten it, and download a clean result ready to send or print.', embedded = false }: DocumentScannerToolProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'enhance' | 'crop' | 'pages'>('enhance');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState('Scanly-Document');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null); const savedDocIdRef = useRef<string | undefined>(undefined); const savedCreatedRef = useRef<number | undefined>(undefined); const savedSignatureRef = useRef('');

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0] ?? null;
  const [draftCorners, setDraftCorners] = useState<QuadCorners | null>(null);

  useEffect(() => {
    if (activePage) {
      setDraftCorners(cloneCorners(activePage.corners));
    } else {
      setDraftCorners(null);
    }
  }, [activePage?.id]);

  const showToast = useCallback((msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  useEffect(() => { if (!pages.length) { savedDocIdRef.current = undefined; savedCreatedRef.current = undefined; savedSignatureRef.current = ''; return; } const signature = fileName + '|' + pages.map((p) => p.id + ':' + p.processedDataUrl.length + ':' + p.processedDataUrl.slice(-32)).join('|'); if (signature === savedSignatureRef.current) return; const timer = setTimeout(() => { savedSignatureRef.current = signature; saveDocument({ id: savedDocIdRef.current, createdAt: savedCreatedRef.current, name: fileName || 'Scanly-Document', pages: pages.map((p) => p.processedDataUrl), source: 'scan' }).then((doc) => { savedDocIdRef.current = doc.id; savedCreatedRef.current = doc.createdAt; }).catch((err) => { setErrorMsg(err instanceof Error ? err.message : 'This scan could not be saved inside Scanly. Please download the PDF so you keep a copy.'); }); }, 1200); return () => clearTimeout(timer); }, [pages, fileName]); const addCanvasAsPage = useCallback(
    async (canvas: HTMLCanvasElement) => { setCameraOpen(false); setActiveTab('crop');
      setIsProcessing(true);
      setErrorMsg(null);
      try {
        await new Promise((r) => setTimeout(r, 30));
        const detectedCorners = detectDocumentCorners(canvas);
        const defaultSettings: EnhanceSettings = {
          filter: 'magic',
          brightness: 0,
          contrast: 6,
        };
        const processed = processDocumentCanvas(canvas, detectedCorners, defaultSettings, 0, 4096);
        const originalDataUrl = canvas.toDataURL('image/jpeg', 0.99);
        const processedDataUrl = processed.toDataURL('image/jpeg', 0.99);

        const newPage: ScannedPage = {
          id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          originalCanvas: canvas,
          originalDataUrl,
          corners: detectedCorners,
          rotation: 0,
          settings: defaultSettings,
          processedDataUrl,
          processedWidth: processed.width,
          processedHeight: processed.height,
        };

        setPages((prev) => [...prev, newPage]);
        setActivePageId(newPage.id);
        setDraftCorners(cloneCorners(detectedCorners));
        setActiveTab('crop');
        showToast('Document edges detected automatically.');
      } catch {
        setErrorMsg('Could not process this photo. Please try a clearer image.');
      } finally {
        setIsProcessing(false);
      }
    },
    [showToast]
  );

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setErrorMsg(null);

    const fileList = Array.from(files);
    e.target.value = '';

    for (const file of fileList) {
      if (!isSupportedImageFile(file)) {
        setErrorMsg('Please select a photo file (JPG, PNG, WebP, or iPhone HEIC).');
        continue;
      }
      setIsProcessing(true);
      try {
        const loaded = await loadOrientedImage(file, null);
        await addCanvasAsPage(loaded.canvas);
      } catch {
        setIsProcessing(false);
        setErrorMsg('Could not open the selected photo. Please try another image.');
      }
    }
  };

  const reprocessPage = useCallback(
    (pageId: string, nextCorners: QuadCorners, nextSettings: EnhanceSettings, nextRotation: number) => {
      setPages((prev) =>
        prev.map((page) => {
          if (page.id !== pageId) return page;
          const processed = processDocumentCanvas(
            page.originalCanvas,
            nextCorners,
            nextSettings,
            nextRotation,
            4096
          );
          return {
            ...page,
            corners: cloneCorners(nextCorners),
            settings: { ...nextSettings },
            rotation: nextRotation,
            processedDataUrl: processed.toDataURL('image/jpeg', 0.99),
            processedWidth: processed.width,
            processedHeight: processed.height,
          };
        })
      );
    },
    []
  );

  const handleApplyCrop = () => {
    if (!activePage || !draftCorners) return;
    setIsProcessing(true);
    setTimeout(() => {
      reprocessPage(activePage.id, draftCorners, activePage.settings, activePage.rotation);
      setIsProcessing(false);
      setActiveTab('enhance');
      showToast('Page straightened and saved.');
    }, 20);
  };

  const handleAutoDetectCorners = () => {
    if (!activePage) return;
    const detected = detectDocumentCorners(activePage.originalCanvas);
    setDraftCorners(cloneCorners(detected));
    showToast('Corners reset to detected edges.');
  };

  const handleFullPageCorners = () => {
    setDraftCorners([
      { x: 0.005, y: 0.005 },
      { x: 0.995, y: 0.005 },
      { x: 0.995, y: 0.995 },
      { x: 0.005, y: 0.995 },
    ]);
  };

  const enhanceTimerRef = useRef<number | null>(null);
  const updateEnhanceSetting = (patch: Partial<EnhanceSettings>) => {
    if (!activePage) return;
    const nextSettings: EnhanceSettings = { ...activePage.settings, ...patch };
    setPages((prev) =>
      prev.map((p) => (p.id === activePage.id ? { ...p, settings: nextSettings } : p))
    );
    if (enhanceTimerRef.current) window.clearTimeout(enhanceTimerRef.current);
    enhanceTimerRef.current = window.setTimeout(() => {
      reprocessPage(activePage.id, activePage.corners, nextSettings, activePage.rotation);
    }, 65);
  };

  const handleRotatePage = (pageId: string) => {
    const target = pages.find((p) => p.id === pageId);
    if (!target) return;
    const nextRot = (target.rotation + 90) % 360;
    reprocessPage(target.id, target.corners, target.settings, nextRot);
    showToast('Rotated 90° clockwise.');
  };

  const handleDeletePage = (pageId: string) => {
    setPages((prev) => {
      const idx = prev.findIndex((p) => p.id === pageId);
      const next = prev.filter((p) => p.id !== pageId);
      if (activePageId === pageId) {
        const fallback = next[Math.min(idx, next.length - 1)] ?? null;
        setActivePageId(fallback?.id ?? null);
      }
      return next;
    });
    showToast('Page removed.');
  };

  const handleMovePage = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= pages.length) return;
    setPages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  };

  const handleDownloadPdf = async () => {
    if (pages.length === 0) return;
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      await new Promise((r) => setTimeout(r, 20));
      const cleanName = sanitizeFileName(fileName, 'Scanly-Document');
      const pdfBlob = buildMultiPagePdf(pages);
      downloadBlob(pdfBlob, `${cleanName}.pdf`);
      showToast(`Saved ${cleanName}.pdf`);
    } catch {
      setErrorMsg('Could not create the PDF file. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadSingleJpg = async () => {
    if (!activePage) return;
    setErrorMsg(null);
    const cleanName = sanitizeFileName(fileName, 'Scanly-Document');
    const pageIndex = pages.findIndex((p) => p.id === activePage.id);
    const suffix = pages.length > 1 ? `-page-${pageIndex + 1}` : '';
    const canvas = processDocumentCanvas(
      activePage.originalCanvas,
      activePage.corners,
      activePage.settings,
      activePage.rotation,
      4096
    );
    const blob = await canvasToBlob(canvas, 'image/jpeg', 1.0);
    downloadBlob(blob, `${cleanName}${suffix}.jpg`);
    showToast(`Saved ${cleanName}${suffix}.jpg`);
  };

  const handleDownloadAllJpgs = async () => {
    if (pages.length === 0) return;
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const cleanName = sanitizeFileName(fileName, 'Scanly-Document');
      for (let i = 0; i < pages.length; i++) {
        const p = pages[i];
        const canvas = processDocumentCanvas(p.originalCanvas, p.corners, p.settings, p.rotation, 4096);
        const blob = await canvasToBlob(canvas, 'image/jpeg', 1.0);
        const suffix = pages.length > 1 ? `-page-${i + 1}` : '';
        downloadBlob(blob, `${cleanName}${suffix}.jpg`);
        if (i < pages.length - 1) {
          await new Promise((r) => setTimeout(r, 300));
        }
      }
      showToast(
        pages.length > 1 ? `Saved ${pages.length} JPG images.` : `Saved ${cleanName}.jpg`
      );
    } catch {
      setErrorMsg('Could not save JPG files. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const activeIndex = activePage ? pages.findIndex((p) => p.id === activePage.id) : -1;
  const currentStep = pages.length === 0 ? 1 : activeTab === 'crop' || activeTab === 'enhance' ? 2 : 3;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12 animate-scanly-in">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        onChange={handleFilesSelected}
        aria-label="Upload document" className="sr-only"
        
      />

      {/* Tool Header — subtitle wraps cleanly, never cut off */}
      <div className="relative mb-6 flex flex-col gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071426] via-[#0b2a52] to-[#0e4d7a] px-6 py-8 shadow-2xl shadow-sky-950/25 ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur transition hover:bg-white/15"
            aria-label="Back to home"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-200">{eyebrow}</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Scan to PDF with a Professional Document Scanner</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-200">Turn paper pages into a polished PDF — capture, straighten and enhance each page, then save a file that is ready to share.</p>
          </div>
        </div>

        {pages.length > 0 && (
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCameraOpen(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              <span>Add Photo</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white hover:bg-[#1E40AF] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Page</span>
            </button>
          </div>
        )}
      </div>

      {/* Clear Step Flow: Upload -> Adjust -> Download */}
      <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm mb-6" aria-label="Scanner steps">
        <span className={currentStep >= 1 ? 'font-semibold text-[#1D4ED8]' : 'text-slate-400'}>
          1. Upload
        </span>
        <span aria-hidden="true" className="text-slate-300">→</span>
        <span className={currentStep >= 2 ? 'font-semibold text-[#1D4ED8]' : 'text-slate-400'}>
          2. Adjust
        </span>
        <span aria-hidden="true" className="text-slate-300">→</span>
        <span className={pages.length > 0 ? 'font-semibold text-slate-700' : 'text-slate-400'}>
          3. Download
        </span>
      </div>

      {/* Inline Messages */}
      {errorMsg && (
        <div
          role="alert"
          className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-center justify-between gap-3"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-xs font-semibold underline shrink-0 min-h-[36px]"
          >
            Dismiss
          </button>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className="mb-5 px-4 py-3 rounded-xl bg-blue-50 border border-blue-200 text-sm text-[#1E3A8A] flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* EMPTY STATE */}
      {pages.length === 0 ? (
        <div className="max-w-2xl mx-auto py-4 sm:py-10">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 text-center">
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
              <Scan className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
              Scan a Document Page
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto leading-relaxed mb-8">
              Photograph receipts, forms, notes or certificates, or choose pictures already on your device.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => setCameraOpen(true)}
                className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-5 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-base font-semibold shadow-sm transition-colors"
              >
                <Camera className="w-5 h-5" />
                <span>Scan a file</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-5 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-base font-semibold transition-colors"
              >
                <Upload className="w-5 h-5" />
                <span>Upload a file</span>
              </button>
            </div>

            <div className="mt-8 grid gap-3 border-t border-slate-100 pt-6 text-left sm:grid-cols-3">
              <span className="flex flex-col gap-1 rounded-2xl bg-blue-50 p-4 ring-1 ring-blue-100"><strong className="text-sm text-slate-900">Auto Edge Detection</strong><span className="text-[13px] leading-relaxed text-slate-600">Scanly finds the edges of the page for you, and you can still move them by hand.</span></span><span className="flex flex-col gap-1 rounded-2xl bg-teal-50 p-4 ring-1 ring-teal-100"><strong className="text-sm text-slate-900">Magic Colour and Greyscale</strong><span className="text-[13px] leading-relaxed text-slate-600">Brighten a dull page, or switch to greyscale for a clean black and white copy.</span></span><span className="flex flex-col gap-1 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-100"><strong className="text-sm text-slate-900">Multi-page PDF</strong><span className="text-[13px] leading-relaxed text-slate-600">Add as many pages as you need and download them together in one PDF file.</span></span>
            </div>
          </div>
        </div>
      ) : (
        /* ACTIVE WORKSPACE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left / Top Stage */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab('crop')}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'crop'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Crop className="w-4 h-4" />
                  <span>Crop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('enhance')}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'enhance'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Enhance</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('pages')}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'pages'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span className="tabular-nums">Pages ({pages.length})</span>
                </button>
              </div>

              <span className="hidden sm:inline text-xs font-mono tabular-nums text-slate-500 shrink-0">
                Page {activeIndex + 1} of {pages.length}
              </span>
            </div>

            <div className="relative rounded-2xl bg-slate-100/80 p-3 sm:p-5 min-h-[290px] sm:min-h-[420px] flex flex-col items-center justify-center">
              {isProcessing && (
                <div className="absolute inset-0 z-10 bg-white/75 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center">
                  <div className="w-8 h-8 border-2 border-slate-300 border-t-[#1D4ED8] rounded-full animate-spin mb-2" />
                  <span className="text-xs font-medium text-slate-700">Updating page...</span>
                </div>
              )}

              {activeTab === 'crop' && activePage && draftCorners ? (
                <CornerCropper
                  imageSrc={activePage.originalDataUrl}
                  imageWidth={activePage.originalCanvas.width}
                  imageHeight={activePage.originalCanvas.height}
                  corners={draftCorners}
                  onChange={setDraftCorners}
                />
              ) : activePage ? (
                <div className="w-full flex flex-col items-center">
                  <img
                    src={activePage.processedDataUrl}
                    alt={`Scanned document page ${activeIndex + 1}`}
                    className="max-h-[480px] w-auto max-w-full rounded-lg shadow-md bg-white object-contain"
                  />
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRotatePage(activePage.id)}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Rotate 90°</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePage(activePage.id)}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-red-700 hover:bg-red-50 hover:border-red-200 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Thumbnail Strip */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {pages.map((p, idx) => {
                  const selected = p.id === activePage?.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePageId(p.id)}
                      className={`relative shrink-0 w-16 h-20 rounded-xl overflow-hidden border-2 transition-all bg-slate-50 ${
                        selected
                          ? 'border-[#1D4ED8] shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 opacity-85'
                      }`}
                      aria-label={`Select page ${idx + 1}`}
                    >
                      <img
                        src={p.processedDataUrl}
                        alt={`Thumbnail for page ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-mono tabular-nums leading-none">
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="shrink-0 w-16 h-20 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-600 flex flex-col items-center justify-center gap-1 transition-colors"
                  aria-label="Scan another page with camera"
                >
                  <Camera className="w-4 h-4" />
                  <span className="text-[10px] font-medium">Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0 w-16 h-20 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-600 flex flex-col items-center justify-center gap-1 transition-colors"
                  aria-label="Upload another page"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-[10px] font-medium">Add</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right / Bottom Panel */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
              {activeTab === 'crop' && activePage && (
                <div>
                  <h2 className="text-base font-bold text-slate-900 mb-1">Enhance and Crop</h2>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    Corners were placed automatically. Drag any handle to adjust the edges, then apply to straighten the page flat.
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 mb-4">
                    <button
                      type="button"
                      onClick={handleAutoDetectCorners}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors"
                    >
                      <Scan className="w-4 h-4" />
                      <span>Auto Detect</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleFullPageCorners}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors"
                    >
                      <Maximize2 className="w-4 h-4" />
                      <span>Full Page</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyCrop}
                    className="w-full min-h-[50px] px-5 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Check className="w-4 h-4" />
                    <span>Apply Crop and Straighten</span>
                  </button>
                </div>
              )}

              {activeTab === 'enhance' && activePage && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-slate-900">Enhance and Crop</h2>
                    <button
                      type="button"
                      onClick={() => updateEnhanceSetting({ filter: 'magic', brightness: 0, contrast: 6 })}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline min-h-[36px] px-1"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mb-6">
                    {FILTER_OPTIONS.map((opt) => {
                      const active = activePage.settings.filter === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateEnhanceSetting({ filter: opt.id })}
                          className={`text-left min-h-[64px] px-3.5 py-2.5 rounded-xl border transition-all ${
                            active
                              ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A]'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900'
                          }`}
                        >
                          <div className="text-sm font-semibold">{opt.label}</div>
                          <div className="text-[11px] text-slate-500 leading-tight mt-0.5">{opt.hint}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-5">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label htmlFor="doc-brightness" className="text-sm font-medium text-slate-700">
                          Brightness
                        </label>
                        <span className="text-xs font-mono tabular-nums text-slate-500">
                          {activePage.settings.brightness > 0
                            ? `+${activePage.settings.brightness}`
                            : activePage.settings.brightness}
                        </span>
                      </div>
                      <input
                        id="doc-brightness"
                        type="range"
                        min={-40}
                        max={40}
                        value={activePage.settings.brightness}
                        onChange={(e) => updateEnhanceSetting({ brightness: Number(e.target.value) })}
                        className="scanly-slider"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label htmlFor="doc-contrast" className="text-sm font-medium text-slate-700">
                          Contrast
                        </label>
                        <span className="text-xs font-mono tabular-nums text-slate-500">
                          {activePage.settings.contrast > 0
                            ? `+${activePage.settings.contrast}`
                            : activePage.settings.contrast}
                        </span>
                      </div>
                      <input
                        id="doc-contrast"
                        type="range"
                        min={-40}
                        max={40}
                        value={activePage.settings.contrast}
                        onChange={(e) => updateEnhanceSetting({ contrast: Number(e.target.value) })}
                        className="scanly-slider"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'pages' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-slate-900">
                      Manage Pages <span className="font-normal text-slate-500 tabular-nums">({pages.length})</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline min-h-[36px] px-1"
                    >
                      + Add page
                    </button>
                  </div>

                  <ul className="divide-y divide-slate-100 max-h-[320px] overflow-y-auto pr-1">
                    {pages.map((p, idx) => (
                      <li key={p.id} className="py-3 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActivePageId(p.id)}
                          className={`w-12 h-16 rounded-lg overflow-hidden border-2 shrink-0 ${
                            p.id === activePage?.id ? 'border-[#1D4ED8]' : 'border-slate-200'
                          }`}
                        >
                          <img
                            src={p.processedDataUrl}
                            alt={`Page ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-slate-900 tabular-nums">
                            Page {idx + 1}
                          </div>
                          <div className="text-xs text-slate-500">
                            {FILTER_OPTIONS.find((f) => f.id === p.settings.filter)?.label}
                            {p.rotation > 0 ? ` · ${p.rotation}°` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMovePage(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move page ${idx + 1} earlier`}
                            className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMovePage(idx, 1)}
                            disabled={idx === pages.length - 1}
                            aria-label={`Move page ${idx + 1} later`}
                            className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRotatePage(p.id)}
                            aria-label={`Rotate page ${idx + 1}`}
                            className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                          >
                            <RotateCw className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePage(p.id)}
                            aria-label={`Delete page ${idx + 1}`}
                            className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 flex items-center justify-center text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Download Panel */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-3">Download and Print</h2>

              <label htmlFor="doc-filename" className="block text-xs font-medium text-slate-600 mb-1.5">
                File name
              </label>
              <input
                id="doc-filename"
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="Scanly-Document"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none mb-4"
              />

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isProcessing}
                  className="w-full min-h-[50px] px-5 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
                >
                  <FileText className="w-4 h-4" />
                  <span>
                    Download PDF{pages.length > 1 ? ` (${pages.length} Pages)` : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSingleJpg}
                  disabled={isProcessing}
                  className="w-full min-h-[46px] px-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Download This Page (JPG)</span>
                </button>

                {pages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleDownloadAllJpgs}
                    disabled={isProcessing}
                    className="w-full min-h-[46px] px-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download All Pages (JPG)</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <CameraModal
        isOpen={cameraOpen}
        mode="document"
        onCapture={addCanvasAsPage}
        onClose={() => setCameraOpen(false)}
        onFallbackUpload={() => fileInputRef.current?.click()}
      />
    </div>
  );
}
