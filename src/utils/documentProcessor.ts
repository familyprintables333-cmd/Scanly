import { jsPDF } from 'jspdf';

export interface Point2D {
  /** Normalized 0..1 relative to image width */
  x: number;
  /** Normalized 0..1 relative to image height */
  y: number;
}

/** Ordered clockwise: top-left, top-right, bottom-right, bottom-left */
export type QuadCorners = [Point2D, Point2D, Point2D, Point2D];

export type EnhanceFilter = 'original' | 'magic' | 'bw' | 'greyscale';

export interface EnhanceSettings {
  filter: EnhanceFilter;
  /** -50 to 50 */
  brightness: number;
  /** -50 to 50 */
  contrast: number;
}

export interface ScannedPage {
  id: string;
  originalCanvas: HTMLCanvasElement;
  originalDataUrl: string;
  corners: QuadCorners;
  rotation: number; // 0, 90, 180, 270
  settings: EnhanceSettings;
  processedDataUrl: string;
  processedWidth: number;
  processedHeight: number;
}

export const DEFAULT_CORNERS: QuadCorners = [
  { x: 0.06, y: 0.06 },
  { x: 0.94, y: 0.06 },
  { x: 0.94, y: 0.94 },
  { x: 0.06, y: 0.94 },
];

/**
 * Detects the four corners of a rectangular document against its background
 * using brightness contrast, Sobel edge energy, and radial quadrant search.
 */
function largestComponentMask(mask: Uint8Array, w: number, h: number): Uint8Array { const seen = new Uint8Array(w * h); let best: number[] = []; for (let start = 0; start < mask.length; start++) { if (!mask[start] || seen[start]) continue; const comp: number[] = []; const stack = [start]; seen[start] = 1; while (stack.length) { const idx = stack.pop() as number; comp.push(idx); const x = idx % w; const y = (idx / w) | 0; const nb = [x > 0 ? idx - 1 : -1, x < w - 1 ? idx + 1 : -1, y > 0 ? idx - w : -1, y < h - 1 ? idx + w : -1]; for (const n of nb) { if (n >= 0 && mask[n] && !seen[n]) { seen[n] = 1; stack.push(n); } } } if (comp.length > best.length) best = comp; } const out = new Uint8Array(w * h); for (const idx of best) out[idx] = 1; return out; } export function detectDocumentCorners(sourceCanvas: HTMLCanvasElement): QuadCorners {
  const maxSide = 420;
  const scale = Math.min(1, maxSide / Math.max(sourceCanvas.width, sourceCanvas.height));
  const w = Math.max(40, Math.round(sourceCanvas.width * scale));
  const h = Math.max(40, Math.round(sourceCanvas.height * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) return cloneCorners(DEFAULT_CORNERS);

  ctx.drawImage(sourceCanvas, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;

  // Luminance buffer
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }

  // Fast 3x3 box blur to suppress paper texture noise
  const blurred = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const row = (y + dy) * w;
        sum += gray[row + x - 1] + gray[row + x] + gray[row + x + 1];
      }
      blurred[y * w + x] = sum / 9;
    }
  }

  // Sample border background vs center document luminance
  let borderSum = 0;
  let borderCount = 0;
  const borderPad = Math.max(2, Math.round(Math.min(w, h) * 0.03));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x < borderPad || x >= w - borderPad || y < borderPad || y >= h - borderPad) {
        borderSum += gray[y * w + x];
        borderCount++;
      }
    }
  }
  const borderMean = borderSum / Math.max(1, borderCount);

  let centerSum = 0;
  let centerCount = 0;
  const cx0 = Math.floor(w * 0.28);
  const cx1 = Math.floor(w * 0.72);
  const cy0 = Math.floor(h * 0.28);
  const cy1 = Math.floor(h * 0.72);
  for (let y = cy0; y < cy1; y++) {
    for (let x = cx0; x < cx1; x++) {
      centerSum += gray[y * w + x];
      centerCount++;
    }
  }
  const centerMean = centerSum / Math.max(1, centerCount);

  // Method A: When paper stands out brightly from the table/desk background
  const luminanceGap = centerMean - borderMean;
  if (luminanceGap > 18) {
    const threshold = borderMean + luminanceGap * 0.42;
    const mask = new Uint8Array(w * h);
    let activePixels = 0;

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        if (blurred[y * w + x] >= threshold) {
          mask[y * w + x] = 1;
          activePixels++;
        }
      }
    }

    const coverage = activePixels / (w * h);
    if (coverage > 0.14 && coverage < 0.94) {
      const quad = extractExtremeQuadFromMask(largestComponentMask(mask, w, h), w, h);
      if (isValidQuad(quad)) return quad;
    }
  }

  // Method B: Sobel gradient edge detection fallback (works on low-contrast paper or dark tables)
  const edges = new Float32Array(w * h);
  let maxGrad = 0;
  let sumGrad = 0;
  let gradCount = 0;

  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      const i = y * w + x;
      const gx =
        -blurred[i - w - 1] + blurred[i - w + 1] -
        2 * blurred[i - 1] + 2 * blurred[i + 1] -
        blurred[i + w - 1] + blurred[i + w + 1];
      const gy =
        -blurred[i - w - 1] - 2 * blurred[i - w] - blurred[i - w + 1] +
        blurred[i + w - 1] + 2 * blurred[i + w] + blurred[i + w + 1];
      const mag = Math.hypot(gx, gy);
      edges[i] = mag;
      if (mag > maxGrad) maxGrad = mag;
      sumGrad += mag;
      gradCount++;
    }
  }

  const avgGrad = sumGrad / Math.max(1, gradCount);
  const edgeThreshold = Math.max(avgGrad * 2.1, maxGrad * 0.22);

  const edgePoints: Array<{ x: number; y: number }> = [];
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      if (edges[y * w + x] >= edgeThreshold) {
        edgePoints.push({ x, y });
      }
    }
  }

  if (edgePoints.length > 40) {
    // Use percentile-trimmed extreme sums/diffs to reject stray noise speckles
    const sums = edgePoints.map((p) => p.x + p.y).sort((a, b) => a - b);
    const diffs = edgePoints.map((p) => p.x - p.y).sort((a, b) => a - b);
    const pick = (arr: number[], q: number) => arr[Math.min(arr.length - 1, Math.max(0, Math.floor(arr.length * q)))];

    const minSum = pick(sums, 0.015);
    const maxSum = pick(sums, 0.985);
    const maxDiff = pick(diffs, 0.985);
    const minDiff = pick(diffs, 0.015);

    const tl = closestPointToMetric(edgePoints, (p) => Math.abs(p.x + p.y - minSum));
    const tr = closestPointToMetric(edgePoints, (p) => Math.abs(p.x - p.y - maxDiff));
    const br = closestPointToMetric(edgePoints, (p) => Math.abs(p.x + p.y - maxSum));
    const bl = closestPointToMetric(edgePoints, (p) => Math.abs(p.x - p.y - minDiff));

    const quad: QuadCorners = [
      { x: clamp01(tl.x / w), y: clamp01(tl.y / h) },
      { x: clamp01(tr.x / w), y: clamp01(tr.y / h) },
      { x: clamp01(br.x / w), y: clamp01(br.y / h) },
      { x: clamp01(bl.x / w), y: clamp01(bl.y / h) },
    ];

    if (isValidQuad(quad)) return quad;
  }

  return cloneCorners(DEFAULT_CORNERS);
}

function closestPointToMetric(
  pts: Array<{ x: number; y: number }>,
  metric: (p: { x: number; y: number }) => number
): { x: number; y: number } {
  let best = pts[0];
  let bestScore = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const score = metric(pts[i]);
    if (score < bestScore) {
      bestScore = score;
      best = pts[i];
    }
  }
  return best;
}

function extractExtremeQuadFromMask(mask: Uint8Array, w: number, h: number): QuadCorners {
  // Keep largest connected region starting from center using iterative flood fill
  const visited = new Uint8Array(w * h);
  let seedX = Math.floor(w / 2);
  let seedY = Math.floor(h / 2);

  if (!mask[seedY * w + seedX]) {
    // Search outwards slightly for a bright seed
    outer: for (let r = 4; r < Math.min(w, h) * 0.35; r += 4) {
      for (let dy = -r; dy <= r; dy += 4) {
        for (let dx = -r; dx <= r; dx += 4) {
          const nx = Math.min(w - 2, Math.max(1, seedX + dx));
          const ny = Math.min(h - 2, Math.max(1, seedY + dy));
          if (mask[ny * w + nx]) {
            seedX = nx;
            seedY = ny;
            break outer;
          }
        }
      }
    }
  }

  const stackX = new Int16Array(w * h);
  const stackY = new Int16Array(w * h);
  let top = 0;
  stackX[top] = seedX;
  stackY[top] = seedY;
  top++;
  visited[seedY * w + seedX] = 1;

  let tl = { x: w / 2, y: h / 2, score: Infinity };
  let tr = { x: w / 2, y: h / 2, score: -Infinity };
  let br = { x: w / 2, y: h / 2, score: -Infinity };
  let bl = { x: w / 2, y: h / 2, score: Infinity };
  let count = 0;

  while (top > 0) {
    top--;
    const x = stackX[top];
    const y = stackY[top];
    count++;

    const sum = x + y;
    const diff = x - y;
    if (sum < tl.score) tl = { x, y, score: sum };
    if (diff > tr.score) tr = { x, y, score: diff };
    if (sum > br.score) br = { x, y, score: sum };
    if (diff < bl.score) bl = { x, y, score: diff };

    const neighbors = [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ];
    for (let k = 0; k < 4; k++) {
      const nx = neighbors[k][0];
      const ny = neighbors[k][1];
      if (nx > 0 && nx < w - 1 && ny > 0 && ny < h - 1) {
        const idx = ny * w + nx;
        if (!visited[idx] && mask[idx]) {
          visited[idx] = 1;
          stackX[top] = nx;
          stackY[top] = ny;
          top++;
        }
      }
    }
  }

  if (count < w * h * 0.1) {
    return cloneCorners(DEFAULT_CORNERS);
  }

  return [
    { x: clamp01(tl.x / w), y: clamp01(tl.y / h) },
    { x: clamp01(tr.x / w), y: clamp01(tr.y / h) },
    { x: clamp01(br.x / w), y: clamp01(br.y / h) },
    { x: clamp01(bl.x / w), y: clamp01(bl.y / h) },
  ];
}

function quadArea(q: QuadCorners): number {
  let area = 0;
  for (let i = 0; i < 4; i++) {
    const a = q[i];
    const b = q[(i + 1) % 4];
    area += a.x * b.y - b.x * a.y;
  }
  return Math.abs(area) * 0.5;
}

function isValidQuad(q: QuadCorners): boolean {
  const area = quadArea(q);
  if (area < 0.16 || area > 0.98) return false;

  // Verify convexity (all cross products share the same sign)
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = q[i];
    const b = q[(i + 1) % 4];
    const c = q[(i + 2) % 4];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cross) < 1e-5) return false;
    const s = cross > 0 ? 1 : -1;
    if (sign === 0) sign = s;
    else if (sign !== s) return false;
  }
  return true;
}

export function cloneCorners(q: QuadCorners): QuadCorners {
  return [
    { x: q[0].x, y: q[0].y },
    { x: q[1].x, y: q[1].y },
    { x: q[2].x, y: q[2].y },
    { x: q[3].x, y: q[3].y },
  ];
}

function clamp01(v: number): number {
  return Math.min(0.995, Math.max(0.005, v));
}

/**
 * Computes the 3x3 projective homography mapping destination rectangle corners
 * to source quadrilateral corners (inverse mapping for artifact-free warping).
 */
function solveHomography(
  srcPts: Array<{ x: number; y: number }>,
  dstPts: Array<{ x: number; y: number }>
): number[] | null {
  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const x = srcPts[i].x;
    const y = srcPts[i].y;
    const u = dstPts[i].x;
    const v = dstPts[i].y;

    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }

  // Gaussian elimination with partial pivoting
  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivotRow][col])) pivotRow = row;
    }
    if (Math.abs(A[pivotRow][col]) < 1e-10) return null;

    [A[col], A[pivotRow]] = [A[pivotRow], A[col]];
    [b[col], b[pivotRow]] = [b[pivotRow], b[col]];

    const pivot = A[col][col];
    for (let row = col + 1; row < n; row++) {
      const factor = A[row][col] / pivot;
      for (let k = col; k < n; k++) {
        A[row][k] -= factor * A[col][k];
      }
      b[row] -= factor * b[col];
    }
  }

  const h = new Array<number>(9).fill(1);
  for (let row = n - 1; row >= 0; row--) {
    let sum = b[row];
    for (let col = row + 1; col < n; col++) {
      sum -= A[row][col] * h[col];
    }
    h[row] = sum / A[row][row];
  }
  return h;
}

/**
 * Applies projective perspective warp + enhancement filter + rotation to produce
 * a crisp flat document canvas ready for preview or export.
 */
export function processDocumentCanvas(
  sourceCanvas: HTMLCanvasElement,
  corners: QuadCorners,
  settings: EnhanceSettings,
  rotation: number,
  maxOutputDim = 1600
): HTMLCanvasElement {
  const sw = sourceCanvas.width;
  const sh = sourceCanvas.height;

  const p0 = { x: corners[0].x * sw, y: corners[0].y * sh };
  const p1 = { x: corners[1].x * sw, y: corners[1].y * sh };
  const p2 = { x: corners[2].x * sw, y: corners[2].y * sh };
  const p3 = { x: corners[3].x * sw, y: corners[3].y * sh };

  const widthTop = Math.hypot(p1.x - p0.x, p1.y - p0.y);
  const widthBottom = Math.hypot(p2.x - p3.x, p2.y - p3.y);
  const heightLeft = Math.hypot(p3.x - p0.x, p3.y - p0.y);
  const heightRight = Math.hypot(p2.x - p1.x, p2.y - p1.y);

  let outW = Math.max(120, Math.round(Math.max(widthTop, widthBottom)));
  let outH = Math.max(120, Math.round(Math.max(heightLeft, heightRight)));

  const scale = Math.min(1, maxOutputDim / Math.max(outW, outH));
  outW = Math.max(80, Math.round(outW * scale));
  outH = Math.max(80, Math.round(outH * scale));

  const srcCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  const warped = document.createElement('canvas');
  warped.width = outW;
  warped.height = outH;
  const dstCtx = warped.getContext('2d');
  if (!srcCtx || !dstCtx) return warped;

  const srcImg = srcCtx.getImageData(0, 0, sw, sh);
  const srcData = srcImg.data;
  const dstImg = dstCtx.createImageData(outW, outH);
  const dstData = dstImg.data;

  const dstCorners = [
    { x: 0, y: 0 },
    { x: outW - 1, y: 0 },
    { x: outW - 1, y: outH - 1 },
    { x: 0, y: outH - 1 },
  ];
  const srcCorners = [p0, p1, p2, p3];
  const H = solveHomography(dstCorners, srcCorners);

  if (H) {
    const [h0, h1, h2, h3, h4, h5, h6, h7, h8] = H;
    for (let y = 0; y < outH; y++) {
      for (let x = 0; x < outW; x++) {
        const denom = h6 * x + h7 * y + h8;
        const sx = (h0 * x + h1 * y + h2) / denom;
        const sy = (h3 * x + h4 * y + h5) / denom;

        const di = (y * outW + x) * 4;
        if (sx >= 0 && sx < sw - 1 && sy >= 0 && sy < sh - 1) {
          const x0 = Math.floor(sx);
          const y0 = Math.floor(sy);
          const fx = sx - x0;
          const fy = sy - y0;
          const invFx = 1 - fx;
          const invFy = 1 - fy;

          const i00 = (y0 * sw + x0) * 4;
          const i10 = i00 + 4;
          const i01 = i00 + sw * 4;
          const i11 = i01 + 4;

          const w00 = invFx * invFy;
          const w10 = fx * invFy;
          const w01 = invFx * fy;
          const w11 = fx * fy;

          dstData[di] = srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11;
          dstData[di + 1] =
            srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11;
          dstData[di + 2] =
            srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11;
          dstData[di + 3] = 255;
        } else {
          dstData[di] = 255;
          dstData[di + 1] = 255;
          dstData[di + 2] = 255;
          dstData[di + 3] = 255;
        }
      }
    }
  } else {
    dstCtx.drawImage(sourceCanvas, 0, 0, outW, outH);
    const fallback = dstCtx.getImageData(0, 0, outW, outH);
    dstData.set(fallback.data);
  }

  // Apply chosen enhancement filter + brightness & contrast
  applyDocumentFilter(dstData, outW, outH, settings);
  dstCtx.putImageData(dstImg, 0, 0);

  const normalizedRotation = ((rotation % 360) + 360) % 360;
  if (normalizedRotation === 0) return warped;

  const rotated = document.createElement('canvas');
  const swap = normalizedRotation === 90 || normalizedRotation === 270;
  rotated.width = swap ? outH : outW;
  rotated.height = swap ? outW : outH;
  const rctx = rotated.getContext('2d');
  if (!rctx) return warped;

  rctx.translate(rotated.width / 2, rotated.height / 2);
  rctx.rotate((normalizedRotation * Math.PI) / 180);
  rctx.drawImage(warped, -outW / 2, -outH / 2);
  return rotated;
}

function applyDocumentFilter(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  settings: EnhanceSettings
): void {
  const { filter, brightness, contrast } = settings;
  const bOffset = brightness * 2.0; // -100..100
  const cVal = contrast * 1.8; // -90..90
  const cFactor = (259 * (cVal + 255)) / (255 * (259 - cVal));

  if (filter === 'bw' || filter === 'magic') {
    // Compute integral image of luminance for fast local illumination flattening (shadow removal!)
    const stride = w + 1;
    const integral = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      const rowOffset = (y + 1) * stride;
      const prevRowOffset = y * stride;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        rowSum += lum;
        integral[rowOffset + x + 1] = integral[prevRowOffset + x + 1] + rowSum;
      }
    }

    const radius = Math.max(12, Math.round(Math.min(w, h) * 0.045));

    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - radius);
      const y1 = Math.min(h - 1, y + radius);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - radius);
        const x1 = Math.min(w - 1, x + radius);
        const area = (x1 - x0 + 1) * (y1 - y0 + 1);
        const sum =
          integral[(y1 + 1) * stride + (x1 + 1)] -
          integral[y0 * stride + (x1 + 1)] -
          integral[(y1 + 1) * stride + x0] +
          integral[y0 * stride + x0];
        const localMean = sum / area;

        const i = (y * w + x) * 4;
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        if (filter === 'bw') {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const adjLum = clampByte(cFactor * (lum - 128) + 128 + bOffset);
          const threshold = Math.max(20, localMean - 14);
          const bw = adjLum < threshold ? 16 : 255;
          data[i] = bw;
          data[i + 1] = bw;
          data[i + 2] = bw;
        } else {
          // Magic Colour: lift shadows to crisp paper white while keeping ink & stamps vibrant
          const whiteGain = localMean > 32 ? Math.min(2.35, 244 / Math.max(localMean, 80)) : 1;
          r = clampByte(r * whiteGain);
          g = clampByte(g * whiteGain);
          b = clampByte(b * whiteGain);

          // Gentle saturation & contrast polish
          const avg = (r + g + b) / 3;
          const sat = 1.24;
          r = avg + (r - avg) * sat;
          g = avg + (g - avg) * sat;
          b = avg + (b - avg) * sat;

          // Subtle paper white-point snap for light greys
          if (r > 218 && g > 218 && b > 218) {
            r = Math.min(255, r + (255 - r) * 0.65);
            g = Math.min(255, g + (255 - g) * 0.65);
            b = Math.min(255, b + (255 - b) * 0.65);
          }

          data[i] = clampByte(cFactor * (r - 128) + 128 + bOffset);
          data[i + 1] = clampByte(cFactor * (g - 128) + 128 + bOffset);
          data[i + 2] = clampByte(cFactor * (b - 128) + 128 + bOffset);
        }
      }
    }
    return;
  }

  if (filter === 'original' && brightness === 0 && contrast === 0) {
    return;
  }

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    if (filter === 'greyscale') {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const v = clampByte(cFactor * (lum - 128) + 128 + bOffset);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
    } else {
      data[i] = clampByte(cFactor * (r - 128) + 128 + bOffset);
      data[i + 1] = clampByte(cFactor * (g - 128) + 128 + bOffset);
      data[i + 2] = clampByte(cFactor * (b - 128) + 128 + bOffset);
    }
  }
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

/**
 * Generates a single clean PDF containing all scanned pages with matching orientations.
 */
export function buildMultiPagePdf(pages: ScannedPage[]): Blob {
  if (pages.length === 0) {
    throw new Error('Add at least one page before downloading a PDF.');
  }

  const first = pages[0];
  const firstLandscape = first.processedWidth > first.processedHeight;
  const pdf = new jsPDF({
    orientation: firstLandscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: false,
  });

  pages.forEach((page, index) => {
    const isLandscape = page.processedWidth > page.processedHeight;
    if (index > 0) {
      pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
    }

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 6;
    const maxW = pageW - margin * 2;
    const maxH = pageH - margin * 2;

    const imgRatio = page.processedWidth / page.processedHeight;
    let drawW = maxW;
    let drawH = drawW / imgRatio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * imgRatio;
    }

    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    pdf.addImage(page.processedDataUrl, 'JPEG', x, y, drawW, drawH, undefined, 'NONE');
  });

  return pdf.output('blob');
}
