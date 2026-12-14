// Top-bar search over all items. Picking a result opens its drawer.
import { $, $$, esc } from "../core/dom.js";
import { int } from "../core/format.js";
import { items } from "../data/model.js";
import { itemIcon } from "../ui/components.js";
import { openItem } from "../drawer/drawer.js";

export const initSearch = () => {
  const search = /** @type {HTMLInputElement} */ ($("#search")), popup = $("#searchPopup"), box = /** @type {HTMLElement} */ (search.parentElement);
  /** @type {import("../types").Item[]} */
  let hits = [];
  let active = -1;
  const renderSearch = () => {
    const q = search.value.trim().toLowerCase();
    box.classList.toggle("has-value", !!search.value);
    if (!q) { popup.classList.remove("open"); return; }
    hits = items.filter((g) => (g.name + " " + g.creator + " " + g.category).toLowerCase().includes(q))
      .sort((a, b) => b.gain24 - a.gain24).slice(0, 8);
    active = hits.length ? 0 : -1;
    popup.innerHTML = hits.length
      ? hits.map((g, i) => `<a class="search-option${i === active ? " active" : ""}" role="option" href="#" data-item="${g.id}">
          ${itemIcon(g, "gicon sm")}<span><span class="opt-title">${esc(g.name)}</span><br><span class="opt-sub">${esc(g.creator)} · ${g.category} · ${g.price} R$ · +${int(g.gain24)} favorites in 24h</span></span></a>`).join("")
      : `<div class="search-empty">No matching items</div>`;
    popup.classList.add("open");
  };
  /** @param {number} i */
  const setActive = (i) => {
    const opts = $$(".search-option", popup);
    if (!opts.length) return;
    active = (i + opts.length) % opts.length;
    opts.forEach((o, k) => o.classList.toggle("active", k === active));
    opts[active].scrollIntoView({ block: "nearest" });
  };
  search.addEventListener("input", renderSearch);
  search.addEventListener("focus", renderSearch);
  search.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter" && hits[active]) { e.preventDefault(); popup.classList.remove("open"); openItem(hits[active].id); }
    else if (e.key === "Escape") { popup.classList.remove("open"); search.blur(); }
  });
  popup.addEventListener("click", () => popup.classList.remove("open"));
  $("#searchClear").addEventListener("click", () => { search.value = ""; renderSearch(); search.focus(); });
  document.addEventListener("click", (e) => { if (!(e.target instanceof Element && e.target.closest(".search"))) popup.classList.remove("open"); });
};
