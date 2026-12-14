// About this data: where every number on the site comes from.
import { esc } from "../core/dom.js";
import { OUTCOME } from "../core/format.js";
import { D, items, CHECKPOINTS } from "../data/model.js";
import { pageHead } from "../ui/components.js";

export const render = () => {
  const cats = Object.entries(D.categories);
  /** @type {import("../types").Outcome[]} */
  const bands = ["took_off", "did_ok", "cold"];
  /** @param {string} c @param {string} b */
  const count = (c, b) => items.filter((i) => i.category === c && i.outcome === b).length;
  return `
      ${pageHead("About this data", "Where the numbers on this site come from.")}
      <section class="card about">
        <h2 class="card-title">Real launches</h2>
        <p>The ${items.length} items are real Roblox UGC launches put on sale ${esc(D.source.releasedBetween.replace("..", " – "))}, from <code>${esc(D.source.file)}</code>. Names, creators, prices, thumbnails and favorite counts are as recorded. ${esc(D.source.note)}</p>
        <div class="table-wrap about-table"><table class="table">
          <thead><tr><th scope="col">Category</th>${bands.map((b) => `<th scope="col" class="right">${OUTCOME[b]}</th>`).join("")}<th scope="col" class="right">Typical at 6h / 12h / 24h</th></tr></thead>
          <tbody>${cats.map(([k, v]) => `<tr><th scope="row">${k}</th>${bands.map((b) => `<td class="num">${count(k, b)}</td>`).join("")}<td class="num">${CHECKPOINTS.map((h) => v.typical[h]).join(" / ")}</td></tr>`).join("")}</tbody>
        </table></div>
        <h2 class="card-title">How the numbers are made</h2>
        <ul class="about-list">
          <li><b>Favorites</b> are the pack's readings, taken every few hours. Pages show each item as of the snapshot, ${new Date(D.now).toUTCString().slice(5, 22)} UTC, the latest time every item has a reading for.</li>
          <li><b>Start index</b> is favorites at a checkpoint ÷ the typical (median) launch in the same category at that age, from the pack's <i>vs_typical</i> (6, 12 and 24 hours only). ${esc(D.source.vsTypical || "")}</li>
          <li><b>Last 24h</b>, theme totals and growth are differences between readings. Alerts are events found in the readings: going on sale, a strong first day, passing a milestone, or two days without new favorites.</li>
          <li><b>Not in the data</b>: sales, so the site doesn't show any; and anything after the snapshot.</li>
        </ul>
        <h2 class="card-title">Demo choices (not real)</h2>
        <ul class="about-list">
          <li>Themes group items by hand for the demo and may not fit every item.</li>
          <li>Which creators you follow, and which are "yours", are set for the demo. Verification is simulated.</li>
          <li>How items were picked: ${esc(D.source.selection)}.</li>
        </ul>
      </section>`;
};
