import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  Upload,
  ChevronLeft,
  Download,
  Eye,
  EyeOff,
  RotateCcw,
  Printer,
  Check,
  ZoomIn,
  Paintbrush,
  Eraser,
  X,
  UserCheck,
  Move,
} from 'lucide-react';
import { CameraModal } from './CameraModal';
import {
  PASSPORT_BG_OPTIONS,
  PASSPORT_SIZES,
  formatDimensions,
  mmToPixels,
  type PassportBgId,
  type PassportSizeSpec,
} from '../constants/passportSizes';
import {
  MASK_ANALYSIS_MAX_DIM,
  buildA4SheetPdf,
  computePortraitAlphaMask,
  getNativePassportDimensions,
  getSheetOrientationForSpec,
  renderA4PrintSheet,
  renderPassportPhoto,
  type PortraitTransform,
} from '../utils/passportProcessor';
import {
  canvasToBlob,
  downloadBlob,
  isSupportedImageFile,
  loadOrientedImage,
  sanitizeFileName,
} from '../utils/fileHelpers';

interface PassportPhotoToolProps {
  onBackHome: () => void;
}

const DEFAULT_TRANSFORM: PortraitTransform = {
  zoom: 1.05,
  offsetX: 0,
  offsetY: 0,
  brightness: 0,
  contrast: 0,
};

export function PassportPhotoTool({ onBackHome }: PassportPhotoToolProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
    pointerId: number;
  } | null>(null);

  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(null);
  const [cutoutCanvas, setCutoutCanvas] = useState<HTMLCanvasElement | null>(null);
  const [selectedSpecId, setSelectedSpecId] = useState<string>('standard');
  const [bgId, setBgId] = useState<PassportBgId>('white');
  const [sensitivity, setSensitivity] = useState<number>(44);
  const [showFaceGuide, setShowFaceGuide] = useState<boolean>(true);
  const [transform, setTransform] = useState<PortraitTransform>(DEFAULT_TRANSFORM);
  const [fileName, setFileName] = useState<string>('Scanly-Passport-Photo');

  // Manual touch-up brush on the analysis mask grid
  const [touchUpMode, setTouchUpMode] = useState<'none' | 'keep' | 'remove'>('none');
  const [manualMask, setManualMask] = useState<Uint8Array | null>(null);
  const [maskDims, setMaskDims] = useState<{ w: number; h: number } | null>(null);
  const [maskRevision, setMaskRevision] = useState(0);
  const isPaintingRef = useRef(false);
  const touchUpCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // UI state
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sheetModalUrl, setSheetModalUrl] = useState<string | null>(null);
  const [sheetOrientation, setSheetOrientation] = useState<'portrait' | 'landscape'>('portrait');

  const spec: PassportSizeSpec = useMemo(
    () => PASSPORT_SIZES.find((s) => s.id === selectedSpecId) ?? PASSPORT_SIZES[0],
    [selectedSpecId]
  );

  const bgOption = useMemo(
    () => PASSPORT_BG_OPTIONS.find((b) => b.id === bgId) ?? PASSPORT_BG_OPTIONS[0],
    [bgId]
  );

  const showToast = useCallback((msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  // Lock body scroll while A4 preview modal is open
  useEffect(() => {
    if (!sheetModalUrl) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheetModalUrl]);

  const handleNewSourceCanvas = useCallback(
    (canvas: HTMLCanvasElement) => {
      setSourceCanvas(canvas);
      setTransform(DEFAULT_TRANSFORM);
      setTouchUpMode('none');
      setErrorMsg(null);

      const scale = Math.min(1, MASK_ANALYSIS_MAX_DIM / Math.max(canvas.width, canvas.height));
      const mw = Math.max(40, Math.round(canvas.width * scale));
      const mh = Math.max(40, Math.round(canvas.height * scale));
      setMaskDims({ w: mw, h: mh });
      setManualMask(new Uint8Array(mw * mh));
      setMaskRevision((r) => r + 1);
      showToast('Photo ready. Choose a size, background colour, and framing below.');
    },
    [showToast]
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      setErrorMsg('Please select a portrait photo (JPG, PNG, WebP, or iPhone HEIC).');
      return;
    }
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const loaded = await loadOrientedImage(file, null);
      handleNewSourceCanvas(loaded.canvas);
    } catch {
      setErrorMsg('Could not read this photo. Please try a different image.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Recompute cutout matte when source, sensitivity, or manual brush mask changes
  useEffect(() => {
    if (!sourceCanvas || bgId === 'original') {
      setCutoutCanvas(null);
      return;
    }

    let cancelled = false;
    setIsProcessing(true);

    const timer = window.setTimeout(() => {
      try {
        const result = computePortraitAlphaMask(sourceCanvas, sensitivity, manualMask);
        if (!cancelled) setCutoutCanvas(result);
      } catch {
        if (!cancelled) {
          setErrorMsg('Could not separate the background cleanly. Try adjusting Edge Refinement.');
        }
      } finally {
        if (!cancelled) setIsProcessing(false);
      }
    }, 35);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [sourceCanvas, bgId, sensitivity, maskRevision]);

  // Draw lossless live preview directly to canvas at full native cropped resolution (zero JPEG re-compression!)
  useEffect(() => {
    const dest = previewCanvasRef.current;
    if (!sourceCanvas || !dest) return;

    const activeLayer = bgId === 'original' ? sourceCanvas : cutoutCanvas ?? sourceCanvas;
    const dims = getNativePassportDimensions(
      activeLayer.width,
      activeLayer.height,
      spec,
      transform.zoom,
      300
    );

    dest.width = dims.width;
    dest.height = dims.height;
    const ctx = dest.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgOption.hex ?? '#FFFFFF';
    ctx.fillRect(0, 0, dims.width, dims.height);

    const coverScale = Math.max(dims.width / activeLayer.width, dims.height / activeLayer.height);
    const finalScale = coverScale * transform.zoom;
    const drawW = Math.max(1, activeLayer.width * finalScale);
    const drawH = Math.max(1, activeLayer.height * finalScale);
    const drawX = (dims.width - drawW) / 2 + transform.offsetX * dims.width;
    const drawY = (dims.height - drawH) / 2 + transform.offsetY * dims.height;

    if (Math.abs(finalScale - 1) < 0.005) {
      ctx.imageSmoothingEnabled = false;
    } else {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }
    ctx.drawImage(activeLayer, drawX, drawY, drawW, drawH);

    // Apply pixel-based brightness/contrast ONLY when sliders differ from 0 (leaves original untouched!)
    if (transform.brightness !== 0 || transform.contrast !== 0) {
      const img = ctx.getImageData(0, 0, dims.width, dims.height);
      const d = img.data;
      const bOffset = transform.brightness * 1.9;
      const cVal = transform.contrast * 1.5;
      const cFactor = (259 * (cVal + 255)) / (255 * (259 - cVal));
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.min(255, Math.max(0, Math.round(cFactor * (d[i] - 128) + 128 + bOffset)));
        d[i + 1] = Math.min(255, Math.max(0, Math.round(cFactor * (d[i + 1] - 128) + 128 + bOffset)));
        d[i + 2] = Math.min(255, Math.max(0, Math.round(cFactor * (d[i + 2] - 128) + 128 + bOffset)));
      }
      ctx.putImageData(img, 0, 0);
    }
  }, [sourceCanvas, cutoutCanvas, spec, bgId, bgOption.hex, transform, touchUpMode]);

  // Draw touch-up canvas overlay when Restore/Erase brush is active
  useEffect(() => {
    if (touchUpMode === 'none' || !sourceCanvas || !touchUpCanvasRef.current) return;
    const activeLayer = cutoutCanvas ?? sourceCanvas;
    const target = touchUpCanvasRef.current;
    target.width = sourceCanvas.width;
    target.height = sourceCanvas.height;
    const ctx = target.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgOption.hex ?? '#FFFFFF';
    ctx.fillRect(0, 0, target.width, target.height);
    ctx.globalAlpha = 0.24;
    ctx.drawImage(sourceCanvas, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(activeLayer, 0, 0);
  }, [touchUpMode, sourceCanvas, cutoutCanvas, bgOption.hex]);

  const paintAtPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!maskDims || !manualMask || touchUpMode === 'none') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const cx = Math.round(nx * maskDims.w);
    const cy = Math.round(ny * maskDims.h);
    const radius = Math.max(10, Math.round(Math.min(maskDims.w, maskDims.h) * 0.048));
    const val = touchUpMode === 'keep' ? 1 : 2;

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > radius * radius) continue;
        const px = cx + dx;
        const py = cy + dy;
        if (px >= 0 && px < maskDims.w && py >= 0 && py < maskDims.h) {
          manualMask[py * maskDims.w + px] = val;
        }
      }
    }

    const ctx = e.currentTarget.getContext('2d');
    if (ctx && sourceCanvas) {
      const bx = nx * e.currentTarget.width;
      const by = ny * e.currentTarget.height;
      const br = (radius / maskDims.w) * e.currentTarget.width;
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.clip();
      if (val === 1) {
        ctx.drawImage(sourceCanvas, 0, 0);
      } else {
        ctx.fillStyle = bgOption.hex ?? '#FFFFFF';
        ctx.fillRect(0, 0, e.currentTarget.width, e.currentTarget.height);
      }
      ctx.restore();
    }
  };

  // Drag photo inside the frame
  const handleFramePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sourceCanvas || touchUpMode !== 'none') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: transform.offsetX,
      origOffsetY: transform.offsetY,
      pointerId: e.pointerId,
    };
  };

  const handleFramePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!drag || !rect || drag.pointerId !== e.pointerId) return;

    const dx = (e.clientX - drag.startX) / rect.width;
    const dy = (e.clientY - drag.startY) / rect.height;

    setTransform((prev) => ({
      ...prev,
      offsetX: Math.max(-0.8, Math.min(0.8, drag.origOffsetX + dx)),
      offsetY: Math.max(-0.8, Math.min(0.8, drag.origOffsetY + dy)),
    }));
  };

  const handleFramePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      dragStateRef.current = null;
    }
  };

  const buildSharpSingleCanvas = (): HTMLCanvasElement => {
    if (!sourceCanvas) throw new Error('No photo loaded');
    const activeLayer = bgId === 'original' ? sourceCanvas : cutoutCanvas ?? sourceCanvas;
    return renderPassportPhoto(activeLayer, spec, bgOption.hex, transform, 300, true);
  };

  const handleDownloadSinglePhoto = async () => {
    if (!sourceCanvas) return;
    setIsProcessing(true);
    try {
      const cleanName = sanitizeFileName(fileName, 'Scanly-Passport-Photo');
      const finalCanvas = buildSharpSingleCanvas();
      const blob = await canvasToBlob(finalCanvas, 'image/jpeg', 1.0);
      downloadBlob(blob, `${cleanName}-${spec.shortLabel}-${spec.widthMm}x${spec.heightMm}mm.jpg`);
      showToast(`Saved original-quality photo (${finalCanvas.width} × ${finalCanvas.height} px).`);
    } catch {
      setErrorMsg('Could not export the passport size photo. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenSheetPreview = () => {
    if (!sourceCanvas) return;
    setIsProcessing(true);
    setTimeout(() => {
      try {
        const single = buildSharpSingleCanvas();
        const { canvas, orientation } = renderA4PrintSheet(single, spec, 300);
        setSheetOrientation(orientation);
        setSheetModalUrl(canvas.toDataURL('image/jpeg', 0.98));
      } catch {
        setErrorMsg('Could not build the A4 print sheet.');
      } finally {
        setIsProcessing(false);
      }
    }, 25);
  };

  const handleDownloadA4Jpg = async () => {
    if (!sourceCanvas) return;
    setIsProcessing(true);
    try {
      const single = buildSharpSingleCanvas();
      const { canvas } = renderA4PrintSheet(single, spec, 300);
      const blob = await canvasToBlob(canvas, 'image/jpeg', 1.0);
      const cleanName = sanitizeFileName(fileName, 'Scanly-Passport-Photo');
      downloadBlob(blob, `${cleanName}-${spec.shortLabel}-A4-8-copies.jpg`);
      showToast('Saved sharp A4 print sheet (8 copies, JPG).');
    } catch {
      setErrorMsg('Could not create A4 sheet JPG.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadA4Pdf = () => {
    if (!sourceCanvas) return;
    setIsProcessing(true);
    setTimeout(() => {
      try {
        const single = buildSharpSingleCanvas();
        const { canvas, orientation } = renderA4PrintSheet(single, spec, 300);
        const pdfBlob = buildA4SheetPdf(canvas, orientation);
        const cleanName = sanitizeFileName(fileName, 'Scanly-Passport-Photo');
        downloadBlob(pdfBlob, `${cleanName}-${spec.shortLabel}-A4-8-copies.pdf`);
        showToast('Saved A4 print sheet (8 copies, PDF).');
      } catch {
        setErrorMsg('Could not create A4 sheet PDF.');
      } finally {
        setIsProcessing(false);
      }
    }, 20);
  };

  const handleResetTouchUp = () => {
    if (!maskDims) return;
    setManualMask(new Uint8Array(maskDims.w * maskDims.h));
    setMaskRevision((r) => r + 1);
    showToast('Brush touch-up reset.');
  };

  const nativeDims = sourceCanvas
    ? getNativePassportDimensions(sourceCanvas.width, sourceCanvas.height, spec, transform.zoom, 300)
    : { width: mmToPixels(spec.widthMm, 300), height: mmToPixels(spec.heightMm, 300) };
  const outPxW = nativeDims.width;
  const outPxH = nativeDims.height;
  const expectedOrientation = getSheetOrientationForSpec(spec);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12 animate-scanly-in">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload portrait photo"
      />

      {/* Tool Header — full wrapping subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 mb-5 border-b border-slate-200">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors shrink-0 mt-0.5"
            aria-label="Back to home"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Passport Photo Maker
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mt-0.5">
              Make a passport size photo online with standard photo sizes, clean backgrounds, and sharp 300 DPI print sheets.
            </p>
          </div>
        </div>

        {sourceCanvas && (
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCameraOpen(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              <span>Take a Selfie</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white hover:bg-[#1E40AF] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              <span>Change Photo</span>
            </button>
          </div>
        )}
      </div>

      {/* Clear Step Flow: Upload -> Adjust -> Download */}
      <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm mb-6" aria-label="Passport photo steps">
        <span className="font-semibold text-[#1D4ED8]">1. Upload</span>
        <span aria-hidden="true" className="text-slate-300">→</span>
        <span className={sourceCanvas ? 'font-semibold text-[#1D4ED8]' : 'text-slate-400'}>
          2. Adjust
        </span>
        <span aria-hidden="true" className="text-slate-300">→</span>
        <span className={sourceCanvas ? 'font-semibold text-slate-700' : 'text-slate-400'}>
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
      {!sourceCanvas ? (
        <div className="max-w-2xl mx-auto py-4 sm:py-10">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 text-center">
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
              <UserCheck className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
              Make a Passport Size Photo Online
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto leading-relaxed mb-8">
              Take a front-facing selfie against a plain wall or upload a portrait, including iPhone HEIC photos. Edit background of photo colours cleanly and download a sharp single photo or an A4 sheet with 8 copies.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => setCameraOpen(true)}
                disabled={isProcessing}
                className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-5 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-base font-semibold shadow-sm transition-colors disabled:opacity-60"
              >
                <Camera className="w-5 h-5" />
                <span>Take a Selfie</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-5 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-base font-semibold transition-colors disabled:opacity-60"
              >
                <Upload className="w-5 h-5" />
                <span>Upload Photo</span>
              </button>
            </div>

            {isProcessing && (
              <p className="mt-4 text-xs text-slate-600">Loading your photo...</p>
            )}

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-slate-500">
              <span>Standard photo sizes</span>
              <span aria-hidden="true">·</span>
              <span>8 background colours</span>
              <span aria-hidden="true">·</span>
              <span>Sharp 300 DPI print sheet</span>
              <span aria-hidden="true">·</span>
              <span>Completely free</span>
            </div>
          </div>
        </div>
      ) : (
        /* ACTIVE WORKSPACE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left / Top Stage */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900">{spec.title}</h2>
                <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                  {outPxW} × {outPxH} px · Original clarity (300 DPI min)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFaceGuide((v) => !v)}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  showFaceGuide
                    ? 'border-[#1D4ED8]/30 bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {showFaceGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>Face Guide</span>
              </button>
            </div>

            <div className="rounded-2xl bg-slate-100/90 p-5 sm:p-7 flex flex-col items-center justify-center relative">
              {isProcessing && (
                <div className="absolute inset-0 z-20 rounded-2xl bg-white/65 backdrop-blur-[1px] flex flex-col items-center justify-center">
                  <div className="w-7 h-7 border-2 border-slate-300 border-t-[#1D4ED8] rounded-full animate-spin mb-1.5" />
                  <span className="text-xs font-medium text-slate-700">Updating background...</span>
                </div>
              )}

              {touchUpMode !== 'none' ? (
                <div className="w-full flex flex-col items-center">
                  <canvas
                    ref={touchUpCanvasRef}
                    onPointerDown={(e) => {
                      isPaintingRef.current = true;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      paintAtPointer(e);
                    }}
                    onPointerMove={(e) => {
                      if (isPaintingRef.current) paintAtPointer(e);
                    }}
                    onPointerUp={(e) => {
                      if (isPaintingRef.current) {
                        isPaintingRef.current = false;
                        try {
                          e.currentTarget.releasePointerCapture(e.pointerId);
                        } catch {
                          // Ignore
                        }
                        setMaskRevision((r) => r + 1);
                      }
                    }}
                    onPointerCancel={() => {
                      if (isPaintingRef.current) {
                        isPaintingRef.current = false;
                        setMaskRevision((r) => r + 1);
                      }
                    }}
                    className="max-h-[400px] w-auto max-w-full rounded-xl shadow-md touch-none cursor-crosshair bg-white"
                  />
                  <p className="mt-3 text-xs text-slate-600 text-center">
                    {touchUpMode === 'keep'
                      ? 'Brush over parts of your face, hair, or clothing to restore them.'
                      : 'Brush over leftover background areas to erase them cleanly.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTouchUpMode('none')}
                    className="mt-3 min-h-[42px] px-5 rounded-xl bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF]"
                  >
                    Done Touch-Up
                  </button>
                </div>
              ) : (
                <>
                  <div
                    ref={frameRef}
                    onPointerDown={handleFramePointerDown}
                    onPointerMove={handleFramePointerMove}
                    onPointerUp={handleFramePointerUp}
                    onPointerCancel={handleFramePointerUp}
                    style={{
                      aspectRatio: `${spec.widthMm} / ${spec.heightMm}`,
                      backgroundColor: bgOption.hex ?? '#FFFFFF',
                    }}
                    className="relative w-full max-w-[300px] rounded-md shadow-xl overflow-hidden touch-none cursor-grab active:cursor-grabbing ring-1 ring-slate-300"
                  >
                    <canvas
                      ref={previewCanvasRef}
                      aria-label={`${spec.title} live original-quality preview`}
                      className="w-full h-full block pointer-events-none select-none"
                    />

                    {showFaceGuide && (
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 w-full h-full"
                        aria-hidden="true"
                      >
                        <ellipse
                          cx="50"
                          cy={spec.ovalCenterY * 100}
                          rx={(spec.ovalWidthRatio * 100) / 2}
                          ry={(spec.headRatio * 100) / 2}
                          fill="none"
                          stroke="#1D4ED8"
                          strokeWidth="0.7"
                          strokeDasharray="2 1.5"
                          opacity="0.88"
                        />
                        <line
                          x1="20"
                          y1={(spec.ovalCenterY - spec.headRatio / 2) * 100}
                          x2="80"
                          y2={(spec.ovalCenterY - spec.headRatio / 2) * 100}
                          stroke="#1D4ED8"
                          strokeWidth="0.45"
                          strokeDasharray="1.5 1.5"
                          opacity="0.6"
                        />
                        <line
                          x1="12"
                          y1={(spec.ovalCenterY - spec.headRatio * 0.08) * 100}
                          x2="88"
                          y2={(spec.ovalCenterY - spec.headRatio * 0.08) * 100}
                          stroke="#0F172A"
                          strokeWidth="0.4"
                          strokeDasharray="1.5 2"
                          opacity="0.45"
                        />
                        <line
                          x1="50"
                          y1="6"
                          x2="50"
                          y2="94"
                          stroke="#0F172A"
                          strokeWidth="0.35"
                          strokeDasharray="1.5 2.5"
                          opacity="0.38"
                        />
                      </svg>
                    )}
                  </div>

                  <p className="mt-3 text-xs text-slate-600 inline-flex items-center gap-1.5 text-center">
                    <Move className="w-3.5 h-3.5 shrink-0" />
                    <span>Drag the photo inside the frame to align your face.</span>
                  </p>
                </>
              )}
            </div>

            {/* Zoom & Light Controls */}
            <div className="mt-5 pt-5 border-t border-slate-100 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="pp-zoom" className="text-sm font-medium text-slate-700 inline-flex items-center gap-1.5">
                    <ZoomIn className="w-4 h-4 text-slate-500" />
                    <span>Zoom</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {Math.round(transform.zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setTransform(DEFAULT_TRANSFORM)}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline inline-flex items-center gap-1 min-h-[36px]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Centre</span>
                    </button>
                  </div>
                </div>
                <input
                  id="pp-zoom"
                  type="range"
                  min={0.7}
                  max={2.6}
                  step={0.01}
                  value={transform.zoom}
                  onChange={(e) => setTransform((t) => ({ ...t, zoom: Number(e.target.value) }))}
                  className="scanly-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="pp-bright" className="text-xs font-medium text-slate-600">
                      Brightness
                    </label>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      {transform.brightness > 0 ? `+${transform.brightness}` : transform.brightness}
                    </span>
                  </div>
                  <input
                    id="pp-bright"
                    type="range"
                    min={-25}
                    max={25}
                    value={transform.brightness}
                    onChange={(e) => setTransform((t) => ({ ...t, brightness: Number(e.target.value) }))}
                    className="scanly-slider"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="pp-contrast" className="text-xs font-medium text-slate-600">
                      Contrast
                    </label>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      {transform.contrast > 0 ? `+${transform.contrast}` : transform.contrast}
                    </span>
                  </div>
                  <input
                    id="pp-contrast"
                    type="range"
                    min={-25}
                    max={25}
                    value={transform.contrast}
                    onChange={(e) => setTransform((t) => ({ ...t, contrast: Number(e.target.value) }))}
                    className="scanly-slider"
                  />
                </div>
              </div>
            </div>

            {/* Mobile Retake / Change */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:hidden">
              <button
                type="button"
                onClick={() => setCameraOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold"
              >
                <Camera className="w-4 h-4" />
                <span>Take a Selfie</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold"
              >
                <Upload className="w-4 h-4" />
                <span>New Photo</span>
              </button>
            </div>
          </div>

          {/* Right / Bottom Controls */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            {/* Simplified Standard Photo Sizes (5 options) */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-1">Standard Photo Sizes</h2>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                Select a size to update the frame and downloaded photo dimensions. Always confirm current requirements with your application office.
              </p>

              <div className="space-y-2">
                {PASSPORT_SIZES.map((item) => {
                  const selected = item.id === spec.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedSpecId(item.id)}
                      className={`w-full text-left min-h-[54px] px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        selected
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A]'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold leading-snug">{item.title}</div>
                        {item.subtitle && (
                          <div className="text-xs text-slate-600 mt-0.5 leading-snug">{item.subtitle}</div>
                        )}
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? 'border-[#1D4ED8] bg-[#1D4ED8]' : 'border-slate-300 bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {selected && <Check className="w-3 h-3 text-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Full 8-Colour Background Swatches */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-1">Background Colour</h2>
              <p className="text-xs text-slate-500 mb-4">
                Edit background of photo cleanly with common light and dark tones.
              </p>

              <div className="grid grid-cols-4 gap-2.5 mb-5">
                {PASSPORT_BG_OPTIONS.map((opt) => {
                  const selected = opt.id === bgId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setBgId(opt.id);
                        if (opt.id === 'original') setTouchUpMode('none');
                      }}
                      className={`flex flex-col items-center justify-center gap-2 py-3 px-1.5 rounded-2xl border transition-all min-h-[82px] ${
                        selected
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] shadow-xs'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-full border shadow-inner flex items-center justify-center ${opt.swatchClass}`}
                      >
                        {selected && (
                          <Check
                            className={`w-4 h-4 ${opt.checkDark ? 'text-[#1D4ED8]' : 'text-white'}`}
                          />
                        )}
                      </span>
                      <span className="text-[11px] sm:text-xs font-medium text-slate-800 text-center leading-tight">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {bgId !== 'original' && (
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="pp-edge" className="text-sm font-medium text-slate-700">
                        Edge Refinement
                      </label>
                      <span className="text-xs font-mono tabular-nums text-slate-500">{sensitivity}</span>
                    </div>
                    <input
                      id="pp-edge"
                      type="range"
                      min={12}
                      max={85}
                      value={sensitivity}
                      onChange={(e) => setSensitivity(Number(e.target.value))}
                      className="scanly-slider"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTouchUpMode((m) => (m === 'keep' ? 'none' : 'keep'))}
                      className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold transition-colors ${
                        touchUpMode === 'keep'
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <Paintbrush className="w-3.5 h-3.5" />
                      <span>Restore Brush</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTouchUpMode((m) => (m === 'remove' ? 'none' : 'remove'))}
                      className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold transition-colors ${
                        touchUpMode === 'remove'
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>Erase Brush</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetTouchUp}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2 min-h-[42px]"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Download and Print */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-3">Download and Print</h2>

              <label htmlFor="pp-filename" className="block text-xs font-medium text-slate-600 mb-1.5">
                File name
              </label>
              <input
                id="pp-filename"
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="Scanly-Passport-Photo"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none mb-4"
              />

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleDownloadSinglePhoto}
                  disabled={isProcessing}
                  className="w-full min-h-[50px] px-5 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Single Photo (JPG)</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenSheetPreview}
                  disabled={isProcessing}
                  className="w-full min-h-[48px] px-5 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Printer className="w-4 h-4" />
                  <span>A4 Print Sheet (8 Copies)</span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadA4Jpg}
                    disabled={isProcessing}
                    className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors"
                  >
                    Download Sheet (JPG)
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadA4Pdf}
                    disabled={isProcessing}
                    className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors"
                  >
                    Download Sheet (PDF)
                  </button>
                </div>

                <p className="text-[11px] text-slate-500 text-center pt-1">
                  8 copies · {formatDimensions(spec)} · {expectedOrientation === 'landscape' ? 'Landscape A4' : 'Portrait A4'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* A4 Print Sheet Preview Modal — Portaled to document.body so it ALWAYS centres in the viewport */}
      {sheetModalUrl &&
        createPortal(
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="A4 Print Sheet Preview with 8 Copies"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSheetModalUrl(null);
            }}
          >
            <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[88dvh] flex flex-col overflow-hidden">
              <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-200 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900">
                    A4 Print Sheet Preview
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-snug">
                    8 copies · {formatDimensions(spec)} · {sheetOrientation === 'landscape' ? 'Landscape A4' : 'Portrait A4'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSheetModalUrl(null)}
                  aria-label="Close print sheet preview"
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-4 sm:p-6 bg-slate-100 flex items-center justify-center min-h-[240px]">
                <img
                  src={sheetModalUrl}
                  alt={`A4 print sheet preview showing 8 copies at ${formatDimensions(spec)}`}
                  className="max-h-[54dvh] w-auto max-w-full rounded-md shadow-md bg-white border border-slate-200"
                />
              </div>

              <div
                className="p-4 sm:p-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0 bg-white"
                style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
              >
                <button
                  type="button"
                  onClick={handleDownloadA4Jpg}
                  className="min-h-[48px] px-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Sheet (JPG)</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadA4Pdf}
                  className="min-h-[48px] px-4 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download Sheet (PDF)</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <CameraModal
        isOpen={cameraOpen}
        mode="passport"
        passportSpec={spec}
        onCapture={handleNewSourceCanvas}
        onClose={() => setCameraOpen(false)}
        onFallbackUpload={() => fileInputRef.current?.click()}
      />
    </div>
  );
}
