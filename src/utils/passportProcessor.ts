import { jsPDF } from 'jspdf';
import { mmToPixels, PassportSizeSpec } from '../constants/passportSizes';

export interface PortraitTransform {
  zoom: number; // 0.6 to 3.0
  offsetX: number; // normalized fraction of frame width
  offsetY: number; // normalized fraction of frame height
  brightness: number; // -30 to 30
  contrast: number; // -30 to 30
}

export const MASK_ANALYSIS_MAX_DIM = 560;

/**
 * Generates a clean, crisp foreground cutout for portrait photos.
 * Uses multi-seed border colour clustering, contour-aware flood fill, skin-tone
 * protection, edge-only feathering (so interior face, eyes, and hair stay 100%
 * opaque and sharp), and subtle halo colour decontamination for dark backgrounds
 * like Dark Blue, Blue, Grey, and Red.
 */
export function computePortraitAlphaMask(
  sourceCanvas: HTMLCanvasElement,
  sensitivity = 44, // 10..90
  manualOverride?: Uint8Array | null // 0=auto, 1=force keep, 2=force remove
): HTMLCanvasElement {
  const scale = Math.min(1, MASK_ANALYSIS_MAX_DIM / Math.max(sourceCanvas.width, sourceCanvas.height));
  const w = Math.max(40, Math.round(sourceCanvas.width * scale));
  const h = Math.max(40, Math.round(sourceCanvas.height * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) return work;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sourceCanvas, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;

  // Gather background colour samples along top, upper-left, and upper-right borders
  const seeds: Array<[number, number, number]> = [];
  const stepX = Math.max(1, Math.floor(w / 28));
  const stepY = Math.max(1, Math.floor(h / 28));

  for (let x = 0; x < w; x += stepX) {
    const i = (Math.min(2, h - 1) * w + x) * 4;
    seeds.push([data[i], data[i + 1], data[i + 2]]);
  }
  for (let y = 0; y < Math.floor(h * 0.78); y += stepY) {
    const il = (y * w + Math.min(2, w - 1)) * 4;
    const ir = (y * w + Math.max(0, w - 3)) * 4;
    seeds.push([data[il], data[il + 1], data[il + 2]]);
    seeds.push([data[ir], data[ir + 1], data[ir + 2]]);
  }

  // Merge nearby seed colours into up to 12 representative clusters
  const clusters: Array<{ r: number; g: number; b: number; count: number }> = [];
  for (const [r, g, b] of seeds) {
    let matched = false;
    for (const c of clusters) {
      if (colorDist(r, g, b, c.r, c.g, c.b) < 24) {
        c.r = (c.r * c.count + r) / (c.count + 1);
        c.g = (c.g * c.count + g) / (c.count + 1);
        c.b = (c.b * c.count + b) / (c.count + 1);
        c.count++;
        matched = true;
        break;
      }
    }
    if (!matched && clusters.length < 12) {
      clusters.push({ r, g, b, count: 1 });
    }
  }

  // Primary background average colour (for fringe decontamination)
  let primaryBg = { r: 235, g: 235, b: 235, count: 0 };
  for (const c of clusters) {
    if (c.count > primaryBg.count) primaryBg = c;
  }

  // Gradient magnitude to stop flood-fill at hair, ears, collar, and shoulder edges
  const grad = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      const ir = i + 4;
      const id = i + w * 4;
      const dr = Math.abs(data[ir] - data[i]) + Math.abs(data[id] - data[i]);
      const dg = Math.abs(data[ir + 1] - data[i + 1]) + Math.abs(data[id + 1] - data[i + 1]);
      const db = Math.abs(data[ir + 2] - data[i + 2]) + Math.abs(data[id + 2] - data[i + 2]);
      grad[y * w + x] = (dr + dg + db) / 3;
    }
  }

  const maxBgDist = 18 + sensitivity * 1.18;
  const softEdgeBand = maxBgDist * 0.36;

  const isBg = new Uint8Array(w * h);
  const visited = new Uint8Array(w * h);
  const queueX = new Int16Array(w * h);
  const queueY = new Int16Array(w * h);
  let head = 0;
  let tail = 0;

  const pushSeed = (x: number, y: number) => {
    const idx = y * w + x;
    if (!visited[idx]) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queueX[tail] = x;
      queueY[tail] = y;
      tail++;
    }
  };

  for (let x = 0; x < w; x++) pushSeed(x, 0);
  for (let y = 1; y < Math.floor(h * 0.88); y++) {
    pushSeed(0, y);
    pushSeed(w - 1, y);
  }

  while (head < tail) {
    const x = queueX[head];
    const y = queueY[head];
    head++;

    const pIdx = (y * w + x) * 4;
    const pr = data[pIdx];
    const pg = data[pIdx + 1];
    const pb = data[pIdx + 2];

    const neighbors = [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ];

    for (let k = 0; k < 4; k++) {
      const nx = neighbors[k][0];
      const ny = neighbors[k][1];
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nIdx = ny * w + nx;
      if (visited[nIdx]) continue;

      const np = nIdx * 4;
      const nr = data[np];
      const ng = data[np + 1];
      const nb = data[np + 2];

      // Protect core face skin tones from ever being eroded
      const ex = (nx / w - 0.5) / 0.19;
      const ey = (ny / h - 0.43) / 0.24;
      if (ex * ex + ey * ey < 1.0 && isSkinTone(nr, ng, nb)) continue;

      let minClusterDist = Infinity;
      for (const c of clusters) {
        const d = colorDist(nr, ng, nb, c.r, c.g, c.b);
        if (d < minClusterDist) minClusterDist = d;
      }

      const localStep = colorDist(nr, ng, nb, pr, pg, pb);
      const localBarrier = grad[nIdx];
      const allowStep = localStep < maxBgDist * 0.46 && localBarrier < 30;

      if (minClusterDist <= maxBgDist && (allowStep || minClusterDist < maxBgDist * 0.58)) {
        visited[nIdx] = 1;
        isBg[nIdx] = 1;
        queueX[tail] = nx;
        queueY[tail] = ny;
        tail++;
      }
    }
  }

  // Raw alpha values: foreground core = 255, background = 0..55 soft edge band
  const rawAlpha = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (isBg[i]) {
      const p = i * 4;
      let minDist = Infinity;
      for (const c of clusters) {
        const d = colorDist(data[p], data[p + 1], data[p + 2], c.r, c.g, c.b);
        if (d < minDist) minDist = d;
      }
      const t = Math.max(0, Math.min(1, (minDist - (maxBgDist - softEdgeBand)) / (softEdgeBand + 1)));
      rawAlpha[i] = t * 50;
    } else {
      rawAlpha[i] = 255;
    }
  }

  // Edge-only feathering so interior face/hair/shoulders remain 100% opaque and tack sharp
  const finalAlpha = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        finalAlpha[idx] = rawAlpha[idx];
        continue;
      }
      const l = isBg[idx - 1];
      const r = isBg[idx + 1];
      const u = isBg[idx - w];
      const d = isBg[idx + w];
      const isBoundary = isBg[idx]
        ? l === 0 || r === 0 || u === 0 || d === 0
        : l === 1 || r === 1 || u === 1 || d === 1;

      if (!isBoundary) {
        finalAlpha[idx] = rawAlpha[idx];
      } else {
        finalAlpha[idx] =
          (rawAlpha[idx] * 2 +
            rawAlpha[idx - 1] +
            rawAlpha[idx + 1] +
            rawAlpha[idx - w] +
            rawAlpha[idx + w]) /
          6;
      }
    }
  }

  // Apply manual Restore/Erase brush overrides cleanly
  if (manualOverride && manualOverride.length === w * h) {
    for (let i = 0; i < w * h; i++) {
      if (manualOverride[i] === 1) finalAlpha[i] = 255;
      else if (manualOverride[i] === 2) finalAlpha[i] = 0;
    }
  }

  // Write alpha channel onto exact untouched original source pixels
  const out = document.createElement('canvas');
  out.width = sourceCanvas.width;
  out.height = sourceCanvas.height;
  const octx = out.getContext('2d', { willReadFrequently: true });
  if (!octx) return out;

  const maskSmall = document.createElement('canvas');
  maskSmall.width = w;
  maskSmall.height = h;
  const mctx = maskSmall.getContext('2d');
  if (!mctx) return out;

  const maskImg = mctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const a = Math.max(0, Math.min(255, Math.round(finalAlpha[i])));
    const p = i * 4;
    maskImg.data[p] = 255;
    maskImg.data[p + 1] = 255;
    maskImg.data[p + 2] = 255;
    maskImg.data[p + 3] = a;
  }
  mctx.putImageData(maskImg, 0, 0);

  // Copy original pixels verbatim first (1:1 sharpness, clarity, and colours)
  octx.imageSmoothingEnabled = false;
  octx.drawImage(sourceCanvas, 0, 0);
  // Apply feathered alpha matte only
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.globalCompositeOperation = 'destination-in';
  octx.drawImage(maskSmall, 0, 0, out.width, out.height);
  octx.globalCompositeOperation = 'source-over';

  // Decontaminate ONLY semi-transparent silhouette edge pixels (never touch opaque face, hair, or clothes!)
  const outImg = octx.getImageData(0, 0, out.width, out.height);
  const od = outImg.data;
  const bgR = primaryBg.r;
  const bgG = primaryBg.g;
  const bgB = primaryBg.b;
  for (let i = 0; i < od.length; i += 4) {
    const a = od[i + 3];
    if (a > 12 && a < 245) {
      const alphaNorm = a / 255;
      const pull = (1 - alphaNorm) * 0.5;
      const inv = 1 / Math.max(0.4, 1 - pull);
      od[i] = clampByte((od[i] - bgR * pull) * inv);
      od[i + 1] = clampByte((od[i + 1] - bgG * pull) * inv);
      od[i + 2] = clampByte((od[i + 2] - bgB * pull) * inv);
    }
  }
  octx.putImageData(outImg, 0, 0);

  return out;
}

function colorDist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114) * 1.72;
}

function isSkinTone(r: number, g: number, b: number): boolean {
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return cb >= 77 && cb <= 127 && cr >= 133 && cr <= 178 && r > 55;
}

/**
 * Computes the output pixel dimensions that preserve ALL original pixels inside the
 * selected frame (never downscaling below native cropped resolution, and always meeting
 * at least 300 DPI print dimensions). Safely capped at 4096px for mobile Safari stability.
 */
export function getNativePassportDimensions(
  sourceW: number,
  sourceH: number,
  spec: PassportSizeSpec,
  zoom: number,
  minDpi = 300
): { width: number; height: number } {
  const minW = mmToPixels(spec.widthMm, minDpi);
  const minH = mmToPixels(spec.heightMm, minDpi);
  const frameRatio = spec.widthMm / spec.heightMm;
  const srcRatio = sourceW / Math.max(1, sourceH);

  let visibleW: number;
  let visibleH: number;
  if (srcRatio > frameRatio) {
    visibleH = sourceH / Math.max(0.5, zoom);
    visibleW = visibleH * frameRatio;
  } else {
    visibleW = sourceW / Math.max(0.5, zoom);
    visibleH = visibleW / frameRatio;
  }

  let outW = Math.max(minW, Math.round(visibleW));
  let outH = Math.max(minH, Math.round(visibleH));

  const maxSafe = 4096;
  if (outW > maxSafe || outH > maxSafe) {
    const s = maxSafe / Math.max(outW, outH);
    outW = Math.round(outW * s);
    outH = Math.round(outH * s);
  }
  return { width: outW, height: outH };
}

/**
 * Renders the framed passport photo at full original sharpness, clarity, and colours.
 * Never artificially blurs, softens, or alters pixels unless the user changes brightness/contrast.
 */
export function renderPassportPhoto(
  sourceOrCutout: HTMLCanvasElement,
  spec: PassportSizeSpec,
  bgHex: string | null,
  transform: PortraitTransform,
  minDpi = 300,
  preserveNativeResolution = true
): HTMLCanvasElement {
  const dims = preserveNativeResolution
    ? getNativePassportDimensions(sourceOrCutout.width, sourceOrCutout.height, spec, transform.zoom, minDpi)
    : { width: mmToPixels(spec.widthMm, minDpi), height: mmToPixels(spec.heightMm, minDpi) };

  const outW = dims.width;
  const outH = dims.height;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.fillStyle = bgHex ?? '#FFFFFF';
  ctx.fillRect(0, 0, outW, outH);

  const coverScale = Math.max(outW / sourceOrCutout.width, outH / sourceOrCutout.height);
  const finalScale = coverScale * transform.zoom;

  const drawW = Math.max(1, sourceOrCutout.width * finalScale);
  const drawH = Math.max(1, sourceOrCutout.height * finalScale);

  const drawX = (outW - drawW) / 2 + transform.offsetX * outW;
  const drawY = (outH - drawH) / 2 + transform.offsetY * outH;

  if (Math.abs(finalScale - 1) < 0.005) {
    ctx.imageSmoothingEnabled = false;
  } else {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }
  ctx.drawImage(sourceOrCutout, drawX, drawY, drawW, drawH);

  if (transform.brightness !== 0 || transform.contrast !== 0) {
    const img = ctx.getImageData(0, 0, outW, outH);
    const d = img.data;
    const bOffset = transform.brightness * 1.9;
    const cVal = transform.contrast * 1.5;
    const cFactor = (259 * (cVal + 255)) / (255 * (259 - cVal));

    for (let i = 0; i < d.length; i += 4) {
      d[i] = clampByte(cFactor * (d[i] - 128) + 128 + bOffset);
      d[i + 1] = clampByte(cFactor * (d[i + 1] - 128) + 128 + bOffset);
      d[i + 2] = clampByte(cFactor * (d[i + 2] - 128) + 128 + bOffset);
    }
    ctx.putImageData(img, 0, 0);
  }

  return canvas;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

export function getSheetOrientationForSpec(spec: PassportSizeSpec): 'portrait' | 'landscape' {
  const gapMm = 6;
  const minMarginMm = 12;
  const cols = 4;
  const blockW = cols * spec.widthMm + (cols - 1) * gapMm;
  return blockW + minMarginMm * 2 > 210 ? 'landscape' : 'portrait';
}

/**
 * Creates a sharp 300 DPI print-ready A4 sheet containing 8 copies at EXACT physical
 * millimeter dimensions with clean trim guides and a 50 mm scale check ruler.
 */
export function renderA4PrintSheet(
  singlePhotoCanvas: HTMLCanvasElement,
  spec: PassportSizeSpec,
  dpi = 300
): { canvas: HTMLCanvasElement; orientation: 'portrait' | 'landscape' } {
  const gapMm = 6;
  const cols = 4;
  const rows = 2;

  const orientation = getSheetOrientationForSpec(spec);
  const useLandscape = orientation === 'landscape';

  const sheetWMm = useLandscape ? 297 : 210;
  const sheetHMm = useLandscape ? 210 : 297;

  const sheetW = mmToPixels(sheetWMm, dpi);
  const sheetH = mmToPixels(sheetHMm, dpi);

  const canvas = document.createElement('canvas');
  canvas.width = sheetW;
  canvas.height = sheetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { canvas, orientation };

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, sheetW, sheetH);

  const photoW = mmToPixels(spec.widthMm, dpi);
  const photoH = mmToPixels(spec.heightMm, dpi);
  const gapPx = mmToPixels(gapMm, dpi);

  const gridW = cols * photoW + (cols - 1) * gapPx;
  const gridH = rows * photoH + (rows - 1) * gapPx;

  const startX = Math.round((sheetW - gridW) / 2);
  const topOffset = useLandscape
    ? Math.round((sheetH - gridH) / 2 - mmToPixels(4, dpi))
    : mmToPixels(32, dpi);

  const dimLabel = spec.inchNote
    ? `${spec.widthMm} × ${spec.heightMm} mm (${spec.inchNote})`
    : `${spec.widthMm} × ${spec.heightMm} mm`;

  ctx.fillStyle = '#334155';
  ctx.font = `600 ${Math.round(dpi * 0.14)}px "DM Sans", Arial, sans-serif`;
  ctx.textAlign = 'center';
  const headerY = topOffset - mmToPixels(10, dpi);
  ctx.fillText(
    `Scanly Print Sheet  ·  8 copies  ·  ${dimLabel}  ·  Print at 100% Scale`,
    sheetW / 2,
    Math.max(mmToPixels(12, dpi), headerY)
  );

  // Place each copy smoothly from full-resolution native photo onto exact 300 DPI mm slot
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + c * (photoW + gapPx);
      const y = topOffset + r * (photoH + gapPx);

      ctx.drawImage(singlePhotoCanvas, x, y, photoW, photoH);

      // Clean thin trim border
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = Math.max(1, Math.round(dpi / 260));
      ctx.strokeRect(x, y, photoW, photoH);

      // Subtle corner cut ticks
      const tick = mmToPixels(2.4, dpi);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = Math.max(1, Math.round(dpi / 220));
      ctx.beginPath();
      ctx.moveTo(x - tick, y);
      ctx.lineTo(x - tick * 0.3, y);
      ctx.moveTo(x, y - tick);
      ctx.lineTo(x, y - tick * 0.3);

      ctx.moveTo(x + photoW + tick * 0.3, y);
      ctx.lineTo(x + photoW + tick, y);
      ctx.moveTo(x + photoW, y - tick);
      ctx.lineTo(x + photoW, y - tick * 0.3);

      ctx.moveTo(x - tick, y + photoH);
      ctx.lineTo(x - tick * 0.3, y + photoH);
      ctx.moveTo(x, y + photoH + tick * 0.3);
      ctx.lineTo(x, y + photoH + tick);

      ctx.moveTo(x + photoW + tick * 0.3, y + photoH);
      ctx.lineTo(x + photoW + tick, y + photoH);
      ctx.moveTo(x + photoW, y + photoH + tick * 0.3);
      ctx.lineTo(x + photoW, y + photoH + tick);
      ctx.stroke();
    }
  }

  // Calibration 50 mm scale bar below grid
  const rulerW = mmToPixels(50, dpi);
  const rulerY = topOffset + gridH + mmToPixels(16, dpi);
  const rulerX = Math.round((sheetW - rulerW) / 2);

  if (rulerY + mmToPixels(12, dpi) < sheetH) {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = Math.max(2, Math.round(dpi / 150));
    ctx.beginPath();
    ctx.moveTo(rulerX, rulerY);
    ctx.lineTo(rulerX + rulerW, rulerY);
    ctx.moveTo(rulerX, rulerY - mmToPixels(2, dpi));
    ctx.lineTo(rulerX, rulerY + mmToPixels(2, dpi));
    ctx.moveTo(rulerX + rulerW, rulerY - mmToPixels(2, dpi));
    ctx.lineTo(rulerX + rulerW, rulerY + mmToPixels(2, dpi));
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = `500 ${Math.round(dpi * 0.11)}px "DM Sans", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('50 mm scale check — print at Actual Size (100%)', sheetW / 2, rulerY + mmToPixels(6, dpi));
  }

  return { canvas, orientation };
}

/**
 * Generates a sharp print-ready A4 PDF keeping original photo clarity and colours.
 */
export function buildA4SheetPdf(sheetCanvas: HTMLCanvasElement, orientation: 'portrait' | 'landscape'): Blob {
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
    compress: false,
  });

  const w = pdf.internal.pageSize.getWidth();
  const h = pdf.internal.pageSize.getHeight();
  const dataUrl = sheetCanvas.toDataURL('image/jpeg', 0.99);
  pdf.addImage(dataUrl, 'JPEG', 0, 0, w, h, undefined, 'NONE');
  return pdf.output('blob');
}
