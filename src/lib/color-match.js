// Colour-and-tone image matching used by Visual Search.
// Compares a hue histogram plus saturation, brightness and how much of the image is grey.
// Runs fully in the browser. A real version would use an image-embedding model.
const SIZE = 40;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { willReadFrequently: true }));

/** @returns {import("../types").ImageFeatures | null} */
const extract = () => {
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  const bins = new Array(18).fill(0);
  let n = 0, sSum = 0, vSum = 0, grey = 0, wSum = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue; // ignore transparent background
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    const v = max, s = max ? d / max : 0;
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    n++; sSum += s; vSum += v;
    const w = s * v;
    if (w < 0.08) { grey++; continue; }
    bins[Math.floor(h / 20) % 18] += w; wSum += w;
  }
  if (!n) return null;
  // Normalise, then blur across neighbouring hues so close colours still match.
  const norm = bins.map((x) => (wSum ? x / wSum : 0));
  const smooth = norm.map((x, i) => 0.5 * x + 0.25 * (norm[(i + 17) % 18] + norm[(i + 1) % 18]));
  return { bins: smooth, sat: sSum / n, val: vSum / n, grey: grey / n };
};

// Features of a loaded <img>, or null if it's fully transparent.
// Throws if the image can't be read (e.g. a cross-origin image without CORS).
/** @param {HTMLImageElement} img */
export const imageFeatures = (img) => {
  // Centre-crop to a square so wide images aren't squashed.
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.drawImage(img, sx, sy, side, side, 0, 0, SIZE, SIZE);
  return extract();
};

// 0 (nothing alike) … 1 (identical colours and tone).
/** @param {import("../types").ImageFeatures} a @param {import("../types").ImageFeatures} b */
export const similarity = (a, b) => {
  let inter = 0;
  for (let i = 0; i < 18; i++) inter += Math.min(a.bins[i], b.bins[i]);
  const tone = 1 - (Math.abs(a.val - b.val) + Math.abs(a.sat - b.sat) + Math.abs(a.grey - b.grey)) / 3;
  return 0.7 * inter + 0.3 * tone;
};

// Up to 3 dominant colours, as CSS colours for the "colors found" swatches.
/** @param {import("../types").ImageFeatures} f */
export const dominantColors = (f) => f.bins.map((w, i) => /** @type {[number, number]} */ ([w, i])).filter(([w]) => w > 0.12).sort((x, y) => y[0] - x[0]).slice(0, 3)
  .map(([, i]) => `hsl(${i * 20 + 10}, ${Math.round(40 + f.sat * 50)}%, ${Math.round(30 + f.val * 35)}%)`);
