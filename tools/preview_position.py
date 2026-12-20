#!/usr/bin/env python3
"""Render docs/images/position*.png: the Trail Pozycja mini app (apps/pozycja) in its three states.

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
WHITE, GREY, DIM, GREEN = "#ffffff", "#9a9a9a", "#4a4a4a", "#78c85a"
# y, h, size of each row in page/index.js
ROWS = {"title": (70, 40, 30), "lat": (122, 62, 48), "lon": (184, 62, 48), "dms": (250, 32, 24), "info": (286, 32, 22)}

JS = """
import { start, step, screen } from './apps/pozycja/page/gps.js'
const KRK = [50.06142, 19.93721]
const out = {}
for (const lang of ['pl', 'en']) {
  let s = start(1000)
  const search = screen(s, 1042, lang, null)
  for (let i = 1; i <= 3; i++) s = step(s, 1042 + i, 'A', ...KRK)
  const fix = screen(s, 1045, lang, { hour: 16, minute: 5 })
  const held = screen({ ...s, phase: 'held' }, 1200, lang, { hour: 16, minute: 5 })
  out[lang] = { search, fix, held }
}
console.log(JSON.stringify(out))
"""


def states() -> dict:
    res = subprocess.run(["node", "--input-type=module", "-e", JS], cwd=ROOT, check=True, capture_output=True, text=True)
    return json.loads(res.stdout)


def draw(v: dict) -> Image.Image:
    im = Image.new("RGB", (S, S), "#000000")
    d = ImageDraw.Draw(im)
    colour = {"title": GREEN if v["ready"] else GREY, "lat": WHITE if v["ready"] else DIM,
              "lon": WHITE if v["ready"] else DIM, "dms": GREY, "info": GREY}
    for key, (y, h, size) in ROWS.items():
        if v[key]:
            d.text((S / 2, y + h / 2), v[key], font=ImageFont.truetype(str(FONT), size), fill=colour[key], anchor="mm")
    if v["button"]:
        d.rounded_rectangle([107, 334, 347, 406], radius=36, fill=GREEN)
        d.text((S / 2, 370), v["button"], font=ImageFont.truetype(str(FONT), 34), fill="#000000", anchor="mm")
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
    print("docs/images/position.png, en-position.png")


if __name__ == "__main__":
    main()
