// Overview: key numbers, strongest starts, spotlight, recent alerts, market pulse.
import { $, $$, esc } from "../core/dom.js";
import { int, compact, pct, times, ago, age, catName } from "../core/format.js";
import { ICON, stroke, tri } from "../core/icons.js";
import { app } from "../core/app.js";
import { has, toggle } from "../core/store.js";
import { D, items, byIndex, themes, themesByGrowth, favAt, creatorOf } from "../data/model.js";
import { S, visibleAlerts, alertSource, isRead } from "../data/state.js";
import { itemCard, itemIcon, cardGrid, empty, pageHead, creatorLink, growthDelta } from "../ui/components.js";
import { renderChart, itemChart } from "../ui/chart.js";
import { bindTip, bindStartTips, toast } from "../ui/feedback.js";

export const render = () => {
  // Key numbers, all computed from the demo launches.
  const totalFav = items.reduce((t, i) => t + i.favorites, 0);
  const tookOff = items.filter((i) => i.outcome === "took_off").length;
  const with24 = items.filter((i) => i.windows[24]);
  const beat = with24.filter((i) => i.index > 1).length;
  const gained24 = items.reduce((t, i) => t + i.gain24, 0);
  /** @type {[label: string, value: string, delta: number | null, deltaText: string | null, hint: string][]} */
  const kpis = [
    ["Launches tracked", int(items.length), null, null, `${Object.entries(D.categories).map(([k, v]) => `${v.count} ${k.toLowerCase()}`).join(" · ")}`],
    ["Favorites so far", int(totalFav), null, null, `+${int(gained24)} in the last 24 hours`],
    ["Took off", int(tookOff), null, null, "100+ favorites in the first 7 days"],
    ["Beat typical at 24h", pct(beat / with24.length, 0), null, null, `${beat} of ${with24.length} launches had a start index above 1`],
  ];
  const top8 = byIndex.slice(0, 8), focus = top8[0];
  const cat = D.categories[focus.category];
  const theme = themes.find((t) => t.itemIds.includes(focus.id));
  const steps = [];
  const dayEnds = [1, 2, 3, 4, 5, 6, 7].filter((d) => d * 24 <= focus.hours).map((d) => favAt(focus, d * 24));
  const gains = dayEnds.map((v, i) => v - (dayEnds[i - 1] || 0));
  const last = gains[gains.length - 1], prev = gains[gains.length - 2];
  if (focus.index >= 5) steps.push(`<b>Far ahead of its category.</b> At 24 hours it had ${int(focus.fav24 ?? 0)} favorites, ${times(focus.index)} a typical new ${catName(focus.category)} (${focus.typical}). Follow it and check favorites daily.`);
  const w6 = focus.windows[6];
  if (w6 && w6.favorites >= 0.5 * (focus.fav24 ?? 0)) steps.push(`<b>Most of its first day came in the first 6 hours.</b> ${int(w6.favorites)} of its ${int(focus.fav24 ?? 0)} first-day favorites arrived by hour 6, so a strong launch moment did the work.`);
  if (last != null && prev != null) {
    const topic = theme ? `the "${theme.name}" theme` : "this theme";
    steps.push(last >= prev
      ? `<b>Growth is still speeding up.</b> It gained ${int(last)} favorites on day ${gains.length}, up from ${int(prev)} the day before. If you want to make something for ${topic}, move early.`
      : `<b>Growth is slowing.</b> It gained ${int(last)} favorites on day ${gains.length}, down from ${int(prev)} the day before.`);
  }
  if (focus.price > cat.medianPrice) steps.push(`<b>Priced above the demo median.</b> ${focus.price} R$ vs. ${cat.medianPrice} R$ across ${cat.count} demo ${focus.category.toLowerCase()}, and it still leads on favorites.`);
  const following = has(S.followedItems, focus.id);
  const alerts = visibleAlerts().slice(0, 3);
  const pulse = themesByGrowth.slice(0, 4);
  return `
      ${pageHead("Overview", "See how this week's new Roblox UGC items are performing.")}
      <p class="caption muted range-note">${items.length} real launches put on sale ${D.source.releasedBetween.replace("..", " – ")} · snapshot ${new Date(D.now).toUTCString().slice(5, 22)} UTC · <a class="inline-link" href="#/about-data">About this data</a></p>
      <section class="kpis" aria-label="Key numbers">
        ${kpis.map(([label, value, delta, deltaText, hint]) => `<div class="card kpi">
          <div class="kpi-label">${label}</div><div class="kpi-value">${value}</div>
          ${delta != null ? `<div class="kpi-foot"><span class="delta ${delta >= 0 ? "up" : "down"}">${tri(delta >= 0)} ${deltaText}</span><span class="muted">vs last week</span></div>` : ""}
          ${hint ? `<div class="kpi-hint muted">${hint}</div>` : ""}</div>`).join("")}
      </section>
      <div class="dash-grid">
        <section class="card" aria-labelledby="best-starts-title">
          <div class="card-head">
            <div><h2 class="card-title" id="best-starts-title">Strongest starts</h2>
              <p class="card-sub">Ranked by start index: favorites at 24 hours ÷ the typical (median) launch in the same category at 24 hours</p></div>
            <a class="link" href="#/catalog/launches">All launches</a>
          </div>
          ${cardGrid(top8.map((g) => itemCard(g)), "compact")}
        </section>

        <section class="card focus" aria-labelledby="focus-title">
          <div class="card-head">
            <div><h2 class="card-title" id="focus-title">Spotlight</h2><p class="card-sub">#1 by start index</p></div>
            <button class="btn ${following ? "btn-outlined" : "btn-contained"}" id="followBtn" type="button" aria-pressed="${following}">
              <span class="btn-icon">${stroke(following ? ICON.check : ICON.bell)}</span>${following ? "Following" : "Follow"}
            </button>
          </div>
          <div class="focus-game">
            ${itemIcon(focus, "gicon lg")}
            <div class="game-meta"><a class="focus-name" href="#" data-item="${focus.id}">${esc(focus.name)}</a>
              <span class="muted small">by ${creatorLink(creatorOf(focus))} · ${focus.category} · on sale ${age(focus.hours)}</span></div>
          </div>
          <div class="focus-stats">
            <div><span class="stat-label">Favorites</span><span class="stat-value">${int(focus.favorites)}</span></div>
            <div><span class="stat-label">Start index</span><span class="stat-value accent">${times(focus.index)}</span></div>
            <div><span class="stat-label">At 24 hours</span><span class="stat-value">${int(focus.fav24 ?? 0)}</span></div>
            <div><span class="stat-label">Price</span><span class="stat-value">${focus.price} R$</span><span class="stat-note muted">Demo median ${cat.medianPrice} R$</span></div>
          </div>
          <div class="subhead"><span>Favorites since going on sale</span><span class="legend"><i class="lg-line"></i>This item <i class="lg-dash"></i>Typical</span></div>
          <div class="curve" id="curve"></div>
          <div class="subhead"><span>Suggested next steps</span></div>
          <ul class="next-steps">${steps.slice(0, 3).map((s) => `<li><span class="ns-icon">${stroke(ICON.bulb)}</span><span>${s}</span></li>`).join("")}</ul>
        </section>

        <section class="card" aria-labelledby="alerts-title">
          <div class="card-head"><div><h2 class="card-title" id="alerts-title">Recent alerts</h2><p class="card-sub">Your 3 latest alerts</p></div>
            <a class="link" href="#/alerts">View all</a></div>
          ${alerts.length ? `<ul class="alert-list">${alerts.map(alertRowCompact).join("")}</ul>` : empty("No alerts yet. Follow creators or items to get alerts.")}
        </section>

        <section class="card" aria-labelledby="pulse-title">
          <div class="card-head"><div><h2 class="card-title" id="pulse-title">Market pulse</h2>
            <p class="card-sub">The 4 themes whose items gained the most favorites in the last 3 days. The arrow compares today with 2 days ago.</p></div>
            <a class="link" href="#/trends/radar">Live radar</a></div>
          <ul class="pulse-list">${pulse.map((t, i) => pulseRow(t, i)).join("")}</ul>
        </section>
      </div>`;
};

/** @param {import("../types").Alert} a */
const alertRowCompact = (a) => `
    <li class="alert-item${isRead(a) ? "" : " unread"}">
      <span class="alert-icon ${a.type}">${stroke(ICON[a.type])}</span>
      <div class="alert-body">
        <a class="alert-text" href="#" data-item="${a.itemId}" data-alert="${a.id}">${esc(a.text)}</a>
        <div class="muted small">${alertSource(a) === "mine" ? "My items" : "Following"} · ${ago(a.at)}</div>
      </div>
    </li>`;

/** @param {import("../types").Theme} t @param {number} i */
const pulseRow = (t, i) => {
  const max = Math.max(...t.daily);
  return `<li class="pulse-item">
      <span class="pulse-rank">${i + 1}</span>
      <div class="pulse-main">
        <div class="pulse-top"><a class="pulse-name" href="#" data-theme="${t.slug}">${esc(t.name)}</a>${growthDelta(t.growth)}</div>
        <div class="muted small">${int(t.releases)} new items · +${compact(t.total)} favorites in 3 days</div>
        <div class="muted small">Leader: ${t.leader ? `<a class="inline-link" href="#" data-item="${t.leader.id}">${esc(t.leader.name)}</a>` : "—"}</div>
      </div>
      <div class="pulse-bars" data-pulse="${t.slug}" aria-label="New favorites per day, last 3 days">
        ${t.daily.map((v) => `<span style="height:${Math.max(12, (v / max) * 100)}%"></span>`).join("")}
      </div>
    </li>`;
};

// Re-draw the spotlight chart at its current width (after render or a window resize).
export const redraw = () => {
  const focus = byIndex[0];
  renderChart($("#curve"), itemChart(focus, focus.name).cfg);
};

export const after = () => {
  const focus = byIndex[0];
  redraw();
  bindStartTips();
  $("#followBtn").addEventListener("click", () => {
    const on = !has(S.followedItems, focus.id);
    toggle(S.followedItems, focus.id, on);
    toast(on ? `Following ${focus.name}. We'll alert you when it changes.` : `Unfollowed ${focus.name}`);
    app.refresh();
  });
  $$("[data-pulse]").forEach((el) => {
    const t = themes.find((x) => x.slug === el.dataset.pulse);
    if (!t) return;
    bindTip(el, `<b>${esc(t.name)}</b>${t.daily.map((v, k) => `${["2 days ago", "Yesterday", "Today"][k]} +${int(v)}`).join("<br>")}`);
  });
};
