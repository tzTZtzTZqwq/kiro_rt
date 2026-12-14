// Buttons shared by the drawer views. Clicks are handled in drawer.js.
import { ICON, stroke } from "../core/icons.js";
import { has } from "../core/store.js";
import { creatorKey } from "../data/model.js";
import { S } from "../data/state.js";

/** @param {import("../types").Creator} c @param {boolean} primary */
export const followCreatorBtn = (c, primary) => {
  const on = has(S.followedCreators, creatorKey(c));
  return `<button class="btn ${on || !primary ? "btn-outlined" : "btn-contained"}" type="button" data-follow-creator="${creatorKey(c)}" aria-pressed="${on}">
      <span class="btn-icon">${stroke(on ? ICON.check : ICON.bell)}</span>${on ? "Following creator" : "Follow creator"}</button>`;
};

/** @param {import("../types").Item} it */
export const followItemBtn = (it) => {
  const on = has(S.followedItems, it.id);
  return `<button class="btn ${on ? "btn-outlined" : "btn-contained"}" type="button" data-follow-item="${it.id}" aria-pressed="${on}">
          <span class="btn-icon">${stroke(on ? ICON.check : ICON.bell)}</span>${on ? "Following item" : "Follow item"}
        </button>`;
};
