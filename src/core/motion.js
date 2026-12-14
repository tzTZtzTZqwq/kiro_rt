// Motion helpers.
// Animations run on navigation (new page, drawer open/forward/back) and on filter changes,
// never on re-renders caused by clicks like Follow, so nothing replays unexpectedly.
export const motionOK = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;

// Give each element an index for staggered CSS delays.
/** @param {HTMLElement[]} els */
export const stagger = (els, cap = 18) => els.forEach((el, i) => el.style.setProperty("--i", String(Math.min(i, cap))));

// Restart a class-driven animation on an element.
/** @param {HTMLElement} el @param {string} cls */
export const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

// Count a number up from 0, keeping its formatting ("9,860", "18.4M", "+11,100", "14×", "60 R$").
/** @param {HTMLElement} el */
export const countUp = (el, ms = 800) => {
  if (el.children.length) return;
  const text = (el.textContent || "").trim();
  const m = text.match(/^([+−-]?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
  if (!m) return;
  const [, sign, num, rest] = m;
  const target = parseFloat(num.replace(/,/g, ""));
  if (!target) return;
  const dec = (num.split(".")[1] || "").length, comma = num.includes(",");
  /** @param {number} v */
  const fmt = (v) => sign + (comma ? v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec)) + rest;
  const t0 = performance.now();
  /** @param {number} t */
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = k < 1 ? fmt(target * e) : text;
    if (k < 1 && el.isConnected) requestAnimationFrame(step);
  };
  el.textContent = fmt(0);
  requestAnimationFrame(step);
};
