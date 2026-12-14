// Hash router: #/page/tab?param=value. Renders the page into #view and runs its animations.
import { app } from "./core/app.js";
import { $, $$ } from "./core/dom.js";
import { motionOK, stagger, countUp } from "./core/motion.js";
import { itemById, creatorByKey, themeBySlug } from "./data/model.js";
import { hideTip } from "./ui/feedback.js";
import { renderNav, NAV_LABEL } from "./shell/nav.js";
import { setNavDrawer } from "./shell/chrome.js";
import { openDrawer, closeDrawer, renderDrawer, isDrawerOpen } from "./drawer/drawer.js";
import { pages, placeholder } from "./pages/index.js";

const ENTER_SELECTORS = [".kpi", ".item-card", ".theme-card", ".feed-item", ".creator-row", ".pulse-item", ".alert-item", ".sugg-list li"];

const parseHash = () => {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [page = "overview", tab = null] = path.split("/").filter(Boolean);
  const params = Object.fromEntries(new URLSearchParams(query));
  return { page: page || "overview", tab, params };
};

// keepScroll: stay where you are (re-render); animate: play the page entrance (navigation).
/** @param {boolean} keepScroll */
const render = (keepScroll, animate = false) => {
  const { page, tab, params } = app.route;
  const mod = pages[page] || placeholder;
  const html = mod.render(tab, params, page);
  hideTip();
  const y = scrollY;
  const viewEl = $("#view");
  const go = motionOK();
  viewEl.classList.remove("enter", "reflow");
  viewEl.innerHTML = html;
  renderNav(page);
  document.title = `${NAV_LABEL[page] || "Rosift"} · Rosift`;
  app.animateNext = animate && go;
  mod.after?.(tab, params);
  app.animateNext = false;
  if (keepScroll) scrollTo(0, y);
  if (animate && go) {
    stagger(/** @type {HTMLElement[]} */ ([...viewEl.children]), 8);
    ENTER_SELECTORS.forEach((sel) => stagger($$(sel, viewEl)));
    viewEl.classList.add("enter");
    $$(".kpi-value, .focus-stats .stat-value", viewEl).forEach((el) => countUp(el));
  } else if (app.reflowNext && go) {
    stagger($$(".item-card", viewEl));
    viewEl.classList.add("reflow");
  }
  app.reflowNext = false;
};

// Re-render the page and, if open, the drawer (follow states etc. may have changed).
const refresh = () => { render(true); if (isDrawerOpen()) renderDrawer(); };

let firstRoute = true;
const onRoute = () => {
  const next = parseHash();
  const cur = app.route;
  const samePage = !firstRoute && next.page === cur.page && next.tab === cur.tab;
  firstRoute = false;
  app.route = next;
  render(samePage, !samePage);
  if (!samePage) scrollTo(0, 0);
  setNavDrawer(false);
  closeDrawer();
  // Deep links that open a drawer: ?theme=slug, ?creator=group:123, ?item=123
  if (next.params.theme && themeBySlug(next.params.theme)) openDrawer("theme", next.params.theme);
  if (next.params.creator && creatorByKey(next.params.creator)) openDrawer("creator", next.params.creator);
  if (next.params.item && itemById.get(+next.params.item)) openDrawer("item", next.params.item);
};

export const startRouter = () => {
  app.refresh = refresh;
  Object.values(pages).forEach((p) => p.init?.());
  addEventListener("hashchange", onRoute);
  onRoute();
};
