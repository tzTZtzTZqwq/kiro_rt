"""Build data.js for the dashboard from the RoScout demo pack (real Roblox launch data).

Every number written here comes from the pack, or is computed from it:
  * favorites, checkpoints and curves are the pack's readings;
  * typical favorites are backed out of vs_typical (vs = exp(log1p(f) - log1p(typical)));
  * alerts are events found in the readings (milestones crossed, first-day results, stalls).
Groupings (themes, which creators are followed / yours) are arbitrary demo choices.
"""
import json, datetime as dt, statistics as st, sys

# Usage: python3 tools/build_demo_data.py <demo/items.json> [src/data/demo-data.js]
# Copy the pack's images/ folder to assets/images/ alongside.
SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else "src/data/demo-data.js"
IMAGE_DIR = "assets/images/"

pack = json.load(open(SRC))
raw = pack["items"]
P = lambda s: dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
ISO = lambda t: t.strftime("%Y-%m-%dT%H:%M:%SZ")

# Snapshot: the latest whole hour that every item has a reading at or after.
NOW = min(P(x["released_at"]) + dt.timedelta(hours=x["curve"][-1][0]) for x in raw).replace(minute=0, second=0, microsecond=0)

CAT = {"background": "Backgrounds", "hair": "Hair", "hat": "Hats"}

def typical(cat, h):
    vals = [(x["favorites"][h] + 1) / x["vs_typical"][h] - 1
            for x in raw if x["category"] == cat and x["vs_typical"].get(h) and x["favorites"].get(h) is not None]
    return round(st.median(vals), 3)

categories = {}
for key, label in CAT.items():
    prices = [x["price_robux"] for x in raw if x["category"] == key]
    categories[label] = {
        "key": key,
        "typical": {h: typical(key, f"{h}h") for h in (6, 12, 24)},
        "medianPrice": st.median(prices),
        "count": len(prices),
    }

def clean(s):
    return " ".join(s.split())

items = []
for x in raw:
    rel = P(x["released_at"])
    age = (NOW - rel).total_seconds() / 3600
    curve = [[round(h, 2), f] for h, f in x["curve"] if h <= age]
    items.append({
        "id": x["platform_id"],
        "name": clean(x["name"]),
        "creator": clean(x["creator"]["name"]),
        "creatorId": x["creator"]["platform_id"],
        "creatorType": x["creator"]["type"].lower(),
        "category": CAT[x["category"]],
        "price": x["price_robux"],
        "released": ISO(rel),
        "outcome": x["outcome_7d"],
        "checkpoints": {h: {"favorites": x["favorites"].get(f"{h}h"), "vs": x["vs_typical"].get(f"{h}h")} for h in (6, 12, 24)},
        "curve": curve,
        "url": x["catalog_url"],
        "image": IMAGE_DIR + x["image"].split("/")[-1],
    })
byId = {i["id"]: i for i in items}

def fav_at(it, h):
    v = 0
    for t, f in it["curve"]:
        if t <= h: v = f
        else: break
    return v

# ---- Demo groupings (arbitrary, as agreed) ----
FOLLOWED = ["super kewl group wow", "Redd Head Studio", "KYEIZENN STUDIO", "AW SALON", "Tim Prime"]
OWNED = ["#Letkiu", "꩜ .ᐟGʀᴀᴘᴇ sᴛᴏʀᴇ"]
creators = []
seen = set()
for it in items:
    if it["creator"] in seen: continue
    seen.add(it["creator"])
    creators.append({"type": it["creatorType"], "robloxId": it["creatorId"], "name": it["creator"],
                     "followed": it["creator"] in FOLLOWED, "owned": it["creator"] in OWNED})
for n in FOLLOWED + OWNED:
    assert n in seen, n

THEMES = [
    ("Winter & Christmas", [88894631111032, 129241811550718, 129576408113883, 84043338265591, 71836858533275, 136290112955956]),
    ("Black emo hair", [78034444539703, 97261993332760, 106703895968659, 99352019320501, 77756298070904]),
    ("Anime & vocaloid", [72071841589326, 105206465827870, 102639280759474, 131692946126195, 128212658797965, 95254806073689]),
    ("Crowns & horns", [107594056617854, 77897897591782, 115459819880181, 116569371711221]),
    ("Night skies", [90532557495253, 139694004244849]),
    ("Pigtails & ponytails", [114689831751202, 98816842293313, 101943689606581]),
    ("Football & music", [120556941180803, 74489075911202, 120559583521483]),
    ("Caps & berets", [133181824525685, 78483172596900, 140494586471918, 83126434781915, 125050904656737]),
]
ids = sum((t[1] for t in THEMES), [])
assert sorted(ids) == sorted(byId) and len(ids) == len(set(ids))
themes = [{"name": n, "itemIds": i} for n, i in THEMES]

# ---- Alerts: events that actually happened in the readings ----
alerts = []
def add(kind, it, when, text):
    if when <= NOW:
        alerts.append({"type": kind, "itemId": it["id"], "at": ISO(when), "text": text})
singular = {"Backgrounds": "background", "Hair": "hair item", "Hats": "hat"}
for it in items:
    rel = P(it["released"])
    add("new", it, rel, f'{it["creator"]} put {it["name"]} on sale ({it["category"]}, {it["price"]} R$)')
    cp = it["checkpoints"][24]
    if cp["vs"] and cp["vs"] >= 5:
        add("spike", it, rel + dt.timedelta(hours=24),
            f'{it["name"]} reached {cp["favorites"]:,} favorites in its first 24 hours, {cp["vs"]:g}× a typical new {singular[it["category"]]}')
    crossed = [m for m in (10, 50, 100, 250, 500, 1000) if it["curve"] and it["curve"][-1][1] >= m]
    if crossed:
        m = crossed[-1]
        h = next(t for t, f in it["curve"] if f >= m)
        add("milestone", it, rel + dt.timedelta(hours=h), f'{it["name"]} passed {m:,} favorites')
    # Stall: the item had been gaining, then nothing for 48+ hours.
    gains = [(t, f) for (t, f), (_, pf) in zip(it["curve"][1:], it["curve"][:-1]) if f > pf]
    if gains and it["curve"][-1][1] >= 10:
        last_t = gains[-1][0]
        age = (NOW - rel).total_seconds() / 3600
        if age - last_t >= 48:
            add("drop", it, rel + dt.timedelta(hours=last_t + 48), f'{it["name"]} has had no new favorites for 2 days (still at {fav_at(it, age):,})')
alerts.sort(key=lambda a: a["at"], reverse=True)
for i, a in enumerate(alerts):
    a["id"] = f"a{i + 1}"
    a["read"] = P(a["at"]) < NOW - dt.timedelta(hours=24)

data = {
    "source": {"file": pack["meta"]["source"], "releasedBetween": pack["meta"]["released_between"],
               "note": pack["meta"]["note"], "selection": pack["meta"]["selection"],
               "vsTypical": "vs_typical: " + pack["meta"]["vs_typical"] + "."},
    "now": ISO(NOW),
    "categories": categories,
    "creators": creators,
    "items": items,
    "themes": themes,
    "alerts": alerts,
}
with open(OUT, "w") as f:
    f.write("// Real Roblox UGC launch data from the RoScout demo pack (" + pack["meta"]["source"] + ").\n")
    f.write("// Generated by build_demo_data.py. Items and images belong to their creators.\n")
    f.write("// Themes, followed creators and \"your\" creators are arbitrary demo groupings.\n")
    f.write('/** @type {import("../types").DemoData} */\n')
    f.write("export default " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
print("now", ISO(NOW), "items", len(items), "creators", len(creators), "alerts", len(alerts))
for k, v in categories.items(): print(k, v)
