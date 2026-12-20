#!/usr/bin/env python3
"""Render docs/images/position*.png: the Trail Pozycja mini app (apps/pozycja): three position states and the base view.

The texts come from the app's own logic (apps/pozycja/page/gps.js, run in node); the layout below mirrors
apps/pozycja/page/index.js (rows, sizes, colours). The watch draws text in its system font; Coda is used here.
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs" / "images"
FONT = ROOT / "tools" / "fonts" / "Coda-Regular.ttf"
S = 454
WHITE, SAND, GREY, DIM, GREEN = "#ffffff", "#e9dcc0", "#9a9a9a", "#4a4a4a", "#78c85a"
# y, h, size of each row in page/index.js
ROWS = {"title": (64, 40, 30), "lat": (102, 58, 48), "lon": (154, 58, 48), "dms": (210, 30, 22), "grid": (240, 46, 36),
        "info": (286, 30, 22)}
BASE_ROWS = {"title": (64, 40, 30), "dist": (98, 80, 64), "az": (178, 46, 36), "info": (226, 30, 22), "how": (256, 30, 22)}

JS = """
import { start, step, screen, baseScreen, buttonText, makeBase } from './apps/pozycja/page/gps.js'
const KRK = [50.06142, 19.93721]
const CAR = makeBase({ lat: 50.0478, lon: 19.9152 }, { day: 20, month: 12, hour: 9, minute: 12 })
const named = (v, lang) => ({ ...v, buttons: v.buttons.map((id) => buttonText(id, lang)) })
const out = {}
for (const lang of ['pl', 'en']) {
  let s = start(1000)
  const search = named(screen(s, 1042, lang, null), lang)
  for (let i = 1; i <= 3; i++) s = step(s, 1042 + i, 'A', ...KRK)
  const fix = named(screen(s, 1045, lang, { hour: 16, minute: 5 }), lang)
  const held = named(screen({ ...s, phase: 'held' }, 1200, lang, { hour: 16, minute: 5 }), lang)
  const none = { ...named(baseScreen(s.fix, null, lang, false), lang), base: true }
  const base = { ...named(baseScreen(s.fix, CAR, lang, false), lang), base: true }
  out[lang] = { search, fix, held, none, base }
}
console.log(JSON.stringify(out))
"""


def states() -> dict:
    res = subprocess.run(["node", "--input-type=module", "-e", JS], cwd=ROOT, check=True, capture_output=True, text=True)
    return json.loads(res.stdout)


def draw(v: dict) -> Image.Image:
    im = Image.new("RGB", (S, S), "#000000")
    d = ImageDraw.Draw(im)
    if v.get("base"):
        rows = BASE_ROWS
        colour = {"title": GREEN, "dist": WHITE, "az": SAND, "info": GREY, "how": GREY}
    else:
        rows = ROWS
        colour = {"title": GREEN if v["ready"] else GREY, "lat": WHITE if v["ready"] else DIM,
                  "lon": WHITE if v["ready"] else DIM, "dms": GREY, "grid": SAND, "info": GREY}
    for key, (y, h, size) in rows.items():
        if v[key]:
            d.text((S / 2, y + h / 2), v[key], font=ImageFont.truetype(str(FONT), size), fill=colour[key], anchor="mm")
    # one centred button (x 107, w 240) or two (x 62 and 232, w 160), y 320, h 64, as in page/index.js
    places = [(107, 240)] if len(v["buttons"]) == 1 else [(62, 160), (232, 160)]
    size = 30 if len(v["buttons"]) == 1 else 26
    for (x, w), label in zip(places, v["buttons"]):
        d.rounded_rectangle([x, 320, x + w, 384], radius=32, fill=GREEN)
        d.text((x + w / 2, 352), label, font=ImageFont.truetype(str(FONT), size), fill="#000000", anchor="mm")
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, S - 1, S - 1], fill=255)
    out = Image.new("RGB", (S, S), "#000000")
    out.paste(im, (0, 0), mask)
    return out


def main() -> None:
    data = states()
    for lang, suffix in (("pl", ""), ("en", "en-")):
        row = Image.new("RGB", (S * 3 + 40, S), "#000000")
        for i, key in enumerate(("search", "fix", "held")):
            row.paste(draw(data[lang][key]), (i * (S + 20), 0))
        row.save(DOCS / f"{suffix}position.png")
        row = Image.new("RGB", (S * 2 + 20, S), "#000000")
        for i, key in enumerate(("none", "base")):
            row.paste(draw(data[lang][key]), (i * (S + 20), 0))
        row.save(DOCS / f"{suffix}position-base.png")
    print("docs/images/position.png, en-position.png, position-base.png, en-position-base.png")


if __name__ == "__main__":
    main()
