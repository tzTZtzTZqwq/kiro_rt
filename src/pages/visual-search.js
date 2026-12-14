// Visual Search: pick an image to find items that look similar (by colour and tone).
// The picked image stays in the browser and is never uploaded.
import { $, $$, esc } from "../core/dom.js";
import { NAV_ICONS, ICON, stroke } from "../core/icons.js";
import { app } from "../core/app.js";
import { items, itemById, byIndex } from "../data/model.js";
import { imgSrc, itemImg, itemCard, cardGrid, empty, pageHead, select, categoryOptions } from "../ui/components.js";
import { bindControls } from "../ui/controls.js";
import { imageFeatures, similarity, dominantColors } from "../lib/color-match.js";

/** @typedef {import("../types").ImageFeatures} ImageFeatures */
/** @typedef {{ kind: "file", url: string, label: string, features: ImageFeatures }
 *    | { kind: "item", id: number, label: string, features: ImageFeatures | null }} Query */

/** @type {{ query: Query | null, category: string, error: string, fromParam: string | null, busy: boolean, pendingItem: number | null }} */
const VS = { query: null, category: "all", error: "", fromParam: null, busy: false, pendingItem: null };
const MAX_BYTES = 10 * 1024 * 1024;
const RESULTS = 12;

/* ---------- Item thumbnail features, read once all images have loaded ---------- */
/** @type {Map<number, ImageFeatures | null>} */
const featureCache = new Map();
/** @param {import("../types").Item} it */
const itemFeatures = (it) => featureCache.get(it.id) || null;
let featuresState = "idle"; // idle → loading → ready | failed
const loadItemFeatures = () => {
  if (featuresState !== "idle") return;
  featuresState = "loading";
  Promise.all(items.map((it) => new Promise((/** @type {(v?: unknown) => void} */ done) => {
    const img = new Image();
    img.onload = () => { try { featureCache.set(it.id, imageFeatures(img)); } catch { featuresState = "failed"; } done(); };
    img.onerror = () => done();
    img.src = imgSrc(it);
  }))).then(() => {
    if (featuresState !== "failed") featuresState = featureCache.size ? "ready" : "failed";
    if (VS.pendingItem) { setQueryFromItem(VS.pendingItem); VS.pendingItem = null; }
    if (app.route.page === "visual-search") { app.reflowNext = true; app.refresh(); }
  });
};

/* ---------- Setting the query ---------- */
// Free the object URL of a picked file before replacing the query.
const releaseQuery = () => { if (VS.query?.kind === "file") URL.revokeObjectURL(VS.query.url); };
/** @param {File | null | undefined} file */
const setQueryFromFile = (file) => {
  VS.error = "";
  if (!file) return;
  if (!/^image\//.test(file.type)) { VS.error = "That file isn't an image. Choose a PNG, JPG, WebP or GIF."; return app.refresh(); }
  if (file.size > MAX_BYTES) { VS.error = `That image is ${(file.size / 1048576).toFixed(1)} MB. The limit is 10 MB.`; return app.refresh(); }
  const url = URL.createObjectURL(file);
  const img = new Image();
  VS.busy = true; app.refresh();
  img.onload = () => {
    const f = imageFeatures(img);
    VS.busy = false;
    if (!f) { URL.revokeObjectURL(url); VS.error = "That image is fully transparent, so there are no colors to match."; return app.refresh(); }
    releaseQuery();
    VS.query = { kind: "file", url, label: file.name || "Pasted image", features: f };
    app.reflowNext = true;
    app.refresh();
  };
  img.onerror = () => { VS.busy = false; URL.revokeObjectURL(url); VS.error = "This image couldn't be read. Try a different file."; app.refresh(); };
  img.src = url;
};
/** @param {string | number} id */
const setQueryFromItem = (id) => {
  const it = itemById.get(+id);
  if (!it) return;
  releaseQuery();
  VS.error = "";
  if (featuresState !== "ready") { VS.pendingItem = it.id; VS.query = { kind: "item", id: it.id, label: it.name, features: null }; return; }
  VS.query = { kind: "item", id: it.id, label: it.name, features: itemFeatures(it) };
};

/* ---------- Page ---------- */
/** @param {string | null} tab @param {import("../types").Params} params */
export const render = (tab, params) => {
  loadItemFeatures();
  if (params.like && VS.fromParam !== params.like) { VS.fromParam = params.like; setQueryFromItem(params.like); }
  const q = VS.query;
  const ready = featuresState === "ready";
  const samples = byIndex.slice(0, 6);
  const preview = !q ? "" : q.kind === "file"
    ? `<img class="vs-preview-img" src="${q.url}" alt="Your search image">`
    : `<span class="vs-preview-img has-img">${itemImg(/** @type {import("../types").Item} */ (itemById.get(q.id)))}</span>`;
  /** @type {{ it: import("../types").Item, score: number }[]} */
  let results = [];
  const qf = q?.features;
  if (q && qf && ready) {
    results = items
      .filter((it) => !(q.kind === "item" && it.id === q.id) && (VS.category === "all" || it.category === VS.category))
      .flatMap((it) => { const f = itemFeatures(it); return f ? [{ it, score: similarity(qf, f) }] : []; })
      .sort((a, b) => b.score - a.score)
      .slice(0, RESULTS);
  }
  const swatches = q && q.features ? dominantColors(q.features) : [];
  return `
      ${pageHead("Visual Search", "Pick an image to find UGC items that look similar.")}
      <p class="demo-note">${stroke(ICON.bulb)}<span>Prototype: matching compares color and tone only, against the ${items.length} real demo items' thumbnails. Your image stays in your browser and is never uploaded.</span></p>
      <section class="card vs-picker" aria-labelledby="vs-pick-title">
        <div class="vs-drop${VS.busy ? " busy" : ""}" id="vsDrop" tabindex="0" role="button" aria-describedby="vs-pick-help">
          <input type="file" id="vsFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
          ${q ? preview : `<span class="vs-drop-icon">${stroke(NAV_ICONS.visual, 1.6)}</span>`}
          <div class="vs-drop-text">
            <b id="vs-pick-title">${VS.busy ? "Reading image…" : q ? "Choose another image" : "Choose an image"}</b>
            <span class="muted small" id="vs-pick-help">Click, drop a file here, or paste with Ctrl/Cmd + V · PNG, JPG, WebP or GIF up to 10 MB</span>
          </div>
        </div>
        <p class="form-error" role="alert">${esc(VS.error)}</p>
        <div class="vs-samples">
          <span class="muted small">Or search with an item:</span>
          ${samples.map((it) => `<button type="button" class="vs-sample${q && q.kind === "item" && q.id === it.id ? " on" : ""}" data-vs-item="${it.id}" title="${esc(it.name)}" aria-label="Search with ${esc(it.name)}" >${itemImg(it)}</button>`).join("")}
        </div>
      </section>
      <section class="card flush" aria-labelledby="vs-results-title" aria-live="polite">
        <div class="card-head pad">
          <div>
            <h2 class="card-title" id="vs-results-title">${q ? "Similar items" : "Results"}</h2>
            <p class="card-sub">${q
              ? `Looking like <b>${esc(q.label)}</b> · closest matches first${swatches.length ? ` · colors found <span class="vs-swatches">${swatches.map((c) => `<i style="background:${c}"></i>`).join("")}</span>` : ""}`
              : "Choose an image above to see the closest-looking items here."}</p>
          </div>
          <div class="vs-tools">
            ${select("vsCategory", categoryOptions, VS.category, "Category")}
            ${q ? `<button class="btn btn-text small" type="button" id="vsClear">Clear</button>` : ""}
          </div>
        </div>
        <div class="pad-x">
          ${!q ? `<div class="vs-empty">${stroke(NAV_ICONS.visual, 1.4)}<span>No image chosen yet</span></div>`
            : featuresState === "failed" ? empty("Item thumbnails couldn't be read for matching. Open the site from its web address (not as a local file) and try again.")
            : !ready ? `<div class="vs-empty">${stroke(NAV_ICONS.visual, 1.4)}<span>Reading item thumbnails…</span></div>`
            : results.length ? cardGrid(results.map(({ it }) => itemCard(it)))
            : empty("No items in this category. Try All categories.")}
        </div>
      </section>`;
};

export const after = () => {
  const drop = $("#vsDrop"), file = /** @type {HTMLInputElement} */ ($("#vsFile"));
  drop.addEventListener("click", () => file.click());
  drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file.click(); } });
  file.addEventListener("change", () => setQueryFromFile(file.files?.[0]));
  ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "dragend"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("over")));
  drop.addEventListener("drop", (e) => {
    e.preventDefault(); drop.classList.remove("over");
    setQueryFromFile(e.dataTransfer && e.dataTransfer.files[0]);
  });
  $$("[data-vs-item]").forEach((b) => b.addEventListener("click", () => { setQueryFromItem(b.dataset.vsItem || ""); app.reflowNext = true; app.refresh(); }));
  bindControls({ vsCategory: (v) => { VS.category = v; } });
  const clear = $("#vsClear");
  if (clear) clear.addEventListener("click", () => {
    releaseQuery();
    VS.query = null; VS.error = "";
    if (location.hash.includes("?")) location.hash = "#/visual-search"; else app.refresh();
  });
};

// Paste an image anywhere while on Visual Search.
export const init = () => {
  document.addEventListener("paste", (e) => {
    if (app.route.page !== "visual-search" || !e.clipboardData) return;
    const f = [...e.clipboardData.files].find((x) => /^image\//.test(x.type));
    if (f) { e.preventDefault(); setQueryFromFile(f); }
  });
};
