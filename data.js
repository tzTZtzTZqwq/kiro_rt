// Sample data for the Roblox UGC dashboard. All item names, creators, IDs and numbers are fictional.
window.DATA = (() => {
  // "Now" for the sample data set. Ages and relative times are computed against this.
  const now = new Date("2026-12-02T10:00:00+08:00");

  // Per category:
  //  base  – typical (median) new item: favorites after h hours ≈ base × (h / 24)^0.9
  //  price – median price of new items in the category, in Robux
  //  daily – typical favorites per day for an established (30+ day old) item that is still gaining
  const categories = {
    Hats: { base: 700, price: 60, daily: 1200 },
    Hair: { base: 900, price: 55, daily: 1500 },
    Face: { base: 500, price: 40, daily: 800 },
    Neck: { base: 350, price: 30, daily: 400 },
    Shoulder: { base: 300, price: 55, daily: 500 },
    Back: { base: 450, price: 50, daily: 900 },
    Waist: { base: 250, price: 40, daily: 350 },
    Shirts: { base: 400, price: 5, daily: 700 },
    Pants: { base: 300, price: 5, daily: 500 },
    Bundles: { base: 1200, price: 200, daily: 1800 },
  };

  // Public Roblox creators known to the sample directory.
  // followed: followed at start · owned: verified as yours at start
  const creators = [
    { type: "group", robloxId: 33412870, name: "MochiMade", followed: true },
    { type: "user", robloxId: 1849230561, name: "HairByKai", followed: true },
    { type: "group", robloxId: 17765402, name: "GlitterBlox", followed: true },
    { type: "group", robloxId: 9981234, name: "NeonForge", followed: true },
    { type: "group", robloxId: 52209118, name: "Pondering Co." },
    { type: "user", robloxId: 2650033187, name: "VelvetVoid" },
    { type: "group", robloxId: 41120987, name: "Halo Studio" },
    { type: "group", robloxId: 30111456, name: "ThreadLab" },
    { type: "group", robloxId: 12873345, name: "Spellbound" },
    { type: "group", robloxId: 15550872, name: "Royal Thread" },
    { type: "group", robloxId: 28800113, name: "Bushido Works" },
    { type: "user", robloxId: 3301184420, name: "Purrfect" },
    { type: "user", robloxId: 1122334455, name: "LunaStitch" },
    { type: "group", robloxId: 77001234, name: "Starfall Wear" },
    { type: "group", robloxId: 34567012, name: "PixelPetal Studio", owned: true },
  ];

  // Market-wide totals for UGC items put on sale in the last 7 days vs. the 7 days before.
  const market = {
    releases: { cur: 9860, prev: 9120 },
    favorites: { cur: 18400000, prev: 16200000 },
    sales: { cur: 3120000, prev: 2890000 }, // estimated
    beatShare: { cur: 0.174, prev: 0.161 }, // share of new items with start index > 1
  };

  // New items (on sale for 7 days or less).
  // id, name, creator, category, hours on sale, favorites, estimated sales, price (R$)
  const newItems = [
    [101, "Strawberry Bunny Hood", "MochiMade", "Hats", 144, 48200, 9600, 75],
    [102, "Messy Wolf Cut (Black)", "HairByKai", "Hair", 96, 27400, 6100, 60],
    [103, "Y2K Star Shades", "GlitterBlox", "Face", 120, 15800, 4200, 45],
    [104, "Mini Frog Backpack", "Pondering Co.", "Back", 72, 8600, 1900, 50],
    [105, "Cyber Ronin Set", "NeonForge", "Bundles", 168, 38500, 3100, 250],
    [106, "Goth Lace Choker", "VelvetVoid", "Neck", 48, 3100, 820, 30],
    [107, "Angel Wing Shoulder Pals", "Halo Studio", "Shoulder", 144, 6900, 1500, 65],
    [108, "Cozy Oversized Hoodie", "ThreadLab", "Shirts", 96, 5400, 2600, 5],
    [109, "Pastel Pigtails", "HairByKai", "Hair", 120, 10900, 2300, 55],
    [110, "Witch Hat Deluxe", "Spellbound", "Hats", 72, 4800, 700, 80],
    [111, "Heart Blush", "GlitterBlox", "Face", 168, 6400, 1800, 25],
    [112, "Mecha Wings", "NeonForge", "Back", 48, 1700, 260, 90],
    [113, "Baggy Cargo Pants", "ThreadLab", "Pants", 144, 2700, 1400, 5],
    [114, "Tiny Gold Crown", "Royal Thread", "Hats", 24, 820, 110, 70],
    [115, "Samurai Pack", "Bushido Works", "Bundles", 120, 4600, 380, 180],
    [116, "Cat Tail Belt", "Purrfect", "Waist", 144, 1100, 240, 40],
    [117, "Petal Fairy Wings", "PixelPetal Studio", "Back", 50, 2900, 520, 60],
    [118, "Sakura Bob", "PixelPetal Studio", "Hair", 5, 640, 90, 50],
    [119, "Bloom Crown", "PixelPetal Studio", "Hats", 92, 3300, 600, 70],
    [120, "Moonlit Knit Sweater", "LunaStitch", "Shirts", 30, 1800, 900, 5],
    [121, "Comet Trail Aura", "Starfall Wear", "Back", 11, 1250, 140, 85],
    [122, "Neon Visor", "NeonForge", "Face", 20, 2100, 380, 45],
  ];

  // Older items that still show up among the 24h gainers.
  // id, name, creator, category, days on sale, favorites, favorites gained in the last 24h, estimated sales, price (R$)
  const establishedItems = [
    [201, "Classic Cat Ears", "MochiMade", "Hats", 410, 1250000, 9800, 210000, 40],
    [202, "Fluffy Side Part", "HairByKai", "Hair", 220, 640000, 7400, 118000, 55],
    [203, "Valkyrie Wings", "Halo Studio", "Back", 690, 2100000, 6900, 260000, 120],
    [204, "Chrome Battle Visor", "NeonForge", "Face", 95, 310000, 5200, 51000, 60],
    [205, "Y2K Butterfly Clips", "GlitterBlox", "Hair", 150, 480000, 4100, 97000, 35],
    [206, "Oversized Denim Jacket", "ThreadLab", "Shirts", 330, 820000, 3600, 240000, 5],
    [207, "Bear Ear Beanie", "LunaStitch", "Hats", 40, 96000, 1450, 18000, 45],
    [208, "Shaggy Mullet", "HairByKai", "Hair", 60, 154000, 1380, 31000, 55],
    [209, "Wolf Cut (Silver)", "Starfall Wear", "Hair", 25, 61000, 1240, 12500, 60],
    [210, "Chunky Star Choker", "GlitterBlox", "Neck", 80, 72000, 980, 15000, 30],
    [211, "Bunny Buns", "Purrfect", "Hair", 45, 88000, 1310, 17000, 50],
    [212, "Twin Tails (Pink)", "LunaStitch", "Hair", 120, 205000, 1120, 44000, 55],
    [213, "Velvet Royal Cape", "Royal Thread", "Back", 70, 54000, 760, 8200, 90],
    [214, "Dino Backpack", "Pondering Co.", "Back", 150, 310000, 1420, 52000, 45],
    [215, "Bear Plush Backpack", "MochiMade", "Back", 35, 47000, 1180, 9100, 55],
    [216, "Strawberry Mini Bag", "Purrfect", "Back", 20, 26000, 870, 5200, 40],
  ];

  // Cumulative favorites at the end of each full day on sale, where we have exact numbers.
  const curves = {
    101: [3200, 8900, 16800, 26500, 37100, 48200],
  };
  // Shape of the favorites curve between known points: >1 means growth is speeding up, <1 slowing down.
  const curveShape = { 109: 0.8, 119: 0.75 };

  // Typical share of favorites that turn into purchases (estimated sales ÷ favorites) for a new item.
  const typicalConversion = 0.12;

  // Alerts. Who an alert is for comes from the item: items by your verified creators are "My items",
  // everything else is shown because you follow the creator or the item.
  const alerts = [
    { id: "a1", type: "spike", itemId: 101, at: "2026-12-02T08:40:00+08:00", read: false,
      text: "Strawberry Bunny Hood gained 11,100 favorites in 24 hours, 21× a typical new hat over the same period" },
    { id: "a2", type: "spike", itemId: 118, at: "2026-12-02T09:30:00+08:00", read: false,
      text: "Sakura Bob reached 640 favorites in its first 5 hours, 2.9× a typical new hair item" },
    { id: "a3", type: "rank", itemId: 103, at: "2026-12-02T06:15:00+08:00", read: false,
      text: "Y2K Star Shades entered the top 3 Strongest starts" },
    { id: "a4", type: "new", itemId: 122, at: "2026-12-01T14:00:00+08:00", read: false,
      text: "NeonForge put Neon Visor on sale (Face, 45 R$)" },
    { id: "a5", type: "milestone", itemId: 105, at: "2026-12-01T21:30:00+08:00", read: true,
      text: "Cyber Ronin Set passed an estimated 3,000 sales" },
    { id: "a6", type: "milestone", itemId: 117, at: "2026-12-01T19:10:00+08:00", read: false,
      text: "Petal Fairy Wings passed 2,500 favorites, 3.3× a typical new back accessory" },
    { id: "a7", type: "drop", itemId: 119, at: "2026-12-01T11:00:00+08:00", read: true,
      text: "Bloom Crown gained fewer favorites than the day before for the second day in a row" },
    { id: "a8", type: "drop", itemId: 109, at: "2026-12-01T09:20:00+08:00", read: true,
      text: "Pastel Pigtails is gaining favorites more slowly each day since its first day" },
    { id: "a9", type: "new", itemId: 102, at: "2026-11-28T10:00:00+08:00", read: true,
      text: "HairByKai put Messy Wolf Cut (Black) on sale (Hair, 60 R$)" },
    { id: "a10", type: "new", itemId: 118, at: "2026-12-02T05:00:00+08:00", read: true,
      text: "Sakura Bob is on sale. Its first performance check is at 6 hours." },
  ];

  // Themes.
  //  daily    – new favorites per day on new items in the theme, last 3 days (oldest → newest)
  //  releases – new items in the theme over the last 3 days
  //  week     – [previous 7 days, last 7 days] for new listings and favorites on new items
  const themes = [
    { name: "Cute animal hoods", itemIds: [101, 116, 201, 207], releases: 412, daily: [182000, 236000, 301000],
      week: { releases: [700, 860], favorites: [1210000, 1860000] } },
    { name: "Messy short hair", itemIds: [102, 202, 208, 209], releases: 655, daily: [210000, 251000, 290000],
      week: { releases: [1180, 1420], favorites: [1520000, 1790000] } },
    { name: "Y2K accessories", itemIds: [103, 111, 205, 210], releases: 298, daily: [96000, 112000, 128000],
      week: { releases: [540, 610], favorites: [640000, 812000] } },
    { name: "Angelic wings", itemIds: [107, 117, 121, 203], releases: 264, daily: [70500, 79000, 91200],
      week: { releases: [460, 480], favorites: [455000, 566000] } },
    { name: "Kawaii hairstyles", itemIds: [109, 118, 211, 212], releases: 310, daily: [64000, 73500, 80100],
      week: { releases: [500, 515], favorites: [402000, 470000] } },
    { name: "Royal & regal", itemIds: [114, 119, 110, 213], releases: 150, daily: [30500, 33800, 36900],
      week: { releases: [260, 250], favorites: [205000, 232000] } },
    { name: "Mini backpacks", itemIds: [104, 214, 215, 216], releases: 241, daily: [61000, 66000, 73000],
      week: { releases: [420, 470], favorites: [390000, 446000] } },
    { name: "Cyber mecha", itemIds: [105, 112, 122, 204], releases: 187, daily: [88000, 90500, 93800],
      week: { releases: [300, 390], favorites: [560000, 602000] } },
    { name: "Cozy streetwear", itemIds: [108, 113, 120, 206], releases: 980, daily: [150000, 149000, 157000],
      week: { releases: [1650, 1820], favorites: [980000, 1030000] } },
    { name: "Gothic lace", itemIds: [106], releases: 220, daily: [54000, 53200, 55100],
      week: { releases: [380, 400], favorites: [350000, 338000] } },
    { name: "Warrior sets", itemIds: [115], releases: 90, daily: [21000, 20100, 19800],
      week: { releases: [150, 170], favorites: [140000, 131000] } },
  ];

  return { now, categories, creators, market, newItems, establishedItems, curves, curveShape, typicalConversion, alerts, themes };
})();
