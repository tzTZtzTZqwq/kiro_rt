// The user's own state: follows, verified creators and read alerts. Saved in the browser.
import { store, has } from "../core/store.js";
import { D, creatorKey, creatorOf, itemById } from "./model.js";

export const S = {
  followedCreators: store("ugc.followedCreators", D.creators.filter((c) => c.followed).map(creatorKey)),
  ownedCreators: store("ugc.ownedCreators", D.creators.filter((c) => c.owned).map(creatorKey)),
  mutedOwned: store("ugc.mutedOwned", []), // owned creators with performance alerts turned off
  followedItems: store("ugc.followedItems", []),
  readAlerts: store("ugc.readAlerts", D.alerts.filter((a) => a.read).map((a) => a.id)),
  pending: store("ugc.pendingVerifications", {}), // creatorKey → code
};

export const isOwnedItem = (item) => { const c = creatorOf(item); return !!c && has(S.ownedCreators, creatorKey(c)); };
const isFollowedCreatorItem = (item) => { const c = creatorOf(item); return !!c && has(S.followedCreators, creatorKey(c)); };

/* ---------- Alerts visible to the user right now ---------- */
export const alertSource = (a) => (isOwnedItem(itemById.get(a.itemId)) ? "mine" : "following");
export const visibleAlerts = () => D.alerts
  .filter((a) => {
    const it = itemById.get(a.itemId);
    if (!it) return false;
    if (isOwnedItem(it)) return !has(S.mutedOwned, creatorKey(creatorOf(it)));
    return isFollowedCreatorItem(it) || has(S.followedItems, it.id);
  })
  .sort((a, b) => new Date(b.at) - new Date(a.at));
export const isRead = (a) => has(S.readAlerts, a.id);
export const unreadCount = () => visibleAlerts().filter((a) => !isRead(a)).length;
