// Shared right-side drawer for items, creators and themes.
// It keeps a stack, so opening a creator from an item (or an item from a theme) can go back to
// where you were. Opening from the page itself starts a new stack.
import { app } from "../core/app.js";
import { $, $$, root } from "../core/dom.js";
import { motionOK, stagger, replay, countUp } from "../core/motion.js";
import { has, toggle } from "../core/store.js";
import { itemById, creatorByKey, themeBySlug } from "../data/model.js";
import { S } from "../data/state.js";
import { renderChart, itemChart } from "../ui/chart.js";
import { hideTip, toast } from "../ui/feedback.js";
import { itemDrawer } from "./item.js";
import { creatorDrawer } from "./creator.js";
import { themeDrawer } from "./theme.js";

/** @typedef {import("../types").DrawerKind} DrawerKind */
/** @typedef {{ kind: DrawerKind, id: string }} Entry */
/** @typedef {{ label: string, body: string, foot?: string, after?: () => void }} DrawerView */

const modal = $("#itemModal");
/** @type {Entry[]} */
let stack = [];
/** @type {Element | null} */
let lastFocus = null;
/** @returns {Entry | undefined} */
const top = () => stack[stack.length - 1];

// Look up an entry's object and build its view. Returns null when the object no longer exists.
/** @param {Entry} e @returns {{ name: string, view: () => DrawerView } | null} */
const resolve = (e) => {
  if (e.kind === "item") { const it = itemById.get(+e.id); return it ? { name: it.name, view: () => itemDrawer(it) } : null; }
  if (e.kind === "creator") { const c = creatorByKey(e.id); return c ? { name: c.name, view: () => creatorDrawer(c) } : null; }
  const t = themeBySlug(e.id);
  return t ? { name: t.name, view: () => themeDrawer(t) } : null;
};

export const isDrawerOpen = () => stack.length > 0;
/** @param {Node} el */
export const isInDrawer = (el) => modal.contains(el);

/* ---------- Scroll lock ----------
   Locking page scroll hides the scrollbar, which makes the page wider and shifts everything.
   Reserve the scrollbar's width while locked so nothing moves. */
const lockScroll = () => {
  if (document.body.classList.contains("modal-open")) return;
  const sbw = Math.max(0, innerWidth - document.documentElement.clientWidth);
  root.style.setProperty("--sbw", sbw + "px");
  document.body.classList.add("modal-open");
};
const unlockScroll = () => {
  document.body.classList.remove("modal-open");
  root.style.removeProperty("--sbw");
};

/* ---------- Open / back / close ---------- */
/** @param {DrawerKind} kind @param {string | number} id @param {{ push?: boolean }} [opts] */
export const openDrawer = (kind, id, { push = false } = {}) => {
  /** @type {Entry} */
  const entry = { kind, id: String(id) };
  if (!resolve(entry)) return;
  const wasOpen = stack.length > 0;
  if (!wasOpen) lastFocus = document.activeElement;
  const t = top();
  if (push && wasOpen && t) { if (!(t.kind === kind && t.id === entry.id)) stack.push(entry); }
  else stack = [entry];
  modal.hidden = false; // show first so charts can measure their real width
  lockScroll();
  renderDrawer({ resetScroll: true, anim: push && wasOpen ? "fwd" : wasOpen ? "fade" : "open" });
  requestAnimationFrame(() => { modal.classList.add("open"); if (!wasOpen) $(".modal-close", modal).focus(); });
};
/** @param {string | number} id */
export const openItem = (id) => openDrawer("item", id);

const drawerBack = () => {
  if (stack.length < 2) return;
  stack.pop();
  renderDrawer({ resetScroll: true, anim: "back" });
  $(".drawer-back", modal).focus();
};

export const closeDrawer = () => {
  if (!stack.length) return;
  modal.classList.remove("open");
  unlockScroll();
  stack = [];
  setTimeout(() => { if (!stack.length) modal.hidden = true; }, 240);
  hideTip();
  if (lastFocus instanceof HTMLElement && lastFocus.isConnected) lastFocus.focus();
};

/* ---------- Render ---------- */
/** @param {{ resetScroll?: boolean, anim?: "open" | "fwd" | "back" | "fade" | null }} [opts] */
export const renderDrawer = ({ resetScroll = false, anim = null } = {}) => {
  const e = top();
  if (!e) return;
  const obj = resolve(e);
  if (!obj) { closeDrawer(); return; }
  const view = obj.view();
  const body = $(".modal-body", modal), keep = body.scrollTop;
  modal.dataset.kind = e.kind;
  $(".drawer-label", modal).textContent = view.label;
  const back = $(".drawer-back", modal);
  back.hidden = stack.length < 2;
  if (stack.length > 1) {
    const prev = resolve(stack[stack.length - 2]);
    back.setAttribute("aria-label", `Back to ${prev?.name}`);
    back.title = `Back to ${prev?.name}`;
  }
  body.innerHTML = view.body;
  body.scrollTop = resetScroll ? 0 : keep;
  const foot = $(".drawer-foot", modal);
  foot.innerHTML = view.foot || "";
  foot.hidden = !view.foot;
  const go = !!anim && motionOK();
  body.classList.remove("anim", "slide-fwd", "slide-back", "fade-in");
  app.animateNext = go;
  if (view.after) view.after();
  app.animateNext = false;
  if (go) {
    stagger($$(".item-card", body));
    body.classList.add("anim");
    if (anim === "fwd") replay(body, "slide-fwd");
    else if (anim === "back") replay(body, "slide-back");
    else if (anim === "fade") replay(body, "fade-in");
    $$(".drawer-stats .stat-value", body).forEach((el) => countUp(el, 650));
  }
};

// Re-draw the item chart at its new width (after a window resize).
export const redrawChart = () => {
  const e = top();
  const it = e && e.kind === "item" ? itemById.get(+e.id) : undefined;
  if (!modal.hidden && it) renderChart($("#modalCurve"), itemChart(it).cfg);
};

/* ---------- Events ---------- */
export const initDrawer = () => {
  modal.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    if (e.target === modal || e.target.closest(".modal-close")) return closeDrawer();
    if (e.target.closest(".drawer-back")) return drawerBack();
    const nav = /** @type {HTMLElement | null} */ (e.target.closest("[data-item],[data-creator],[data-theme]"));
    if (nav) {
      // The drawer re-renders below, which detaches the clicked element. Stop here so the
      // page-level handler doesn't mistake it for a click on the page and reset the stack.
      e.preventDefault();
      e.stopPropagation();
      if (nav.dataset.item) openDrawer("item", nav.dataset.item, { push: true });
      else if (nav.dataset.creator) openDrawer("creator", nav.dataset.creator, { push: true });
      else openDrawer("theme", nav.dataset.theme || "", { push: true });
      return;
    }
    const fi = /** @type {HTMLElement | null} */ (e.target.closest("[data-follow-item]"));
    if (fi) {
      e.stopPropagation();
      const id = Number(fi.dataset.followItem), on = !has(S.followedItems, id);
      toggle(S.followedItems, id, on);
      const name = itemById.get(id)?.name;
      toast(on ? `Following ${name}. We'll alert you when it changes.` : `Unfollowed ${name}`);
      app.refresh();
    }
    const fc = /** @type {HTMLElement | null} */ (e.target.closest("[data-follow-creator]"));
    if (fc) {
      e.stopPropagation();
      const key = fc.dataset.followCreator || "", name = creatorByKey(key)?.name, on = !has(S.followedCreators, key);
      toggle(S.followedCreators, key, on);
      toast(on ? `Following ${name}` : `Unfollowed ${name}`);
      app.refresh();
    }
    // Links to pages close the drawer (the route change does that too).
    if (e.target.closest('a[href^="#/"]')) closeDrawer();
  });

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") { e.stopPropagation(); closeDrawer(); }
    if (e.key === "Backspace" && stack.length > 1 && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) { e.preventDefault(); drawerBack(); }
    if (e.key === "Tab") { // keep focus inside the drawer
      const f = $$("button, a[href], select, input", modal).filter((x) => !(/** @type {HTMLButtonElement} */ (x).disabled) && !x.closest("[hidden]"));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  }, true);

  // On the page, [data-item] / [data-creator] / [data-theme] open a fresh drawer.
  document.addEventListener("click", (e) => {
    const el = e.target instanceof Element ? /** @type {HTMLElement | null} */ (e.target.closest("[data-item],[data-creator],[data-theme]")) : null;
    if (!el || modal.contains(el)) return;
    e.preventDefault();
    if (el.dataset.item) openDrawer("item", el.dataset.item);
    else if (el.dataset.creator) openDrawer("creator", el.dataset.creator);
    else openDrawer("theme", el.dataset.theme || "");
  });
};
