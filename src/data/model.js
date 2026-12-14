// Items, creators and themes derived from the demo pack.
// Favorites come straight from the pack's readings. "Typical" is the median launch in the same
// category, which the pack only gives at 6, 12 and 24 hours, so there is no benchmark past 24h.
import D from "./demo-data.js";
import { app } from "../core/app.js";

/** @typedef {import("../types").Item} Item @typedef {import("../types").Creator} Creator @typedef {import("../types").Theme} Theme */
/** @typedef {import("../types").CategoryName} CategoryName @typedef {import("../types").Checkpoint} Checkpoint */

export { D };
export const NOW = new Date(D.now);
app.now = NOW;

const HOURS = 3600000;
const DAY = 24 * HOURS, HALF = 3.5 * DAY;
/** @type {Checkpoint[]} */
export const CHECKPOINTS = [6, 12, 24];
/** @param {number} h @returns {h is Checkpoint} */
export const isCheckpoint = (h) => CHECKPOINTS.includes(/** @type {Checkpoint} */ (h));

/** @param {CategoryName} cat @param {number} h */
export const typicalAt = (cat, h) => (isCheckpoint(h) ? D.categories[cat].typical[h] : null);

// Favorites after h hours on sale: the latest reading at or before h (readings are step-wise).
/** @param {{ curve: [number, number][] }} it @param {number} h */
export const favAt = (it, h) => {
  let v = 0;
  for (const [t, f] of it.curve) { if (t <= h) v = f; else break; }
  return v;
};

/* ---------- Items ---------- */
/** @type {Item[]} */
export const items = D.items.map((r) => {
  const hours = (+NOW - +new Date(r.released)) / HOURS;
  /** @type {Item} */
  const it = { ...r, hours, isNew: true, favorites: 0, gain24: 0, windows: {}, index: 0, typical: null, fav24: null };
  it.favorites = favAt(it, hours);
  it.gain24 = it.favorites - favAt(it, hours - 24);
  it.windows = {};
  CHECKPOINTS.forEach((w) => {
    const c = r.checkpoints[w];
    if (c && c.favorites != null && c.vs != null && hours >= w) it.windows[w] = { favorites: c.favorites, typical: D.categories[r.category].typical[w], index: c.vs };
  });
  const at = it.windows[24];
  it.index = at ? at.index : 0;          // start index = multiple of a typical launch at 24 hours
  it.typical = at ? at.typical : null;
  it.fav24 = at ? at.favorites : null;
  return it;
});
export const itemById = new Map(items.map((i) => [i.id, i]));
export const byIndex = items.slice().sort((a, b) => b.index - a.index);

/* ---------- Creators ---------- */
/** @param {{ type: string, robloxId: number }} c */
export const creatorKey = (c) => `${c.type}:${c.robloxId}`;
const creatorsByName = new Map(D.creators.map((c) => [c.name, c]));
/** @param {Item} item */
export const creatorOf = (item) => creatorsByName.get(item.creator);
/** @param {string} key */
export const creatorByKey = (key) => D.creators.find((c) => creatorKey(c) === key);
/** @param {string} type @param {number} id */
export const findCreator = (type, id) => D.creators.find((c) => c.type === type && c.robloxId === id);
/** @param {Creator} c @returns {import("../types").CreatorStats} */
export const creatorStats = (c) => {
  const its = items.filter((i) => i.creator === c.name).sort((a, b) => b.hours - a.hours === 0 ? 0 : a.hours - b.hours);
  return { items: its, favorites: its.reduce((s, i) => s + i.favorites, 0), best: its.slice().sort((a, b) => b.index - a.index)[0] };
};

/* ---------- Themes ---------- */
// Favorites the items gained between two moments (timestamps in ms).
/** @param {Item[]} its @param {number} t0 @param {number} t1 */
const gainedBetween = (its, t0, t1) => its.reduce((s, it) => {
  /** @param {number} t */
  const at = (t) => favAt(it, it.hours - (+NOW - t) / HOURS);
  return s + at(t1) - at(t0);
}, 0);

/** @type {Theme[]} */
export const themes = D.themes.map((t) => {
  const its = t.itemIds.map((id) => itemById.get(id)).filter(/** @returns {x is Item} */ (x) => !!x);
  const leader = its.slice().sort((a, b) => b.gain24 - a.gain24 || b.favorites - a.favorites)[0];
  const n = NOW.getTime();
  const daily = [2, 1, 0].map((k) => gainedBetween(its, n - (k + 1) * DAY, n - k * DAY)); // oldest → newest
  const total = daily.reduce((s, v) => s + v, 0);
  // Week split in two halves: listings put on sale and favorites gained in each.
  /** @param {number} t0 @param {number} t1 */
  const relIn = (t0, t1) => its.filter((it) => { const r = +new Date(it.released); return r >= t0 && r < t1; }).length;
  /** @type {Theme["week"]} */
  const week = {
    releases: [relIn(n - 2 * HALF, n - HALF), relIn(n - HALF, n + 1)],
    favorites: [gainedBetween(its, n - 2 * HALF, n - HALF), gainedBetween(its, n - HALF, n)],
  };
  /** @param {number} a @param {number} b */
  const g = (a, b) => (a > 0 ? (b - a) / a : null);
  const relGrowth = g(...week.releases), favGrowth = g(...week.favorites);
  return {
    ...t, items: its, leader, daily, total, week,
    releases: its.length,
    growth: g(daily[0], daily[2]),
    perItem: total / its.length,
    relGrowth, favGrowth, gap: relGrowth != null && favGrowth != null ? favGrowth - relGrowth : null,
    slug: t.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  };
});
// "Hottest" = most favorites gained by the theme's items over the last 3 days.
export const themesByGrowth = themes.slice().sort((a, b) => b.total - a.total || (b.growth ?? 0) - (a.growth ?? 0));
export const avgPerItem = themes.reduce((s, t) => s + t.total, 0) / themes.reduce((s, t) => s + t.releases, 0);
// Standout: each item drew more favorites than the average item across all themes.
/** @param {Theme} t */
export const isStandout = (t) => t.perItem >= avgPerItem;
/** @param {string} slug */
export const themeBySlug = (slug) => themes.find((t) => t.slug === slug);
/** @param {Item} it */
export const themesOf = (it) => themes.filter((t) => t.itemIds.includes(it.id));
