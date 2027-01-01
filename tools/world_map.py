#!/usr/bin/env python3
"""Draw tools/data/world-zones.png: which land keeps the same time as which city of tools/world_zones.json.

It also writes test/data/world-offsets.json: the real offsets of the cities, which the tests compare with the face.

Needed only when the cities or the borders of time zones change; `npm run assets` uses the finished picture.

    pip install tzdata timezonefinder shapely pillow
    python tools/world_map.py <folder with ne_50m_admin_0_countries.geojson and ne_50m_admin_1_states_provinces.geojson>

The shapes are countries, and states of the large ones, from Natural Earth (public domain, naturalearthdata.com). The
pixel value is the number of the group (see zone_groups() in generate_assets.py) + 1, 0 = sea, 255 = land whose time none
of the cities keeps. Cities are in one group when their clocks agree on every day of the next four years. A country or
state with two times (e.g. Texas) gets the time of its middle: at 1.3 px per degree the rest would not be seen.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timedelta, timezone
from functools import cache
from pathlib import Path
from zoneinfo import ZoneInfo, reset_tzpath

from generate_assets import L, zone_groups
from PIL import Image, ImageDraw
from shapely.geometry import Point, shape
from timezonefinder import TimezoneFinder
from tzdata import IANA_VERSION

ROOT = Path(__file__).resolve().parent.parent
K = 3  # pixels of the picture per pixel of the watch
DAYS = [datetime(2027, 1, 1, 12, tzinfo=timezone.utc) + timedelta(days=i) for i in range(4 * 365)]


@cache
def clock(tz: str) -> tuple[int, ...]:
    return tuple(int(d.astimezone(ZoneInfo(tz)).utcoffset().total_seconds() // 60) for d in DAYS)


def changes(tz: str) -> list[list[int]]:
    """Every change of the offset from 2027 to 2036: [UTC ms, minutes], the first one = 1 January 2027 (for the tests)."""
    zone, t, end, out = ZoneInfo(tz), datetime(2027, 1, 1, tzinfo=timezone.utc), datetime(2037, 1, 1, tzinfo=timezone.utc), []
    while t < end:
        off = int(t.astimezone(zone).utcoffset().total_seconds() // 60)
        if not out or out[-1][1] != off:
            out.append([int(t.timestamp()) * 1000, off])
        t += timedelta(minutes=30)  # Newfoundland changes at half past
    return out


def main(folder: Path) -> None:
    reset_tzpath([])  # the tzdata package, not the (maybe older) database of the computer
    m = L["world"]
    px = m["w"] / 360
    zones = json.loads((ROOT / "tools" / "world_zones.json").read_text())
    facts = ROOT / "test" / "data" / "world-offsets.json"
    facts.parent.mkdir(exist_ok=True)
    facts.write_text(json.dumps({"tzdb": IANA_VERSION, "zones": {z["id"]: changes(z["tz"]) for z in zones}}) + "\n")
    groups = {clock(z["tz"]): g for z, g in zip(zones, zone_groups(zones))}
    states = json.loads((folder / "ne_50m_admin_1_states_provinces.geojson").read_text())["features"]
    split = {f["properties"]["adm0_a3"] for f in states}
    countries = json.loads((folder / "ne_50m_admin_0_countries.geojson").read_text())["features"]
    im = Image.new("L", (m["w"] * K, m["h"] * K), 0)
    d = ImageDraw.Draw(im)
    finder, unknown = TimezoneFinder(), {}
    for f in [f for f in countries if f["properties"]["ADM0_A3"] not in split] + states:
        whole = shape(f["geometry"])
        for part in getattr(whole, "geoms", [whole]):
            # the middle, or where that is a bay on the finer map of time zones, some other point inside
            x0, y0, x1, y1 = part.bounds
            grid = [Point(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * j / 8) for i in range(1, 8) for j in range(1, 8)]
            names = (finder.timezone_at(lng=p.x, lat=p.y) or "" for p in [part.representative_point(), *filter(part.contains, grid)])
            tz = next((n for n in names if n and not n.startswith("Etc")), "")
            group = groups.get(clock(tz)) if tz else None
            if group is None:
                unknown[tz] = unknown.get(tz, 0) + part.area
            xy = [((x + 180) * px * K, (m["lat0"] - y) * px * K) for x, y, *_ in part.exterior.coords]
            d.polygon(xy, fill=255 if group is None else group + 1)
    out = ROOT / "tools" / "data" / "world-zones.png"
    out.parent.mkdir(exist_ok=True)
    im.save(out, optimize=True)
    print(f"{out.relative_to(ROOT)}: {len(set(groups.values()))} groups")
    print("land without a city:", {k: round(v, 1) for k, v in sorted(unknown.items(), key=lambda kv: -kv[1])[:20]})


if __name__ == "__main__":
    main(Path(sys.argv[1]))
