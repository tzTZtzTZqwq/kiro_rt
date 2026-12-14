// Tooltip and toast. Both use elements that live in index.html.
import { $, esc } from "../core/dom.js";
import { int, times, catName } from "../core/format.js";
import { itemById } from "../data/model.js";

/* ---------- Tooltip ---------- */
const tip = $("#tooltip");
/** @param {MouseEvent} e */
const moveTip = (e) => {
  const r = tip.getBoundingClientRect();
  let x = e.clientX + 14, y = e.clientY + 14;
  if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14;
  if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
  tip.style.left = x + "px"; tip.style.top = y + "px";
};
export const hideTip = () => tip.classList.remove("show");
// html can be a string or a function that returns one (evaluated on hover).
/** @param {Element} el @param {string | (() => string)} html */
export const bindTip = (el, html) => {
  el.addEventListener("mouseenter", (/** @type {Event} */ e) => { tip.innerHTML = typeof html === "function" ? html() : html; tip.classList.add("show"); moveTip(/** @type {MouseEvent} */ (e)); });
  el.addEventListener("mousemove", (e) => moveTip(/** @type {MouseEvent} */ (e)));
  el.addEventListener("mouseleave", hideTip);
};
// Start-index explanation on any [data-start-tip="<item id>"].
export const bindStartTips = () => document.querySelectorAll("[data-start-tip]").forEach((el) => {
  const g = itemById.get(Number(/** @type {HTMLElement} */ (el).dataset.startTip));
  if (!g) return;
  bindTip(el, `<b>${esc(g.name)}</b>${int(g.fav24 ?? 0)} favorites at 24h vs. ${g.typical} for a typical new ${catName(g.category)}<br>= start index ${times(g.index)}`);
});

/* ---------- Toast ---------- */
const toastEl = $("#toast");
/** @type {number | undefined} */
let toastTimer;
/** @param {string} msg */
export const toast = (msg) => {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
};
