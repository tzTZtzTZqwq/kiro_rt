// Sidebar navigation.
import { $ } from "../core/dom.js";
import { NAV_ICONS, stroke } from "../core/icons.js";
import { unreadCount } from "../data/state.js";

// [group, [[icon, label, route], ...]]
/** @type {[string, [keyof typeof NAV_ICONS, string, string][]][]} */
export const NAV = [
  ["Workspace", [
    ["overview", "Overview", "overview"],
    ["catalog", "Catalog", "catalog"],
    ["trends", "Market Trends", "trends"],
    ["creators", "Creators", "creators"],
    ["alerts", "Alerts", "alerts"],
  ]],
  ["Research", [
    ["signal", "Signal Performance", "signal-performance"],
    ["category", "Category Insights", "category-insights"],
    ["timing", "Launch Timing", "launch-timing"],
    ["visual", "Visual Search", "visual-search"],
  ]],
  ["Tools", [["planner", "Launch Planner", "launch-planner"]]],
  ["Account", [["account", "Account", "account"]]],
];
export const NAV_LABEL = Object.fromEntries(NAV.flatMap(([, list]) => list.map(([, label, page]) => [page, label])));

/** @type {number | null} */
let lastUnread = null;
/** @param {string} page */
export const renderNav = (page) => {
  const unread = unreadCount();
  const badgeChanged = lastUnread !== null && unread !== lastUnread;
  lastUnread = unread;
  $("#nav").innerHTML = NAV.map(([group, list]) => {
    const id = "nav-" + group.toLowerCase();
    return `<div class="nav-group" role="group" aria-labelledby="${id}">
        <div class="nav-group-label" id="${id}"><span class="nav-text">${group}</span></div>
        <ul class="nav-list">${list.map(([icon, label, key]) => `
          <li><a class="nav-item${key === page ? " selected" : ""}" href="#/${key}"${key === page ? ' aria-current="page"' : ""} title="${label}">
            <span class="nav-icon">${stroke(NAV_ICONS[icon], 1.8)}${key === "alerts" && unread ? '<span class="nav-dot" aria-hidden="true"></span>' : ""}</span>
            <span class="nav-text">${label}</span>
            ${key === "alerts" && unread ? `<span class="nav-badge${badgeChanged ? " pop" : ""}" aria-label="${unread} unread">${unread}</span>` : ""}
          </a></li>`).join("")}
        </ul>
      </div>`;
  }).join("");
};
