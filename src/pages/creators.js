// Creators: Creator Tracking and Verify Ownership.
import { $, esc } from "../core/dom.js";
import { compact, times } from "../core/format.js";
import { ICON, stroke } from "../core/icons.js";
import { app } from "../core/app.js";
import { has, toggle } from "../core/store.js";
import { D, creatorKey, creatorByKey, findCreator, creatorStats } from "../data/model.js";
import { S } from "../data/state.js";
import { avatar, empty, pageHead, tabs, segmented, typeChip } from "../ui/components.js";
import { bindControls } from "../ui/controls.js";
import { bindStartTips, toast } from "../ui/feedback.js";
import { openDrawer, isInDrawer } from "../drawer/drawer.js";

/** @type {{ followError: string, followType: string, verifyType: string, verifyError: string, checking: string | null }} */
const CR = { followError: "", followType: "user", verifyType: "group", verifyError: "", checking: null };
/** @param {string} active */
const creatorTabs = (active) => tabs([["#/creators/tracking", "Creator Tracking", "tracking"], ["#/creators/verify", "Verify Ownership", "verify"]], active);

// Accepts a numeric ID or a Roblox profile/group URL. Returns { type, id } or { error }.
/** @param {string} raw @param {string} fallbackType @returns {{ error: string } | { type: string, id: number }} */
const parseCreatorInput = (raw, fallbackType) => {
  const v = raw.trim();
  if (!v) return { error: "Enter a Roblox user or group ID." };
  const url = v.match(/roblox\.com\/(users|groups|communities)\/(\d+)/i);
  if (url) return { type: url[1].toLowerCase() === "users" ? "user" : "group", id: +url[2] };
  if (!/^\d{1,12}$/.test(v)) return { error: "IDs are numbers only, e.g. 45824230. You can also paste a profile or group link." };
  return { type: fallbackType, id: +v };
};

/** @param {string | null} tab */
export const render = (tab) => {
  if (tab !== "verify") tab = "tracking";
  const head = pageHead("Creators", "Follow Roblox creators to see their new items, and verify the users or groups you manage to get alerts about your own launches.");
  const demo = `<p class="demo-note">${stroke(ICON.bulb)}<span>Prototype: lookups only find the ${D.creators.length} real creators in the demo pack (all groups), not all of Roblox.${tab === "verify" ? " Verification is simulated." : ""}</span></p>`;
  return head + creatorTabs(tab) + demo + (tab === "tracking" ? tracking() : verify());
};

const tracking = () => {
  const followed = D.creators.filter((c) => has(S.followedCreators, creatorKey(c)));
  const suggestions = D.creators.filter((c) => !has(S.followedCreators, creatorKey(c)) && !has(S.ownedCreators, creatorKey(c)))
    .map((c) => ({ c, s: creatorStats(c) })).filter((x) => x.s.items.length).sort((a, b) => b.s.favorites - a.s.favorites).slice(0, 4);
  return `
        <section class="card" aria-labelledby="follow-title">
          <h2 class="card-title" id="follow-title">Follow a creator</h2>
          <p class="card-sub">Use a public Roblox user ID or group ID, or paste a profile or group link.</p>
          <form class="id-form" id="followForm" novalidate>
            ${segmented("followType", [["user", "User"], ["group", "Group"]], CR.followType)}
            <input class="input" id="followId" inputmode="numeric" autocomplete="off" placeholder="${CR.followType === "user" ? "User ID" : "Group ID, e.g. 45824230"}" aria-label="Roblox ${CR.followType} ID" />
            <button class="btn btn-contained" type="submit">Follow</button>
          </form>
          <p class="form-error" role="alert">${CR.followError}</p>
        </section>
        <section class="card flush" aria-labelledby="followed-title">
          <div class="card-head pad"><div><h2 class="card-title" id="followed-title">Following</h2><p class="card-sub">Launches from creators you follow</p></div>
            <span class="chip">${followed.length}</span></div>
          ${followed.length ? `<ul class="creator-list">${followed.map((c) => creatorRow(c, "follow")).join("")}</ul>` : empty("You aren't following anyone yet.")}
        </section>
        ${suggestions.length ? `<section class="card" aria-labelledby="sugg-title">
          <h2 class="card-title" id="sugg-title">Creators with strong launches this week</h2>
          <ul class="sugg-list">${suggestions.map(({ c, s }) => `<li>${avatar(c)}<div class="sugg-main"><a class="inline-link" href="#" data-creator="${creatorKey(c)}"><b>${esc(c.name)}</b></a>
            <span class="muted small">${s.items.length} new item${s.items.length === 1 ? "" : "s"} · ${compact(s.favorites)} favorites${s.best ? ` · best ${times(s.best.index)}` : ""}</span></div>
            <button class="btn btn-outlined small" type="button" data-follow-key="${creatorKey(c)}">Follow</button></li>`).join("")}</ul>
        </section>` : ""}`;
};

const verify = () => {
  const owned = D.creators.filter((c) => has(S.ownedCreators, creatorKey(c)));
  const pending = Object.entries(S.pending.get()).flatMap(([key, code]) => { const c = creatorByKey(key); return c ? [{ c, code, key }] : []; });
  return `
      <section class="card flush" aria-labelledby="owned-title">
        <div class="card-head pad"><div><h2 class="card-title" id="owned-title">Verified as yours</h2>
          <p class="card-sub">You get performance alerts for new items from these creators</p></div><span class="chip">${owned.length}</span></div>
        ${owned.length ? `<ul class="creator-list">${owned.map((c) => creatorRow(c, "owned")).join("")}</ul>` : empty("No verified creators yet. Verify a user or group below.")}
      </section>
      ${pending.length ? `<section class="card" aria-labelledby="pending-title">
        <h2 class="card-title" id="pending-title">Waiting for verification</h2>
        ${pending.map(({ c, code, key }) => `<div class="verify-box">
          <div class="verify-head">${avatar(c)}<div><b>${esc(c.name)}</b> ${typeChip(c)}</div></div>
          <ol class="verify-steps">
            <li>Copy this code: <code class="code">${code}</code> <button class="btn btn-text small" type="button" data-copy="${code}">${stroke(ICON.copy)} Copy</button></li>
            <li>${c.type === "user" ? "Paste it anywhere in the <b>About</b> section of the Roblox profile." : "Paste it anywhere in the group's <b>description</b>. You need permission to edit the group."}</li>
            <li>Come back and check. You can remove the code once you're verified.</li>
          </ol>
          <div class="verify-actions">
            <button class="btn btn-contained" type="button" data-check="${key}"${CR.checking === key ? " disabled" : ""}>${CR.checking === key ? "Checking…" : "Check now"}</button>
            <button class="btn btn-text" type="button" data-cancel="${key}">Cancel</button>
          </div>
        </div>`).join("")}
      </section>` : ""}
      <section class="card" aria-labelledby="verify-title">
        <h2 class="card-title" id="verify-title">Verify a user or group you manage</h2>
        <p class="card-sub">We'll give you a code to put in the profile or group description. That proves you control it.</p>
        <form class="id-form" id="verifyForm" novalidate>
          ${segmented("verifyType", [["user", "User"], ["group", "Group"]], CR.verifyType)}
          <input class="input" id="verifyId" inputmode="numeric" autocomplete="off" placeholder="${CR.verifyType === "user" ? "User ID" : "Group ID, e.g. 691178010"}" aria-label="Roblox ${CR.verifyType} ID" />
          <button class="btn btn-contained" type="submit">Get code</button>
        </form>
        <p class="form-error" role="alert">${CR.verifyError}</p>
      </section>`;
};

/** @param {import("../types").Creator} c @param {"owned" | "follow"} mode */
const creatorRow = (c, mode) => {
  const key = creatorKey(c), s = creatorStats(c);
  const muted = has(S.mutedOwned, key);
  return `<li class="creator-row">
      <div class="creator-main">
        <a href="#" data-creator="${key}" tabindex="-1" aria-hidden="true">${avatar(c)}</a>
        <div class="creator-info"><a class="inline-link" href="#" data-creator="${key}"><b>${esc(c.name)}</b></a> ${typeChip(c)}
          <div class="muted small">${s.items.length} new item${s.items.length === 1 ? "" : "s"} this week · ${compact(s.favorites)} favorites${s.best ? ` · best start ${times(s.best.index)}` : ""}</div></div>
        <div class="creator-actions">
          <button class="btn btn-text small" type="button" data-creator="${key}">Details</button>
          ${mode === "owned"
            ? `<label class="switch" title="Performance alerts"><input type="checkbox" data-mute="${key}"${muted ? "" : " checked"}/><span class="track"></span><span class="small">Alerts</span></label>
               <button class="btn btn-text small danger" type="button" data-unown="${key}">Remove</button>`
            : `<button class="btn btn-outlined small" type="button" data-unfollow="${key}">Unfollow</button>`}
        </div>
      </div>
    </li>`;
};

export const after = () => {
  bindStartTips();
  bindControls({ followType: (v) => { CR.followType = v; CR.followError = ""; }, verifyType: (v) => { CR.verifyType = v; CR.verifyError = ""; } });
  const ff = $("#followForm");
  if (ff) ff.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = parseCreatorInput(/** @type {HTMLInputElement} */ ($("#followId")).value, CR.followType);
    if ("error" in p) { CR.followError = p.error; return app.refresh(); }
    const c = findCreator(p.type, p.id);
    if (!c) { CR.followType = p.type; CR.followError = `No ${p.type} with ID ${p.id} in the demo pack. Try group 45824230 (The Dining.) or paste its link.`; return app.refresh(); }
    const key = creatorKey(c);
    if (has(S.ownedCreators, key)) { CR.followError = `${c.name} is already verified as yours, so you get its alerts already.`; return app.refresh(); }
    if (has(S.followedCreators, key)) { CR.followError = `You already follow ${c.name}.`; return app.refresh(); }
    toggle(S.followedCreators, key, true);
    CR.followError = ""; CR.followType = p.type;
    toast(`Following ${c.name}`);
    app.refresh();
    openDrawer("creator", key); // show what you just followed
  });
  const vf = $("#verifyForm");
  if (vf) vf.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = parseCreatorInput(/** @type {HTMLInputElement} */ ($("#verifyId")).value, CR.verifyType);
    if ("error" in p) { CR.verifyError = p.error; return app.refresh(); }
    const c = findCreator(p.type, p.id);
    if (!c) { CR.verifyType = p.type; CR.verifyError = `No ${p.type} with ID ${p.id} in the demo pack. Try group 691178010 (Dead Stock Supply).`; return app.refresh(); }
    const key = creatorKey(c);
    if (has(S.ownedCreators, key)) { CR.verifyError = `${c.name} is already verified.`; return app.refresh(); }
    const pend = { ...S.pending.get() };
    if (!pend[key]) pend[key] = "UGC-" + Math.random().toString(36).slice(2, 6).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    S.pending.set(pend);
    CR.verifyError = ""; CR.verifyType = p.type;
    app.refresh();
  });
};

// Creator actions use delegation so they survive re-renders. The mute switch also lives in the drawer.
export const init = () => {
  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? /** @type {HTMLElement | null} */ (e.target.closest("[data-unfollow],[data-follow-key],[data-unown],[data-check],[data-cancel],[data-copy]")) : null;
    if (!t || isInDrawer(t)) return;
    /** @param {string} key */
    const name = (key) => creatorByKey(key)?.name;
    if (t.dataset.unfollow) { toggle(S.followedCreators, t.dataset.unfollow, false); toast(`Unfollowed ${name(t.dataset.unfollow)}`); return app.refresh(); }
    if (t.dataset.followKey) { toggle(S.followedCreators, t.dataset.followKey, true); toast(`Following ${name(t.dataset.followKey)}`); return app.refresh(); }
    if (t.dataset.unown) { toggle(S.ownedCreators, t.dataset.unown, false); toast(`${name(t.dataset.unown)} is no longer verified as yours`); return app.refresh(); }
    if (t.dataset.cancel) { const p = { ...S.pending.get() }; delete p[t.dataset.cancel]; S.pending.set(p); return app.refresh(); }
    if (t.dataset.copy) {
      const done = () => toast("Code copied");
      const code = t.dataset.copy;
      try { navigator.clipboard.writeText(code).then(done, () => toast(`Copy this code: ${code}`)); } catch { toast(`Copy this code: ${code}`); }
      return;
    }
    if (t.dataset.check) {
      const key = t.dataset.check;
      CR.checking = key; app.refresh();
      setTimeout(() => { // simulated check of the profile/group description
        const p = { ...S.pending.get() }; delete p[key]; S.pending.set(p);
        toggle(S.ownedCreators, key, true);
        toggle(S.followedCreators, key, false);
        CR.checking = null;
        toast(`Verified ${name(key)}. You'll get performance alerts for its new items.`);
        app.refresh();
      }, 1200);
    }
  });
  document.addEventListener("change", (e) => {
    const m = e.target instanceof Element ? /** @type {HTMLInputElement | null} */ (e.target.closest("[data-mute]")) : null;
    if (!m) return;
    toggle(S.mutedOwned, m.dataset.mute || "", !m.checked);
    toast(m.checked ? "Performance alerts on" : "Performance alerts off");
    app.refresh();
  });
};
