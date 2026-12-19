import { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Camera, RefreshCw, Upload, X } from 'lucide-react';
import type { PassportSizeSpec } from '../constants/passportSizes';

interface CameraModalProps {
  isOpen: boolean;
  mode: 'document' | 'passport';
  passportSpec?: PassportSizeSpec;
  onCapture: (canvas: HTMLCanvasElement) => void;
  onClose: () => void;
  onFallbackUpload: () => void;
}

export function CameraModal({
  isOpen,
  mode,
  passportSpec,
  onCapture,
  onClose,
  onFallbackUpload,
}: CameraModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    mode === 'passport' ? 'user' : 'environment'
  );
  const [status, setStatus] = useState<'starting' | 'ready' | 'error'>('starting');
  const [errorMessage, setErrorMessage] = useState('');

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }

    let cancelled = false;
    setStatus('starting');
    setErrorMessage('');

    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(
            'Camera preview is not supported in this browser. You can upload a photo directly from your device instead.'
          );
        }
        return;
      }

      try {
        stopStream();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1920 },
            height: { ideal: 1440 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.setAttribute('playsinline', 'true');
          videoRef.current.setAttribute('muted', 'true');
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setStatus('ready');
      } catch {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(
            'Camera access is unavailable or was blocked. Allow camera permission in your browser settings, or upload a photo from your device.'
          );
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [isOpen, facingMode, stopStream]);

  useEffect(() => {
    setFacingMode(mode === 'passport' ? 'user' : 'environment');
  }, [mode]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleShutter = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    stopStream();
    onCapture(canvas);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-[#0F172A] text-white"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'passport' ? 'Take a selfie for your passport photo' : 'Scan document with camera'}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-white/10 shrink-0 pt-[env(safe-area-inset-top,0px)] box-content">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium text-white/90 hover:text-white whitespace-nowrap shrink-0"
        >
          <X className="w-5 h-5" />
          <span>Close</span>
        </button>

        <span className="text-sm font-semibold tracking-tight text-center px-2 truncate">
          {mode === 'passport'
            ? passportSpec
              ? passportSpec.shortLabel === '35×45mm'
                ? 'Passport Camera'
                : `${passportSpec.shortLabel} Photo Camera`
              : 'Take a Selfie'
            : 'Document Camera'}
        </span>

        <button
          type="button"
          onClick={() => setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))}
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full text-white/90 hover:bg-white/10 shrink-0"
          aria-label="Switch camera"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Live Preview Stage */}
      <div className="relative flex-1 overflow-hidden flex items-center justify-center bg-black">
        {status !== 'error' && (
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
          />
        )}

        {status === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0F172A]/85 px-6 text-center">
            <div className="w-9 h-9 border-2 border-white/25 border-t-white rounded-full animate-spin mb-3" />
            <p className="text-sm text-white/85">Opening camera preview...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="max-w-sm mx-auto px-6 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/10 flex items-center justify-center">
              <Camera className="w-7 h-7 text-white/80" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Camera not available</h3>
            <p className="text-sm text-white/75 leading-relaxed mb-6">{errorMessage}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onFallbackUpload();
              }}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-5 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Photo from Device</span>
            </button>
          </div>
        )}

        {status === 'ready' && mode === 'document' && (
          <div className="pointer-events-none absolute inset-6 sm:inset-10 flex items-center justify-center">
            <div className="w-full h-full max-w-lg max-h-[82%] relative">
              <div className="absolute top-0 left-0 w-9 h-9 border-t-[3px] border-l-[3px] border-white rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-9 h-9 border-t-[3px] border-r-[3px] border-white rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-9 h-9 border-b-[3px] border-l-[3px] border-white rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-9 h-9 border-b-[3px] border-r-[3px] border-white rounded-br-lg" />
            </div>
            <p className="absolute bottom-2 left-0 right-0 text-center text-xs font-medium text-white/90 drop-shadow px-4">
              Place your document flat inside the corners with even lighting.
            </p>
          </div>
        )}

        {status === 'ready' && mode === 'passport' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <svg viewBox="0 0 300 400" className="w-[74%] max-w-[300px] h-auto drop-shadow">
              <ellipse
                cx="150"
                cy="168"
                rx="78"
                ry="104"
                fill="none"
                stroke="rgba(255,255,255,0.92)"
                strokeWidth="2.5"
                strokeDasharray="8 6"
              />
              <line
                x1="82"
                y1="154"
                x2="218"
                y2="154"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <line
                x1="150"
                y1="54"
                x2="150"
                y2="290"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1.2"
                strokeDasharray="4 5"
              />
              <path
                d="M 45 360 Q 82 292 150 292 Q 218 292 255 360"
                fill="none"
                stroke="rgba(255,255,255,0.75)"
                strokeWidth="2"
              />
            </svg>
            <p className="absolute bottom-4 left-4 right-4 text-center text-xs font-medium text-white/90 drop-shadow">
              Stand against a plain wall, look straight ahead, and centre your face inside the oval.
            </p>
          </div>
        )}
      </div>

      {/* Shutter Controls with iPhone home indicator clearance */}
      {status === 'ready' && (
        <div
          className="px-6 pt-5 bg-[#0F172A] border-t border-white/10 flex items-center justify-between gap-4 shrink-0"
          style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <button
            type="button"
            onClick={() => {
              onClose();
              onFallbackUpload();
            }}
            className="inline-flex flex-col items-center justify-center min-h-[48px] min-w-[64px] text-white/80 hover:text-white text-xs font-medium gap-1"
          >
            <Upload className="w-5 h-5" />
            <span>Upload</span>
          </button>

          <button
            type="button"
            onClick={handleShutter}
            aria-label="Capture photo"
            className="w-[70px] h-[70px] rounded-full border-4 border-white/90 bg-white/15 flex items-center justify-center active:scale-95 transition-transform"
          >
            <span className="w-[54px] h-[54px] rounded-full bg-white shadow-inner block" />
          </button>

          <div className="min-w-[64px]" aria-hidden="true" />
        </div>
      )}
    </div>,
    document.body
  );
}
