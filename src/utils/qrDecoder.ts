import jsQR from 'jsqr';
import {
  BarcodeFormat,
  BinaryBitmap,
  DecodeHintType,
  GlobalHistogramBinarizer,
  HybridBinarizer,
  InvertedLuminanceSource,
  QRCodeReader,
  RGBLuminanceSource,
} from '@zxing/library';

export interface RgbaBuffer {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

const resolvedJsQr: typeof jsQR =
  typeof (jsQR as unknown as { default?: typeof jsQR })?.default === 'function'
    ? (jsQR as unknown as { default: typeof jsQR }).default
    : jsQR;

const zxingReader = new QRCodeReader();
const zxingHintsHard = new Map<DecodeHintType, unknown>([
  [DecodeHintType.TRY_HARDER, true],
  [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]],
]);
const zxingHintsFast = new Map<DecodeHintType, unknown>([
  [DecodeHintType.TRY_HARDER, false],
  [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]],
]);

let barcodeDetectorPromise: Promise<any | null> | null = null;

async function getNativeBarcodeDetector(): Promise<any | null> {
  if (typeof window === 'undefined') return null;
  const DetectorCtor = (window as unknown as { BarcodeDetector?: any }).BarcodeDetector;
  if (!DetectorCtor) return null;
  if (!barcodeDetectorPromise) {
    barcodeDetectorPromise = (async () => {
      try {
        if (typeof DetectorCtor.getSupportedFormats === 'function') {
          const formats: string[] = await DetectorCtor.getSupportedFormats();
          if (!formats.includes('qr_code')) return null;
        }
        return new DetectorCtor({ formats: ['qr_code'] });
      } catch {
        return null;
      }
    })();
  }
  return barcodeDetectorPromise;
}

async function tryNativeBarcodeDetector(source: CanvasImageSource): Promise<string | null> {
  try {
    const detector = await getNativeBarcodeDetector();
    if (!detector) return null;
    const barcodes = await detector.detect(source);
    if (Array.isArray(barcodes)) {
      for (const b of barcodes) {
        if (typeof b?.rawValue === 'string' && b.rawValue.trim()) {
          return b.rawValue;
        }
      }
    }
  } catch {
    // Ignore native BarcodeDetector errors and fall through to JS decoders
  }
  return null;
}

function tryJsQr(rgba: Uint8ClampedArray, width: number, height: number): string | null {
  try {
    const res = resolvedJsQr(rgba, width, height, { inversionAttempts: 'attemptBoth' });
    return res?.data && res.data.trim() ? res.data : null;
  } catch {
    return null;
  }
}

function tryZxingOnGray(
  gray: Uint8ClampedArray,
  width: number,
  height: number,
  hard: boolean
): string | null {
  const hints = hard ? zxingHintsHard : zxingHintsFast;
  const source = new RGBLuminanceSource(gray, width, height);

  for (const Binarizer of [HybridBinarizer, GlobalHistogramBinarizer]) {
    try {
      const bitmap = new BinaryBitmap(new Binarizer(source));
      const res = zxingReader.decode(bitmap, hints);
      const text = res?.getText?.();
      if (text && text.trim()) return text;
    } catch {
      // Continue trying next binarizer
    }
  }

  // Try inverted luminance (e.g., white modules on dark background)
  try {
    const invSource = new InvertedLuminanceSource(source);
    for (const Binarizer of [HybridBinarizer, GlobalHistogramBinarizer]) {
      try {
        const bitmap = new BinaryBitmap(new Binarizer(invSource));
        const res = zxingReader.decode(bitmap, hints);
        const text = res?.getText?.();
        if (text && text.trim()) return text;
      } catch {
        // Continue
      }
    }
  } catch {
    // Ignore inverted failure
  }

  return null;
}

function rgbaToWhiteCompositedGray(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): { gray: Uint8ClampedArray; whiteRgba: Uint8ClampedArray; min: number; max: number; hasColor: boolean } {
  const len = width * height;
  const gray = new Uint8ClampedArray(len);
  const whiteRgba = new Uint8ClampedArray(len * 4);
  let min = 255;
  let max = 0;
  let hasColor = false;

  for (let i = 0; i < len; i++) {
    const idx = i * 4;
    const a = rgba[idx + 3] / 255;
    const r = Math.round(rgba[idx] * a + 255 * (1 - a));
    const g = Math.round(rgba[idx + 1] * a + 255 * (1 - a));
    const b = Math.round(rgba[idx + 2] * a + 255 * (1 - a));

    whiteRgba[idx] = r;
    whiteRgba[idx + 1] = g;
    whiteRgba[idx + 2] = b;
    whiteRgba[idx + 3] = 255;

    if (!hasColor && (Math.abs(r - g) > 22 || Math.abs(g - b) > 22)) {
      hasColor = true;
    }

    const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    gray[i] = lum;
    if (lum < min) min = lum;
    if (lum > max) max = lum;
  }

  return { gray, whiteRgba, min, max, hasColor };
}

function computeOtsuThreshold(gray: Uint8ClampedArray): number {
  const hist = new Int32Array(256);
  for (let i = 0; i < gray.length; i++) hist[gray[i]]++;

  const total = gray.length;
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];

  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let best = 128;

  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;

    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > maxVar) {
      maxVar = between;
      best = t;
    }
  }
  return best;
}

function thresholdGrayToRgba(gray: Uint8ClampedArray, threshold: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(gray.length * 4);
  for (let i = 0; i < gray.length; i++) {
    const v = gray[i] > threshold ? 255 : 0;
    const idx = i * 4;
    out[idx] = v;
    out[idx + 1] = v;
    out[idx + 2] = v;
    out[idx + 3] = 255;
  }
  return out;
}

function localAdaptiveThresholdRgba(
  gray: Uint8ClampedArray,
  width: number,
  height: number,
  radius = 12,
  bias = 8
): Uint8ClampedArray {
  const w1 = width + 1;
  const integral = new Float64Array(w1 * (height + 1));

  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    const rowOff = y * width;
    const intRow = (y + 1) * w1;
    const prevIntRow = y * w1;
    for (let x = 0; x < width; x++) {
      rowSum += gray[rowOff + x];
      integral[intRow + x + 1] = integral[prevIntRow + x + 1] + rowSum;
    }
  }

  const out = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(height - 1, y + radius);
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(width - 1, x + radius);
      const count = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sum =
        integral[(y1 + 1) * w1 + (x1 + 1)] -
        integral[y0 * w1 + (x1 + 1)] -
        integral[(y1 + 1) * w1 + x0] +
        integral[y0 * w1 + x0];
      const mean = sum / count;
      const pos = y * width + x;
      const v = gray[pos] > mean - bias ? 255 : 0;
      const idx = pos * 4;
      out[idx] = v;
      out[idx + 1] = v;
      out[idx + 2] = v;
      out[idx + 3] = 255;
    }
  }
  return out;
}

// 3x3 morphological dark-pixel dilation bridges thin gaps between rounded/dotted QR modules
function dilateDarkRgba(binRgba: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(binRgba);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      if (binRgba[idx] === 0) continue;
      let darkNeighbors = 0;
      if (binRgba[((y - 1) * width + x) * 4] === 0) darkNeighbors++;
      if (binRgba[((y + 1) * width + x) * 4] === 0) darkNeighbors++;
      if (binRgba[(y * width + (x - 1)) * 4] === 0) darkNeighbors++;
      if (binRgba[(y * width + (x + 1)) * 4] === 0) darkNeighbors++;
      if (darkNeighbors >= 2) {
        out[idx] = 0;
        out[idx + 1] = 0;
        out[idx + 2] = 0;
      }
    }
  }
  return out;
}

function padBufferWithWhiteQuietZone(buf: RgbaBuffer, pad: number): RgbaBuffer {
  const nw = buf.width + pad * 2;
  const nh = buf.height + pad * 2;
  const out = new Uint8ClampedArray(nw * nh * 4);
  out.fill(255);

  for (let y = 0; y < buf.height; y++) {
    const srcStart = y * buf.width * 4;
    const dstStart = ((y + pad) * nw + pad) * 4;
    for (let x = 0; x < buf.width; x++) {
      const si = srcStart + x * 4;
      const di = dstStart + x * 4;
      const a = buf.data[si + 3] / 255;
      out[di] = Math.round(buf.data[si] * a + 255 * (1 - a));
      out[di + 1] = Math.round(buf.data[si + 1] * a + 255 * (1 - a));
      out[di + 2] = Math.round(buf.data[si + 2] * a + 255 * (1 - a));
      out[di + 3] = 255;
    }
  }
  return { data: out, width: nw, height: nh };
}

/**
 * Pure pixel-buffer multi-engine QR decoder (works in Browser and Node).
 * Runs jsQR + ZXing across white-composited, quiet-zone-padded, contrast-stretched,
 * Otsu, local-adaptive, RGB-channel-isolated, and dot-bridged passes.
 */
export function decodeQrFromRgbaBuffer(
  buf: RgbaBuffer,
  options: { fastOnly?: boolean; addQuietZoneIfNeeded?: boolean } = {}
): string | null {
  const { width, height, data } = buf;
  if (!width || !height || data.length < width * height * 4) return null;

  const { gray, whiteRgba, min, max, hasColor } = rgbaToWhiteCompositedGray(data, width, height);

  // 1. Direct jsQR on white-composited RGBA
  const jsDirect = tryJsQr(whiteRgba, width, height);
  if (jsDirect) return jsDirect;

  // 2. Direct ZXing (handles styled/rounded/center-logo QRs that jsQR misses)
  const zxDirect = tryZxingOnGray(gray, width, height, !options.fastOnly);
  if (zxDirect) return zxDirect;

  if (options.fastOnly) return null;

  // 3. Ensure generous white quiet zone around tight-cropped QRs
  if (options.addQuietZoneIfNeeded !== false) {
    const pad = Math.max(24, Math.round(Math.max(width, height) * 0.08));
    const padded = padBufferWithWhiteQuietZone({ data: whiteRgba, width, height }, pad);
    const pGray = rgbaToWhiteCompositedGray(padded.data, padded.width, padded.height).gray;

    const jsPadded = tryJsQr(padded.data, padded.width, padded.height);
    if (jsPadded) return jsPadded;

    const zxPadded = tryZxingOnGray(pGray, padded.width, padded.height, true);
    if (zxPadded) return zxPadded;
  }

  // 4. Contrast-stretched grayscale (rescues low-contrast / washed-out / colored QRs)
  if (max - min > 12 && (min > 15 || max < 240)) {
    const stretched = new Uint8ClampedArray(gray.length);
    const span = max - min;
    for (let i = 0; i < gray.length; i++) {
      stretched[i] = Math.round(((gray[i] - min) * 255) / span);
    }
    const zxStretched = tryZxingOnGray(stretched, width, height, true);
    if (zxStretched) return zxStretched;

    const otsuStretched = computeOtsuThreshold(stretched);
    const binStretched = thresholdGrayToRgba(stretched, otsuStretched);
    const jsStretched = tryJsQr(binStretched, width, height);
    if (jsStretched) return jsStretched;
  }

  // 5. Otsu adaptive threshold + multiple manual thresholds + rounded-dot dilation
  const otsu = computeOtsuThreshold(gray);
  const candidateThresholds = Array.from(new Set([otsu, 140, 175, 95]));
  for (const th of candidateThresholds) {
    const bin = thresholdGrayToRgba(gray, th);
    const jsBin = tryJsQr(bin, width, height);
    if (jsBin) return jsBin;

    if (th === otsu) {
      const dilated = dilateDarkRgba(bin, width, height);
      const jsDilated = tryJsQr(dilated, width, height);
      if (jsDilated) return jsDilated;
    }
  }

  // 6. RGB channel isolation for brightly colored QRs (e.g., magenta/cyan/red/blue on white)
  if (hasColor) {
    for (let ch = 0; ch < 3; ch++) {
      const chGray = new Uint8ClampedArray(width * height);
      for (let i = 0; i < chGray.length; i++) {
        chGray[i] = whiteRgba[i * 4 + ch];
      }
      const zxCh = tryZxingOnGray(chGray, width, height, true);
      if (zxCh) return zxCh;

      const chOtsu = computeOtsuThreshold(chGray);
      const jsCh = tryJsQr(thresholdGrayToRgba(chGray, chOtsu), width, height);
      if (jsCh) return jsCh;
    }
  }

  // 7. Local block-adaptive thresholding for shadows & uneven lighting gradients
  const localRgba = localAdaptiveThresholdRgba(
    gray,
    width,
    height,
    Math.max(8, Math.round(Math.min(width, height) * 0.04)),
    8
  );
  const jsLocal = tryJsQr(localRgba, width, height);
  if (jsLocal) return jsLocal;

  const localGray = rgbaToWhiteCompositedGray(localRgba, width, height).gray;
  const zxLocal = tryZxingOnGray(localGray, width, height, true);
  if (zxLocal) return zxLocal;

  return null;
}

function drawOnWhiteCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dw: number,
  dh: number,
  pad = 0,
  smoothing = true,
  angleDeg = 0
): RgbaBuffer | null {
  if (dw <= 0 || dh <= 0 || sw <= 0 || sh <= 0) return null;
  const totalW = dw + pad * 2;
  const totalH = dh + pad * 2;
  canvas.width = totalW;
  canvas.height = totalH;
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, totalW, totalH);
  ctx.imageSmoothingEnabled = smoothing;

  if (angleDeg !== 0) {
    ctx.translate(totalW / 2, totalH / 2);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.drawImage(source, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
  } else {
    ctx.drawImage(source, sx, sy, sw, sh, pad, pad, dw, dh);
  }
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, totalW, totalH);
  return { data: imgData.data, width: imgData.width, height: imgData.height };
}

/**
 * Full browser multi-pass QR image decoder supporting PNG, JPG, WebP, SVG,
 * transparent backgrounds, tight crops, tiny QRs, full-screen screenshots,
 * rotated/tilted QRs, colored/styled QRs, and center-logo QRs.
 */
export async function decodeQrFromImageSource(
  source: HTMLImageElement | HTMLVideoElement,
  srcW: number,
  srcH: number
): Promise<string | null> {
  if (!srcW || !srcH || typeof document === 'undefined') return null;

  // Pass 0: Hardware-accelerated native BarcodeDetector (when supported by browser)
  const nativeDirect = await tryNativeBarcodeDetector(source);
  if (nativeDirect) return nativeDirect;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const maxSrcDim = Math.max(srcW, srcH);

  // Pass 1: White-composited image preserving high detail up to 1800px
  const scale1 = maxSrcDim > 1800 ? 1800 / maxSrcDim : 1;
  const w1 = Math.max(1, Math.round(srcW * scale1));
  const h1 = Math.max(1, Math.round(srcH * scale1));
  const buf1 = drawOnWhiteCanvas(canvas, ctx, source, 0, 0, srcW, srcH, w1, h1, 0, true);
  if (buf1) {
    const res1 = decodeQrFromRgbaBuffer(buf1);
    if (res1) return res1;
  }

  // Pass 2: Generous white quiet-zone padding + crisp pixel upscaling for small/tight QRs
  const targetMax = maxSrcDim < 420 ? 560 : Math.min(1100, maxSrcDim);
  const scale2 = targetMax / maxSrcDim;
  const w2 = Math.max(1, Math.round(srcW * scale2));
  const h2 = Math.max(1, Math.round(srcH * scale2));
  const pad2 = Math.max(36, Math.round(Math.max(w2, h2) * 0.09));
  const crispUpscale = scale2 > 1.05;
  const buf2 = drawOnWhiteCanvas(
    canvas,
    ctx,
    source,
    0,
    0,
    srcW,
    srcH,
    w2,
    h2,
    pad2,
    !crispUpscale
  );
  if (buf2) {
    const nativePadded = await tryNativeBarcodeDetector(canvas);
    if (nativePadded) return nativePadded;

    const res2 = decodeQrFromRgbaBuffer(buf2);
    if (res2) return res2;
  }

  // Pass 3: Sub-region crops at full native resolution (essential for mobile payment/page screenshots)
  if (maxSrcDim >= 480) {
    const cropBoxes: Array<[number, number, number, number]> = [
      [Math.round(srcW * 0.15), Math.round(srcH * 0.15), Math.round(srcW * 0.7), Math.round(srcH * 0.7)],
      [Math.round(srcW * 0.1), Math.round(srcH * 0.05), Math.round(srcW * 0.8), Math.round(srcH * 0.55)],
      [Math.round(srcW * 0.1), Math.round(srcH * 0.35), Math.round(srcW * 0.8), Math.round(srcH * 0.6)],
    ];
    for (const [cx, cy, cw, ch] of cropBoxes) {
      if (cw < 40 || ch < 40) continue;
      const cScale = Math.min(1, 950 / Math.max(cw, ch));
      const dw = Math.max(1, Math.round(cw * cScale));
      const dh = Math.max(1, Math.round(ch * cScale));
      const cropBuf = drawOnWhiteCanvas(canvas, ctx, source, cx, cy, cw, ch, dw, dh, 32, true);
      if (cropBuf) {
        const resCrop = decodeQrFromRgbaBuffer(cropBuf);
        if (resCrop) return resCrop;
      }
    }
  }

  // Pass 4: Orthogonal and fine-angle rotations (90°, 180°, 270°, ±10°, ±20°)
  const rotMax = Math.min(720, Math.max(360, maxSrcDim));
  const rScale = rotMax / maxSrcDim;
  const rw = Math.max(1, Math.round(srcW * rScale));
  const rh = Math.max(1, Math.round(srcH * rScale));
  const diagPad = Math.round(Math.hypot(rw, rh) * 0.16) + 28;
  for (const angle of [90, 180, 270, -10, 10, -22, 22]) {
    const rotBuf = drawOnWhiteCanvas(
      canvas,
      ctx,
      source,
      0,
      0,
      srcW,
      srcH,
      rw,
      rh,
      diagPad,
      true,
      angle
    );
    if (rotBuf) {
      const nativeRot = await tryNativeBarcodeDetector(canvas);
      if (nativeRot) return nativeRot;

      const resRot = decodeQrFromRgbaBuffer(rotBuf, { addQuietZoneIfNeeded: false });
      if (resRot) return resRot;
    }
  }

  // Pass 5: Downscaled smoothing pass (helps overly noisy / large blurry camera shots)
  if (maxSrcDim > 520) {
    const scale5 = 440 / maxSrcDim;
    const w5 = Math.max(1, Math.round(srcW * scale5));
    const h5 = Math.max(1, Math.round(srcH * scale5));
    const buf5 = drawOnWhiteCanvas(canvas, ctx, source, 0, 0, srcW, srcH, w5, h5, 28, true);
    if (buf5) {
      const res5 = decodeQrFromRgbaBuffer(buf5, { addQuietZoneIfNeeded: false });
      if (res5) return res5;
    }
  }

  return null;
}

/**
 * Fast live camera frame QR decoder (runs native BarcodeDetector, jsQR, and ZXing
 * plus center-crop/threshold fallback when needed without bogging down frame intervals).
 */
export async function decodeQrFromVideoFrame(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  frameCount: number
): Promise<string | null> {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return null;

  const nativeMatch = await tryNativeBarcodeDetector(video);
  if (nativeMatch) return nativeMatch;

  const scale = Math.min(1, 960 / Math.max(vw, vh));
  const w = Math.max(1, Math.round(vw * scale));
  const h = Math.max(1, Math.round(vh * scale));
  const fullBuf = drawOnWhiteCanvas(canvas, ctx, video, 0, 0, vw, vh, w, h, 0, true);
  if (fullBuf) {
    // Run full multi-threshold/ZXing pass every 3rd frame so camera stays responsive
    const res = decodeQrFromRgbaBuffer(fullBuf, {
      fastOnly: frameCount % 3 !== 0,
      addQuietZoneIfNeeded: false,
    });
    if (res) return res;
  }

  // Every 2nd frame also scan center 60% viewfinder region
  if (frameCount % 2 === 1) {
    const cw = Math.round(vw * 0.65);
    const ch = Math.round(vh * 0.65);
    const cx = Math.round((vw - cw) / 2);
    const cy = Math.round((vh - ch) / 2);
    const dw = Math.min(640, cw);
    const dh = Math.min(640, Math.round((ch * dw) / Math.max(1, cw)));
    const centerBuf = drawOnWhiteCanvas(canvas, ctx, video, cx, cy, cw, ch, dw, dh, 24, true);
    if (centerBuf) {
      const resCenter = decodeQrFromRgbaBuffer(centerBuf, {
        fastOnly: false,
        addQuietZoneIfNeeded: false,
      });
      if (resCenter) return resCenter;
    }
  }

  return null;
}
