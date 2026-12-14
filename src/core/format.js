// Number, date and text formatting.
import { app } from "./app.js";

/** @param {number} n */
export const int = (n) => Math.round(n).toLocaleString("en-US");
// 18,400,000 → 18.4M · 719,000 → 719K
/** @param {number} n */
export const compact = (n) => {
  /** @param {number} v @param {string} unit */
  const fmt = (v, unit) => (v >= 100 ? Math.round(v) : +v.toFixed(1)) + unit;
  if (n >= 1e9) return fmt(n / 1e9, "B");
  if (n >= 1e6) return fmt(n / 1e6, "M");
  if (n >= 1e4) return fmt(n / 1e3, "K");
  return int(n);
};
/** @param {number} x */
export const pct = (x, d = 1) => (x * 100).toFixed(d) + "%";
/** @param {number} x */
export const signedPct = (x, d = 0) => (x >= 0 ? "+" : "−") + Math.abs(x * 100).toFixed(d) + "%";
/** @param {number} x */
export const times = (x) => (x >= 10 ? x.toFixed(0) : x.toFixed(1)) + "×";
/** @param {Date} d */
export const md = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
/** @param {string} iso */
export const ago = (iso) => {
  const mins = Math.round((+app.now - +new Date(iso)) / 60000);
  if (mins < 60) return `${Math.max(mins, 1)} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
};
/** @param {number} hours */
export const age = (hours) => {
  if (hours < 24) return `${Math.round(hours)}h`;
  const d = hours / 24;
  if (d < 60) return `${Math.floor(d)}d`;
  if (d < 365) return `${Math.round(d / 30)} mo`;
  return `${+(d / 365).toFixed(1)} yr`;
};
// Growth as "+12%", or "New" when there was nothing to compare with.
/** @param {number | null | undefined} v */
export const growthText = (v) => (v == null ? "New" : signedPct(v));

/** @type {Record<import("../types").Outcome, string>} */
export const OUTCOME = { took_off: "Took off", did_ok: "Did OK", cold: "Cold start" };
/** @type {Record<string, string>} */
const CAT_SINGULAR = { Hats: "hat", Hair: "hair item", Backgrounds: "background" };
/** @param {string} c */
export const catName = (c) => CAT_SINGULAR[c] || c.toLowerCase();

/** @param {unknown} s */
export const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/** @param {string} n */
export const initials = (n) => n.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
