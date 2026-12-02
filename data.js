// Sample data for the Roblox UGC new-item dashboard. All item names, creators and numbers are fictional.
window.DATA = (() => {
  // "Now" for the sample data set. Relative times in alerts are computed against this.
  const now = new Date("2026-12-02T10:00:00+08:00");

  // Per category:
  //  base  – typical (median) new item: favorites after d days ≈ base × d^0.9
  //  price – median price of new items in the category, in Robux
  const categories = {
    "Hats": { base: 700, price: 60 },
    "Hair": { base: 900, price: 55 },
    "Face": { base: 500, price: 40 },
    "Neck": { base: 350, price: 30 },
    "Shoulder": { base: 300, price: 55 },
    "Back": { base: 450, price: 50 },
    "Waist": { base: 250, price: 40 },
    "Shirts": { base: 400, price: 5 },
    "Pants": { base: 300, price: 5 },
    "Bundles": { base: 1200, price: 200 },
  };
  const typicalFavorites = (category, days) => Math.round(categories[category].base * Math.pow(days, 0.9));

  // Market-wide totals for UGC items listed in the last 7 days vs. the 7 days before.
  const market = {
    releases: { cur: 9860, prev: 9120 },
    favorites: { cur: 18400000, prev: 16200000 },
    sales: { cur: 3120000, prev: 2890000 }, // estimated
    beatShare: { cur: 0.174, prev: 0.161 }, // share of new items with start index > 1
  };

  // id, name, creator, category, days listed, favorites, estimated sales, price (R$)
  const raw = [
    [101, "Strawberry Bunny Hood", "MochiMade", "Hats", 6, 48200, 9600, 75],
    [102, "Messy Wolf Cut (Black)", "HairByKai", "Hair", 4, 27400, 6100, 60],
    [103, "Y2K Star Shades", "GlitterBlox", "Face", 5, 15800, 4200, 45],
    [104, "Mini Frog Backpack", "Pondering Co.", "Back", 3, 8600, 1900, 50],
    [105, "Cyber Ronin Set", "NeonForge", "Bundles", 7, 38500, 3100, 250],
    [106, "Goth Lace Choker", "VelvetVoid", "Neck", 2, 3100, 820, 30],
    [107, "Angel Wing Shoulder Pals", "Halo Studio", "Shoulder", 6, 6900, 1500, 65],
    [108, "Cozy Oversized Hoodie", "ThreadLab", "Shirts", 4, 5400, 2600, 5],
    [109, "Pastel Pigtails", "HairByKai", "Hair", 5, 10900, 2300, 55],
    [110, "Witch Hat Deluxe", "Spellbound", "Hats", 3, 4800, 700, 80],
    [111, "Heart Blush", "GlitterBlox", "Face", 7, 6400, 1800, 25],
    [112, "Mecha Wings", "NeonForge", "Back", 2, 1700, 260, 90],
    [113, "Baggy Cargo Pants", "ThreadLab", "Pants", 6, 2700, 1400, 5],
    [114, "Tiny Gold Crown", "Royal Thread", "Hats", 1, 820, 110, 70],
    [115, "Samurai Pack", "Bushido Works", "Bundles", 5, 4600, 380, 180],
    [116, "Cat Tail Belt", "Purrfect", "Waist", 6, 1100, 240, 40],
  ];

  const items = raw.map(([id, name, creator, category, days, favorites, sales, price]) => {
    const typical = typicalFavorites(category, days);
    return { id, name, creator, category, days, favorites, sales, price, typical, index: favorites / typical };
  });

  // Cumulative favorites by day since listing (day 1 … days listed), for curve charts.
  const curves = {
    101: [3200, 8900, 16800, 26500, 37100, 48200],
  };

  // Typical share of favorites that turn into purchases (estimated sales ÷ favorites) for a new item.
  const typicalConversion = 0.12;

  const alerts = [
    { type: "spike", itemId: 101, text: "Strawberry Bunny Hood gained 11,100 favorites in 24 hours, 21× a typical new hat over the same period", at: "2026-12-02T08:40:00+08:00" },
    { type: "rank", itemId: 103, text: "Y2K Star Shades entered the top 3 Strongest starts", at: "2026-12-02T06:15:00+08:00" },
    { type: "milestone", itemId: 105, text: "Cyber Ronin Set passed an estimated 3,000 sales", at: "2026-12-01T21:30:00+08:00" },
    { type: "drop", itemId: 115, text: "Samurai Pack dropped its price to 180 R$, but favorites are still growing slower than a typical bundle", at: "2026-12-01T15:05:00+08:00" },
  ];

  // Themes over the last 3 days: new items in the theme and daily new favorites (oldest → newest).
  const themes = [
    { name: "Cute animal hoods", releases: 412, daily: [182000, 236000, 301000], leaderId: 101 },
    { name: "Messy short hair", releases: 655, daily: [210000, 251000, 290000], leaderId: 102 },
    { name: "Y2K accessories", releases: 298, daily: [96000, 112000, 128000], leaderId: 103 },
    { name: "Mini backpacks", releases: 241, daily: [61000, 66000, 73000], leaderId: 104 },
    { name: "Cyber mecha", releases: 187, daily: [88000, 90500, 93800], leaderId: 105 },
    { name: "Gothic lace", releases: 220, daily: [54000, 53200, 55100], leaderId: 106 },
  ];

  return { now, categories, typicalFavorites, market, items, curves, typicalConversion, alerts, themes };
})();
