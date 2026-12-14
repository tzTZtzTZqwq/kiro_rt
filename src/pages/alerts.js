// Alerts: everything from followed creators/items, plus performance alerts for your own items.
import { $, esc } from "../core/dom.js";
import { ago } from "../core/format.js";
import { ICON, stroke } from "../core/icons.js";
import { app } from "../core/app.js";
import { toggle } from "../core/store.js";
import { itemById, creatorOf } from "../data/model.js";
import { S, visibleAlerts, alertSource, isRead } from "../data/state.js";
import { empty, pageHead, segmented, creatorLink } from "../ui/components.js";
import { bindControls } from "../ui/controls.js";
import { toast } from "../ui/feedback.js";

const AF = { read: "all", source: "all" };

export const render = () => {
  const all = visibleAlerts();
  const list = all.filter((a) => (AF.read === "all" || !isRead(a)) && (AF.source === "all" || alertSource(a) === AF.source));
  const unread = all.filter((a) => !isRead(a)).length;
  const unreadInView = list.filter((a) => !isRead(a)).length;
  return `
      ${pageHead("Alerts", "Changes on creators and items you follow, plus performance alerts for your own new items.")}
      <div class="toolbar">
        ${segmented("read", [["all", "All"], ["unread", `Unread${unread ? ` (${unread})` : ""}`]], AF.read)}
        ${segmented("source", [["all", "All sources"], ["following", "Following"], ["mine", "My items"]], AF.source)}
        <div class="toolbar-right"><button class="btn btn-outlined small" type="button" id="markAll"${unreadInView ? "" : " disabled"}>Mark all as read</button></div>
      </div>
      <section class="card flush">
        ${list.length ? `<ul class="alert-feed">${list.map((a) => {
          const it = /** @type {import("../types").Item} */ (itemById.get(a.itemId)), read = isRead(a), mine = alertSource(a) === "mine";
          return `<li class="feed-item${read ? "" : " unread"}">
            <span class="unread-dot" aria-hidden="true"></span>
            <span class="alert-icon ${a.type}">${stroke(ICON[a.type])}</span>
            <div class="alert-body">
              <div class="alert-text">${esc(a.text)}</div>
              <div class="muted small"><span class="src ${mine ? "mine" : ""}">${mine ? "My items" : "Following"}</span> · ${creatorLink(creatorOf(it))} · ${ago(a.at)}${read ? "" : ' · <b class="unread-label">Unread</b>'}</div>
            </div>
            <div class="feed-actions">
              <button class="btn btn-outlined small" type="button" data-item="${it.id}" data-alert="${a.id}">${stroke(ICON.open)} Open item</button>
              <button class="btn btn-text small" type="button" data-toggle-read="${a.id}">${read ? "Mark unread" : "Mark read"}</button>
            </div>
          </li>`;
        }).join("")}</ul>` : empty(AF.read === "unread" ? "You're all caught up." : "No alerts match these filters.")}
      </section>
      <p class="caption muted">Alerts for creators you unfollow, or for verified creators with alerts turned off, are hidden.</p>`;
};

export const after = () => {
  bindControls({ read: (v) => { AF.read = v; }, source: (v) => { AF.source = v; } });
  const btn = $("#markAll");
  if (btn) btn.addEventListener("click", () => {
    const ids = visibleAlerts().filter((a) => (AF.source === "all" || alertSource(a) === AF.source)).map((a) => a.id);
    S.readAlerts.set([...new Set([...S.readAlerts.get(), ...ids])]);
    toast("Marked as read");
    app.refresh();
  });
};

// Opening an item from an alert (here or on Overview) marks it read; the toggle button flips it.
export const init = () => {
  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const a = /** @type {HTMLElement | null} */ (e.target.closest("[data-alert]"));
    if (a) { toggle(S.readAlerts, a.dataset.alert || "", true); setTimeout(() => app.refresh(), 0); }
    const t = /** @type {HTMLElement | null} */ (e.target.closest("[data-toggle-read]"));
    if (t) { toggle(S.readAlerts, t.dataset.toggleRead || ""); app.refresh(); }
  }, true);
};
