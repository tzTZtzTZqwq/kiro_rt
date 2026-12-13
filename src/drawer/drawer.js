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

const modal = $("#itemModal");
const VIEWS = { item: itemDrawer, creator: creatorDrawer, theme: themeDrawer };
let stack = [], lastFocus = null;
const top = () => stack[stack.length - 1];
const resolve = (e) => e && (e.kind === "item" ? itemById.get(+e.id) : e.kind === "creator" ? creatorByKey(e.id) : themeBySlug(e.id));

export const isDrawerOpen = () => stack.length > 0;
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
export const openDrawer = (kind, id, { push = false } = {}) => {
  const entry = { kind, id: String(id) };
  if (!resolve(entry)) return;
  const wasOpen = stack.length > 0;
  if (!wasOpen) lastFocus = document.activeElement;
  const t = top();
  if (push && wasOpen) { if (!(t.kind === kind && t.id === entry.id)) stack.push(entry); }
  else stack = [entry];
  modal.hidden = false; // show first so charts can measure their real width
  lockScroll();
  renderDrawer({ resetScroll: true, anim: push && wasOpen ? "fwd" : wasOpen ? "fade" : "open" });
  requestAnimationFrame(() => { modal.classList.add("open"); if (!wasOpen) $(".modal-close", modal).focus(); });
};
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
  if (lastFocus && lastFocus.isConnected && lastFocus.focus) lastFocus.focus();
};

/* ---------- Render ---------- */
export const renderDrawer = ({ resetScroll = false, anim = null } = {}) => {
  const e = top();
  if (!e) return;
  const obj = resolve(e);
  if (!obj) { closeDrawer(); return; }
  const view = VIEWS[e.kind](obj);
  const body = $(".modal-body", modal), keep = body.scrollTop;
  modal.dataset.kind = e.kind;
  $(".drawer-label", modal).textContent = view.label;
  const back = $(".drawer-back", modal);
  back.hidden = stack.length < 2;
  if (stack.length > 1) {
    const prev = resolve(stack[stack.length - 2]);
    back.setAttribute("aria-label", `Back to ${prev.name}`);
    back.title = `Back to ${prev.name}`;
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
  if (!modal.hidden && e && e.kind === "item") renderChart($("#modalCurve"), itemChart(resolve(e)).cfg);
};

/* ---------- Events ---------- */
export const initDrawer = () => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest(".modal-close")) return closeDrawer();
    if (e.target.closest(".drawer-back")) return drawerBack();
    const nav = e.target.closest("[data-item],[data-creator],[data-theme]");
    if (nav) {
      // The drawer re-renders below, which detaches the clicked element. Stop here so the
      // page-level handler doesn't mistake it for a click on the page and reset the stack.
      e.preventDefault();
      e.stopPropagation();
      if (nav.dataset.item) openDrawer("item", nav.dataset.item, { push: true });
      else if (nav.dataset.creator) openDrawer("creator", nav.dataset.creator, { push: true });
      else openDrawer("theme", nav.dataset.theme, { push: true });
      return;
    }
    const fi = e.target.closest("[data-follow-item]");
    if (fi) {
      e.stopPropagation();
      const id = +fi.dataset.followItem, on = !has(S.followedItems, id);
      toggle(S.followedItems, id, on);
      toast(on ? `Following ${itemById.get(id).name}. We'll alert you when it changes.` : `Unfollowed ${itemById.get(id).name}`);
      app.refresh();
    }
    const fc = e.target.closest("[data-follow-creator]");
    if (fc) {
      e.stopPropagation();
      const key = fc.dataset.followCreator, c = creatorByKey(key), on = !has(S.followedCreators, key);
      toggle(S.followedCreators, key, on);
      toast(on ? `Following ${c.name}` : `Unfollowed ${c.name}`);
      app.refresh();
    }
    // Links to pages close the drawer (the route change does that too).
    if (e.target.closest('a[href^="#/"]')) closeDrawer();
  });

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") { e.stopPropagation(); closeDrawer(); }
    if (e.key === "Backspace" && stack.length > 1 && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); drawerBack(); }
    if (e.key === "Tab") { // keep focus inside the drawer
      const f = $$("button, a[href], select, input", modal).filter((x) => !x.disabled && !x.closest("[hidden]"));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  }, true);

  // On the page, [data-item] / [data-creator] / [data-theme] open a fresh drawer.
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-item],[data-creator],[data-theme]");
    if (!el || modal.contains(el)) return;
    e.preventDefault();
    if (el.dataset.item) openDrawer("item", el.dataset.item);
    else if (el.dataset.creator) openDrawer("creator", el.dataset.creator);
    else openDrawer("theme", el.dataset.theme);
  });
};
