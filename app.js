(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const D = window.DATA;
  const HOUR = 3600000;

  /* =====================================================================
     Formatting
     ===================================================================== */
  const int = (n) => Math.round(n).toLocaleString("en-US");
  // 18,400,000 → 18.4M · 719,000 → 719K
  const compact = (n) => {
    const fmt = (v, unit) => (v >= 100 ? Math.round(v) : +v.toFixed(1)) + unit;
    if (n >= 1e9) return fmt(n / 1e9, "B");
    if (n >= 1e6) return fmt(n / 1e6, "M");
    if (n >= 1e4) return fmt(n / 1e3, "K");
    return int(n);
  };
  const pct = (x, d = 1) => (x * 100).toFixed(d) + "%";
  const signedPct = (x, d = 0) => (x >= 0 ? "+" : "−") + Math.abs(x * 100).toFixed(d) + "%";
  const times = (x) => (x >= 10 ? x.toFixed(0) : x.toFixed(1)) + "×";
  const md = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const ago = (iso) => {
    const mins = Math.round((new Date(D.now) - new Date(iso)) / 60000);
    if (mins < 60) return `${Math.max(mins, 1)} min ago`;
    const h = Math.round(mins / 60);
    if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
    const d = Math.round(h / 24);
    return `${d} day${d === 1 ? "" : "s"} ago`;
  };
  const age = (hours) => {
    if (hours < 24) return `${Math.round(hours)}h`;
    const d = hours / 24;
    if (d < 60) return `${Math.floor(d)}d`;
    if (d < 365) return `${Math.round(d / 30)} mo`;
    return `${+(d / 365).toFixed(1)} yr`;
  };
  const OUTCOME = { took_off: "Took off", did_ok: "Did OK", cold: "Cold start" };
  const CAT_SINGULAR = { Hats: "hat", Hair: "hair item", Backgrounds: "background" };
  const catName = (c) => CAT_SINGULAR[c] || c.toLowerCase();
  const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

  /* =====================================================================
     Icons
     ===================================================================== */
  const THEME_ICONS = {"moon": "M9.37 5.51c-.18.64-.27 1.31-.27 1.99 0 4.08 3.32 7.4 7.4 7.4.68 0 1.35-.09 1.99-.27C17.45 17.19 14.93 19 12 19c-3.86 0-7-3.14-7-7 0-2.93 1.81-5.45 4.37-6.49M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1", "sun": "M12 9c1.65 0 3 1.35 3 3s-1.35 3-3 3-3-1.35-3-3 1.35-3 3-3m0-2c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5M2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1m18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1M11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1m0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1M5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41zm1.06-10.96c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0zM7.05 18.36c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0z"};
  const fillIcon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const stroke = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  /* ---------- Motion ----------
     Animations run on navigation (new page, drawer open/forward/back) and on filter changes,
     never on re-renders caused by clicks like Follow, so nothing replays unexpectedly. */
  const motionOK = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let animateNext = false; // read by renderChart while a navigation render is in progress
  // Give each element an index for staggered CSS delays.
  const stagger = (els, cap = 18) => els.forEach((el, i) => el.style.setProperty("--i", Math.min(i, cap)));
  // Restart a class-driven animation on an element.
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  // Count a number up from 0, keeping its formatting ("9,860", "18.4M", "+11,100", "14×", "60 R$").
  const countUp = (el, ms = 800) => {
    if (el.children.length) return;
    const text = el.textContent.trim();
    const m = text.match(/^([+−-]?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
    if (!m) return;
    const [, sign, num, rest] = m;
    const target = parseFloat(num.replace(/,/g, ""));
    if (!target) return;
    const dec = (num.split(".")[1] || "").length, comma = num.includes(",");
    const fmt = (v) => sign + (comma ? v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec)) + rest;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = k < 1 ? fmt(target * e) : text;
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    };
    el.textContent = fmt(0);
    requestAnimationFrame(step);
  };
  const tri = (up) => `<svg class="tri" viewBox="0 0 10 10" aria-hidden="true"><path d="${up ? "M5 1.5 9.5 8.5H.5z" : "M5 8.5.5 1.5h9z"}"/></svg>`;
  const ICON = {
    spike: "M3 17l6-6 4 4 8-8M15 7h6v6",
    rank: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z",
    milestone: "M5 21V4M5 4h11l-2 4 2 4H5",
    drop: "M3 7l6 6 4-4 8 8M21 11v6h-6",
    new: "M12 5v14M5 12h14",
    bell: "M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16zM10 21a2 2 0 0 0 4 0",
    check: "M5 12l5 5 9-9",
    bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z",
    close: "M6 6l12 12M18 6 6 18",
    shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z M9 12l2 2 4-4",
    copy: "M9 9h11v11H9zM5 15H4V4h11v1",
    open: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
    chevron: "M9 6l6 6-6 6",
    group: "M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 20v-1.5a4 4 0 0 0-3-3.85M16 4.15a3.5 3.5 0 0 1 0 6.7",
    heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  };

  /* =====================================================================
     Persistent state (localStorage when available, memory otherwise)
     ===================================================================== */
  const store = (key, initial) => {
    let value;
    try { const raw = localStorage.getItem(key); value = raw ? JSON.parse(raw) : initial; } catch { value = initial; }
    return {
      get: () => value,
      set: (v) => { value = v; try { localStorage.setItem(key, JSON.stringify(v)); } catch {} },
    };
  };
  const creatorKey = (c) => `${c.type}:${c.robloxId}`;
  const S = {
    followedCreators: store("ugc.followedCreators", D.creators.filter((c) => c.followed).map(creatorKey)),
    ownedCreators: store("ugc.ownedCreators", D.creators.filter((c) => c.owned).map(creatorKey)),
    mutedOwned: store("ugc.mutedOwned", []), // owned creators with performance alerts turned off
    followedItems: store("ugc.followedItems", []),
    readAlerts: store("ugc.readAlerts", D.alerts.filter((a) => a.read).map((a) => a.id)),
    pending: store("ugc.pendingVerifications", {}), // creatorKey → code
  };
  const has = (st, v) => st.get().includes(v);
  const toggle = (st, v, on) => {
    const list = st.get().filter((x) => x !== v);
    if (on ?? !has(st, v)) list.push(v);
    st.set(list);
  };

  /* =====================================================================
     Derived data
     ===================================================================== */
  const creatorsByName = new Map(D.creators.map((c) => [c.name, c]));
  const creatorOf = (item) => creatorsByName.get(item.creator);
  const isOwnedItem = (item) => { const c = creatorOf(item); return !!c && has(S.ownedCreators, creatorKey(c)); };
  const isFollowedCreatorItem = (item) => { const c = creatorOf(item); return !!c && has(S.followedCreators, creatorKey(c)); };

  /* ---------- Real launch data ----------
     Favorites come straight from the readings in the demo pack; "typical" is the median launch in
     the same category, which the pack only gives at 6, 12 and 24 hours, so there is no benchmark past 24h. */
  const NOW = new Date(D.now);
  const HOURS = 3600000;
  const CHECKPOINTS = [6, 12, 24];
  const typicalAt = (cat, h) => (CHECKPOINTS.includes(h) ? D.categories[cat].typical[h] : null);
  // Favorites after h hours on sale: the latest reading at or before h (readings are step-wise).
  const favAt = (it, h) => {
    let v = 0;
    for (const [t, f] of it.curve) { if (t <= h) v = f; else break; }
    return v;
  };
  const items = D.items.map((r) => {
    const hours = (NOW - new Date(r.released)) / HOURS;
    const it = { ...r, hours, isNew: true };
    it.favorites = favAt(it, hours);
    it.gain24 = it.favorites - favAt(it, hours - 24);
    it.windows = {};
    CHECKPOINTS.forEach((w) => {
      const c = r.checkpoints[w];
      if (c && c.favorites != null && c.vs != null && hours >= w) it.windows[w] = { favorites: c.favorites, typical: typicalAt(r.category, w), index: c.vs };
    });
    const at = it.windows[24];
    it.index = at ? at.index : 0;          // start index = multiple of a typical launch at 24 hours
    it.typical = at ? at.typical : null;
    it.fav24 = at ? at.favorites : null;
    return it;
  });
  const itemById = new Map(items.map((i) => [i.id, i]));
  const newItems = items;
  const byIndex = newItems.slice().sort((a, b) => b.index - a.index);

  // Theme metrics, all from the readings of the theme's items.
  const gainedBetween = (its, h0, h1) => its.reduce((s, it) => {
    const at = (h) => favAt(it, it.hours - (NOW - h) / HOURS);
    return s + at(h1) - at(h0);
  }, 0);
  const DAY = 24 * HOURS, HALF = 3.5 * DAY;
  const themes = D.themes.map((t) => {
    const its = t.itemIds.map((id) => itemById.get(id)).filter(Boolean);
    const leader = its.slice().sort((a, b) => b.gain24 - a.gain24 || b.favorites - a.favorites)[0];
    const n = NOW.getTime();
    const daily = [2, 1, 0].map((k) => gainedBetween(its, n - (k + 1) * DAY, n - k * DAY)); // oldest → newest
    const total = daily.reduce((s, v) => s + v, 0);
    // Week split in two halves: listings put on sale and favorites gained in each.
    const relIn = (h0, h1) => its.filter((it) => { const r = +new Date(it.released); return r >= h0 && r < h1; }).length;
    const week = {
      releases: [relIn(n - 2 * HALF, n - HALF), relIn(n - HALF, n + 1)],
      favorites: [gainedBetween(its, n - 2 * HALF, n - HALF), gainedBetween(its, n - HALF, n)],
    };
    const g = (a, b) => (a > 0 ? (b - a) / a : null);
    const relGrowth = g(...week.releases), favGrowth = g(...week.favorites);
    return {
      ...t, items: its, leader, daily, total, week,
      releases: its.length,
      growth: g(daily[0], daily[2]),
      perItem: total / its.length,
      relGrowth, favGrowth, gap: relGrowth != null && favGrowth != null ? favGrowth - relGrowth : null,
      slug: t.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    };
  });
  const growthText = (v) => (v == null ? "New" : signedPct(v));
  const growthDelta = (v, cls = "") => (v == null
    ? `<span class="delta up ${cls}">New</span>`
    : `<span class="delta ${v >= 0 ? "up" : "down"} ${cls}">${tri(v >= 0)} ${pct(Math.abs(v), 0)}</span>`);
  // "Hottest" = most favorites gained by the theme's items over the last 3 days.
  const themesByGrowth = themes.slice().sort((a, b) => b.total - a.total || (b.growth ?? 0) - (a.growth ?? 0));
  const avgPerItemAll = themes.reduce((s, t) => s + t.total, 0) / themes.reduce((s, t) => s + t.releases, 0);
  // Standout: each item drew more favorites than the average item across all themes.
  const isStandout = (t) => t.perItem >= avgPerItemAll;

  // Alerts visible to the user right now.
  const alertSource = (a) => (isOwnedItem(itemById.get(a.itemId)) ? "mine" : "following");
  const visibleAlerts = () => D.alerts
    .filter((a) => {
      const it = itemById.get(a.itemId);
      if (!it) return false;
      if (isOwnedItem(it)) return !has(S.mutedOwned, creatorKey(creatorOf(it)));
      return isFollowedCreatorItem(it) || has(S.followedItems, it.id);
    })
    .sort((a, b) => new Date(b.at) - new Date(a.at));
  const isRead = (a) => has(S.readAlerts, a.id);
  const unreadCount = () => visibleAlerts().filter((a) => !isRead(a)).length;

  /* =====================================================================
     Small UI pieces
     ===================================================================== */
  const initials = (n) => n.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  // Item thumbnails are the real 420×420 catalog images from the demo pack.
  const imgSrc = (it) => (window.IMAGE_BASE || "") + it.image;
  const itemImg = (it, cls = "") => `<img class="item-img ${cls}" src="${imgSrc(it)}" alt="" loading="lazy" decoding="async" width="420" height="420">`;
  const itemIcon = (it, cls = "gicon") => `<span class="${cls} has-img" aria-hidden="true">${itemImg(it)}</span>`;
  const avatar = (c) => {
    const h = hash(c.name) % 360;
    return `<span class="avatar ${c.type}" style="background:hsl(${h} 45% 42%)" aria-hidden="true">${esc(c.name[0])}</span>`;
  };
  /* Item card: image, name, creator, price and current favorites. The whole card opens the item panel. */
  const itemCard = (it) => {
    return `<a class="item-card" href="#" data-item="${it.id}" aria-label="${esc(it.name)} by ${esc(it.creator)}">
      <div class="ic-thumb">${itemImg(it)}</div>
      <div class="ic-body">
        <div class="ic-name">${esc(it.name)}</div>
        <div class="ic-sub muted small">by ${esc(it.creator)}</div>
        <div class="ic-row">
          <span class="ic-price"><span class="robux">R$</span> ${int(it.price)}</span>
          <span class="ic-fav" title="${int(it.favorites)} favorites">${stroke(ICON.heart)} ${compact(it.favorites)}</span>
        </div>
      </div>
    </a>`;
  };
  const cardGrid = (cards, cls = "") => `<div class="item-grid ${cls}">${cards.join("")}</div>`;
  const indexChip = (x) => `<span class="ix ${x >= 1 ? "up" : "down"}">${times(x)}</span>`;
  const empty = (msg) => `<div class="empty">${msg}</div>`;
  const pageHead = (title, lead) => `
    <header class="page-head">
      <h1 class="h3">${title}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ""}
    </header>`;
  const tabs = (list, active) => `
    <nav class="tabs" aria-label="Sections">
      ${list.map(([href, label, key]) => `<a class="tab${key === active ? " active" : ""}" href="${href}"${key === active ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
    </nav>`;
  const segmented = (name, options, value) => `
    <div class="segmented" role="group" data-seg="${name}">
      ${options.map(([v, label]) => `<button type="button" data-value="${v}" class="${String(v) === String(value) ? "active" : ""}" aria-pressed="${String(v) === String(value)}">${label}</button>`).join("")}
    </div>`;
  const select = (name, options, value, label) => `
    <label class="select"><span class="sr-only">${label}</span>
      <select data-select="${name}" aria-label="${label}">
        ${options.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(value) ? " selected" : ""}>${esc(l)}</option>`).join("")}
      </select>
    </label>`;
  const categoryOptions = [["all", "All categories"], ...Object.keys(D.categories).map((c) => [c, c])];

  /* ---------- Tooltip & toast ---------- */
  const tip = $("#tooltip");
  const moveTip = (e) => {
    const r = tip.getBoundingClientRect();
    let x = e.clientX + 14, y = e.clientY + 14;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14;
    if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  };
  const hideTip = () => tip.classList.remove("show");
  const bindTip = (el, html) => {
    el.addEventListener("mouseenter", (e) => { tip.innerHTML = typeof html === "function" ? html() : html; tip.classList.add("show"); moveTip(e); });
    el.addEventListener("mousemove", moveTip);
    el.addEventListener("mouseleave", hideTip);
  };
  const toastEl = $("#toast");
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  };

  /* =====================================================================
     Line chart: series (solid) vs benchmark (dashed)
     ===================================================================== */
  const niceMax = (v) => {
    const rough = (v * 1.05) / 4 || 1;
    const mag = Math.pow(10, Math.floor(Math.log10(rough)));
    return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * mag).find((s) => s >= rough) * 4;
  };
  const axisNum = (v) => (v >= 1e6 ? +(v / 1e6).toFixed(1) + "M" : v >= 1e3 ? +(v / 1e3).toFixed(1) + "K" : int(v));
  // cfg: { xs:[{x, label, tip}], xMax, ticks:[{x,label}], series:[v|null], bench:[v], seriesName, benchName, ariaLabel }
  const renderChart = (el, cfg) => {
    if (!el) return;
    const W = el.clientWidth || 420, H = el.clientHeight || 200;
    const pad = { t: 10, r: 12, b: 24, l: 46 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const max = niceMax(Math.max(4, ...cfg.series.filter((v) => v != null), ...cfg.bench.filter((v) => v != null)));
    const x = (v) => pad.l + (iw * v) / cfg.xMax;
    const y = (v) => pad.t + ih - (v / max) * ih;
    const path = (vals) => vals.map((v, i) => (v == null ? null : [x(cfg.xs[i].x), y(v)])).filter(Boolean)
      .map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(cfg.ariaLabel || "")}">
      <defs><linearGradient id="fill-${el.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--primary)" stop-opacity=".22"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/>
      </linearGradient></defs>`;
    for (let k = 0; k <= 4; k++) {
      const v = (max * k) / 4, yy = y(v);
      s += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}"/><text class="axis" x="${pad.l - 8}" y="${yy + 4}" text-anchor="end">${axisNum(v)}</text>`;
    }
    cfg.ticks.forEach((t) => { s += `<text class="axis" x="${x(t.x)}" y="${H - 6}" text-anchor="middle">${t.label}</text>`; });
    const pts = cfg.series.map((v, i) => (v == null ? null : [x(cfg.xs[i].x), y(v)])).filter(Boolean);
    if (cfg.fill !== false && pts.length > 1) {
      s += `<path d="M${pts[0][0]} ${y(0)} ${pts.map((p) => `L${p[0]} ${p[1]}`).join(" ")} L${pts[pts.length - 1][0]} ${y(0)} Z" fill="url(#fill-${el.id})" class="area"/>`;
    }
    if (cfg.bench.some((v) => v != null)) s += `<path class="typical" d="${path(cfg.bench)}"/>`;
    if (pts.length) s += `<path class="actual" d="${path(cfg.series)}"/>`;
    pts.forEach((p, i) => { s += `<circle class="pt" cx="${p[0]}" cy="${p[1]}" r="3.2" style="--n:${i}"/>`; });
    // Hover columns centred on each x.
    cfg.xs.forEach((p, i) => {
      const prev = i ? x(cfg.xs[i - 1].x) : x(0), next = i < cfg.xs.length - 1 ? x(cfg.xs[i + 1].x) : x(cfg.xMax);
      const cx = x(p.x), left = (prev + cx) / 2, right = (cx + next) / 2;
      s += `<rect class="hit" data-i="${i}" x="${i ? left : pad.l}" y="${pad.t}" width="${Math.max((i < cfg.xs.length - 1 ? right : W - pad.r) - (i ? left : pad.l), 1)}" height="${ih}"/>`;
    });
    el.innerHTML = s + "</svg>";
    if (animateNext) { // draw the line from left to right
      el.firstElementChild.classList.add("animate");
      const line = $(".actual", el);
      if (line) {
        const L = line.getTotalLength();
        line.style.strokeDasharray = `${L} ${L}`;
        line.style.strokeDashoffset = L;
        line.getBoundingClientRect();
        line.style.transition = "stroke-dashoffset 900ms cubic-bezier(.3,.7,.2,1)";
        line.style.strokeDashoffset = "0";
      }
    }
    $$(".hit", el).forEach((r) => {
      const i = +r.dataset.i, a = cfg.series[i], b = cfg.bench[i];
      bindTip(r, () => `<b>${cfg.xs[i].tip}</b>` + (a == null
        ? `${cfg.benchName}: ${int(b)}<br><span class="muted">Not reached yet</span>`
        : b == null ? `${cfg.seriesName}: ${int(a)} favorites`
        : `${cfg.seriesName}: ${int(a)}<br>${cfg.benchName}: ${b}<br>${times((a + 1) / (b + 1))} typical`));
    });
  };

  // Chart config for an item: its real favorites readings, with the typical launch at 6, 12 and 24 hours.
  const itemChart = (it, ariaPrefix = it.name) => {
    const xMax = Math.max(24, Math.ceil(it.hours / 24) * 24);
    const hs = [...new Set([...it.curve.map(([t]) => t), ...CHECKPOINTS.filter((h) => it.windows[h]), it.hours])].filter((h) => h <= it.hours).sort((a, b) => a - b);
    const days = xMax / 24;
    return {
      title: "Favorites since going on sale",
      seriesName: "This item", benchName: "Typical",
      cfg: {
        xs: hs.map((h) => ({ x: h, tip: h === it.hours ? `Now (${age(h)} on sale)` : `${age(h)} on sale` })),
        xMax,
        series: hs.map((h) => (CHECKPOINTS.includes(h) && it.windows[h] ? it.windows[h].favorites : favAt(it, h))),
        bench: hs.map((h) => (it.windows[h] ? Math.round(it.windows[h].typical * 10) / 10 : null)),
        ticks: Array.from({ length: days + 1 }, (_, d) => ({ x: d * 24, label: d ? `Day ${d}` : "0" })).filter((_, d) => days <= 8 || d % 2 === 0),
        seriesName: "This item", benchName: "Typical", ariaLabel: `${ariaPrefix} favorites since going on sale`,
      },
      note: `Readings from the demo pack (every few hours). Typical: the median ${catName(it.category)} launch at 6, 12 and 24 hours.`,
    };
  };

  /* =====================================================================
     Sidebar navigation
     ===================================================================== */
  const NAV_ICONS = {
    overview: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
    catalog: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    trends: "M3 17l6-6 4 4 8-8M15 7h6v6",
    creators: ICON.group,
    alerts: ICON.bell,
    signal: "M22 12h-4l-3 8-6-16-3 8H2",
    category: "M12 3v9h9A9 9 0 1 1 12 3zM15 2.5A9 9 0 0 1 21.5 9H15z",
    timing: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    visual: "M20 11V5H4v14h7M4 15l4-4 3 3M16.5 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18.7 19.2 21 21.5",
    planner: "M3 6h18v15H3zM3 10h18M8 3v5M16 3v5M9 15.5l2 2 4-4",
    account: ICON.user,
  };
  const NAV = [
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
  const NAV_LABEL = Object.fromEntries(NAV.flatMap(([, list]) => list.map(([, label, page]) => [page, label])));
  let lastUnread = null;
  const renderNav = (page) => {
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

  /* =====================================================================
     Right-side drawer (item, creator, theme)
     ===================================================================== */
  const modal = $("#itemModal");
  // Locking page scroll hides the scrollbar, which makes the page wider and shifts everything.
  // Reserve the scrollbar's width while locked so nothing moves.
  const lockScroll = () => {
    if (document.body.classList.contains("modal-open")) return;
    const sbw = Math.max(0, innerWidth - document.documentElement.clientWidth);
    root.style.setProperty("--sbw", sbw + "px");
    document.body.classList.add("modal-open");
  };
  const unlockScroll = () => {
    document.body.classList.remove("modal-open");
    root.style.removeProperty("--sbw");
  };

  /* ---------- Shared right-side drawer: item, creator or theme ----------
     The drawer keeps a stack, so opening a creator from an item (or an item from a theme)
     can go back to where you were. Opening from the page itself starts a new stack. */
  const creatorByKey = (key) => D.creators.find((c) => creatorKey(c) === key);
  const themeBySlug = (slug) => themes.find((t) => t.slug === slug);
  const avgPerItem = themes.reduce((s, t) => s + t.total, 0) / themes.reduce((s, t) => s + t.releases, 0);
  const themesOf = (it) => themes.filter((t) => t.itemIds.includes(it.id));
  let stack = [], lastFocus = null;
  const top = () => stack[stack.length - 1];
  const resolve = (e) => e && (e.kind === "item" ? itemById.get(+e.id) : e.kind === "creator" ? creatorByKey(e.id) : themeBySlug(e.id));

  const openDrawer = (kind, id, { push = false } = {}) => {
    const entry = { kind, id: String(id) };
    if (!resolve(entry)) return;
    const wasOpen = stack.length > 0;
    if (!wasOpen) lastFocus = document.activeElement;
    const t = top();
    if (push && wasOpen) { if (!(t.kind === kind && t.id === entry.id)) stack.push(entry); }
    else stack = [entry];
    modal.hidden = false; // show first so charts can measure their real width
    lockScroll();
    renderDrawer({ resetScroll: true, anim: push && wasOpen ? "fwd" : wasOpen ? "fade" : "open" });
    requestAnimationFrame(() => { modal.classList.add("open"); if (!wasOpen) $(".modal-close", modal).focus(); });
  };
  const drawerBack = () => {
    if (stack.length < 2) return;
    stack.pop();
    renderDrawer({ resetScroll: true, anim: "back" });
    $(".drawer-back", modal).focus();
  };
  const closeDrawer = () => {
    if (!stack.length) return;
    modal.classList.remove("open");
    unlockScroll();
    stack = [];
    setTimeout(() => { if (!stack.length) modal.hidden = true; }, 240);
    hideTip();
    if (lastFocus && lastFocus.isConnected && lastFocus.focus) lastFocus.focus();
  };
  const openItem = (id) => openDrawer("item", id);

  const heroBg = (name) => {
    const h = hash(name) % 360;
    return `background:linear-gradient(135deg,hsl(${h} 60% 55%),hsl(${(h + 55) % 360} 55% 36%))`;
  };
  const creatorLink = (c, label) => c ? `<a class="inline-link" href="#" data-creator="${creatorKey(c)}">${label ?? esc(c.name)}</a>` : esc(label || "");
  const themeChip = (t) => `<a class="chip small theme-chip" href="#" data-theme="${t.slug}">${esc(t.name)}</a>`;
  const followCreatorBtn = (c, primary) => {
    const on = has(S.followedCreators, creatorKey(c));
    return `<button class="btn ${on || !primary ? "btn-outlined" : "btn-contained"}" type="button" data-follow-creator="${creatorKey(c)}" aria-pressed="${on}">
      <span class="btn-icon">${stroke(on ? ICON.check : ICON.bell)}</span>${on ? "Following creator" : "Follow creator"}</button>`;
  };

  /* Item details */
  const itemDrawer = (it) => {
    const c = creatorOf(it), cat = D.categories[it.category];
    const following = has(S.followedItems, it.id);
    const owned = c && has(S.ownedCreators, creatorKey(c));
    const ch = itemChart(it);
    const ts = themesOf(it);
    const creatorTag = owned ? '<span class="chip small mine">Yours</span>'
      : c && has(S.followedCreators, creatorKey(c)) ? '<span class="chip small">Following</span>' : "";
    return {
      label: "Item details",
      body: `
        <div class="drawer-hero has-img">
          ${itemImg(it)}
          <span class="tag drawer-tag outcome ${it.outcome}">${OUTCOME[it.outcome]}</span>
        </div>
        <div class="drawer-section">
          <h2 class="modal-title" id="drawerTitle">${esc(it.name)}</h2>
          <div class="drawer-creator">by ${creatorLink(c, `<b>${esc(it.creator)}</b>`)} ${creatorTag}</div>
          <div class="muted small">${it.category} · put on sale ${md(new Date(it.released))} · ${age(it.hours)} ago</div>
          <div class="drawer-key">
            <span class="ic-price"><span class="robux">R$</span> ${int(it.price)}</span>
            <span class="ic-fav">${stroke(ICON.heart)} ${int(it.favorites)} favorites</span>
          </div>
          ${ts.length ? `<div class="drawer-themes"><span class="muted small">Themes</span>${ts.map(themeChip).join("")}</div>` : ""}
        </div>
        <div class="drawer-stats">
          <div><span class="stat-label">Last 24h</span><span class="stat-value">+${int(it.gain24)}</span></div>
          <div><span class="stat-label">Start index</span><span class="stat-value accent">${it.windows[24] ? times(it.index) : "—"}</span><span class="stat-note muted">${it.windows[24] ? `${int(it.fav24)} at 24h vs typical ${it.typical}` : "No 24h reading"}</span></div>
          <div><span class="stat-label">At 6h / 12h</span><span class="stat-value">${[6, 12].map((h) => (it.windows[h] ? int(it.windows[h].favorites) : "—")).join(" / ")}</span><span class="stat-note muted">${[6, 12].map((h) => (it.windows[h] ? times(it.windows[h].index) : "—")).join(" / ")} typical</span></div>
          <div><span class="stat-label">Median price, ${it.category}</span><span class="stat-value">${cat.medianPrice} R$</span><span class="stat-note muted">Of ${cat.count} demo items · ${it.price > cat.medianPrice ? "this costs more" : it.price < cat.medianPrice ? "this costs less" : "same price"}</span></div>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>${ch.title}</span><span class="legend"><i class="lg-line"></i>This item <i class="lg-dash"></i>Typical</span></div>
          <div class="curve" id="modalCurve"></div>
          <p class="caption muted chart-note">${ch.note}</p>
        </div>`,
      foot: `
        <button class="btn ${following ? "btn-outlined" : "btn-contained"}" type="button" data-follow-item="${it.id}" aria-pressed="${following}">
          <span class="btn-icon">${stroke(following ? ICON.check : ICON.bell)}</span>${following ? "Following item" : "Follow item"}
        </button>
        ${c && !owned ? followCreatorBtn(c, false) : ""}
        <a class="btn btn-text" href="#/visual-search?like=${it.id}">${stroke(NAV_ICONS.visual, 1.8)} Find similar</a>
        <a class="btn btn-text" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${stroke(ICON.open)} View on Roblox</a>`,
      after: () => renderChart($("#modalCurve"), ch.cfg),
    };
  };

  /* Creator details */
  const creatorDrawer = (c) => {
    const key = creatorKey(c), owned = has(S.ownedCreators, key), following = has(S.followedCreators, key);
    const s = creatorStats(c);
    const all = items.filter((i) => i.creator === c.name);
    const older = all.filter((i) => !i.isNew).sort((a, b) => b.gain24 - a.gain24);
    const gain24 = all.reduce((t, i) => t + i.gain24, 0);
    const newest = s.items.slice().sort((a, b) => a.hours - b.hours);
    const muted = has(S.mutedOwned, key);
    const h = hash(c.name) % 360;
    return {
      label: "Creator",
      body: `
        <div class="drawer-banner" style="${heroBg(c.name)}">
          <span class="drawer-avatar ${c.type}" style="background:hsl(${h} 45% 42%)" aria-hidden="true">${esc(c.name[0])}</span>
        </div>
        <div class="drawer-section with-avatar">
          <h2 class="modal-title" id="drawerTitle">${esc(c.name)}</h2>
          <div class="drawer-creator">${typeChip(c)} ${owned ? '<span class="chip small mine">Yours</span>' : following ? '<span class="chip small">Following</span>' : ""}</div>
          <div class="muted small">${s.items.length} launch${s.items.length === 1 ? "" : "es"} in the demo week · <a class="inline-link" href="https://www.roblox.com/${c.type === "user" ? "users" : "communities"}/${c.robloxId}" target="_blank" rel="noopener noreferrer">Roblox ${c.type === "user" ? "profile" : "group"}</a></div>
        </div>
        <div class="drawer-stats">
          <div><span class="stat-label">Launches</span><span class="stat-value">${s.items.length}</span></div>
          <div><span class="stat-label">Favorites</span><span class="stat-value">${int(s.favorites)}</span></div>
          <div><span class="stat-label">Best start index</span><span class="stat-value accent">${s.best ? times(s.best.index) : "—"}</span>${s.best ? `<span class="stat-note muted">${esc(s.best.name)}</span>` : ""}</div>
          <div><span class="stat-label">Favorites, last 24h</span><span class="stat-value">+${int(gain24)}</span><span class="stat-note muted">All tracked items</span></div>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>New this week</span><span class="muted small">Newest first</span></div>
          ${newest.length ? cardGrid(newest.map((it) => itemCard(it)), "drawer-grid") : empty("No launches from this creator in the demo pack.")}
        </div>
        ${older.length ? `<div class="drawer-section">
          <div class="subhead"><span>Older items still gaining</span><span class="muted small">By favorites in 24h</span></div>
          ${cardGrid(older.map((it) => itemCard(it)), "drawer-grid")}
        </div>` : ""}`,
      foot: owned
        ? `<label class="switch drawer-switch"><input type="checkbox" data-mute="${key}"${muted ? "" : " checked"}/><span class="track"></span><span>Performance alerts</span></label>
           <a class="btn btn-outlined" href="#/creators/verify">Manage</a>`
        : followCreatorBtn(c, true),
    };
  };

  /* Theme details */
  const themeDrawer = (t) => {
    const its = t.items.slice().sort((a, b) => b.gain24 - a.gain24);
    const max = Math.max(...t.daily);
    const hot = isStandout(t);
    const rank = themesByGrowth.indexOf(t) + 1;
    const bar = (v, cls, label, a, b) => `<div class="cmp-row"><span class="cmp-label">${label}</span>
      <span class="cmp-track"><span class="cmp-fill ${cls}${v != null && v < 0 ? " neg" : ""}" style="width:${v == null ? 100 : Math.min(100, Math.abs(v) * 40)}%"></span></span>
      <b class="cmp-val" title="${int(a)} → ${int(b)}">${growthText(v)}</b></div>`;
    return {
      label: "Theme",
      body: `
        <div class="drawer-hero theme-hero" style="${heroBg(t.name)}">
          <div class="theme-hero-bars" aria-hidden="true">${t.daily.map((v) => `<span style="height:${Math.max(14, (v / max) * 100)}%"></span>`).join("")}</div>
          ${hot ? '<span class="tag drawer-tag hot-tag">Standout</span>' : ""}
        </div>
        <div class="drawer-section">
          <h2 class="modal-title" id="drawerTitle">${esc(t.name)}</h2>
          <div class="muted small">#${rank} of ${themes.length} themes by favorites gained in the last 3 days</div>
          <div class="drawer-key">
            <span>${growthDelta(t.growth, "big-delta")} <span class="muted small">favorites per day, today vs. 2 days ago</span></span>
          </div>
        </div>
        <div class="drawer-stats">
          <div><span class="stat-label">Items in theme</span><span class="stat-value">${int(t.releases)}</span></div>
          <div><span class="stat-label">Favorites, 3 days</span><span class="stat-value">+${compact(t.total)}</span></div>
          <div><span class="stat-label">Favorites per item, 3 days</span><span class="stat-value accent">${int(t.perItem)}</span><span class="stat-note muted">All themes ${int(avgPerItem)}</span></div>
          <div><span class="stat-label">Leader</span><span class="stat-value small-value">${t.leader ? `<a class="inline-link" href="#" data-item="${t.leader.id}">${esc(t.leader.name)}</a>` : "—"}</span></div>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>New favorites per day</span></div>
          <div class="day-bars">${t.daily.map((v, i) => `<div class="day-bar"><span class="day-val">+${compact(v)}</span><span class="day-fill" style="height:${Math.max(8, (v / max) * 100)}%"></span><span class="day-label">${["2 days ago", "Yesterday", "Today"][i]}</span></div>`).join("")}</div>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>Last 3½ days vs. the 3½ before</span>${t.gap != null ? `<span class="chip small ${t.gap > 0 ? "pos-chip" : ""}">${t.gap > 0 ? "Demand outpacing supply" : "Supply outpacing demand"}</span>` : ""}</div>
          ${bar(t.favGrowth, "fav", "Favorites", ...t.week.favorites)}${bar(t.relGrowth, "rel", "New listings", ...t.week.releases)}
          <p class="caption muted chart-note">Favorites ${int(t.week.favorites[0])} → ${int(t.week.favorites[1])} · new listings ${t.week.releases[0]} → ${t.week.releases[1]}${t.gap != null ? ` · gap ${t.gap > 0 ? "+" : "−"}${Math.abs(t.gap * 100).toFixed(0)} pts` : ""}</p>
        </div>
        <div class="drawer-section">
          <div class="subhead"><span>Items</span><span class="muted small">By favorites in the last 24h</span></div>
          ${cardGrid(its.map((it) => itemCard(it)), "drawer-grid")}
        </div>`,
      foot: `<a class="btn btn-outlined" href="#/trends/radar">All themes</a><a class="btn btn-outlined" href="#/trends/weekly">Weekly trends</a>`,
    };
  };

  const renderDrawer = ({ resetScroll = false, anim = null } = {}) => {
    const e = top();
    if (!e) return;
    const obj = resolve(e);
    if (!obj) { closeDrawer(); return; }
    const view = e.kind === "item" ? itemDrawer(obj) : e.kind === "creator" ? creatorDrawer(obj) : themeDrawer(obj);
    const body = $(".modal-body", modal), keep = body.scrollTop;
    modal.dataset.kind = e.kind;
    $(".drawer-label", modal).textContent = view.label;
    const back = $(".drawer-back", modal);
    back.hidden = stack.length < 2;
    if (stack.length > 1) {
      const prev = resolve(stack[stack.length - 2]);
      back.setAttribute("aria-label", `Back to ${prev.name}`);
      back.title = `Back to ${prev.name}`;
    }
    body.innerHTML = view.body;
    body.scrollTop = resetScroll ? 0 : keep;
    const foot = $(".drawer-foot", modal);
    foot.innerHTML = view.foot || "";
    foot.hidden = !view.foot;
    const go = !!anim && motionOK();
    body.classList.remove("anim", "slide-fwd", "slide-back", "fade-in");
    animateNext = go;
    if (view.after) view.after();
    animateNext = false;
    if (go) {
      stagger($$(".item-card", body));
      body.classList.add("anim");
      if (anim === "fwd") replay(body, "slide-fwd");
      else if (anim === "back") replay(body, "slide-back");
      else if (anim === "fade") replay(body, "fade-in");
      $$(".drawer-stats .stat-value", body).forEach((el) => countUp(el, 650));
    }
  };

  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest(".modal-close")) return closeDrawer();
    if (e.target.closest(".drawer-back")) return drawerBack();
    const nav = e.target.closest("[data-item],[data-creator],[data-theme]");
    if (nav) {
      // The drawer re-renders below, which detaches the clicked element. Stop here so the
      // page-level handler doesn't mistake it for a click on the page and reset the stack.
      e.preventDefault();
      e.stopPropagation();
      if (nav.dataset.item) openDrawer("item", nav.dataset.item, { push: true });
      else if (nav.dataset.creator) openDrawer("creator", nav.dataset.creator, { push: true });
      else openDrawer("theme", nav.dataset.theme, { push: true });
      return;
    }
    const fi = e.target.closest("[data-follow-item]");
    if (fi) {
      e.stopPropagation();
      const id = +fi.dataset.followItem, on = !has(S.followedItems, id);
      toggle(S.followedItems, id, on);
      toast(on ? `Following ${itemById.get(id).name}. We'll alert you when it changes.` : `Unfollowed ${itemById.get(id).name}`);
      refresh();
    }
    const fc = e.target.closest("[data-follow-creator]");
    if (fc) {
      e.stopPropagation();
      const key = fc.dataset.followCreator, c = creatorByKey(key), on = !has(S.followedCreators, key);
      toggle(S.followedCreators, key, on);
      toast(on ? `Following ${c.name}` : `Unfollowed ${c.name}`);
      refresh();
    }
    // Links to pages close the drawer (the route change does that too).
    if (e.target.closest('a[href^="#/"]')) closeDrawer();
  });
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") { e.stopPropagation(); closeDrawer(); }
    if (e.key === "Backspace" && stack.length > 1 && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); drawerBack(); }
    if (e.key === "Tab") { // keep focus inside the drawer
      const f = $$("button, a[href], select, input", modal).filter((x) => !x.disabled && !x.closest("[hidden]"));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
  // On the page, [data-item] / [data-creator] / [data-theme] open a fresh drawer.
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-item],[data-creator],[data-theme]");
    if (!el || modal.contains(el)) return;
    e.preventDefault();
    if (el.dataset.item) openDrawer("item", el.dataset.item);
    else if (el.dataset.creator) openDrawer("creator", el.dataset.creator);
    else openDrawer("theme", el.dataset.theme);
  });

  /* =====================================================================
     Views
     ===================================================================== */
  const views = {};
  let current = { page: "overview", tab: null, params: {} };

  /* ---------------- Overview ---------------- */
  views.overview = () => {
    // Key numbers, all computed from the demo launches.
    const totalFav = items.reduce((t, i) => t + i.favorites, 0);
    const tookOff = items.filter((i) => i.outcome === "took_off").length;
    const with24 = items.filter((i) => i.windows[24]);
    const beat = with24.filter((i) => i.index > 1).length;
    const gained24 = items.reduce((t, i) => t + i.gain24, 0);
    const kpis = [
      ["Launches tracked", int(items.length), null, null, `${Object.entries(D.categories).map(([k, v]) => `${v.count} ${k.toLowerCase()}`).join(" · ")}`],
      ["Favorites so far", int(totalFav), null, null, `+${int(gained24)} in the last 24 hours`],
      ["Took off", int(tookOff), null, null, "100+ favorites in the first 7 days"],
      ["Beat typical at 24h", pct(beat / with24.length, 0), null, null, `${beat} of ${with24.length} launches had a start index above 1`],
    ];
    const top8 = byIndex.slice(0, 8), maxIndex = top8[0].index, focus = top8[0];
    const cat = D.categories[focus.category];
    const theme = themes.find((t) => t.itemIds.includes(focus.id));
    const steps = [];
    const dayEnds = [1, 2, 3, 4, 5, 6, 7].filter((d) => d * 24 <= focus.hours).map((d) => favAt(focus, d * 24));
    const gains = dayEnds.map((v, i) => v - (dayEnds[i - 1] || 0));
    const last = gains[gains.length - 1], prev = gains[gains.length - 2];
    if (focus.index >= 5) steps.push(`<b>Far ahead of its category.</b> At 24 hours it had ${int(focus.fav24)} favorites, ${times(focus.index)} a typical new ${catName(focus.category)} (${focus.typical}). Follow it and check favorites daily.`);
    const w6 = focus.windows[6];
    if (w6 && w6.favorites >= 0.5 * focus.fav24) steps.push(`<b>Most of its first day came in the first 6 hours.</b> ${int(w6.favorites)} of its ${int(focus.fav24)} first-day favorites arrived by hour 6, so a strong launch moment did the work.`);
    if (last != null && prev != null) {
      const topic = theme ? `the "${theme.name}" theme` : "this theme";
      steps.push(last >= prev
        ? `<b>Growth is still speeding up.</b> It gained ${int(last)} favorites on day ${gains.length}, up from ${int(prev)} the day before. If you want to make something for ${topic}, move early.`
        : `<b>Growth is slowing.</b> It gained ${int(last)} favorites on day ${gains.length}, down from ${int(prev)} the day before.`);
    }
    if (focus.price > cat.medianPrice) steps.push(`<b>Priced above the demo median.</b> ${focus.price} R$ vs. ${cat.medianPrice} R$ across ${cat.count} demo ${focus.category.toLowerCase()}, and it still leads on favorites.`);
    const following = has(S.followedItems, focus.id);
    const alerts = visibleAlerts().slice(0, 3);
    const pulse = themesByGrowth.slice(0, 4);
    return `
      ${pageHead("Overview", "See how this week's new Roblox UGC items are performing.")}
      <p class="caption muted range-note">${items.length} real launches put on sale ${D.source.releasedBetween.replace("..", " – ")} · snapshot ${new Date(D.now).toUTCString().slice(5, 22)} UTC · <a class="inline-link" href="#/about-data">About this data</a></p>
      <section class="kpis" aria-label="Key numbers">
        ${kpis.map(([label, value, delta, deltaText, hint]) => `<div class="card kpi">
          <div class="kpi-label">${label}</div><div class="kpi-value">${value}</div>
          ${delta != null ? `<div class="kpi-foot"><span class="delta ${delta >= 0 ? "up" : "down"}">${tri(delta >= 0)} ${deltaText}</span><span class="muted">vs last week</span></div>` : ""}
          ${hint ? `<div class="kpi-hint muted">${hint}</div>` : ""}</div>`).join("")}
      </section>
      <div class="dash-grid">
        <section class="card" aria-labelledby="best-starts-title">
          <div class="card-head">
            <div><h2 class="card-title" id="best-starts-title">Strongest starts</h2>
              <p class="card-sub">Ranked by start index: favorites at 24 hours ÷ the typical (median) launch in the same category at 24 hours</p></div>
            <a class="link" href="#/catalog/launches">All launches</a>
          </div>
          ${cardGrid(top8.map((g, i) => itemCard(g, { variant: "start", rank: i + 1, maxIndex })), "compact")}
        </section>

        <section class="card focus" aria-labelledby="focus-title">
          <div class="card-head">
            <div><h2 class="card-title" id="focus-title">Spotlight</h2><p class="card-sub">#1 by start index</p></div>
            <button class="btn ${following ? "btn-outlined" : "btn-contained"}" id="followBtn" type="button" aria-pressed="${following}">
              <span class="btn-icon">${stroke(following ? ICON.check : ICON.bell)}</span>${following ? "Following" : "Follow"}
            </button>
          </div>
          <div class="focus-game">
            ${itemIcon(focus, "gicon lg")}
            <div class="game-meta"><a class="focus-name" href="#" data-item="${focus.id}">${esc(focus.name)}</a>
              <span class="muted small">by ${creatorLink(creatorOf(focus))} · ${focus.category} · on sale ${age(focus.hours)}</span></div>
          </div>
          <div class="focus-stats">
            <div><span class="stat-label">Favorites</span><span class="stat-value">${int(focus.favorites)}</span></div>
            <div><span class="stat-label">Start index</span><span class="stat-value accent">${times(focus.index)}</span></div>
            <div><span class="stat-label">At 24 hours</span><span class="stat-value">${int(focus.fav24)}</span></div>
            <div><span class="stat-label">Price</span><span class="stat-value">${focus.price} R$</span><span class="stat-note muted">Demo median ${cat.medianPrice} R$</span></div>
          </div>
          <div class="subhead"><span>Favorites since going on sale</span><span class="legend"><i class="lg-line"></i>This item <i class="lg-dash"></i>Typical</span></div>
          <div class="curve" id="curve"></div>
          <div class="subhead"><span>Suggested next steps</span></div>
          <ul class="next-steps">${steps.slice(0, 3).map((s) => `<li><span class="ns-icon">${stroke(ICON.bulb)}</span><span>${s}</span></li>`).join("")}</ul>
        </section>

        <section class="card" aria-labelledby="alerts-title">
          <div class="card-head"><div><h2 class="card-title" id="alerts-title">Recent alerts</h2><p class="card-sub">Your 3 latest alerts</p></div>
            <a class="link" href="#/alerts">View all</a></div>
          ${alerts.length ? `<ul class="alert-list">${alerts.map(alertRowCompact).join("")}</ul>` : empty("No alerts yet. Follow creators or items to get alerts.")}
        </section>

        <section class="card" aria-labelledby="pulse-title">
          <div class="card-head"><div><h2 class="card-title" id="pulse-title">Market pulse</h2>
            <p class="card-sub">The 4 themes whose items gained the most favorites in the last 3 days. The arrow compares today with 2 days ago.</p></div>
            <a class="link" href="#/trends/radar">Live radar</a></div>
          <ul class="pulse-list">${pulse.map((t, i) => pulseRow(t, i)).join("")}</ul>
        </section>
      </div>`;
  };
  const alertRowCompact = (a) => `
    <li class="alert-item${isRead(a) ? "" : " unread"}">
      <span class="alert-icon ${a.type}">${stroke(ICON[a.type])}</span>
      <div class="alert-body">
        <a class="alert-text" href="#" data-item="${a.itemId}" data-alert="${a.id}">${esc(a.text)}</a>
        <div class="muted small">${alertSource(a) === "mine" ? "My items" : "Following"} · ${ago(a.at)}</div>
      </div>
    </li>`;
  const pulseRow = (t, i) => {
    const max = Math.max(...t.daily);
    return `<li class="pulse-item">
      <span class="pulse-rank">${i + 1}</span>
      <div class="pulse-main">
        <div class="pulse-top"><a class="pulse-name" href="#" data-theme="${t.slug}">${esc(t.name)}</a>${growthDelta(t.growth)}</div>
        <div class="muted small">${int(t.releases)} new items · +${compact(t.total)} favorites in 3 days</div>
        <div class="muted small">Leader: ${t.leader ? `<a class="inline-link" href="#" data-item="${t.leader.id}">${esc(t.leader.name)}</a>` : "—"}</div>
      </div>
      <div class="pulse-bars" data-pulse="${t.slug}" aria-label="New favorites per day, last 3 days">
        ${t.daily.map((v) => `<span style="height:${Math.max(12, (v / max) * 100)}%"></span>`).join("")}
      </div>
    </li>`;
  };
  const bindPulseTips = () => $$("[data-pulse]").forEach((el) => {
    const t = themes.find((x) => x.slug === el.dataset.pulse);
    bindTip(el, `<b>${esc(t.name)}</b>${t.daily.map((v, k) => `${["2 days ago", "Yesterday", "Today"][k]} +${int(v)}`).join("<br>")}`);
  });
  const bindStartTips = () => $$("[data-start-tip]").forEach((el) => {
    const g = itemById.get(+el.dataset.startTip);
    bindTip(el, `<b>${esc(g.name)}</b>${int(g.fav24)} favorites at 24h vs. ${g.typical} for a typical new ${catName(g.category)}<br>= start index ${times(g.index)}`);
  });
  views.overview.after = () => {
    const focus = byIndex[0];
    renderChart($("#curve"), itemChart(focus, focus.name).cfg);
    bindStartTips();
    $("#followBtn").addEventListener("click", () => {
      const on = !has(S.followedItems, focus.id);
      toggle(S.followedItems, focus.id, on);
      toast(on ? `Following ${focus.name}. We'll alert you when it changes.` : `Unfollowed ${focus.name}`);
      refresh();
    });
    bindPulseTips();
  };

  /* ---------------- Catalog ---------------- */
  const catalogTabs = (active) => tabs([["#/catalog/launches", "New Launches", "launches"], ["#/catalog/gainers", "24h Gainers", "gainers"]], active);
  const CF = { category: "all", scope: "all", window: 24, gCategory: "all", gScope: "all" };
  views.catalog = (tab) => {
    if (tab !== "gainers") tab = "launches";
    const owned = S.ownedCreators.get(), followed = S.followedCreators.get();
    const scopeOk = (it, scope) => {
      const c = creatorOf(it); if (scope === "all") return true; if (!c) return false;
      return (scope === "mine" ? owned : followed).includes(creatorKey(c));
    };
    const scopeOptions = [["all", "All creators"], ["mine", "My creators"], ["following", "Following"]];
    if (tab === "launches") {
      const w = CF.window;
      const rows = newItems.filter((it) => (CF.category === "all" || it.category === CF.category) && scopeOk(it, CF.scope))
        .sort((a, b) => (b.windows[w] ? b.windows[w].index : -1) - (a.windows[w] ? a.windows[w].index : -1) || b.index - a.index);
      const emptyMsg = CF.scope === "mine" && !owned.length
        ? `You haven't verified any creators yet. <a class="link" href="#/creators/verify">Verify a user or group</a> to see your launches here.`
        : CF.scope === "following" && !followed.length
          ? `You aren't following any creators yet. <a class="link" href="#/creators/tracking">Follow a creator</a>.`
          : "No launches match these filters.";
      return `
        ${pageHead("Catalog", "Browse new UGC items and the biggest favorite gainers. Click an item to see its favorites curve and category benchmark.")}
        ${catalogTabs("launches")}
        <div class="toolbar">
          ${select("category", categoryOptions, CF.category, "Category")}
          ${segmented("scope", scopeOptions, CF.scope)}
          <div class="toolbar-right"><span class="muted small">Compare at</span>${segmented("window", [[6, "6h"], [12, "12h"], [24, "24h"]], w)}</div>
        </div>
        <section class="card flush">
          <div class="card-head pad"><div><h2 class="card-title">New Launches</h2>
            <p class="card-sub">Real launches from ${D.source.releasedBetween.replace("..", " – ")}, sorted by favorites at ${w} hours on sale compared with a typical launch in the same category at that point. Click an item for its full curve.</p></div>
            <span class="chip">${rows.length} item${rows.length === 1 ? "" : "s"}</span></div>
          ${rows.length ? `<div class="pad-x">${cardGrid(rows.map((it) => itemCard(it, { variant: "launch", window: w })))}</div>` : empty(emptyMsg)}
        </section>`;
    }
    const rows = items.filter((it) => (CF.gCategory === "all" || it.category === CF.gCategory) && scopeOk(it, CF.gScope))
      .sort((a, b) => b.gain24 - a.gain24).slice(0, 15);
    const maxGain = rows.length ? rows[0].gain24 : 1;
    return `
      ${pageHead("Catalog", "Browse new UGC items and the biggest favorite gainers. Click an item to see its favorites curve and category benchmark.")}
      ${catalogTabs("gainers")}
      <div class="toolbar">
        ${select("gCategory", categoryOptions, CF.gCategory, "Category")}
        ${segmented("gScope", scopeOptions, CF.gScope)}
      </div>
      <section class="card flush">
        <div class="card-head pad"><div><h2 class="card-title">24h Gainers</h2>
          <p class="card-sub">Items with the most new favorites in the last 24 hours, new and old, most first</p></div>
          <span class="chip">Top ${rows.length}</span></div>
        ${rows.length ? `<div class="pad-x">${cardGrid(rows.map((it, i) => itemCard(it, { variant: "gainer", rank: i + 1, maxGain, showNew: true })))}</div>` : empty("No items match these filters.")}
      </section>`;
  };
  views.catalog.after = () => {
    bindControls({ category: (v) => { CF.category = v; }, scope: (v) => { CF.scope = v; }, window: (v) => { CF.window = +v; },
      gCategory: (v) => { CF.gCategory = v; }, gScope: (v) => { CF.gScope = v; } });
    $$("[data-tip]").forEach((el) => bindTip(el, esc(el.dataset.tip)));
    $$("[data-win]").forEach((el) => {
      const [id, w] = el.dataset.win.split(":").map(Number), it = itemById.get(id), x = it.windows[w];
      bindTip(el, `<b>${esc(it.name)} at ${w}h</b>${int(x.favorites)} favorites<br>Typical new ${catName(it.category)}: ${int(x.typical)}<br>= ${times(x.index)} typical`);
    });
  };
  // Wire up [data-select] and [data-seg] controls; each handler updates state, then the view re-renders.
  let reflowNext = false; // the next render re-animates item cards (after a filter change)
  const bindControls = (handlers) => {
    $$("[data-select]").forEach((s) => s.addEventListener("change", () => { handlers[s.dataset.select]?.(s.value); reflowNext = true; refresh(); }));
    $$("[data-seg]").forEach((g) => g.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-value]");
      if (!b) return;
      handlers[g.dataset.seg]?.(b.dataset.value);
      reflowNext = true;
      refresh();
    }));
  };

  /* ---------------- Market Trends ---------------- */
  const trendTabs = (active) => tabs([["#/trends/radar", "Live Radar", "radar"], ["#/trends/weekly", "Weekly Trends", "weekly"]], active);
  const TF = { onlyOutpacing: true };
  views.trends = (tab, params) => {
    if (tab !== "weekly") tab = "radar";
    const head = pageHead("Market Trends", "Spot UGC themes that are taking off and see which items are driving them.");
    if (tab === "radar") {
      const list = themesByGrowth.slice(0, 8);
      return `${head}${trendTabs("radar")}
        <p class="caption muted section-note">Favorites gained by each theme's items over the last 3 days, hottest first. A theme is a standout when its items drew more favorites each than the average across all themes (${int(avgPerItem)} per item). Click a theme to see its items.</p>
        <div class="radar-grid">
          ${list.map((t, i) => {
            const hot = isStandout(t);
            // Four representative items: the theme's biggest favorite gainers in the last 24 hours.
            const reps = t.items.slice().sort((x, y) => y.gain24 - x.gain24).slice(0, 4);
            return `<a class="card theme-card" href="#" data-theme="${t.slug}" aria-label="${esc(t.name)}, ${int(t.total)} favorites in 3 days">
              <div class="theme-top"><span class="pulse-rank">${i + 1}</span><span class="theme-name">${esc(t.name)}</span>${hot ? '<span class="chip small hot">Standout</span>' : ""}</div>
              <div class="theme-growth"><b class="theme-total">+${int(t.total)}</b><span class="muted small">favorites, 3 days</span>${growthDelta(t.growth, "small-delta")}</div>
              <div class="theme-thumbs" aria-hidden="true">${[0, 1, 2, 3].map((k) => {
                const it = reps[k];
                return it
                  ? `<span class="theme-thumb has-img" style="--k:${k}" title="${esc(it.name)}">${itemImg(it)}</span>`
                  : `<span class="theme-thumb empty"></span>`;
              }).join("")}</div>
              <div class="theme-stats muted small"><span>${int(t.releases)} new items</span><span>${int(t.perItem)} fav./item</span></div>
            </a>`;
          }).join("")}
        </div>`;
    }
    // No earlier half to compare with (gap null) counts as outpacing when favorites appeared.
    const outpacing = (t) => (t.gap != null ? t.gap > 0 : t.week.favorites[1] > 0);
    const gapSort = (t) => (t.gap != null ? t.gap : t.week.favorites[1] > 0 ? Infinity : -Infinity);
    const rows = themes.slice().sort((a, b) => gapSort(b) - gapSort(a) || b.week.favorites[1] - a.week.favorites[1]).filter((t) => !TF.onlyOutpacing || outpacing(t));
    const maxAbs = Math.max(1e-9, ...themes.flatMap((t) => [t.relGrowth, t.favGrowth]).filter((v) => v != null).map(Math.abs));
    const bar = (v, cls) => v == null ? `<span class="gbar ${cls}" style="width:36%"></span>` : `<span class="gbar ${cls}${v < 0 ? " neg" : ""}" style="width:${(Math.abs(v) / maxAbs) * 36}%"></span>`;
    return `${head}${trendTabs("weekly")}
      <div class="toolbar">
        <label class="check"><input type="checkbox" id="onlyOutpacing"${TF.onlyOutpacing ? " checked" : ""}/> Only themes where favorites grew faster than new listings</label>
      </div>
      <section class="card flush">
        <div class="card-head pad"><div><h2 class="card-title">Weekly Trends</h2>
          <p class="card-sub">Last 3½ days vs. the 3½ days before, for the demo items in each theme. When favorites grow faster than new listings, demand is outpacing supply. "New" means nothing in the earlier half to compare with.</p></div>
          <span class="legend"><i class="sw fav"></i>Favorites <i class="sw rel"></i>New listings</span></div>
        ${rows.length ? `<div class="table-wrap"><table class="table dash-table weekly" aria-label="Weekly theme trends">
          <thead><tr><th scope="col">Theme</th><th scope="col" class="right hide-sm">New listings</th><th scope="col" class="right hide-sm">Favorites</th>
            <th scope="col" class="growth-col">Growth vs. last week</th><th scope="col" class="right">Gap</th></tr></thead>
          <tbody>${rows.map((t) => `<tr>
            <th scope="row"><a class="theme-link" href="#" data-theme="${t.slug}">${esc(t.name)}</a>
              <div class="muted small">${outpacing(t) ? "Demand outpacing supply" : "Supply outpacing demand"}</div></th>
            <td class="num hide-sm">${t.week.releases[0]} → ${t.week.releases[1]}<br><span class="muted small">${growthText(t.relGrowth)}</span></td>
            <td class="num hide-sm">${int(t.week.favorites[0])} → ${int(t.week.favorites[1])}<br><span class="muted small">${growthText(t.favGrowth)}</span></td>
            <td class="growth-col"><div class="gbars">
              <div class="gline"><span class="gzero"></span>${bar(t.favGrowth, "fav")}<span class="glabel">${growthText(t.favGrowth)}</span></div>
              <div class="gline"><span class="gzero"></span>${bar(t.relGrowth, "rel")}<span class="glabel">${growthText(t.relGrowth)}</span></div>
            </div></td>
            <td class="num">${t.gap == null ? '<span class="muted">—</span>' : `<b class="${t.gap > 0 ? "pos" : "neg"}">${t.gap > 0 ? "+" : "−"}${Math.abs(t.gap * 100).toFixed(0)} pts</b>`}</td>
          </tr>`).join("")}</tbody></table></div>` : empty("No themes match this filter.")}
      </section>`;
  };
  views.trends.after = (tab, params) => {
    const cb = $("#onlyOutpacing");
    if (cb) cb.addEventListener("change", () => { TF.onlyOutpacing = cb.checked; refresh(); });
  };

  /* ---------------- Creators ---------------- */
  const creatorTabs = (active) => tabs([["#/creators/tracking", "Creator Tracking", "tracking"], ["#/creators/verify", "Verify Ownership", "verify"]], active);
  const CR = { followError: "", followType: "user", verifyType: "group", verifyError: "", checking: null };
  // Accepts a numeric ID or a Roblox profile/group URL. Returns { type, id } or { error }.
  const parseCreatorInput = (raw, fallbackType) => {
    const v = raw.trim();
    if (!v) return { error: "Enter a Roblox user or group ID." };
    const url = v.match(/roblox\.com\/(users|groups|communities)\/(\d+)/i);
    if (url) return { type: url[1].toLowerCase() === "users" ? "user" : "group", id: +url[2] };
    if (!/^\d{1,12}$/.test(v)) return { error: "IDs are numbers only, e.g. 45824230. You can also paste a profile or group link." };
    return { type: fallbackType, id: +v };
  };
  const findCreator = (type, id) => D.creators.find((c) => c.type === type && c.robloxId === id);
  const creatorStats = (c) => {
    const its = newItems.filter((i) => i.creator === c.name).sort((a, b) => b.hours - a.hours === 0 ? 0 : a.hours - b.hours);
    return { items: its, favorites: its.reduce((s, i) => s + i.favorites, 0), best: its.slice().sort((a, b) => b.index - a.index)[0] };
  };
  const typeChip = (c) => `<span class="chip small">${c.type === "user" ? "User" : "Group"} · ${c.robloxId}</span>`;
  views.creators = (tab) => {
    if (tab !== "verify") tab = "tracking";
    const head = pageHead("Creators", "Follow Roblox creators to see their new items, and verify the users or groups you manage to get alerts about your own launches.");
    const demo = `<p class="demo-note">${stroke(ICON.bulb)}<span>Prototype: lookups only find the ${D.creators.length} real creators in the demo pack (all groups), not all of Roblox.${tab === "verify" ? " Verification is simulated." : ""}</span></p>`;
    if (tab === "tracking") {
      const followed = D.creators.filter((c) => has(S.followedCreators, creatorKey(c)));
      const suggestions = D.creators.filter((c) => !has(S.followedCreators, creatorKey(c)) && !has(S.ownedCreators, creatorKey(c)))
        .map((c) => ({ c, s: creatorStats(c) })).filter((x) => x.s.items.length).sort((a, b) => b.s.favorites - a.s.favorites).slice(0, 4);
      return `${head}${creatorTabs("tracking")}${demo}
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
    }
    const owned = D.creators.filter((c) => has(S.ownedCreators, creatorKey(c)));
    const pending = Object.entries(S.pending.get()).map(([key, code]) => ({ c: D.creators.find((x) => creatorKey(x) === key), code, key })).filter((p) => p.c);
    return `${head}${creatorTabs("verify")}${demo}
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
  views.creators.after = (tab) => {
    bindStartTips();
    bindControls({ followType: (v) => { CR.followType = v; CR.followError = ""; }, verifyType: (v) => { CR.verifyType = v; CR.verifyError = ""; } });
    const ff = $("#followForm");
    if (ff) ff.addEventListener("submit", (e) => {
      e.preventDefault();
      const p = parseCreatorInput($("#followId").value, CR.followType);
      if (p.error) { CR.followError = p.error; return refresh(); }
      const c = findCreator(p.type, p.id);
      if (!c) { CR.followType = p.type; CR.followError = `No ${p.type} with ID ${p.id} in the demo pack. Try group 45824230 (The Dining.) or paste its link.`; return refresh(); }
      const key = creatorKey(c);
      if (has(S.ownedCreators, key)) { CR.followError = `${c.name} is already verified as yours, so you get its alerts already.`; return refresh(); }
      if (has(S.followedCreators, key)) { CR.followError = `You already follow ${c.name}.`; return refresh(); }
      toggle(S.followedCreators, key, true);
      CR.followError = ""; CR.followType = p.type;
      toast(`Following ${c.name}`);
      refresh();
      openDrawer("creator", key); // show what you just followed
    });
    const vf = $("#verifyForm");
    if (vf) vf.addEventListener("submit", (e) => {
      e.preventDefault();
      const p = parseCreatorInput($("#verifyId").value, CR.verifyType);
      if (p.error) { CR.verifyError = p.error; return refresh(); }
      const c = findCreator(p.type, p.id);
      if (!c) { CR.verifyType = p.type; CR.verifyError = `No ${p.type} with ID ${p.id} in the demo pack. Try group 691178010 (Dead Stock Supply).`; return refresh(); }
      const key = creatorKey(c);
      if (has(S.ownedCreators, key)) { CR.verifyError = `${c.name} is already verified.`; return refresh(); }
      const pend = { ...S.pending.get() };
      if (!pend[key]) pend[key] = "UGC-" + Math.random().toString(36).slice(2, 6).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      S.pending.set(pend);
      CR.verifyError = ""; CR.verifyType = p.type;
      refresh();
    });
  };
  // Creator actions use delegation so they survive re-renders.
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-unfollow],[data-follow-key],[data-unown],[data-check],[data-cancel],[data-copy]");
    if (!t || modal.contains(t)) return;
    const name = (key) => (D.creators.find((c) => creatorKey(c) === key) || {}).name;
    if (t.dataset.unfollow) { toggle(S.followedCreators, t.dataset.unfollow, false); toast(`Unfollowed ${name(t.dataset.unfollow)}`); return refresh(); }
    if (t.dataset.followKey) { toggle(S.followedCreators, t.dataset.followKey, true); toast(`Following ${name(t.dataset.followKey)}`); return refresh(); }
    if (t.dataset.unown) { toggle(S.ownedCreators, t.dataset.unown, false); toast(`${name(t.dataset.unown)} is no longer verified as yours`); return refresh(); }
    if (t.dataset.cancel) { const p = { ...S.pending.get() }; delete p[t.dataset.cancel]; S.pending.set(p); return refresh(); }
    if (t.dataset.copy) {
      const done = () => toast("Code copied");
      try { navigator.clipboard.writeText(t.dataset.copy).then(done, () => toast(`Copy this code: ${t.dataset.copy}`)); } catch { toast(`Copy this code: ${t.dataset.copy}`); }
      return;
    }
    if (t.dataset.check) {
      const key = t.dataset.check;
      CR.checking = key; refresh();
      setTimeout(() => { // simulated check of the profile/group description
        const p = { ...S.pending.get() }; delete p[key]; S.pending.set(p);
        toggle(S.ownedCreators, key, true);
        toggle(S.followedCreators, key, false);
        CR.checking = null;
        toast(`Verified ${name(key)}. You'll get performance alerts for its new items.`);
        refresh();
      }, 1200);
    }
  });
  document.addEventListener("change", (e) => {
    const m = e.target.closest("[data-mute]");
    if (!m) return;
    toggle(S.mutedOwned, m.dataset.mute, !m.checked);
    toast(m.checked ? "Performance alerts on" : "Performance alerts off");
    refresh();
  });

  /* ---------------- Alerts ---------------- */
  const AF = { read: "all", source: "all" };
  views.alerts = () => {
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
          const it = itemById.get(a.itemId), read = isRead(a), mine = alertSource(a) === "mine";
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
  views.alerts.after = () => {
    bindControls({ read: (v) => { AF.read = v; }, source: (v) => { AF.source = v; } });
    const btn = $("#markAll");
    if (btn) btn.addEventListener("click", () => {
      const ids = visibleAlerts().filter((a) => (AF.source === "all" || alertSource(a) === AF.source)).map((a) => a.id);
      S.readAlerts.set([...new Set([...S.readAlerts.get(), ...ids])]);
      toast("Marked as read");
      refresh();
    });
  };
  // Opening an item from an alert marks the alert as read; the toggle button flips it.
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-alert]");
    if (a) { toggle(S.readAlerts, a.dataset.alert, true); setTimeout(refresh, 0); }
    const t = e.target.closest("[data-toggle-read]");
    if (t) { toggle(S.readAlerts, t.dataset.toggleRead); refresh(); }
  }, true);

  /* ---------------- Visual Search ----------------
     Prototype matching: compares color and tone (a hue histogram plus saturation, brightness and
     how much of the image is grey) between the picked image and each item's thumbnail. Runs fully in
     the browser; the picked image is never uploaded. A real version would use an image-embedding model. */
  const VS = { query: null, category: "all", error: "", fromParam: null, busy: false };
  const VS_MAX_BYTES = 10 * 1024 * 1024;
  const VS_RESULTS = 12;
  // Draws an image (or an item's thumbnail gradient) to a small canvas and returns colour features.
  const featureCanvas = document.createElement("canvas");
  featureCanvas.width = featureCanvas.height = 40;
  const fctx = featureCanvas.getContext("2d", { willReadFrequently: true });
  const extractFeatures = () => {
    const { data } = fctx.getImageData(0, 0, 40, 40);
    const bins = new Array(18).fill(0);
    let n = 0, sSum = 0, vSum = 0, grey = 0, wSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue; // ignore transparent background
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
      const v = max, s = max ? d / max : 0;
      let h = 0;
      if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h = (h * 60 + 360) % 360;
      n++; sSum += s; vSum += v;
      const w = s * v;
      if (w < 0.08) { grey++; continue; }
      bins[Math.floor(h / 20) % 18] += w; wSum += w;
    }
    if (!n) return null;
    // Normalise, then blur across neighbouring hues so close colours still match.
    const norm = bins.map((x) => (wSum ? x / wSum : 0));
    const smooth = norm.map((x, i) => 0.5 * x + 0.25 * (norm[(i + 17) % 18] + norm[(i + 1) % 18]));
    return { bins: smooth, sat: sSum / n, val: vSum / n, grey: grey / n };
  };
  // Features of each item's real thumbnail, read once all images have loaded.
  const itemFeatureCache = new Map();
  const itemFeatures = (it) => itemFeatureCache.get(it.id) || null;
  let featuresState = "idle"; // idle → loading → ready | failed
  const loadItemFeatures = () => {
    if (featuresState !== "idle") return;
    featuresState = "loading";
    Promise.all(items.map((it) => new Promise((done) => {
      const img = new Image();
      img.onload = () => { try { itemFeatureCache.set(it.id, imageFeatures(img)); } catch { featuresState = "failed"; } done(); };
      img.onerror = () => done();
      img.src = imgSrc(it);
    }))).then(() => {
      if (featuresState !== "failed") featuresState = itemFeatureCache.size ? "ready" : "failed";
      if (VS.pendingItem) { setQueryFromItem(VS.pendingItem); VS.pendingItem = null; }
      if (current.page === "visual-search") { reflowNext = true; refresh(); }
    });
  };
  const imageFeatures = (img) => {
    // Centre-crop to a square so wide images aren't squashed.
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
    fctx.clearRect(0, 0, 40, 40);
    fctx.drawImage(img, sx, sy, side, side, 0, 0, 40, 40);
    return extractFeatures();
  };
  const similarity = (a, b) => {
    let inter = 0;
    for (let i = 0; i < 18; i++) inter += Math.min(a.bins[i], b.bins[i]);
    const tone = 1 - (Math.abs(a.val - b.val) + Math.abs(a.sat - b.sat) + Math.abs(a.grey - b.grey)) / 3;
    return 0.7 * inter + 0.3 * tone;
  };
  // Up to 3 dominant colours of the query, for the "colors found" swatches.
  const dominantColors = (f) => f.bins.map((w, i) => [w, i]).filter(([w]) => w > 0.12).sort((x, y) => y[0] - x[0]).slice(0, 3)
    .map(([, i]) => `hsl(${i * 20 + 10}, ${Math.round(40 + f.sat * 50)}%, ${Math.round(30 + f.val * 35)}%)`);

  const setQueryFromFile = (file) => {
    VS.error = "";
    if (!file) return;
    if (!/^image\//.test(file.type)) { VS.error = "That file isn't an image. Choose a PNG, JPG, WebP or GIF."; return refresh(); }
    if (file.size > VS_MAX_BYTES) { VS.error = `That image is ${(file.size / 1048576).toFixed(1)} MB. The limit is 10 MB.`; return refresh(); }
    const url = URL.createObjectURL(file);
    const img = new Image();
    VS.busy = true; refresh();
    img.onload = () => {
      const f = imageFeatures(img);
      VS.busy = false;
      if (!f) { URL.revokeObjectURL(url); VS.error = "That image is fully transparent, so there are no colors to match."; return refresh(); }
      if (VS.query && VS.query.url) URL.revokeObjectURL(VS.query.url);
      VS.query = { kind: "file", url, label: file.name || "Pasted image", features: f };
      reflowNext = true;
      refresh();
    };
    img.onerror = () => { VS.busy = false; URL.revokeObjectURL(url); VS.error = "This image couldn't be read. Try a different file."; refresh(); };
    img.src = url;
  };
  const setQueryFromItem = (id) => {
    const it = itemById.get(+id);
    if (!it) return;
    if (VS.query && VS.query.url) URL.revokeObjectURL(VS.query.url);
    VS.error = "";
    if (featuresState !== "ready") { VS.pendingItem = it.id; VS.query = { kind: "item", id: it.id, label: it.name, features: null }; return; }
    VS.query = { kind: "item", id: it.id, label: it.name, features: itemFeatures(it) };
  };

  views["visual-search"] = (tab, params) => {
    loadItemFeatures();
    if (params.like && VS.fromParam !== params.like) { VS.fromParam = params.like; setQueryFromItem(params.like); }
    const q = VS.query;
    const ready = featuresState === "ready";
    const samples = byIndex.slice(0, 6);
    const preview = !q ? "" : q.kind === "file"
      ? `<img class="vs-preview-img" src="${q.url}" alt="Your search image">`
      : `<span class="vs-preview-img has-img">${itemImg(itemById.get(q.id))}</span>`;
    let results = [];
    if (q && q.features && ready) {
      results = items
        .filter((it) => !(q.kind === "item" && it.id === q.id) && (VS.category === "all" || it.category === VS.category))
        .filter((it) => itemFeatures(it))
        .map((it) => ({ it, score: similarity(q.features, itemFeatures(it)) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, VS_RESULTS);
    }
    const swatches = q && q.features ? dominantColors(q.features) : [];
    return `
      ${pageHead("Visual Search", "Pick an image to find UGC items that look similar.")}
      <p class="demo-note">${stroke(ICON.bulb)}<span>Prototype: matching compares color and tone only, against the ${items.length} real demo items' thumbnails. Your image stays in your browser and is never uploaded.</span></p>
      <section class="card vs-picker" aria-labelledby="vs-pick-title">
        <div class="vs-drop${VS.busy ? " busy" : ""}" id="vsDrop" tabindex="0" role="button" aria-describedby="vs-pick-help">
          <input type="file" id="vsFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
          ${q ? preview : `<span class="vs-drop-icon">${stroke(NAV_ICONS.visual, 1.6)}</span>`}
          <div class="vs-drop-text">
            <b id="vs-pick-title">${VS.busy ? "Reading image…" : q ? "Choose another image" : "Choose an image"}</b>
            <span class="muted small" id="vs-pick-help">Click, drop a file here, or paste with Ctrl/Cmd + V · PNG, JPG, WebP or GIF up to 10 MB</span>
          </div>
        </div>
        <p class="form-error" role="alert">${esc(VS.error)}</p>
        <div class="vs-samples">
          <span class="muted small">Or search with an item:</span>
          ${samples.map((it) => `<button type="button" class="vs-sample${q && q.kind === "item" && q.id === it.id ? " on" : ""}" data-vs-item="${it.id}" title="${esc(it.name)}" aria-label="Search with ${esc(it.name)}" >${itemImg(it)}</button>`).join("")}
        </div>
      </section>
      <section class="card flush" aria-labelledby="vs-results-title" aria-live="polite">
        <div class="card-head pad">
          <div>
            <h2 class="card-title" id="vs-results-title">${q ? "Similar items" : "Results"}</h2>
            <p class="card-sub">${q
              ? `Looking like <b>${esc(q.label)}</b> · closest matches first${swatches.length ? ` · colors found <span class="vs-swatches">${swatches.map((c) => `<i style="background:${c}"></i>`).join("")}</span>` : ""}`
              : "Choose an image above to see the closest-looking items here."}</p>
          </div>
          <div class="vs-tools">
            ${select("vsCategory", categoryOptions, VS.category, "Category")}
            ${q ? `<button class="btn btn-text small" type="button" id="vsClear">Clear</button>` : ""}
          </div>
        </div>
        <div class="pad-x">
          ${!q ? `<div class="vs-empty">${stroke(NAV_ICONS.visual, 1.4)}<span>No image chosen yet</span></div>`
            : featuresState === "failed" ? empty("Item thumbnails couldn't be read for matching. Open the site from its web address (not as a local file) and try again.")
            : !ready ? `<div class="vs-empty">${stroke(NAV_ICONS.visual, 1.4)}<span>Reading item thumbnails…</span></div>`
            : results.length ? cardGrid(results.map(({ it }) => itemCard(it)))
            : empty("No items in this category. Try All categories.")}
        </div>
      </section>`;
  };
  views["visual-search"].after = () => {
    const drop = $("#vsDrop"), file = $("#vsFile");
    drop.addEventListener("click", () => file.click());
    drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file.click(); } });
    file.addEventListener("change", () => setQueryFromFile(file.files[0]));
    ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "dragend"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("over")));
    drop.addEventListener("drop", (e) => {
      e.preventDefault(); drop.classList.remove("over");
      setQueryFromFile(e.dataTransfer && e.dataTransfer.files[0]);
    });
    $$("[data-vs-item]").forEach((b) => b.addEventListener("click", () => { setQueryFromItem(b.dataset.vsItem); reflowNext = true; refresh(); }));
    bindControls({ vsCategory: (v) => { VS.category = v; } });
    const clear = $("#vsClear");
    if (clear) clear.addEventListener("click", () => {
      if (VS.query && VS.query.url) URL.revokeObjectURL(VS.query.url);
      VS.query = null; VS.error = "";
      if (location.hash.includes("?")) location.hash = "#/visual-search"; else refresh();
    });
  };
  // Paste an image anywhere while on Visual Search.
  document.addEventListener("paste", (e) => {
    if (current.page !== "visual-search" || !e.clipboardData) return;
    const f = [...e.clipboardData.files].find((x) => /^image\//.test(x.type));
    if (f) { e.preventDefault(); setQueryFromFile(f); }
  });

  /* ---------------- About this data ---------------- */
  views["about-data"] = () => {
    const cats = Object.entries(D.categories);
    const bands = ["took_off", "did_ok", "cold"];
    const count = (c, b) => items.filter((i) => i.category === c && i.outcome === b).length;
    return `
      ${pageHead("About this data", "Where the numbers on this site come from.")}
      <section class="card about">
        <h2 class="card-title">Real launches</h2>
        <p>The ${items.length} items are real Roblox UGC launches put on sale ${esc(D.source.releasedBetween.replace("..", " – "))}, from <code>${esc(D.source.file)}</code>. Names, creators, prices, thumbnails and favorite counts are as recorded. ${esc(D.source.note)}</p>
        <div class="table-wrap about-table"><table class="table">
          <thead><tr><th scope="col">Category</th>${bands.map((b) => `<th scope="col" class="right">${OUTCOME[b]}</th>`).join("")}<th scope="col" class="right">Typical at 6h / 12h / 24h</th></tr></thead>
          <tbody>${cats.map(([k, v]) => `<tr><th scope="row">${k}</th>${bands.map((b) => `<td class="num">${count(k, b)}</td>`).join("")}<td class="num">${CHECKPOINTS.map((h) => v.typical[h]).join(" / ")}</td></tr>`).join("")}</tbody>
        </table></div>
        <h2 class="card-title">How the numbers are made</h2>
        <ul class="about-list">
          <li><b>Favorites</b> are the pack's readings, taken every few hours. Pages show each item as of the snapshot, ${new Date(D.now).toUTCString().slice(5, 22)} UTC, the latest time every item has a reading for.</li>
          <li><b>Start index</b> is favorites at a checkpoint ÷ the typical (median) launch in the same category at that age, from the pack's <i>vs_typical</i> (6, 12 and 24 hours only). ${esc(D.source.vsTypical || "")}</li>
          <li><b>Last 24h</b>, theme totals and growth are differences between readings. Alerts are events found in the readings: going on sale, a strong first day, passing a milestone, or two days without new favorites.</li>
          <li><b>Not in the data</b>: sales, so the site doesn't show any; and anything after the snapshot.</li>
        </ul>
        <h2 class="card-title">Demo choices (not real)</h2>
        <ul class="about-list">
          <li>Themes group items by hand for the demo and may not fit every item.</li>
          <li>Which creators you follow, and which are "yours", are set for the demo. Verification is simulated.</li>
          <li>How items were picked: ${esc(D.source.selection)}.</li>
        </ul>
      </section>`;
  };

  /* ---------------- Pages that aren't built yet ---------------- */
  views.placeholder = (page) => `
    ${pageHead(NAV_LABEL[page] || "Not found")}
    <section class="card">${empty(NAV_LABEL[page] ? "This page isn't built yet." : `There's no page here. <a class="link" href="#/overview">Go to Overview</a>`)}</section>`;

  /* =====================================================================
     Router
     ===================================================================== */
  const parseHash = () => {
    const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
    const [page = "overview", tab = null] = path.split("/").filter(Boolean);
    const params = Object.fromEntries(new URLSearchParams(query));
    return { page: page || "overview", tab, params };
  };
  const render = (keepScroll, animate = false) => {
    const { page, tab, params } = current;
    const view = views[page];
    const html = view ? view(tab, params) : views.placeholder(page);
    hideTip();
    const y = scrollY;
    const viewEl = $("#view");
    const go = motionOK();
    viewEl.classList.remove("enter", "reflow");
    viewEl.innerHTML = html;
    renderNav(page);
    document.title = `${NAV_LABEL[page] || "Gamalytic"} · Gamalytic`;
    animateNext = animate && go;
    if (view && view.after) view.after(tab, params);
    animateNext = false;
    if (keepScroll) scrollTo(0, y);
    if (animate && go) {
      stagger([...viewEl.children], 8);
      [".kpi", ".item-card", ".theme-card", ".feed-item", ".creator-row", ".pulse-item", ".alert-item", ".sugg-list li"]
        .forEach((sel) => stagger($$(sel, viewEl)));
      viewEl.classList.add("enter");
      $$(".kpi-value, .focus-stats .stat-value", viewEl).forEach((el) => countUp(el));
    } else if (reflowNext && go) {
      stagger($$(".item-card", viewEl));
      viewEl.classList.add("reflow");
    }
    reflowNext = false;
  };
  // Re-render the page and, if open, the drawer (follow states etc. may have changed).
  const refresh = () => { render(true); if (stack.length) renderDrawer(); };
  let firstRoute = true;
  const onRoute = () => {
    const next = parseHash();
    const samePage = !firstRoute && next.page === current.page && next.tab === current.tab;
    firstRoute = false;
    current = next;
    render(samePage, !samePage);
    if (!samePage) scrollTo(0, 0);
    setDrawer(false);
    closeDrawer();
    if (next.params.theme && themeBySlug(next.params.theme)) openDrawer("theme", next.params.theme);
    if (next.params.creator && creatorByKey(next.params.creator)) openDrawer("creator", next.params.creator);
    if (next.params.item && itemById.get(+next.params.item)) openDrawer("item", next.params.item);
  };
  addEventListener("hashchange", onRoute);

  /* =====================================================================
     Search (all items, opens the item panel)
     ===================================================================== */
  const search = $("#search"), popup = $("#searchPopup"), box = search.parentElement;
  let hits = [], active = -1;
  const renderSearch = () => {
    const q = search.value.trim().toLowerCase();
    box.classList.toggle("has-value", !!search.value);
    if (!q) { popup.classList.remove("open"); return; }
    hits = items.filter((g) => (g.name + " " + g.creator + " " + g.category).toLowerCase().includes(q))
      .sort((a, b) => b.gain24 - a.gain24).slice(0, 8);
    active = hits.length ? 0 : -1;
    popup.innerHTML = hits.length
      ? hits.map((g, i) => `<a class="search-option${i === active ? " active" : ""}" role="option" href="#" data-item="${g.id}">
          ${itemIcon(g, "gicon sm")}<span><span class="opt-title">${esc(g.name)}</span><br><span class="opt-sub">${esc(g.creator)} · ${g.category} · ${g.price} R$ · +${int(g.gain24)} favorites in 24h</span></span></a>`).join("")
      : `<div class="search-empty">No matching items</div>`;
    popup.classList.add("open");
  };
  const setActive = (i) => {
    const opts = $$(".search-option", popup);
    if (!opts.length) return;
    active = (i + opts.length) % opts.length;
    opts.forEach((o, k) => o.classList.toggle("active", k === active));
    opts[active].scrollIntoView({ block: "nearest" });
  };
  search.addEventListener("input", renderSearch);
  search.addEventListener("focus", renderSearch);
  search.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter" && hits[active]) { e.preventDefault(); popup.classList.remove("open"); openItem(hits[active].id); }
    else if (e.key === "Escape") { popup.classList.remove("open"); search.blur(); }
  });
  popup.addEventListener("click", () => popup.classList.remove("open"));
  $("#searchClear").addEventListener("click", () => { search.value = ""; renderSearch(); search.focus(); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) popup.classList.remove("open"); });

  /* =====================================================================
     Theme toggle, sidebar collapse, mobile drawer
     ===================================================================== */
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
    refresh(); // charts read CSS colours at render time
  });
  paintThemeBtn();

  const collapseBtn = $("#collapseBtn");
  const paintCollapse = () => { $(".nav-text", collapseBtn).textContent = root.classList.contains("sidebar-collapsed") ? "Expand sidebar" : "Collapse sidebar"; };
  collapseBtn.addEventListener("click", () => {
    const c = root.classList.toggle("sidebar-collapsed");
    try { localStorage.setItem("sidebarCollapsed", String(c)); } catch {}
    paintCollapse();
    setTimeout(refresh, 220); // re-measure charts after the width transition
  });
  paintCollapse();

  const sidebar = $("#sidebar"), backdrop = $("#backdrop");
  function setDrawer(open) { sidebar.classList.toggle("open", open); backdrop.classList.toggle("open", open); }
  $("#menuBtn").addEventListener("click", () => setDrawer(true));
  backdrop.addEventListener("click", () => setDrawer(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.hidden) setDrawer(false); });

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (current.page === "overview") renderChart($("#curve"), itemChart(byIndex[0]).cfg);
      if (!modal.hidden && top() && top().kind === "item") renderChart($("#modalCurve"), itemChart(resolve(top())).cfg);
    }, 120);
  });

  onRoute();
})();
