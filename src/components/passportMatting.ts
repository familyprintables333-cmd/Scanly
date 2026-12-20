// Clean-edge portrait matting for the passport tool.
//
// Model choice (researched Dec 2026):
// - MODNet (Xenova/modnet): portrait matting model built for hair-level alpha
//   mattes, Apache-2.0, fp32 ONNX is ~26 MB (its config recommends fp32; the quantized build degraded the matte in testing) and runs fully on-device
//   via ONNX Runtime Web (WASM). This is the same class of matting that
//   dedicated background-remover sites use, instead of a coarse selfie
//   segmentation mask (MediaPipe, ~256px internal) that tears at hair and
//   shoulders and leaves a pale halo.
// - RMBG-1.4 (BRIA): good quality but non-commercial licence and a much
//   larger model (~44M params), so it is not suitable here.
// - MediaPipe Selfie Segmentation is kept by the caller as a fallback if
//   the MODNet download or inference fails for any reason.
//
// Nothing is uploaded: the model file is downloaded once (browser-cached)
// and inference runs locally in the browser.

const ORT_VERSION = '1.20.1';
const ORT_BASE = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
const MODEL_URL =
  'https://huggingface.co/Xenova/modnet/resolve/main/onnx/model.onnx';

export type MattingResult = { mask: HTMLCanvasElement; model: string };

let sessionPromise: Promise<any> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if ((window as any).ort) resolve();
      else {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', () => reject(new Error('ort load failed')));
      }
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('ort load failed'));
    document.head.appendChild(s);
  });
}

async function getSession(onProgress?: (msg: string) => void): Promise<any> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      onProgress?.('Downloading clean-edge model (26 MB, one time)…');
      await loadScript(ORT_BASE + 'ort.wasm.min.js');
      const ort = (window as any).ort;
      if (!ort) throw new Error('onnxruntime unavailable');
      ort.env.wasm.wasmPaths = ORT_BASE;
      ort.env.wasm.numThreads = 1;
      const res = await fetch(MODEL_URL, { cache: 'force-cache' });
      if (!res.ok) throw new Error('model download failed ' + res.status);
      const buffer = await res.arrayBuffer();
      onProgress?.('Preparing clean-edge model…');
      return ort.InferenceSession.create(buffer, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      });
    })();
    sessionPromise.catch(() => { sessionPromise = null; });
  }
  return sessionPromise;
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('matting timeout')), ms)),
  ]);
}

/** Run MODNet on the source canvas. Returns a grayscale alpha-matte canvas
 *  (white = person) at model resolution, or throws so the caller can fall
 *  back to MediaPipe. */
export async function segmentWithModNet(
  src: HTMLCanvasElement,
  onProgress?: (msg: string) => void,
): Promise<MattingResult> {
  const run = async (): Promise<MattingResult> => {
    const session = await getSession(onProgress);
    const ort = (window as any).ort;
    // MODNet preprocessing: shortest edge ~512, dimensions divisible by 32,
    // normalize mean/std 0.5. We use shortest edge 672 for finer hair detail;
    // the final passport output is 600px wide, so this is effectively full-res.
    const shortest = Math.min(src.width, src.height);
    const scale = Math.min(640 / shortest, 1280 / Math.max(src.width, src.height), 1.5);
    const w = Math.max(32, Math.round((src.width * scale) / 32) * 32);
    const h = Math.max(32, Math.round((src.height * scale) / 32) * 32);
    const input = document.createElement('canvas');
    input.width = w;
    input.height = h;
    const ictx = input.getContext('2d')!;
    ictx.imageSmoothingEnabled = true;
    ictx.imageSmoothingQuality = 'high';
    ictx.drawImage(src, 0, 0, w, h);
    const pixels = ictx.getImageData(0, 0, w, h).data;
    const plane = w * h;
    const data = new Float32Array(3 * plane);
    for (let i = 0; i < plane; i++) {
      data[i] = pixels[i * 4] / 127.5 - 1;
      data[plane + i] = pixels[i * 4 + 1] / 127.5 - 1;
      data[2 * plane + i] = pixels[i * 4 + 2] / 127.5 - 1;
    }
    onProgress?.('Refining hair and shoulder edges…');
    const tensor = new ort.Tensor('float32', data, [1, 3, h, w]);
    const feeds: Record<string, any> = {};
    feeds[session.inputNames[0]] = tensor;
    const results = await session.run(feeds);
    const out = results[session.outputNames[session.outputNames.length - 1]];
    const matte: Float32Array = out.data;
    if (!matte || matte.length < plane) throw new Error('bad matte output');
    const seenBg = new Uint8Array(plane); const stack: number[] = []; const pushBg = (idx: number) => { if (!seenBg[idx] && matte[idx] < 0.5) { seenBg[idx] = 1; stack.push(idx); } }; for (let x = 0; x < w; x++) { pushBg(x); pushBg((h - 1) * w + x); } for (let y = 0; y < h; y++) { pushBg(y * w); pushBg(y * w + w - 1); } while (stack.length) { const idx = stack.pop() as number; const x = idx % w; const y = (idx / w) | 0; if (x > 0) pushBg(idx - 1); if (x < w - 1) pushBg(idx + 1); if (y > 0) pushBg(idx - w); if (y < h - 1) pushBg(idx + w); } for (let i = 0; i < plane; i++) { if (matte[i] < 0.5 && !seenBg[i]) matte[i] = 1; } const mask = document.createElement('canvas');
    mask.width = w;
    mask.height = h;
    const mctx = mask.getContext('2d')!;
    const img = mctx.createImageData(w, h);
    let person = 0;
    for (let i = 0; i < plane; i++) {
      const v = Math.max(0, Math.min(255, Math.round(matte[i] * 255)));
      if (v > 128) person++;
      img.data[i * 4] = v;
      img.data[i * 4 + 1] = v;
      img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    const ratio = person / plane;
    if (ratio < 0.02 || ratio > 0.92) throw new Error('no person found in matte');
    mctx.putImageData(img, 0, 0);
    return { mask, model: 'MODNet' };
  };
  return withTimeout(run(), 90000);
}

let compositeCache: any = null; const clamp255 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

/**
 * Composite the person over a solid background colour with clean edges:
 * - the matte is upscaled with bilinear smoothing (no erosion, no shifted
 *   copies, no blur filter on the alpha — those tore the old edges);
 * - a gentle alpha remap (controlled by `edge`) trims the faint fringe
 *   where background colour is mixed in, while keeping soft hair strands;
 * - semi-transparent edge pixels are colour-decontaminated by unmixing
 *   them from a local background estimate (heavily downscaled original),
 *   which removes the white/pale halo around hair and shoulders;
 * - interior pixels (alpha ~1) keep their original colour, so the person
 *   stays sharp and intact;
 * - brightness (-50..50) and auto-enhance are applied in the same pass, so
 *   preview, single download and print sheet all match.
 */
export function buildCleanComposite(
  src: HTMLCanvasElement,
  mask: HTMLCanvasElement | null,
  colorValue: string,
  edge: number,
  brightness: number,
  enhance: boolean,
): HTMLCanvasElement {
  if (compositeCache && compositeCache.src === src && compositeCache.mask === mask && compositeCache.colorValue === colorValue && compositeCache.edge === edge && compositeCache.brightness === brightness && compositeCache.enhance === enhance) return compositeCache.result; const w = src.width;
  const h = src.height;
  const sctx = src.getContext('2d')!;
  const srcData = sctx.getImageData(0, 0, w, h);
  const px = srcData.data;
  let alpha: Uint8ClampedArray | null = null;
  let bg: Uint8ClampedArray | null = null;
  if (mask && colorValue !== 'original') {
    const alphaCanvas = document.createElement('canvas');
    alphaCanvas.width = w;
    alphaCanvas.height = h;
    const actx = alphaCanvas.getContext('2d')!;
    actx.imageSmoothingEnabled = true;
    actx.imageSmoothingQuality = 'high';
    actx.drawImage(mask, 0, 0, w, h);
    alpha = actx.getImageData(0, 0, w, h).data;
    const small = document.createElement('canvas');
    small.width = Math.max(8, Math.round(w / 28));
    small.height = Math.max(8, Math.round(h / 28));
    const smctx = small.getContext('2d')!;
    smctx.imageSmoothingEnabled = true;
    smctx.imageSmoothingQuality = 'high';
    smctx.drawImage(src, 0, 0, small.width, small.height);
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = w;
    bgCanvas.height = h;
    const bctx = bgCanvas.getContext('2d')!;
    bctx.imageSmoothingEnabled = true;
    bctx.imageSmoothingQuality = 'high';
    bctx.drawImage(small, 0, 0, w, h);
    bg = bctx.getImageData(0, 0, w, h).data;
  }
  let gain = 1;
  if (enhance) {
    let sum = 0;
    let count = 0;
    for (let i = 0; i < px.length; i += 64) {
      if (alpha && alpha[i] < 230) continue;
      sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
      count++;
    }
    if (count > 0) {
      const mean = sum / count;
      if (mean > 8) gain = Math.max(0.94, Math.min(1.38, 140 / mean));
    }
  }
  const brightAdd = brightness * 1.2;
  const low = 0.06 + (edge / 100) * 0.12; const edgeWidth = 0.62 - (edge / 100) * 0.3;
  const out = new ImageData(w, h);
  const op = out.data;
  for (let i = 0; i < px.length; i += 4) {
    let r = px[i];
    let g = px[i + 1];
    let b = px[i + 2];
    let aOut = 255;
    if (alpha && bg) {
      const a = alpha[i] / 255;
      if (a <= low) {
        op[i + 3] = 0;
        continue;
      }
      const t = Math.min(1, (a - low) / edgeWidth);
      aOut = Math.round(255 * Math.pow(t * t * (3 - 2 * t), 0.9));
      if (a < 0.98) {
        const denom = Math.max(a, 0.18);
        const strength = a > 0.35 ? 0.95 : 0.75;
        const fr = clamp255(Math.min(r + 60, (r - (1 - a) * bg[i]) / denom));
        const fg = clamp255(Math.min(g + 60, (g - (1 - a) * bg[i + 1]) / denom));
        const fb = clamp255(Math.min(b + 60, (b - (1 - a) * bg[i + 2]) / denom));
        r = r + (fr - r) * strength;
        g = g + (fg - g) * strength;
        b = b + (fb - b) * strength;
      }
    }
    if (enhance) {
      r = (r * gain - 128) * 1.13 + 128;
      g = (g * gain - 128) * 1.13 + 128;
      b = (b * gain - 128) * 1.13 + 128;
      const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = gray + (r - gray) * 1.18;
      g = gray + (g - gray) * 1.18;
      b = gray + (b - gray) * 1.18;
    }
    op[i] = clamp255(r + brightAdd);
    op[i + 1] = clamp255(g + brightAdd);
    op[i + 2] = clamp255(b + brightAdd);
    op[i + 3] = aOut;
  }
  const person = document.createElement('canvas');
  person.width = w;
  person.height = h;
  person.getContext('2d')!.putImageData(out, 0, 0);
  const result = document.createElement('canvas');
  result.width = w;
  result.height = h;
  const rctx = result.getContext('2d')!;
  if (alpha) {
    rctx.fillStyle = colorValue;
    rctx.fillRect(0, 0, w, h);
  }
  rctx.drawImage(person, 0, 0); compositeCache = { src, mask, colorValue, edge, brightness, enhance, result };
  return result;
}
