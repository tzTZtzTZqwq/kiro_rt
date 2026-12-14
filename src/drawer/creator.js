// Drawer view: creator details.
import { esc } from "../core/dom.js";
import { int, times, hash } from "../core/format.js";
import { has } from "../core/store.js";
import { items, creatorKey, creatorStats } from "../data/model.js";
import { S } from "../data/state.js";
import { itemCard, cardGrid, empty, typeChip, heroBg } from "../ui/components.js";
import { followCreatorBtn } from "./buttons.js";

/** @param {import("../types").Creator} c */
export const creatorDrawer = (c) => {
  const key = creatorKey(c), owned = has(S.ownedCreators, key), following = has(S.followedCreators, key);
  const s = creatorStats(c);
  const all = items.filter((i) => i.creator === c.name);
  const older = all.filter((i) => !i.isNew).sort((a, b) => b.gain24 - a.gain24);
  const gain24 = all.reduce((t, i) => t + i.gain24, 0);
  const newest = s.items.slice().sort((a, b) => a.hours - b.hours);
  const muted = has(S.mutedOwned, key);
  const h = hash(c.name) % 360;
  return {
    label: "Creator",
    body: `
        <div class="drawer-banner" style="${heroBg(c.name)}">
          <span class="drawer-avatar ${c.type}" style="background:hsl(${h} 45% 42%)" aria-hidden="true">${esc(c.name[0])}</span>
        </div>
        <div class="drawer-section with-avatar">
          <h2 class="modal-title" id="drawerTitle">${esc(c.name)}</h2>
          <div class="drawer-creator">${typeChip(c)} ${owned ? '<span class="chip small mine">Yours</span>' : following ? '<span class="chip small">Following</span>' : ""}</div>
          <div class="muted small">${s.items.length} launch${s.items.length === 1 ? "" : "es"} in the demo week · <a class="inline-link" href="https://www.roblox.com/${c.type === "user" ? "users" : "communities"}/${c.robloxId}" target="_blank" rel="noopener noreferrer">Roblox ${c.type === "user" ? "profile" : "group"}</a></div>
        </div>
        <div class="drawer-stats">
          <div><span class="stat-label">Launches</span><span class="stat-value">${s.items.length}</span></div>
          <div><span class="stat-label">Favorites</span><span class="stat-value">${int(s.favorites)}</span></div>
          <div><span class="stat-label">Best start index</span><span class="stat-value accent">${s.best ? times(s.best.index) : "—"}</span>${s.best ? `<span class="stat-note muted">${esc(s.best.name)}</span>` : ""}</div>
          <div><span class="stat-label">Favorites, last 24h</span><span class="stat-value">+${int(gain24)}</span><span class="stat-note muted">All tracked items</span></div>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>New this week</span><span class="muted small">Newest first</span></div>
          ${newest.length ? cardGrid(newest.map((it) => itemCard(it)), "drawer-grid") : empty("No launches from this creator in the demo pack.")}
        </div>
        ${older.length ? `<div class="drawer-section">
          <div class="subhead"><span>Older items still gaining</span><span class="muted small">By favorites in 24h</span></div>
          ${cardGrid(older.map((it) => itemCard(it)), "drawer-grid")}
        </div>` : ""}`,
    foot: owned
      ? `<label class="switch drawer-switch"><input type="checkbox" data-mute="${key}"${muted ? "" : " checked"}/><span class="track"></span><span>Performance alerts</span></label>
           <a class="btn btn-outlined" href="#/creators/verify">Manage</a>`
      : followCreatorBtn(c, true),
  };
};
