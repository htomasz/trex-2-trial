#!/usr/bin/env python3
"""Render previews of the real watch face (not mockups).

Runs the face in the Node simulator (tools/sim/simulate.mjs), then draws every
recorded widget from the actual PNG assets with sample sensor values.

Writes:
  faces/<variant>/assets/trex2/icon.png   306x306 store/preview icon
  docs/images/<variant>-day.png           full face
  docs/images/<variant>-night.png         night mode (time + date only)
  docs/images/<variant>-zones.png         tap zones overlay
  docs/images/diagnostics.png             the diagnostics screen (TEREN page -> diag.)
  docs/images/terrain*.png                the TEREN page (tap on the moon phase): colour, mono, night
  docs/images/sky*.png                   the NIEBO page (the sun under the moon): colour, mono, night
  docs/images/world*.png                 the world time page (the globe on NIEBO): colour, mono, night, New York
  docs/images/city*.png                  the main face with the time of the chosen city next to the date
  docs/images/flashlight.png             the flashlight (TEREN page -> latarka): white screen
  docs/images/base*.png                  the BAZA page (the house right of the compass)
  docs/images/overview.png                everything side by side
"""
from __future__ import annotations

import json
import os
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs" / "images"
FONT = ROOT / "tools" / "fonts" / "Coda-Regular.ttf"

SAMPLE = {  # data type -> sample value (string as the watch would format it)
    "D.BATTERY": "87", "D.STEP": "8342", "D.HEART": "72", "D.WEATHER_CURRENT": "-3",
    "D.ALTIMETER": "1009", "D.ALTITUDE": "412", "D.UVI": "3", "D.HUMIDITY": "82", "D.SUN_RISE": "07:44",
    "D.SUN_SET": "15:32", "D.ALARM_CLOCK": "7:30", "D.SPO2": "97", "D.STRESS": "32",
}
LEVEL = {"D.BATTERY": 4, "D.WEATHER_CURRENT": 0, "D.MOON": 10}
TIME = {"day": (13, 17), "night": (23, 12)}
ZONE_COLORS = ["#ff3b30", "#0a84ff", "#64d2ff", "#ffd60a", "#30d158", "#ffd60a", "#ffb340", "#64d2ff",
               "#bf5af2", "#ff375f", "#ff9f0a", "#ff6961", "#5ac8fa", "#e8ff6a", "#0a84ff"]
ZONE_LABELS = ["ALARM", "TIMER", "BAROMETR", "POGODA", "BATERIA", "POGODA", "SŁOŃCE", "KALENDARZ", "AKTYWNOŚĆ",
               "KOMPAS", "TĘTNO", "BAROMETR", "TEREN", "NIEBO", "BAZA"]  # in the order of ZONES in src/watchface/index.js


def simulate(variant: str, scene: str, action: str = "", lang: str = "pl") -> list[dict]:
    args = ["node", str(ROOT / "tools" / "sim" / "simulate.mjs"), variant, scene] + ([action] if action else [])
    env = {**os.environ, "TRAIL_LANG": lang}
    return json.loads(subprocess.check_output(args, cwd=ROOT, env=env))


def put(canvas: Image.Image, im: Image.Image, x: float, y: float) -> None:
    """alpha_composite that also accepts images partly (or fully) off the canvas."""
    x, y = int(x), int(y)
    box = (max(0, -x), max(0, -y), min(im.width, canvas.width - x), min(im.height, canvas.height - y))
    if box[0] < box[2] and box[1] < box[3]:
        canvas.alpha_composite(im.crop(box), (x + box[0], y + box[1]))


def render(variant: str, scene: str, zones: bool = False, action: str = "", lang: str = "pl") -> Image.Image:
    assets = ROOT / "faces" / variant / "assets" / "trex2"
    img = lambda name: Image.open(assets / name).convert("RGBA")  # noqa: E731
    canvas = Image.new("RGBA", (454, 454), (0, 0, 0, 255))
    hh, mm = TIME[scene]
    buttons = []
    for w in simulate(variant, scene, action, lang):
        o, t = w["opts"], w["type"]
        if not w["visible"]:
            continue
        if t in ("W.IMG", "W.IMG_STATUS"):
            canvas.alpha_composite(img(o["src"]), (int(o["x"]), int(o["y"])))
        elif t == "W.IMG_TIME":
            for value, key in ((hh, "hour"), (mm, "minute")):
                x = o[f"{key}_startX"]
                for ch in f"{value:02d}":
                    im = img(o[f"{key}_array"][int(ch)])
                    canvas.alpha_composite(im, (int(x), int(o[f"{key}_startY"])))
                    x += im.width + o.get(f"{key}_space", 0)
        elif t == "W.IMG_LEVEL":
            canvas.alpha_composite(img(o["image_array"][LEVEL.get(o["type"], 0)]), (int(o["x"]), int(o["y"])))
        elif t == "W.TEXT_IMG":
            text = o.get("text") if "type" not in o else SAMPLE.get(o["type"], "")
            parts = []
            for ch in text or "":
                if ch == "-":
                    parts.append(o["negative_image"])
                elif ch in ".:":
                    parts.append(o["dot_image"])
                else:
                    parts.append(o["font_array"][int(ch)])
            if text and "unit_en" in o:
                parts.append(o["unit_en"])
            ims = [img(p) for p in parts]
            total = sum(i.width for i in ims) + o.get("h_space", 0) * max(len(ims) - 1, 0)
            x = o["x"] + {"A.CENTER_H": (o["w"] - total) / 2, "A.RIGHT": o["w"] - total}.get(o.get("align_h"), 0)
            right = o["x"] + o["w"]  # the watch clips text to the widget width; so does the preview
            for im in ims:
                if x + im.width > right:
                    im = im.crop((0, 0, max(0, int(right - x)), im.height))
                if im.width:
                    put(canvas, im, x, o["y"])
                x += im.width + o.get("h_space", 0)
        elif t == "W.FILL_RECT":
            col = o["color"]
            ImageDraw.Draw(canvas).rounded_rectangle([o["x"], o["y"], o["x"] + o["w"], o["y"] + o["h"]],
                                                     radius=o.get("radius", 0),
                                                     fill=((col >> 16) & 255, (col >> 8) & 255, col & 255, 255))
        elif t == "W.TEXT":
            # the watch uses its system font; Coda is close enough for a preview
            col = o["color"]
            f = ImageFont.truetype(str(FONT), int(o["text_size"]))
            align = o.get("align_h", "A.CENTER_H")
            x, anchor = {"A.LEFT": (o["x"], "lm"), "A.RIGHT": (o["x"] + o["w"], "rm")}.get(align, (o["x"] + o["w"] / 2, "mm"))
            ImageDraw.Draw(canvas).text((x, o["y"] + o["h"] / 2), o.get("text", ""), font=f,
                                        fill=((col >> 16) & 255, (col >> 8) & 255, col & 255, 255), anchor=anchor)
        elif t == "W.BUTTON":
            if o.get("normal_src", "empty.png") != "empty.png":  # a visible button (TEREN page): image + label
                im = img(o["normal_src"])
                canvas.alpha_composite(im, (int(o["x"]), int(o["y"])))
                col = o.get("color", 0xFFFFFF)
                f = ImageFont.truetype(str(FONT), int(o.get("text_size", 18)))
                ImageDraw.Draw(canvas).text((o["x"] + o["w"] / 2, o["y"] + o["h"] / 2), o.get("text", ""), font=f,
                                            fill=((col >> 16) & 255, (col >> 8) & 255, col & 255, 255), anchor="mm")
            buttons.append(o)
    if zones:
        d = ImageDraw.Draw(canvas, "RGBA")
        f = ImageFont.truetype(str(FONT), 11)
        for i, o in enumerate(b for b in buttons if b["w"] < 454):
            col = ZONE_COLORS[i % len(ZONE_COLORS)]
            rgb = tuple(int(col[k:k + 2], 16) for k in (1, 3, 5))
            box = [o["x"], o["y"], o["x"] + o["w"], o["y"] + o["h"]]
            d.rectangle(box, fill=rgb + (45,), outline=rgb + (255,), width=2)
            label = ZONE_LABELS[i]
            tw = d.textlength(label, font=f)
            cx, by = o["x"] + o["w"] / 2, o["y"] + o["h"] - 15
            d.rectangle([cx - tw / 2 - 4, by, cx + tw / 2 + 4, by + 13], fill=rgb + (255,))
            d.text((cx - tw / 2, by), label, font=f, fill=(0, 0, 0, 255))
    mask = Image.new("L", (454, 454), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, 453, 453], fill=255)
    out = Image.new("RGBA", (454, 454), (0, 0, 0, 0))
    out.paste(canvas, (0, 0), mask)
    return out


# numbered badges for the user manual (docs/manual.md lists what each number is)
ANATOMY = [
    (1, (80, 390)),  # seconds bezel (badge next to the highlighted tick)
    (2, (104, 60)),   # battery % and days left
    (3, (92, 82)),   # pressure + trend arrow
    (4, (362, 82)),   # weather + temperature
    (5, (104, 152)),  # UV index (in the evening: "noc -6°"); since 1.13.0 no humidity on the face
    (6, (236, 152)),  # time to dusk (at night: to sunrise)
    (7, (34, 186)),   # moon phase
    (8, (150, 180)),  # hours
    (9, (300, 180)),  # minutes
    (10, (430, 200)),  # alarm on + next alarm
    (11, (80, 286)),  # weekday + date (since 1.10.0: no sunrise / sunset times)
    (12, (72, 336)),  # steps
    (13, (100, 372)),  # heart rate
    (14, (354, 372)),  # altitude
    (15, (270, 428)),  # version mark (shown 10 s after a wake)
    (16, (259, 306)),  # compass shortcut
    (18, (382, 336)),  # house: the BAZA page
    (17, (24, 280)),  # sun on its day arc under the moon (opens NIEBO)
]


def anatomy(variant: str) -> Image.Image:
    """Day face at 2x with numbered badges."""
    k = 2
    face = render(variant, "day").resize((454 * k, 454 * k), Image.LANCZOS)
    d = ImageDraw.Draw(face)
    f = ImageFont.truetype(str(FONT), 22)
    for n, (x, y) in ANATOMY:
        cx, cy, r = x * k, y * k, 17
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 138, 61, 255), outline=(0, 0, 0, 255), width=3)
        t = str(n)
        d.text((cx - d.textlength(t, font=f) / 2, cy - 12), t, font=f, fill=(0, 0, 0, 255))
    return face


def main() -> None:
    DOCS.mkdir(parents=True, exist_ok=True)
    shots = {}
    for v in ("color", "mono"):
        day = render(v, "day")
        day.resize((306, 306), Image.LANCZOS).save(ROOT / "faces" / v / "assets" / "trex2" / "icon.png")
        day.save(DOCS / f"{v}-day.png")
        render(v, "night").save(DOCS / f"{v}-night.png")
        render(v, "night", action="reveal").save(DOCS / f"{v}-night-full.png")
        render(v, "day", zones=True).save(DOCS / f"{v}-zones.png")
        shots[v] = day
    render("color", "day", action="diagnostics").save(DOCS / "diagnostics.png")
    render("color", "day", action="terrain").save(DOCS / "terrain.png")
    render("mono", "day", action="terrain").save(DOCS / "terrain-mono.png")
    render("color", "night", action="terrain").save(DOCS / "terrain-night.png")
    render("color", "day", action="torch").save(DOCS / "flashlight.png")
    # main face during a trip (WYCHODZĘ): flag + time to the turnaround, then "WRACAJ TERAZ"
    render("color", "day", action="trip").save(DOCS / "trip.png")
    render("color", "day", action="back").save(DOCS / "trip-back.png")
    render("mono", "day", action="back").save(DOCS / "trip-back-mono.png")
    render("color", "night", action="back").save(DOCS / "trip-back-night.png")
    # English (every watch language except Polish): the main face, TEREN, NIEBO, go back now
    render("mono", "day", action="back", lang="en").save(DOCS / "en-trip-back.png")
    render("mono", "day", action="terrain", lang="en").save(DOCS / "en-terrain.png")
    render("mono", "day", action="sky", lang="en").save(DOCS / "en-sky.png")
    render("mono", "day", action="diagnostics", lang="en").save(DOCS / "en-diagnostics.png")
    # the moon phase icon through a month (new, crescent, first quarter, ..., full, ..., last quarter, crescent, new)
    phases = [0, 4, 7, 11, 15, 19, 22, 26, 29]
    strip = Image.new("RGB", (len(phases) * 72, 72), (0, 0, 0))
    for i, k in enumerate(phases):
        moon = Image.open(ROOT / "faces" / "mono" / "assets" / "trex2" / f"moon_{k}.png").convert("RGBA").resize((64, 64), Image.LANCZOS)
        strip.paste(moon, (i * 72 + 4, 4), moon)
    strip.save(DOCS / "moon-phases.png")
    # the BAZA page (the house on the face): before leaving, during a trip, in mono, amber and English
    for name, variant, scene, action, lang in (("base", "color", "day", "base", "pl"), ("base-trip", "color", "day", "base-trip", "pl"),
                                               ("base-mono", "mono", "day", "base-trip", "pl"), ("base-night", "color", "night", "base", "pl"),
                                               ("base-delete", "color", "day", "base-delete", "pl"),
                                               ("en-base-delete", "mono", "day", "base-delete", "en"),
                                               ("en-base", "mono", "day", "base", "en")):
        render(variant, scene, action=action, lang=lang).save(DOCS / f"{name}.png")
    render("color", "day", action="sky").save(DOCS / "sky.png")
    render("mono", "day", action="sky").save(DOCS / "sky-mono.png")
    render("color", "night", action="sky").save(DOCS / "sky-night.png")
    # the time of the chosen city next to the date
    render("color", "day", action="city").save(DOCS / "city.png")
    render("mono", "day", action="city").save(DOCS / "city-mono.png")
    render("color", "night", action="city").save(DOCS / "city-night.png")
    # world time (the globe on NIEBO): Tokyo, and New York chosen on the map
    for name, variant, scene, city, lang in (("world", "color", "day", "403,115", "pl"), ("world-mono", "mono", "day", "403,115", "pl"),
                                             ("world-newyork", "mono", "day", "133,110", "pl"), ("world-night", "color", "night", "403,115", "pl"),
                                             ("en-world", "mono", "day", "403,115", "en")):
        os.environ["TRAIL_CITY"] = city
        render(variant, scene, action="world", lang=lang).save(DOCS / f"{name}.png")
    # overview: colour, mono, night, zones
    tiles = [DOCS / "color-day.png", DOCS / "mono-day.png", DOCS / "color-night.png", DOCS / "color-night-full.png"]
    s, pad = 454, 24
    sheet = Image.new("RGBA", (len(tiles) * (s + pad) + pad, s + 2 * pad), (17, 17, 17, 255))
    for i, p in enumerate(tiles):
        sheet.alpha_composite(Image.open(p).convert("RGBA"), (pad + i * (s + pad), pad))
    sheet.convert("RGB").save(DOCS / "overview.png")
    anatomy("color").save(DOCS / "anatomy.png")
    print("previews written to docs/images and faces/*/assets/trex2/icon.png")


if __name__ == "__main__":
    main()
