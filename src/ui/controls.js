// Wire up [data-select] and [data-seg] controls rendered by select() / segmented().
// Each handler updates page state; the page then re-renders with its cards re-flowing in.
import { app } from "../core/app.js";
import { $$ } from "../core/dom.js";

/** @param {Record<string, (value: string) => void>} handlers keyed by data-select / data-seg name */
export const bindControls = (handlers) => {
  $$("[data-select]").forEach((s) => s.addEventListener("change", () => {
    handlers[s.dataset.select || ""]?.(/** @type {HTMLSelectElement} */ (s).value);
    app.reflowNext = true;
    app.refresh();
  }));
  $$("[data-seg]").forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target instanceof Element ? /** @type {HTMLElement | null} */ (e.target.closest("button[data-value]")) : null;
    if (!b) return;
    handlers[g.dataset.seg || ""]?.(b.dataset.value || "");
    app.reflowNext = true;
    app.refresh();
  }));
};
