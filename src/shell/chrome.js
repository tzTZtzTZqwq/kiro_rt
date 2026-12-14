// Theme toggle, desktop sidebar collapse and the mobile navigation drawer.
import { $, root } from "../core/dom.js";
import { THEME_ICONS, fillIcon } from "../core/icons.js";
import { app } from "../core/app.js";
import { isDrawerOpen } from "../drawer/drawer.js";

const sidebar = $("#sidebar"), backdrop = $("#backdrop");
/** @param {boolean} open */
export const setNavDrawer = (open) => { sidebar.classList.toggle("open", open); backdrop.classList.toggle("open", open); };

export const initChrome = () => {
  /* Light / dark theme (also set before first paint by the inline script in index.html). */
  const themeBtn = $("#themeBtn");
  const paintThemeBtn = () => {
    const dark = root.classList.contains("dark");
    themeBtn.innerHTML = fillIcon(dark ? THEME_ICONS.sun : THEME_ICONS.moon);
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  };
  themeBtn.addEventListener("click", () => {
    const toDark = !root.classList.contains("dark");
    root.classList.toggle("dark", toDark);
    root.classList.toggle("light", !toDark);
    try { localStorage.setItem("mui-mode", toDark ? "dark" : "light"); } catch {}
    paintThemeBtn();
    app.refresh(); // charts read CSS colours at render time
  });
  paintThemeBtn();

  /* Collapse the sidebar to icons (desktop). */
  const collapseBtn = $("#collapseBtn");
  const paintCollapse = () => { $(".nav-text", collapseBtn).textContent = root.classList.contains("sidebar-collapsed") ? "Expand sidebar" : "Collapse sidebar"; };
  collapseBtn.addEventListener("click", () => {
    const c = root.classList.toggle("sidebar-collapsed");
    // The button sits inside the sidebar, so the pointer is still over it and hover would expand
    // it straight back. Pause hover-to-expand until the pointer leaves the sidebar.
    if (c) sidebar.classList.add("no-peek");
    try { localStorage.setItem("sidebarCollapsed", String(c)); } catch {}
    paintCollapse();
    setTimeout(() => app.refresh(), 220); // re-measure charts after the width transition
  });
  paintCollapse();
  sidebar.addEventListener("mouseleave", () => sidebar.classList.remove("no-peek"));

  /* Mobile navigation drawer. */
  $("#menuBtn").addEventListener("click", () => setNavDrawer(true));
  backdrop.addEventListener("click", () => setNavDrawer(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !isDrawerOpen()) setNavDrawer(false); });
};
