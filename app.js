(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Icons (Material icon paths used by the original site) ---------- */
  const PATHS = {
    home: "M10 19v-5h4v5c0 .55.45 1 1 1h3c.55 0 1-.45 1-1v-7h1.7c.46 0 .68-.57.33-.87L12.67 3.6c-.38-.34-.96-.34-1.34 0l-8.36 7.53c-.34.3-.13.87.33.87H5v7c0 .55.45 1 1 1h3c.55 0 1-.45 1-1",
    analytics: "M11 3.18v17.64c0 .64-.59 1.12-1.21.98C5.32 20.8 2 16.79 2 12s3.32-8.8 7.79-9.8c.62-.14 1.21.34 1.21.98m2.03 0v6.81c0 .55.45 1 1 1h6.79c.64 0 1.12-.59.98-1.22-.85-3.76-3.8-6.72-7.55-7.57-.63-.14-1.22.34-1.22.98m0 10.83v6.81c0 .64.59 1.12 1.22.98 3.76-.85 6.71-3.82 7.56-7.58.14-.62-.35-1.22-.98-1.22h-6.79c-.56.01-1.01.46-1.01 1.01",
    games: "m21.58 16.09-1.09-7.66C20.21 6.46 18.52 5 16.53 5H7.47C5.48 5 3.79 6.46 3.51 8.43l-1.09 7.66C2.2 17.63 3.39 19 4.94 19c.68 0 1.32-.27 1.8-.75L9 16h6l2.25 2.25c.48.48 1.13.75 1.8.75 1.56 0 2.75-1.37 2.53-2.91M11 11H9v2H8v-2H6v-1h2V8h1v2h2zm4-1c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1m2 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1",
    publishers: "M13 16h-2c-.55 0-1-.45-1-1H3.01v4c0 1.1.9 2 2 2H19c1.1 0 2-.9 2-2v-4h-7c0 .55-.45 1-1 1m7-9h-4c0-2.21-1.79-4-4-4S8 4.79 8 7H4c-1.1 0-2 .9-2 2v3c0 1.11.89 2 2 2h6v-1c0-.55.45-1 1-1h2c.55 0 1 .45 1 1v1h6c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2M10 7c0-1.1.9-2 2-2s2 .9 2 2H9.99z",
    tags: "m21.41 11.58-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41s-.23-1.06-.59-1.42M5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7",
    years: "M17 2c-.55 0-1 .45-1 1v1H8V3c0-.55-.45-1-1-1s-1 .45-1 1v1H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-1V3c0-.55-.45-1-1-1m2 18H5V10h14zm-8-7c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1m-4 0c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1m8 0c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1m-4 4c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1m-4 0c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1m8 0c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1",
    blog: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2m-6 14H8c-.55 0-1-.45-1-1s.45-1 1-1h5c.55 0 1 .45 1 1s-.45 1-1 1m3-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1m0-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1",
    about: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m0 15c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1s1 .45 1 1v4c0 .55-.45 1-1 1m1-8h-2V7h2z",
    pricing: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m.88 15.76v.36c0 .48-.39.88-.88.88-.48 0-.88-.39-.88-.88v-.42c-.63-.15-1.93-.61-2.69-2.1-.23-.44-.01-.99.45-1.18l.07-.03c.41-.17.87 0 1.08.39.32.61.95 1.37 2.12 1.37.93 0 1.98-.48 1.98-1.61 0-.96-.7-1.46-2.28-2.03-1.1-.39-3.35-1.03-3.35-3.31 0-.1.01-2.4 2.62-2.96v-.36c0-.49.4-.88.88-.88s.88.39.88.88v.37c1.07.19 1.75.76 2.16 1.3.34.44.16 1.08-.36 1.3-.36.15-.78.03-1.02-.28-.28-.38-.78-.77-1.6-.77-.7 0-1.81.37-1.81 1.39 0 .95.86 1.31 2.64 1.9 2.4.83 3.01 2.05 3.01 3.45 0 2.63-2.5 3.13-3.02 3.22",
    moon: "M9.37 5.51c-.18.64-.27 1.31-.27 1.99 0 4.08 3.32 7.4 7.4 7.4.68 0 1.35-.09 1.99-.27C17.45 17.19 14.93 19 12 19c-3.86 0-7-3.14-7-7 0-2.93 1.81-5.45 4.37-6.49M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1",
    sun: "M12 9c1.65 0 3 1.35 3 3s-1.35 3-3 3-3-1.35-3-3 1.35-3 3-3m0-2c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5M2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1m18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1M11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1m0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1M5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41zm1.06-10.96c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0zM7.05 18.36c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0z",
  };
  const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;

  /* ---------- Sidebar navigation ---------- */
  const NAV_ICONS = {
    overview: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
    catalog: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    trends: "M3 17l6-6 4 4 8-8M15 7h6v6",
    creators: "M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 20v-1.5a4 4 0 0 0-3-3.85M16 4.15a3.5 3.5 0 0 1 0 6.7",
    alerts: "M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16zM10 21a2 2 0 0 0 4 0",
    signal: "M22 12h-4l-3 8-6-16-3 8H2",
    category: "M12 3v9h9A9 9 0 1 1 12 3zM15 2.5A9 9 0 0 1 21.5 9H15z",
    timing: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    visual: "M20 11V5H4v14h7M4 15l4-4 3 3M16.5 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18.7 19.2 21 21.5",
    planner: "M3 6h18v15H3zM3 10h18M8 3v5M16 3v5M9 15.5l2 2 4-4",
    account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  };
  const navIcon = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${NAV_ICONS[name]}"/></svg>`;
  // [group, [[icon, label, href, selected?], ...]]
  const NAV = [
    ["Workspace", [
      ["overview", "Overview", "#", true],
      ["catalog", "Catalog", "#"],
      ["trends", "Market Trends", "#"],
      ["creators", "Creators", "#"],
      ["alerts", "Alerts", "#"],
    ]],
    ["Research", [
      ["signal", "Signal Performance", "#"],
      ["category", "Category Insights", "#"],
      ["timing", "Launch Timing", "#"],
      ["visual", "Visual Search", "#"],
    ]],
    ["Tools", [
      ["planner", "Launch Planner", "#"],
    ]],
    ["Account", [
      ["account", "Account", "#"],
    ]],
  ];
  $("#nav").innerHTML = NAV.map(([group, items]) => {
    const id = "nav-" + group.toLowerCase();
    return `<div class="nav-group" role="group" aria-labelledby="${id}">
      <div class="nav-group-label" id="${id}"><span class="nav-text">${group}</span></div>
      <ul class="nav-list">${items.map(([icon, label, href, selected]) => `
        <li><a class="nav-item${selected ? " selected" : ""}" href="${href}"${selected ? ' aria-current="page"' : ""} title="${label}">
          <span class="nav-icon">${navIcon(icon)}</span><span class="nav-text">${label}</span>
        </a></li>`).join("")}
      </ul>
    </div>`;
  }).join("");

  /* ---------- Formatting helpers ---------- */
  const D = window.DATA;
  const byId = new Map(D.items.map((g) => [g.id, g]));
  const int = (n) => Math.round(n).toLocaleString("en-US");
  // Compact numbers: 18,400,000 → 18.4M, 719,000 → 719K
  const compact = (n) => {
    const fmt = (v, unit) => (v >= 100 ? Math.round(v) : +v.toFixed(1)) + unit;
    if (n >= 1e9) return fmt(n / 1e9, "B");
    if (n >= 1e6) return fmt(n / 1e6, "M");
    if (n >= 1e4) return fmt(n / 1e3, "K");
    return int(n);
  };
  const CAT_SINGULAR = { Hats: "hat", Hair: "hair item", Face: "face accessory", Neck: "neck accessory", Shoulder: "shoulder accessory", Back: "back accessory", Waist: "waist accessory", Shirts: "shirt", Pants: "pair of pants", Bundles: "bundle" };
  const catName = (c) => CAT_SINGULAR[c] || c.toLowerCase();
  const pct = (x, d = 1) => (x * 100).toFixed(d) + "%";
  const times = (x) => (x >= 10 ? x.toFixed(0) : x.toFixed(1)) + "×";
  const md = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const ago = (iso) => {
    const mins = Math.round((D.now - new Date(iso)) / 60000);
    if (mins < 60) return `${Math.max(mins, 1)} min ago`;
    const h = Math.round(mins / 60);
    return h < 24 ? `${h} hour${h === 1 ? "" : "s"} ago` : `${Math.round(h / 24)} days ago`;
  };
  const tri = (up) => `<svg class="tri" viewBox="0 0 10 10" aria-hidden="true"><path d="${up ? "M5 1.5 9.5 8.5H.5z" : "M5 8.5.5 1.5h9z"}"/></svg>`;
  const stroke = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICON = {
    spike: "M3 17l6-6 4 4 8-8M15 7h6v6",
    rank: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z",
    milestone: "M5 21V4M5 4h11l-2 4 2 4H5",
    drop: "M3 7l6 6 4-4 8 8M21 11v6h-6",
    bell: "M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16zM10 21a2 2 0 0 0 4 0",
    check: "M5 12l5 5 9-9",
    bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z",
  };

  /* ---------- Tooltip & toast ---------- */
  const tip = $("#tooltip");
  const moveTip = (e) => {
    const r = tip.getBoundingClientRect();
    let x = e.clientX + 14, y = e.clientY + 14;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14;
    if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  };
  const showTip = (html, e) => { tip.innerHTML = html; tip.classList.add("show"); moveTip(e); };
  const hideTip = () => tip.classList.remove("show");
  const bindTip = (el, html) => {
    el.addEventListener("mouseenter", (e) => showTip(typeof html === "function" ? html() : html, e));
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

  /* ---------- Game artwork placeholder (square, like Roblox icons) ---------- */
  const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };
  const initials = (n) => n.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const icon = (g, cls = "gicon") => {
    const h = hue(g.name);
    return `<span class="${cls}" style="background:linear-gradient(135deg,hsl(${h} 55% 48%),hsl(${(h + 55) % 360} 55% 34%))" aria-hidden="true">${esc(initials(g.name))}</span>`;
  };

  /* ---------- Header note ---------- */
  const start = new Date(D.now.getTime() - 6 * 86400000);
  $("#rangeNote").textContent = `UGC items put on sale in the last 7 days (${md(start)} – ${md(D.now)}) · sample data`;

  /* ---------- Key numbers ---------- */
  const m = D.market;
  const change = (o) => (o.cur - o.prev) / o.prev;
  const kpis = [
    { label: "New UGC items this week", value: int(m.releases.cur), delta: change(m.releases), deltaText: pct(Math.abs(change(m.releases))) },
    { label: "Favorites on new items", value: compact(m.favorites.cur), delta: change(m.favorites), deltaText: pct(Math.abs(change(m.favorites))) },
    { label: "Estimated sales of new items", value: compact(m.sales.cur), delta: change(m.sales), deltaText: pct(Math.abs(change(m.sales))) },
    {
      label: "New items beating typical", value: pct(m.beatShare.cur),
      delta: m.beatShare.cur - m.beatShare.prev,
      deltaText: ((m.beatShare.cur - m.beatShare.prev) * 100).toFixed(1) + " pts",
      hint: "Share of new items with a start index above 1",
    },
  ];
  $("#kpis").innerHTML = kpis.map((k) => {
    const up = k.delta >= 0;
    return `<div class="card kpi">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value">${k.value}</div>
      <div class="kpi-foot"><span class="delta ${up ? "up" : "down"}">${tri(up)} ${k.deltaText}</span><span class="muted">vs last week</span></div>
      ${k.hint ? `<div class="kpi-hint muted">${k.hint}</div>` : ""}
    </div>`;
  }).join("");

  /* ---------- Strongest starts ---------- */
  const ranked = D.items.slice().sort((a, b) => b.index - a.index);
  const top8 = ranked.slice(0, 8);
  const maxIndex = top8[0].index;
  $("#bestBody").innerHTML = top8.map((g, i) => `
    <tr data-id="${g.id}">
      <td class="col-rank">${i + 1}</td>
      <th scope="row">
        <a class="game-link" href="#">
          ${icon(g)}
          <span class="game-meta">
            <span class="game-title">${esc(g.name)}</span>
            <span class="game-date">${esc(g.creator)} · ${g.category}</span>
          </span>
        </a>
      </th>
      <td class="num hide-sm">${g.price} R$</td>
      <td class="num hide-xs">${g.days}d</td>
      <td class="num">${int(g.favorites)}</td>
      <td class="num muted hide-sm">${int(g.typical)}</td>
      <td class="col-index">
        <div class="index-cell">
          <span class="index-bar"><span style="width:${(g.index / maxIndex) * 100}%"></span></span>
          <b class="index-val">${times(g.index)}</b>
        </div>
      </td>
    </tr>`).join("");
  $$("#bestBody tr").forEach((tr) => {
    const g = byId.get(+tr.dataset.id);
    bindTip(tr.querySelector(".index-cell"),
      `<b>${esc(g.name)}</b>${int(g.favorites)} favorites ÷ ${int(g.typical)} for a typical new ${catName(g.category)} after ${g.days} day${g.days === 1 ? "" : "s"}<br>= start index ${times(g.index)}`);
  });

  /* ---------- Spotlight ---------- */
  const focus = top8[0];
  const conv = focus.sales / focus.favorites; // share of favorites that became purchases
  const cat = D.categories[focus.category];
  const theme = D.themes.find((t) => t.leaderId === focus.id);
  const curve = D.curves[focus.id] || [];
  const followKey = "followedUgcItems";
  // Kept in memory and mirrored to localStorage when it is available.
  let followedIds;
  try { followedIds = new Set(JSON.parse(localStorage.getItem(followKey) || "[]")); } catch { followedIds = new Set(); }
  const getFollowed = () => new Set(followedIds);
  const setFollowed = (s) => {
    followedIds = new Set(s);
    try { localStorage.setItem(followKey, JSON.stringify([...s])); } catch {}
  };

  const suggestions = (g) => {
    const out = [];
    const gains = curve.map((v, i) => v - (curve[i - 1] || 0));
    const last = gains[gains.length - 1], prev = gains[gains.length - 2];
    if (g.index >= 5) out.push(`<b>Far ahead of its category.</b> It has ${times(g.index)} the favorites of a typical new ${catName(g.category)}. Follow it and check favorites and sales daily.`);
    if (conv >= D.typicalConversion * 1.3) {
      out.push(`<b>Favorites are turning into sales.</b> An estimated ${pct(conv)} of favorites became purchases, vs. about ${pct(D.typicalConversion, 0)} for a typical new item, so the ${g.price} R$ price isn't putting buyers off.`);
    } else if (conv <= D.typicalConversion * 0.7) {
      out.push(`<b>Lots of favorites, few sales.</b> Only ${pct(conv)} of favorites became purchases (typical: about ${pct(D.typicalConversion, 0)}). At ${g.price} R$ vs. a ${cat.price} R$ category median, the price may be holding buyers back.`);
    }
    if (last != null && prev != null) {
      const topic = theme ? `the "${theme.name}" theme` : "this theme";
      out.push(last >= prev
        ? `<b>Growth is still speeding up.</b> It gained ${int(last)} favorites in the latest day, up from ${int(prev)} the day before. If you want to make something for ${topic}, move early.`
        : `<b>Growth is slowing.</b> It gained ${int(last)} favorites in the latest day, down from ${int(prev)} the day before. Watch whether the creator releases new colors or a bundle to keep it going.`);
    }
    if (g.price > cat.price * 1.2) out.push(`<b>Priced above its category.</b> At ${g.price} R$ it costs ${pct(g.price / cat.price - 1, 0)} more than the ${cat.price} R$ median for new items in ${g.category}, and still leads on favorites, so the design itself is the draw.`);
    return out.slice(0, 3);
  };

  const renderFocus = () => {
    const followed = getFollowed().has(focus.id);
    $("#focus").innerHTML = `
      <div class="card-head">
        <div>
          <h2 class="card-title" id="focus-title">Spotlight</h2>
          <p class="card-sub">#1 by start index</p>
        </div>
        <button class="btn ${followed ? "btn-outlined" : "btn-contained"}" id="followBtn" type="button" aria-pressed="${followed}">
          <span class="btn-icon">${stroke(followed ? ICON.check : ICON.bell)}</span>${followed ? "Following" : "Follow"}
        </button>
      </div>
      <div class="focus-game">
        ${icon(focus, "gicon lg")}
        <div class="game-meta">
          <a class="focus-name" href="#">${esc(focus.name)}</a>
          <span class="muted small">by ${esc(focus.creator)} · ${focus.category} · on sale ${focus.days} days</span>
        </div>
      </div>
      <div class="focus-stats">
        <div><span class="stat-label">Favorites</span><span class="stat-value">${int(focus.favorites)}</span></div>
        <div><span class="stat-label">Start index</span><span class="stat-value accent">${times(focus.index)}</span></div>
        <div><span class="stat-label">Est. sales</span><span class="stat-value">${int(focus.sales)}</span></div>
        <div><span class="stat-label">Price</span><span class="stat-value">${focus.price} R$</span><span class="stat-note muted">Category median ${cat.price} R$</span></div>
      </div>
      <div class="subhead">
        <span>First-week favorites</span>
        <span class="legend"><i class="lg-line"></i>This item <i class="lg-dash"></i>Typical</span>
      </div>
      <div class="curve" id="curve"></div>
      <div class="subhead"><span>Suggested next steps</span></div>
      <ul class="next-steps">${suggestions(focus).map((s) => `<li><span class="ns-icon">${stroke(ICON.bulb)}</span><span>${s}</span></li>`).join("")}</ul>`;
    renderCurve();
    $("#followBtn").addEventListener("click", () => {
      const s = getFollowed();
      const nowFollowed = !s.has(focus.id);
      nowFollowed ? s.add(focus.id) : s.delete(focus.id);
      setFollowed(s);
      toast(nowFollowed ? `Following ${focus.name}. We'll alert you when it changes.` : `Unfollowed ${focus.name}`);
      renderFocus();
    });
  };

  const renderCurve = () => {
    const el = $("#curve");
    if (!el) return;
    const W = el.clientWidth || 420, H = el.clientHeight || 200;
    const pad = { t: 10, r: 10, b: 24, l: 46 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const days = 7;
    const typical = Array.from({ length: days }, (_, i) => D.typicalFavorites(focus.category, i + 1));
    const rawMax = Math.max(...curve, ...typical);
    // Round the top of the axis so the 4 tick steps land on round numbers.
    const rough = (rawMax * 1.05) / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(rough)));
    const stepSize = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * mag).find((v) => v >= rough);
    const max = stepSize * 4;
    const x = (i) => pad.l + (iw * i) / (days - 1);
    const y = (v) => pad.t + ih - (v / max) * ih;
    const line = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(focus.name)} first-week favorites">
      <defs><linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--primary)" stop-opacity=".22"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/>
      </linearGradient></defs>`;
    for (let k = 0; k <= 4; k++) {
      const v = (max * k) / 4, yy = y(v);
      s += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}"/>`;
      s += `<text class="axis" x="${pad.l - 8}" y="${yy + 4}" text-anchor="end">${v >= 1e3 ? +(v / 1e3).toFixed(1) + "K" : int(v)}</text>`;
    }
    for (let i = 0; i < days; i++) s += `<text class="axis" x="${x(i)}" y="${H - 6}" text-anchor="middle">Day ${i + 1}</text>`;
    if (curve.length) {
      s += `<path d="${line(curve)} L${x(curve.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z" fill="url(#curveFill)"/>`;
    }
    s += `<path class="typical" d="${line(typical)}"/>`;
    if (curve.length) s += `<path class="actual" d="${line(curve)}"/>`;
    curve.forEach((v, i) => { s += `<circle class="pt" cx="${x(i)}" cy="${y(v)}" r="3.5"/>`; });
    // Invisible hover columns, one per day.
    for (let i = 0; i < days; i++) {
      s += `<rect class="hit" data-i="${i}" x="${x(i) - iw / (days - 1) / 2}" y="${pad.t}" width="${iw / (days - 1)}" height="${ih}"/>`;
    }
    s += "</svg>";
    el.innerHTML = s;
    el.querySelectorAll(".hit").forEach((r) => {
      const i = +r.dataset.i;
      bindTip(r, () => {
        const a = curve[i], t = typical[i];
        return `<b>Day ${i + 1}</b>` + (a != null
          ? `This item: ${int(a)}<br>Typical: ${int(t)}<br>${times(a / t)} typical`
          : `Typical: ${int(t)}<br><span class="muted">This item hasn't reached this day yet</span>`);
      });
    });
  };
  renderFocus();

  /* ---------- Recent alerts ---------- */
  const latest = D.alerts.slice().sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 3);
  $("#alertList").innerHTML = latest.map((a) => `
    <li class="alert-item">
      <span class="alert-icon ${a.type}">${stroke(ICON[a.type])}</span>
      <div class="alert-body">
        <div class="alert-text">${esc(a.text)}</div>
        <div class="muted small">${ago(a.at)}</div>
      </div>
    </li>`).join("");

  /* ---------- Market pulse ---------- */
  const themes = D.themes
    .map((t) => ({ ...t, growth: (t.daily[2] - t.daily[0]) / t.daily[0], total: t.daily.reduce((s, v) => s + v, 0) }))
    .sort((a, b) => b.growth - a.growth)
    .slice(0, 4);
  $("#pulseList").innerHTML = themes.map((t, i) => {
    const max = Math.max(...t.daily);
    const leader = byId.get(t.leaderId);
    return `<li class="pulse-item">
      <span class="pulse-rank">${i + 1}</span>
      <div class="pulse-main">
        <div class="pulse-top"><span class="pulse-name">${t.name}</span><span class="delta up">${tri(true)} ${pct(t.growth, 0)}</span></div>
        <div class="muted small">${t.releases} new items · +${compact(t.total)} favorites in 3 days</div>
        <div class="muted small">Leader: ${esc(leader ? leader.name : "—")}</div>
      </div>
      <div class="pulse-bars" data-i="${i}" aria-label="New favorites per day, last 3 days">
        ${t.daily.map((v) => `<span style="height:${Math.max(12, (v / max) * 100)}%"></span>`).join("")}
      </div>
    </li>`;
  }).join("");
  $$(".pulse-bars").forEach((el) => {
    const t = themes[+el.dataset.i];
    const labels = ["2 days ago", "Yesterday", "Today"];
    bindTip(el, `<b>${t.name}</b>${t.daily.map((v, k) => `${labels[k]} +${int(v)}`).join("<br>")}`);
  });

  /* ---------- Search over this week's new releases ---------- */
  const search = $("#search"), popup = $("#searchPopup"), box = search.parentElement;
  let hits = [], active = -1;
  const renderSearch = () => {
    const q = search.value.trim().toLowerCase();
    box.classList.toggle("has-value", !!search.value);
    if (!q) { popup.classList.remove("open"); return; }
    hits = ranked.filter((g) => (g.name + " " + g.creator + " " + g.category).toLowerCase().includes(q)).slice(0, 8);
    active = hits.length ? 0 : -1;
    popup.innerHTML = hits.length
      ? hits.map((g, i) => `<a class="search-option${i === active ? " active" : ""}" role="option" href="#">
          ${icon(g, "gicon sm")}<span><span class="opt-title">${esc(g.name)}</span><br><span class="opt-sub">${g.category} · ${g.price} R$ · ${int(g.favorites)} favorites · start index ${times(g.index)}</span></span></a>`).join("")
      : `<div class="search-empty">No matching items</div>`;
    popup.classList.add("open");
  };
  const setActive = (i) => {
    const opts = popup.querySelectorAll(".search-option");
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
    else if (e.key === "Escape") { popup.classList.remove("open"); search.blur(); }
  });
  $("#searchClear").addEventListener("click", () => { search.value = ""; renderSearch(); search.focus(); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) popup.classList.remove("open"); });

  let resizeTimer;
  addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(renderCurve, 120); });

  /* ---------- Theme toggle ---------- */
  const themeBtn = $("#themeBtn");
  const paintThemeBtn = () => {
    const dark = root.classList.contains("dark");
    themeBtn.innerHTML = svg(dark ? "sun" : "moon");
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  };
  themeBtn.addEventListener("click", () => {
    const toDark = !root.classList.contains("dark");
    root.classList.toggle("dark", toDark);
    root.classList.toggle("light", !toDark);
    try { localStorage.setItem("mui-mode", toDark ? "dark" : "light"); } catch {}
    paintThemeBtn();
  });
  paintThemeBtn();

  /* ---------- Sidebar collapse (desktop) / drawer (mobile) ---------- */
  const collapseBtn = $("#collapseBtn");
  const paintCollapse = () => {
    collapseBtn.querySelector(".nav-text").textContent = root.classList.contains("sidebar-collapsed") ? "Expand sidebar" : "Collapse sidebar";
  };
  collapseBtn.addEventListener("click", () => {
    const c = root.classList.toggle("sidebar-collapsed");
    try { localStorage.setItem("sidebarCollapsed", String(c)); } catch {}
    paintCollapse();
  });
  paintCollapse();

  const sidebar = $("#sidebar"), backdrop = $("#backdrop");
  const setDrawer = (open) => { sidebar.classList.toggle("open", open); backdrop.classList.toggle("open", open); };
  $("#menuBtn").addEventListener("click", () => setDrawer(true));
  backdrop.addEventListener("click", () => setDrawer(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });
})();
