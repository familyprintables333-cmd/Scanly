import { useRef, useState, useCallback } from 'react';
import type { Point2D, QuadCorners } from '../utils/documentProcessor';

interface CornerCropperProps {
  imageSrc: string;
  imageWidth: number;
  imageHeight: number;
  corners: QuadCorners;
  onChange: (next: QuadCorners) => void;
}

const CORNER_LABELS = ['Top left', 'Top right', 'Bottom right', 'Bottom left'];

export function CornerCropper({
  imageSrc,
  imageWidth,
  imageHeight,
  corners,
  onChange,
}: CornerCropperProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const updatePointFromEvent = useCallback(
    (clientX: number, clientY: number, index: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const x = Math.min(0.995, Math.max(0.005, (clientX - rect.left) / rect.width));
      const y = Math.min(0.995, Math.max(0.005, (clientY - rect.top) / rect.height));

      const next: QuadCorners = [
        { ...corners[0] },
        { ...corners[1] },
        { ...corners[2] },
        { ...corners[3] },
      ];
      next[index] = { x, y };
      onChange(next);
    },
    [corners, onChange]
  );

  const handlePointerDown = (index: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setActiveIdx(index);
    updatePointFromEvent(e.clientX, e.clientY, index);
  };

  const handlePointerMove = (index: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (activeIdx !== index) return;
    e.preventDefault();
    updatePointFromEvent(e.clientX, e.clientY, index);
  };

  const handlePointerUp = (index: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (activeIdx === index) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if already released
      }
      setActiveIdx(null);
    }
  };

  const pointsAttr = corners.map((p) => `${p.x * 1000},${p.y * 1000}`).join(' ');
  const activePoint: Point2D | null = activeIdx !== null ? corners[activeIdx] : null;
  const aspectRatio = imageWidth > 0 && imageHeight > 0 ? `${imageWidth} / ${imageHeight}` : '3 / 4';

  return (
    <div className="w-full flex flex-col items-center">
      <div
        ref={containerRef}
        className="relative w-full max-w-md mx-auto select-none touch-none rounded-xl overflow-hidden bg-slate-900 shadow-sm"
        style={{ aspectRatio }}
      >
        <img
          src={imageSrc}
          alt="Original document photo with draggable crop corners"
          draggable={false}
          className="w-full h-full object-fill block pointer-events-none select-none"
        />

        {/* SVG dim mask outside selected quad + crisp edge lines */}
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <mask id="scanly-crop-cutout">
              <rect x="0" y="0" width="1000" height="1000" fill="white" />
              <polygon points={pointsAttr} fill="black" />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="1000"
            height="1000"
            fill="rgba(15, 23, 42, 0.45)"
            mask="url(#scanly-crop-cutout)"
          />
          <polygon
            points={pointsAttr}
            fill="rgba(29, 78, 216, 0.08)"
            stroke="#1D4ED8"
            strokeWidth="6"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
          {/* Subtle inner crosshair lines for alignment */}
          <line
            x1={((corners[0].x + corners[3].x) / 2) * 1000}
            y1={((corners[0].y + corners[3].y) / 2) * 1000}
            x2={((corners[1].x + corners[2].x) / 2) * 1000}
            y2={((corners[1].y + corners[2].y) / 2) * 1000}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={((corners[0].x + corners[1].x) / 2) * 1000}
            y1={((corners[0].y + corners[1].y) / 2) * 1000}
            x2={((corners[3].x + corners[2].x) / 2) * 1000}
            y2={((corners[3].y + corners[2].y) / 2) * 1000}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Draggable Corner Touch Handles (44x44px hitboxes) */}
        {corners.map((pt, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Drag ${CORNER_LABELS[idx]} corner`}
            onPointerDown={(e) => handlePointerDown(idx, e)}
            onPointerMove={(e) => handlePointerMove(idx, e)}
            onPointerUp={(e) => handlePointerUp(idx, e)}
            onPointerCancel={(e) => handlePointerUp(idx, e)}
            style={{
              left: `${pt.x * 100}%`,
              top: `${pt.y * 100}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing focus-visible:outline-white"
          >
            <span
              className={`block rounded-full border-[3px] border-[#1D4ED8] bg-white shadow-lg transition-transform duration-100 ${
                activeIdx === idx ? 'w-7 h-7 scale-110 ring-4 ring-[#1D4ED8]/25' : 'w-6 h-6'
              }`}
            />
          </button>
        ))}

        {/* Precision Corner Loupe while dragging */}
        {activePoint && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 w-20 h-20 rounded-full border-2 border-white shadow-xl overflow-hidden bg-slate-900"
            style={{
              left: activePoint.x < 0.5 ? 'auto' : '12px',
              right: activePoint.x < 0.5 ? '12px' : 'auto',
              backgroundImage: `url(${imageSrc})`,
              backgroundRepeat: 'no-repeat',
              backgroundSize: '420% 420%',
              backgroundPosition: `${activePoint.x * 100}% ${activePoint.y * 100}%`,
            }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-3.5 h-3.5 border border-[#1D4ED8] rounded-full bg-[#1D4ED8]/15" />
            </div>
          </div>
        )}
      </div>
      <p className="mt-2.5 text-xs text-slate-500 text-center">
        Drag any corner circle to match the edges of your document page.
      </p>
    </div>
  );
}
