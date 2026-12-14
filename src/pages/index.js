// Page registry: route name → page module.
// A page module exports render(tab, params) and, optionally, after(tab, params) to bind events
// once its HTML is in the page, and init() for listeners that are set up once at start-up.
import * as overview from "./overview.js";
import * as catalog from "./catalog.js";
import * as trends from "./trends.js";
import * as creators from "./creators.js";
import * as alerts from "./alerts.js";
import * as visualSearch from "./visual-search.js";
import * as aboutData from "./about-data.js";
import { pageHead, empty } from "../ui/components.js";
import { NAV_LABEL } from "../shell/nav.js";

/** @type {Record<string, import("../types").PageModule>} */
export const pages = {
  overview,
  catalog,
  trends,
  creators,
  alerts,
  "visual-search": visualSearch,
  "about-data": aboutData,
};

// Pages in the sidebar that aren't built yet, and unknown routes.
/** @type {import("../types").PageModule} */
export const placeholder = {
  render: (tab, params, name) => `
    ${pageHead(NAV_LABEL[name] || "Not found")}
    <section class="card">${empty(NAV_LABEL[name] ? "This page isn't built yet." : `There's no page here. <a class="link" href="#/overview">Go to Overview</a>`)}</section>`,
};
