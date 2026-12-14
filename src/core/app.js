// Shared runtime state. Modules read and write these fields instead of importing each other,
// which keeps the dependency graph one-way (pages → drawer → ui → data → core).
/** @type {{ route: import("../types").Route, animateNext: boolean, reflowNext: boolean, now: Date, refresh: () => void }} */
export const app = {
  // Current route, set by the router.
  route: { page: "overview", tab: null, params: {} },
  // Set during a navigation render so charts draw themselves in.
  animateNext: false,
  // Set by filter controls so the next render re-flows the item cards.
  reflowNext: false,
  // "Now" for relative times. The data module sets it to the data snapshot.
  now: new Date(),
  // Re-render the page (and the drawer, if open). The router replaces this at start-up.
  refresh: () => {},
};
