// Drawer view: theme details.
import { esc } from "../core/dom.js";
import { int, compact, growthText } from "../core/format.js";
import { themes, themesByGrowth, avgPerItem, isStandout } from "../data/model.js";
import { itemCard, cardGrid, growthDelta, heroBg } from "../ui/components.js";

/** @param {import("../types").Theme} t */
export const themeDrawer = (t) => {
  const its = t.items.slice().sort((a, b) => b.gain24 - a.gain24);
  const max = Math.max(...t.daily);
  const hot = isStandout(t);
  const rank = themesByGrowth.indexOf(t) + 1;
  /** @param {number | null} v @param {string} cls @param {string} label @param {number} a @param {number} b */
  const bar = (v, cls, label, a, b) => `<div class="cmp-row"><span class="cmp-label">${label}</span>
      <span class="cmp-track"><span class="cmp-fill ${cls}${v != null && v < 0 ? " neg" : ""}" style="width:${v == null ? 100 : Math.min(100, Math.abs(v) * 40)}%"></span></span>
      <b class="cmp-val" title="${int(a)} → ${int(b)}">${growthText(v)}</b></div>`;
  return {
    label: "Theme",
    body: `
        <div class="drawer-hero theme-hero" style="${heroBg(t.name)}">
          <div class="theme-hero-bars" aria-hidden="true">${t.daily.map((v) => `<span style="height:${Math.max(14, (v / max) * 100)}%"></span>`).join("")}</div>
          ${hot ? '<span class="tag drawer-tag hot-tag">Standout</span>' : ""}
        </div>
        <div class="drawer-section">
          <h2 class="modal-title" id="drawerTitle">${esc(t.name)}</h2>
          <div class="muted small">#${rank} of ${themes.length} themes by favorites gained in the last 3 days</div>
          <div class="drawer-key">
            <span>${growthDelta(t.growth, "big-delta")} <span class="muted small">favorites per day, today vs. 2 days ago</span></span>
          </div>
        </div>
        <div class="drawer-stats">
          <div><span class="stat-label">Items in theme</span><span class="stat-value">${int(t.releases)}</span></div>
          <div><span class="stat-label">Favorites, 3 days</span><span class="stat-value">+${compact(t.total)}</span></div>
          <div><span class="stat-label">Favorites per item, 3 days</span><span class="stat-value accent">${int(t.perItem)}</span><span class="stat-note muted">All themes ${int(avgPerItem)}</span></div>
          <div><span class="stat-label">Leader</span><span class="stat-value small-value">${t.leader ? `<a class="inline-link" href="#" data-item="${t.leader.id}">${esc(t.leader.name)}</a>` : "—"}</span></div>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>New favorites per day</span></div>
          <div class="day-bars">${t.daily.map((v, i) => `<div class="day-bar"><span class="day-val">+${compact(v)}</span><span class="day-fill" style="height:${Math.max(8, (v / max) * 100)}%"></span><span class="day-label">${["2 days ago", "Yesterday", "Today"][i]}</span></div>`).join("")}</div>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>Last 3½ days vs. the 3½ before</span>${t.gap != null ? `<span class="chip small ${t.gap > 0 ? "pos-chip" : ""}">${t.gap > 0 ? "Demand outpacing supply" : "Supply outpacing demand"}</span>` : ""}</div>
          ${bar(t.favGrowth, "fav", "Favorites", ...t.week.favorites)}${bar(t.relGrowth, "rel", "New listings", ...t.week.releases)}
          <p class="caption muted chart-note">Favorites ${int(t.week.favorites[0])} → ${int(t.week.favorites[1])} · new listings ${t.week.releases[0]} → ${t.week.releases[1]}${t.gap != null ? ` · gap ${t.gap > 0 ? "+" : "−"}${Math.abs(t.gap * 100).toFixed(0)} pts` : ""}</p>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>Items</span><span class="muted small">By favorites in the last 24h</span></div>
          ${cardGrid(its.map((it) => itemCard(it)), "drawer-grid")}
        </div>`,
    foot: `<a class="btn btn-outlined" href="#/trends/radar">All themes</a><a class="btn btn-outlined" href="#/trends/weekly">Weekly trends</a>`,
  };
};
