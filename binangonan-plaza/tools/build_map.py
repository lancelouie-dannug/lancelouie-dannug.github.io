"""Turn an OpenStreetMap API download into map-data.json.

    curl -o osm-download.json "https://api.openstreetmap.org/api/0.6/map.json?bbox=121.1908,14.4626,121.1954,14.4670"
    python3 binangonan-plaza/tools/build_map.py osm-download.json

Output coordinates are metres from ORIGIN: x = east, z = south (three.js ground plane).
"""
import json
import math
import sys
from pathlib import Path

ORIGIN = (14.4648, 121.1931)
RADIUS = 220
CHURCH = 274709411
# Vertices of the church outline at the west and east ends of its front (south) wall.
FRONT = (5, 0)
AREAS = {458980520: "plaza", 498603563: "churchyard", 274709404: "campus"}
COURTS = {274709426, 458980677}
# Some businesses are mapped as an outline with no "building" tag.
BUSINESS = {"bank", "bar", "cafe", "fast_food", "pharmacy", "restaurant"}

download = json.loads(Path(sys.argv[1]).read_text())
nodes = {e["id"]: e for e in download["elements"] if e["type"] == "node"}
ways = {e["id"]: e for e in download["elements"] if e["type"] == "way"}


def points(way):
    out = []
    for i in way["nodes"]:
        n = nodes[i]
        x = (n["lon"] - ORIGIN[1]) * 111320 * math.cos(math.radians(ORIGIN[0]))
        z = -(n["lat"] - ORIGIN[0]) * 110574
        out.append([round(x, 1), round(z, 1)])
    return out


def near(pts):
    return any(math.hypot(x, z) < RADIUS for x, z in pts)


data = {
    "attribution": "Map data (c) OpenStreetMap contributors, ODbL 1.0: https://www.openstreetmap.org/copyright",
    "buildings": [], "roofs": [], "courts": [], "roads": [], "areas": [], "places": [],
}
for wid, way in ways.items():
    tags = way.get("tags", {})
    pts = points(way)
    if not near(pts) or wid == CHURCH:
        continue
    item = {"pts": pts}
    if "name" in tags:
        item["name"] = tags["name"]
    if wid in AREAS:
        data["areas"].append({**item, "kind": AREAS[wid]})
    elif wid in COURTS:
        data["courts"].append(item)
    elif tags.get("building") == "roof":
        data["roofs"].append(item)
    elif "building" in tags or (
        way["nodes"][0] == way["nodes"][-1] and ("shop" in tags or tags.get("amenity") in BUSINESS)
    ):
        if "building:levels" in tags:
            item["levels"] = float(tags["building:levels"])
        if tags.get("building") in ("school", "retail"):
            item["kind"] = tags["building"]
        elif tags.get("amenity") == "school":
            item["kind"] = "school"
        data["buildings"].append(item)
    elif "highway" in tags:
        data["roads"].append({**item, "kind": tags["highway"]})

# Named shops and services mapped as single points, for signs.
for n in nodes.values():
    tags = n.get("tags", {})
    if "name" in tags and ("shop" in tags or tags.get("amenity") in BUSINESS):
        pt = points({"nodes": [n["id"]]})
        if near(pt):
            data["places"].append({"name": tags["name"], "pt": pt[0]})

outline = points(ways[CHURCH])[:-1]
(ax, az), (bx, bz) = outline[FRONT[0]], outline[FRONT[1]]
cx, cz = (ax + bx) / 2, (az + bz) / 2
angle = -math.atan2(bz - az, bx - ax)  # three.js rotation.y
cos, sin = math.cos(angle), math.sin(angle)
data["church"] = {
    "position": [round(cx, 2), round(cz, 2)],
    "rotationY": round(angle, 4),
    "frontWidth": round(math.hypot(bx - ax, bz - az), 1),
    "outline": outline,
    # The same outline in the church's own frame: front wall on z = 0, nave toward -z.
    "local": [
        [round((x - cx) * cos - (z - cz) * sin, 1), round((x - cx) * sin + (z - cz) * cos, 1)]
        for x, z in outline
    ],
}

out = Path(__file__).resolve().parent.parent / "map-data.json"
out.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False) + "\n")
print({k: len(v) for k, v in data.items() if isinstance(v, list)})
print({k: v for k, v in data["church"].items() if k != "outline"})
