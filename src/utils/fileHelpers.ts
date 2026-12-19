export function sanitizeFileName(raw: string, fallback = 'Scanly-Document'): string {
  const cleaned = raw
    .trim()
    .replace(/\.(pdf|jpg|jpeg|png|heic|heif)$/i, '')
    .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned.length > 0 ? cleaned.slice(0, 80) : fallback;
}

export function isHeicFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  return (
    mime === 'image/heic' ||
    mime === 'image/heif' ||
    mime === 'image/heic-sequence' ||
    mime === 'image/heif-sequence' ||
    name.endsWith('.heic') ||
    name.endsWith('.heif')
  );
}

export function isSupportedImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  if (isHeicFile(file)) return true;
  const name = (file.name || '').toLowerCase();
  return /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/.test(name);
}

/**
 * Loads any photo (including iPhone HEIC/HEIF) with correct EXIF orientation
 * and high sharpness. On iOS Safari, HEIC decodes natively; on browsers without
 * native HEIC decoding, converts cleanly client-side via heic2any.
 */
// Safe iOS Safari canvas dimension limit (~16MP) to avoid blank canvases on mobile
const IOS_SAFE_MAX_DIM = 4096;

export async function loadOrientedImage(
  source: File | Blob | string,
  maxDimension: number | null = null
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  let blob: Blob;
  if (typeof source === 'string') {
    const res = await fetch(source);
    blob = await res.blob();
  } else {
    blob = source;
  }

  let decoded: { drawable: CanvasImageSource; width: number; height: number; close?: () => void };
  try {
    decoded = await decodeBlob(blob);
  } catch (err) {
    // Fallback conversion for iPhone HEIC/HEIF photos on non-Safari browsers
    if (source instanceof File && isHeicFile(source)) {
      const heicModule = await import('heic2any');
      const convert = heicModule.default;
      const converted = await convert({
        blob: source,
        toType: 'image/jpeg',
        quality: 1.0,
      });
      const jpgBlob = Array.isArray(converted) ? converted[0] : converted;
      decoded = await decodeBlob(jpgBlob);
    } else {
      throw err;
    }
  }

  const longest = Math.max(decoded.width, decoded.height);
  const limit = maxDimension === null ? IOS_SAFE_MAX_DIM : Math.min(maxDimension, IOS_SAFE_MAX_DIM);
  const scale = longest > limit ? limit / longest : 1;
  const targetW = Math.max(1, Math.round(decoded.width * scale));
  const targetH = Math.max(1, Math.round(decoded.height * scale));

  // Keep exact 1:1 original pixels whenever within safe canvas limit
  const canvas =
    scale === 1
      ? drawNative1to1(decoded.drawable, targetW, targetH)
      : drawResampled(decoded.drawable, decoded.width, decoded.height, targetW, targetH);
  decoded.close?.();

  return { canvas, width: targetW, height: targetH };
}

function drawNative1to1(source: CanvasImageSource, width: number, height: number): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0, width, height);
  }
  return out;
}

async function decodeBlob(
  blob: Blob
): Promise<{ drawable: CanvasImageSource; width: number; height: number; close?: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
      return {
        drawable: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement below (essential for older iOS Safari builds)
    }
  }
  const img = await loadHtmlImage(blob);
  return {
    drawable: img,
    width: img.naturalWidth,
    height: img.naturalHeight,
  };
}

function loadHtmlImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = url;
  });
}

/**
 * Multi-step mipmap downsampling preserves sharp eyes, hair, and text when shrinking
 * large smartphone photos (e.g. 4032×3024) down to target sizes.
 */
export function drawResampled(
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(dstW));
  out.height = Math.max(1, Math.round(dstH));
  const outCtx = out.getContext('2d');
  if (!outCtx) return out;

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';

  // If shrinking by more than 2×, step down by halves to avoid aliasing and blur
  if (srcW > out.width * 2 || srcH > out.height * 2) {
    let currW = Math.max(out.width, Math.round(srcW * 0.5));
    let currH = Math.max(out.height, Math.round(srcH * 0.5));
    let temp = document.createElement('canvas');
    temp.width = currW;
    temp.height = currH;
    let tctx = temp.getContext('2d');
    if (tctx) {
      tctx.imageSmoothingEnabled = true;
      tctx.imageSmoothingQuality = 'high';
      tctx.drawImage(source, 0, 0, currW, currH);

      while (currW * 0.5 > out.width && currH * 0.5 > out.height) {
        const nextW = Math.round(currW * 0.5);
        const nextH = Math.round(currH * 0.5);
        const nextCanvas = document.createElement('canvas');
        nextCanvas.width = nextW;
        nextCanvas.height = nextH;
        const nctx = nextCanvas.getContext('2d');
        if (!nctx) break;
        nctx.imageSmoothingEnabled = true;
        nctx.imageSmoothingQuality = 'high';
        nctx.drawImage(temp, 0, 0, nextW, nextH);
        temp = nextCanvas;
        currW = nextW;
        currH = nextH;
      }

      outCtx.drawImage(temp, 0, 0, out.width, out.height);
      return out;
    }
  }

  outCtx.drawImage(source, 0, 0, out.width, out.height);
  return out;
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  // Keep URL alive longer so iOS Safari completes download cleanly
  setTimeout(() => {
    if (a.parentNode) document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 10000);
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType = 'image/jpeg',
  quality = 0.96
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create image file.'));
      },
      mimeType,
      quality
    );
  });
}

export function cloneCanvas(source: HTMLCanvasElement): HTMLCanvasElement {
  const copy = document.createElement('canvas');
  copy.width = source.width;
  copy.height = source.height;
  const ctx = copy.getContext('2d');
  if (ctx) ctx.drawImage(source, 0, 0);
  return copy;
}
