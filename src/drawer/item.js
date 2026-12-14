// Drawer view: item details.
import { $, esc } from "../core/dom.js";
import { int, times, md, age, OUTCOME } from "../core/format.js";
import { ICON, NAV_ICONS, stroke } from "../core/icons.js";
import { has } from "../core/store.js";
import { D, creatorKey, creatorOf, themesOf } from "../data/model.js";
import { S } from "../data/state.js";
import { itemImg, creatorLink, themeChip } from "../ui/components.js";
import { renderChart, itemChart } from "../ui/chart.js";
import { followCreatorBtn, followItemBtn } from "./buttons.js";

/** @param {import("../types").Item} it */
export const itemDrawer = (it) => {
  const c = creatorOf(it), cat = D.categories[it.category];
  const owned = c && has(S.ownedCreators, creatorKey(c));
  const ch = itemChart(it);
  const ts = themesOf(it);
  const creatorTag = owned ? '<span class="chip small mine">Yours</span>'
    : c && has(S.followedCreators, creatorKey(c)) ? '<span class="chip small">Following</span>' : "";
  return {
    label: "Item details",
    body: `
        <div class="drawer-hero has-img">
          ${itemImg(it)}
          <span class="tag drawer-tag outcome ${it.outcome}">${OUTCOME[it.outcome]}</span>
        </div>
        <div class="drawer-section">
          <h2 class="modal-title" id="drawerTitle">${esc(it.name)}</h2>
          <div class="drawer-creator">by ${creatorLink(c, `<b>${esc(it.creator)}</b>`)} ${creatorTag}</div>
          <div class="muted small">${it.category} · put on sale ${md(new Date(it.released))} · ${age(it.hours)} ago</div>
          <div class="drawer-key">
            <span class="ic-price"><span class="robux">R$</span> ${int(it.price)}</span>
            <span class="ic-fav">${stroke(ICON.heart)} ${int(it.favorites)} favorites</span>
          </div>
          ${ts.length ? `<div class="drawer-themes"><span class="muted small">Themes</span>${ts.map(themeChip).join("")}</div>` : ""}
        </div>
        <div class="drawer-stats">
          <div><span class="stat-label">Last 24h</span><span class="stat-value">+${int(it.gain24)}</span></div>
          <div><span class="stat-label">Start index</span><span class="stat-value accent">${it.windows[24] ? times(it.index) : "—"}</span><span class="stat-note muted">${it.windows[24] ? `${int(it.fav24 ?? 0)} at 24h vs typical ${it.typical}` : "No 24h reading"}</span></div>
          <div><span class="stat-label">At 6h / 12h</span><span class="stat-value">${[6, 12].map((h) => { const w = it.windows[h]; return w ? int(w.favorites) : "—"; }).join(" / ")}</span><span class="stat-note muted">${[6, 12].map((h) => { const w = it.windows[h]; return w ? times(w.index) : "—"; }).join(" / ")} typical</span></div>
          <div><span class="stat-label">Median price, ${it.category}</span><span class="stat-value">${cat.medianPrice} R$</span><span class="stat-note muted">Of ${cat.count} demo items · ${it.price > cat.medianPrice ? "this costs more" : it.price < cat.medianPrice ? "this costs less" : "same price"}</span></div>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>${ch.title}</span><span class="legend"><i class="lg-line"></i>This item <i class="lg-dash"></i>Typical</span></div>
          <div class="curve" id="modalCurve"></div>
          <p class="caption muted chart-note">${ch.note}</p>
        </div>`,
    foot: `
        ${followItemBtn(it)}
        ${c && !owned ? followCreatorBtn(c, false) : ""}
        <a class="btn btn-text" href="#/visual-search?like=${it.id}">${stroke(NAV_ICONS.visual, 1.8)} Find similar</a>
        <a class="btn btn-text" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${stroke(ICON.open)} View on Roblox</a>`,
    after: () => renderChart($("#modalCurve"), ch.cfg),
  };
};
