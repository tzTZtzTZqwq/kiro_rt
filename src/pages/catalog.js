// Catalog: New Launches and 24h Gainers.
import { D, items, creatorOf, creatorKey } from "../data/model.js";
import { S } from "../data/state.js";
import { itemCard, cardGrid, empty, pageHead, tabs, segmented, select, categoryOptions } from "../ui/components.js";
import { bindControls } from "../ui/controls.js";

// Filters, kept while you move between pages.
const CF = { category: "all", scope: "all", window: 24, gCategory: "all", gScope: "all" };
/** @param {string} active */
const catalogTabs = (active) => tabs([["#/catalog/launches", "New Launches", "launches"], ["#/catalog/gainers", "24h Gainers", "gainers"]], active);
const head = () => pageHead("Catalog", "Browse new UGC items and the biggest favorite gainers. Click an item to see its favorites curve and category benchmark.");
/** @type {[string, string][]} */
const scopeOptions = [["all", "All creators"], ["mine", "My creators"], ["following", "Following"]];

/** @param {string | null} tab */
export const render = (tab) => {
  if (tab !== "gainers") tab = "launches";
  const owned = S.ownedCreators.get(), followed = S.followedCreators.get();
  /** @param {import("../types").Item} it @param {string} scope */
  const scopeOk = (it, scope) => {
    const c = creatorOf(it); if (scope === "all") return true; if (!c) return false;
    return (scope === "mine" ? owned : followed).includes(creatorKey(c));
  };
  if (tab === "launches") {
    const w = CF.window;
    const rows = items.filter((it) => (CF.category === "all" || it.category === CF.category) && scopeOk(it, CF.scope))
      .sort((a, b) => (b.windows[w]?.index ?? -1) - (a.windows[w]?.index ?? -1) || b.index - a.index);
    const emptyMsg = CF.scope === "mine" && !owned.length
      ? `You haven't verified any creators yet. <a class="link" href="#/creators/verify">Verify a user or group</a> to see your launches here.`
      : CF.scope === "following" && !followed.length
        ? `You aren't following any creators yet. <a class="link" href="#/creators/tracking">Follow a creator</a>.`
        : "No launches match these filters.";
    return `
        ${head()}
        ${catalogTabs("launches")}
        <div class="toolbar">
          ${select("category", categoryOptions, CF.category, "Category")}
          ${segmented("scope", scopeOptions, CF.scope)}
          <div class="toolbar-right"><span class="muted small">Compare at</span>${segmented("window", [[6, "6h"], [12, "12h"], [24, "24h"]], w)}</div>
        </div>
        <section class="card flush">
          <div class="card-head pad"><div><h2 class="card-title">New Launches</h2>
            <p class="card-sub">Real launches from ${D.source.releasedBetween.replace("..", " – ")}, sorted by favorites at ${w} hours on sale compared with a typical launch in the same category at that point. Click an item for its full curve.</p></div>
            <span class="chip">${rows.length} item${rows.length === 1 ? "" : "s"}</span></div>
          ${rows.length ? `<div class="pad-x">${cardGrid(rows.map((it) => itemCard(it)))}</div>` : empty(emptyMsg)}
        </section>`;
  }
  const rows = items.filter((it) => (CF.gCategory === "all" || it.category === CF.gCategory) && scopeOk(it, CF.gScope))
    .sort((a, b) => b.gain24 - a.gain24).slice(0, 15);
  return `
      ${head()}
      ${catalogTabs("gainers")}
      <div class="toolbar">
        ${select("gCategory", categoryOptions, CF.gCategory, "Category")}
        ${segmented("gScope", scopeOptions, CF.gScope)}
      </div>
      <section class="card flush">
        <div class="card-head pad"><div><h2 class="card-title">24h Gainers</h2>
          <p class="card-sub">Items with the most new favorites in the last 24 hours, new and old, most first</p></div>
          <span class="chip">Top ${rows.length}</span></div>
        ${rows.length ? `<div class="pad-x">${cardGrid(rows.map((it) => itemCard(it)))}</div>` : empty("No items match these filters.")}
      </section>`;
};

export const after = () => {
  bindControls({
    category: (v) => { CF.category = v; }, scope: (v) => { CF.scope = v; }, window: (v) => { CF.window = +v; },
    gCategory: (v) => { CF.gCategory = v; }, gScope: (v) => { CF.gScope = v; },
  });
};
