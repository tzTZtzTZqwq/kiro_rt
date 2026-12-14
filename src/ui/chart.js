// Line chart: an item's favorites (solid) vs. the typical launch (dashed).
import { app } from "../core/app.js";
import { $, $$, esc } from "../core/dom.js";
import { int, times, age, catName } from "../core/format.js";
import { CHECKPOINTS, isCheckpoint, favAt } from "../data/model.js";
import { bindTip } from "./feedback.js";

/** @param {number} v */
const niceMax = (v) => {
  const rough = (v * 1.05) / 4 || 1;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  return /** @type {number} */ ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * mag).find((s) => s >= rough)) * 4;
};
/** @param {number} v */
const axisNum = (v) => (v >= 1e6 ? +(v / 1e6).toFixed(1) + "M" : v >= 1e3 ? +(v / 1e3).toFixed(1) + "K" : int(v));

/** @param {HTMLElement | null} el @param {import("../types").ChartConfig} cfg */
export const renderChart = (el, cfg) => {
  if (!el) return;
  const W = el.clientWidth || 420, H = el.clientHeight || 200;
  const pad = { t: 10, r: 12, b: 24, l: 46 };
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const max = niceMax(Math.max(4, ...cfg.series.filter((v) => v != null), ...cfg.bench.filter((v) => v != null)));
  /** @param {number} v */
  const x = (v) => pad.l + (iw * v) / cfg.xMax;
  /** @param {number} v */
  const y = (v) => pad.t + ih - (v / max) * ih;
  /** @param {(number | null)[]} vals */
  const path = (vals) => vals.map((v, i) => (v == null ? null : [x(cfg.xs[i].x), y(v)])).filter(/** @returns {p is number[]} */ (p) => !!p)
    .map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(cfg.ariaLabel || "")}">
      <defs><linearGradient id="fill-${el.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--primary)" stop-opacity=".22"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/>
      </linearGradient></defs>`;
  for (let k = 0; k <= 4; k++) {
    const v = (max * k) / 4, yy = y(v);
    s += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}"/><text class="axis" x="${pad.l - 8}" y="${yy + 4}" text-anchor="end">${axisNum(v)}</text>`;
  }
  cfg.ticks.forEach((t) => { s += `<text class="axis" x="${x(t.x)}" y="${H - 6}" text-anchor="middle">${t.label}</text>`; });
  const pts = cfg.series.map((v, i) => (v == null ? null : [x(cfg.xs[i].x), y(v)])).filter(/** @returns {p is number[]} */ (p) => !!p);
  if (cfg.fill !== false && pts.length > 1) {
    s += `<path d="M${pts[0][0]} ${y(0)} ${pts.map((p) => `L${p[0]} ${p[1]}`).join(" ")} L${pts[pts.length - 1][0]} ${y(0)} Z" fill="url(#fill-${el.id})" class="area"/>`;
  }
  if (cfg.bench.some((v) => v != null)) s += `<path class="typical" d="${path(cfg.bench)}"/>`;
  if (pts.length) s += `<path class="actual" d="${path(cfg.series)}"/>`;
  pts.forEach((p, i) => { s += `<circle class="pt" cx="${p[0]}" cy="${p[1]}" r="3.2" style="--n:${i}"/>`; });
  // Hover columns centred on each x.
  cfg.xs.forEach((p, i) => {
    const prev = i ? x(cfg.xs[i - 1].x) : x(0), next = i < cfg.xs.length - 1 ? x(cfg.xs[i + 1].x) : x(cfg.xMax);
    const cx = x(p.x), left = (prev + cx) / 2, right = (cx + next) / 2;
    s += `<rect class="hit" data-i="${i}" x="${i ? left : pad.l}" y="${pad.t}" width="${Math.max((i < cfg.xs.length - 1 ? right : W - pad.r) - (i ? left : pad.l), 1)}" height="${ih}"/>`;
  });
  el.innerHTML = s + "</svg>";
  if (app.animateNext) { // draw the line from left to right
    el.firstElementChild?.classList.add("animate");
    const line = /** @type {SVGPathElement | null} */ (el.querySelector(".actual"));
    if (line) {
      const L = line.getTotalLength();
      line.style.strokeDasharray = `${L} ${L}`;
      line.style.strokeDashoffset = String(L);
      line.getBoundingClientRect();
      line.style.transition = "stroke-dashoffset 900ms cubic-bezier(.3,.7,.2,1)";
      line.style.strokeDashoffset = "0";
    }
  }
  $$(".hit", el).forEach((r) => {
    const i = Number(r.dataset.i), a = cfg.series[i], b = cfg.bench[i];
    bindTip(r, () => `<b>${cfg.xs[i].tip}</b>` + (a == null
      ? `${cfg.benchName}: ${int(b ?? 0)}<br><span class="muted">Not reached yet</span>`
      : b == null ? `${cfg.seriesName}: ${int(a)} favorites`
      : `${cfg.seriesName}: ${int(a)}<br>${cfg.benchName}: ${b}<br>${times((a + 1) / (b + 1))} typical`));
  });
};

// Chart config for an item: its real favorites readings, with the typical launch at 6, 12 and 24 hours.
/** @param {import("../types").Item} it */
export const itemChart = (it, ariaPrefix = it.name) => {
  const xMax = Math.max(24, Math.ceil(it.hours / 24) * 24);
  const hs = [...new Set([...it.curve.map(([t]) => t), ...CHECKPOINTS.filter((h) => it.windows[h]), it.hours])].filter((h) => h <= it.hours).sort((a, b) => a - b);
  const days = xMax / 24;
  return {
    title: "Favorites since going on sale",
    seriesName: "This item", benchName: "Typical",
    cfg: {
      xs: hs.map((h) => ({ x: h, tip: h === it.hours ? `Now (${age(h)} on sale)` : `${age(h)} on sale` })),
      xMax,
      series: hs.map((h) => { const w = isCheckpoint(h) && it.windows[h]; return w ? w.favorites : favAt(it, h); }),
      bench: hs.map((h) => { const w = isCheckpoint(h) && it.windows[h]; return w ? Math.round(w.typical * 10) / 10 : null; }),
      ticks: Array.from({ length: days + 1 }, (_, d) => ({ x: d * 24, label: d ? `Day ${d}` : "0" })).filter((_, d) => days <= 8 || d % 2 === 0),
      seriesName: "This item", benchName: "Typical", ariaLabel: `${ariaPrefix} favorites since going on sale`,
    },
    note: `Readings from the demo pack (every few hours). Typical: the median ${catName(it.category)} launch at 6, 12 and 24 hours.`,
  };
};
