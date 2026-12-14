// Market Trends: Live Radar and Weekly Trends.
import { $, esc } from "../core/dom.js";
import { int, growthText } from "../core/format.js";
import { app } from "../core/app.js";
import { themes, themesByGrowth, avgPerItem, isStandout } from "../data/model.js";
import { itemImg, empty, pageHead, tabs, growthDelta } from "../ui/components.js";

const TF = { onlyOutpacing: true };
/** @param {string} active */
const trendTabs = (active) => tabs([["#/trends/radar", "Live Radar", "radar"], ["#/trends/weekly", "Weekly Trends", "weekly"]], active);

/** @param {string | null} tab */
export const render = (tab) => {
  if (tab !== "weekly") tab = "radar";
  const head = pageHead("Market Trends", "Spot UGC themes that are taking off and see which items are driving them.");
  return head + trendTabs(tab) + (tab === "radar" ? radar() : weekly());
};

const radar = () => {
  const list = themesByGrowth.slice(0, 8);
  return `
        <p class="caption muted section-note">Favorites gained by each theme's items over the last 3 days, hottest first. A theme is a standout when its items drew more favorites each than the average across all themes (${int(avgPerItem)} per item). Click a theme to see its items.</p>
        <div class="radar-grid">
          ${list.map((t, i) => {
            const hot = isStandout(t);
            // Four representative items: the theme's biggest favorite gainers in the last 24 hours.
            const reps = t.items.slice().sort((x, y) => y.gain24 - x.gain24).slice(0, 4);
            return `<a class="card theme-card" href="#" data-theme="${t.slug}" aria-label="${esc(t.name)}, ${int(t.total)} favorites in 3 days">
              <div class="theme-top"><span class="pulse-rank">${i + 1}</span><span class="theme-name">${esc(t.name)}</span>${hot ? '<span class="chip small hot">Standout</span>' : ""}</div>
              <div class="theme-growth"><b class="theme-total">+${int(t.total)}</b><span class="muted small">favorites, 3 days</span>${growthDelta(t.growth, "small-delta")}</div>
              <div class="theme-thumbs" aria-hidden="true">${[0, 1, 2, 3].map((k) => {
                const it = reps[k];
                return it
                  ? `<span class="theme-thumb has-img" style="--k:${k}" title="${esc(it.name)}">${itemImg(it)}</span>`
                  : `<span class="theme-thumb empty"></span>`;
              }).join("")}</div>
              <div class="theme-stats muted small"><span>${int(t.releases)} new items</span><span>${int(t.perItem)} fav./item</span></div>
            </a>`;
          }).join("")}
        </div>`;
};

const weekly = () => {
  // No earlier half to compare with (gap null) counts as outpacing when favorites appeared.
  /** @param {import("../types").Theme} t */
  const outpacing = (t) => (t.gap != null ? t.gap > 0 : t.week.favorites[1] > 0);
  /** @param {import("../types").Theme} t */
  const gapSort = (t) => (t.gap != null ? t.gap : t.week.favorites[1] > 0 ? Infinity : -Infinity);
  const rows = themes.slice().sort((a, b) => gapSort(b) - gapSort(a) || b.week.favorites[1] - a.week.favorites[1]).filter((t) => !TF.onlyOutpacing || outpacing(t));
  const maxAbs = Math.max(1e-9, ...themes.flatMap((t) => [t.relGrowth, t.favGrowth]).filter(/** @returns {v is number} */ (v) => v != null).map(Math.abs));
  /** @param {number | null} v @param {string} cls */
  const bar = (v, cls) => v == null ? `<span class="gbar ${cls}" style="width:36%"></span>` : `<span class="gbar ${cls}${v < 0 ? " neg" : ""}" style="width:${(Math.abs(v) / maxAbs) * 36}%"></span>`;
  return `
      <div class="toolbar">
        <label class="check"><input type="checkbox" id="onlyOutpacing"${TF.onlyOutpacing ? " checked" : ""}/> Only themes where favorites grew faster than new listings</label>
      </div>
      <section class="card flush">
        <div class="card-head pad"><div><h2 class="card-title">Weekly Trends</h2>
          <p class="card-sub">Last 3½ days vs. the 3½ days before, for the demo items in each theme. When favorites grow faster than new listings, demand is outpacing supply. "New" means nothing in the earlier half to compare with.</p></div>
          <span class="legend"><i class="sw fav"></i>Favorites <i class="sw rel"></i>New listings</span></div>
        ${rows.length ? `<div class="table-wrap"><table class="table dash-table weekly" aria-label="Weekly theme trends">
          <thead><tr><th scope="col">Theme</th><th scope="col" class="right hide-sm">New listings</th><th scope="col" class="right hide-sm">Favorites</th>
            <th scope="col" class="growth-col">Growth vs. last week</th><th scope="col" class="right">Gap</th></tr></thead>
          <tbody>${rows.map((t) => `<tr>
            <th scope="row"><a class="theme-link" href="#" data-theme="${t.slug}">${esc(t.name)}</a>
              <div class="muted small">${outpacing(t) ? "Demand outpacing supply" : "Supply outpacing demand"}</div></th>
            <td class="num hide-sm">${t.week.releases[0]} → ${t.week.releases[1]}<br><span class="muted small">${growthText(t.relGrowth)}</span></td>
            <td class="num hide-sm">${int(t.week.favorites[0])} → ${int(t.week.favorites[1])}<br><span class="muted small">${growthText(t.favGrowth)}</span></td>
            <td class="growth-col"><div class="gbars">
              <div class="gline"><span class="gzero"></span>${bar(t.favGrowth, "fav")}<span class="glabel">${growthText(t.favGrowth)}</span></div>
              <div class="gline"><span class="gzero"></span>${bar(t.relGrowth, "rel")}<span class="glabel">${growthText(t.relGrowth)}</span></div>
            </div></td>
            <td class="num">${t.gap == null ? '<span class="muted">—</span>' : `<b class="${t.gap > 0 ? "pos" : "neg"}">${t.gap > 0 ? "+" : "−"}${Math.abs(t.gap * 100).toFixed(0)} pts</b>`}</td>
          </tr>`).join("")}</tbody></table></div>` : empty("No themes match this filter.")}
      </section>`;
};

export const after = () => {
  const cb = /** @type {HTMLInputElement | null} */ (document.querySelector("#onlyOutpacing"));
  if (cb) cb.addEventListener("change", () => { TF.onlyOutpacing = cb.checked; app.refresh(); });
};
