// Small HTML building blocks shared by pages and the drawer. Each returns an HTML string.
import { esc } from "../core/dom.js";
import { int, compact, pct, times, hash } from "../core/format.js";
import { ICON, stroke, tri } from "../core/icons.js";
import { D, creatorKey } from "../data/model.js";

/* ---------- Images ---------- */
// Item thumbnails are the real 420×420 catalog images from the demo pack.
/** @param {import("../types").Item} it */
export const imgSrc = (it) => it.image;
/** @param {import("../types").Item} it */
export const itemImg = (it, cls = "") => `<img class="item-img ${cls}" src="${imgSrc(it)}" alt="" loading="lazy" decoding="async" width="420" height="420">`;
/** @param {import("../types").Item} it */
export const itemIcon = (it, cls = "gicon") => `<span class="${cls} has-img" aria-hidden="true">${itemImg(it)}</span>`;
/** @param {import("../types").Creator} c */
export const avatar = (c) => {
  const h = hash(c.name) % 360;
  return `<span class="avatar ${c.type}" style="background:hsl(${h} 45% 42%)" aria-hidden="true">${esc(c.name[0])}</span>`;
};
// Coloured gradient background derived from a name (creator banners, theme heroes).
/** @param {string} name */
export const heroBg = (name) => {
  const h = hash(name) % 360;
  return `background:linear-gradient(135deg,hsl(${h} 60% 55%),hsl(${(h + 55) % 360} 55% 36%))`;
};

/* ---------- Item cards ---------- */
// Image, name, creator, price and current favorites. The whole card opens the item drawer.
/** @param {import("../types").Item} it */
export const itemCard = (it) => `<a class="item-card" href="#" data-item="${it.id}" aria-label="${esc(it.name)} by ${esc(it.creator)}">
      <div class="ic-thumb">${itemImg(it)}</div>
      <div class="ic-body">
        <div class="ic-name">${esc(it.name)}</div>
        <div class="ic-sub muted small">by ${esc(it.creator)}</div>
        <div class="ic-row">
          <span class="ic-price"><span class="robux">R$</span> ${int(it.price)}</span>
          <span class="ic-fav" title="${int(it.favorites)} favorites">${stroke(ICON.heart)} ${compact(it.favorites)}</span>
        </div>
      </div>
    </a>`;
/** @param {string[]} cards */
export const cardGrid = (cards, cls = "") => `<div class="item-grid ${cls}">${cards.join("")}</div>`;

/* ---------- Text bits ---------- */
/** @param {number} x */
export const indexChip = (x) => `<span class="ix ${x >= 1 ? "up" : "down"}">${times(x)}</span>`;
/** @param {number | null | undefined} v */
export const growthDelta = (v, cls = "") => (v == null
  ? `<span class="delta up ${cls}">New</span>`
  : `<span class="delta ${v >= 0 ? "up" : "down"} ${cls}">${tri(v >= 0)} ${pct(Math.abs(v), 0)}</span>`);
/** @param {string} msg HTML */
export const empty = (msg) => `<div class="empty">${msg}</div>`;
/** @param {import("../types").Creator} c */
export const typeChip = (c) => `<span class="chip small">${c.type === "user" ? "User" : "Group"} · ${c.robloxId}</span>`;
// Links that open the creator / theme drawer.
/** @param {import("../types").Creator | undefined} c @param {string} [label] HTML */
export const creatorLink = (c, label) => c ? `<a class="inline-link" href="#" data-creator="${creatorKey(c)}">${label ?? esc(c.name)}</a>` : esc(label || "");
/** @param {import("../types").Theme} t */
export const themeChip = (t) => `<a class="chip small theme-chip" href="#" data-theme="${t.slug}">${esc(t.name)}</a>`;

/* ---------- Page structure and controls ---------- */
/** @param {string} title HTML @param {string} [lead] HTML */
export const pageHead = (title, lead) => `
    <header class="page-head">
      <h1 class="h3">${title}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ""}
    </header>`;
/** @param {[string, string, string][]} list [href, label, key] @param {string | null} active */
export const tabs = (list, active) => `
    <nav class="tabs" aria-label="Sections">
      ${list.map(([href, label, key]) => `<a class="tab${key === active ? " active" : ""}" href="${href}"${key === active ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
    </nav>`;
// Wired up by bindControls() in controls.js via data-seg / data-select.
/** @param {string} name @param {[string | number, string][]} options [value, label HTML] @param {string | number} value */
export const segmented = (name, options, value) => `
    <div class="segmented" role="group" data-seg="${name}">
      ${options.map(([v, label]) => `<button type="button" data-value="${v}" class="${String(v) === String(value) ? "active" : ""}" aria-pressed="${String(v) === String(value)}">${label}</button>`).join("")}
    </div>`;
/** @param {string} name @param {[string | number, string][]} options [value, label] @param {string | number} value @param {string} label */
export const select = (name, options, value, label) => `
    <label class="select"><span class="sr-only">${label}</span>
      <select data-select="${name}" aria-label="${label}">
        ${options.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(value) ? " selected" : ""}>${esc(l)}</option>`).join("")}
      </select>
    </label>`;
/** @type {[string, string][]} */
export const categoryOptions = [["all", "All categories"], ...Object.keys(D.categories).map((c) => /** @type {[string, string]} */ ([c, c]))];
