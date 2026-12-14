// Entry point: wire up the shell, the drawer and the router.
import { app } from "./core/app.js";
import { initDrawer, redrawChart } from "./drawer/drawer.js";
import { initSearch } from "./shell/search.js";
import { initChrome } from "./shell/chrome.js";
import { redraw as redrawOverview } from "./pages/overview.js";
import { startRouter } from "./router.js";

initDrawer();
initSearch();
initChrome();

// Charts are drawn at a fixed pixel width; redraw them when the window size changes.
/** @type {number | undefined} */
let resizeTimer;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (app.route.page === "overview") redrawOverview();
    redrawChart();
  }, 120);
});

startRouter();
