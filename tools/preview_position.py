#!/usr/bin/env python3
"""Render docs/images/position*.png: the Trail Pozycja mini app (apps/pozycja): the position (searching, fix, held), the way
back to the base and saving the base.

The app itself runs in a small simulator (tools/sim/position.mjs); this draws the widgets it created. The watch draws
text in its system font; Coda is used here.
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
SHEETS = {"position": ("search", "fix", "held"), "position-base": ("trip", "back", "late", "night"),
          "position-save": ("saving", "saved", "ask", "nogps"),
          "position-delete": ("deleted",)}


def rgb(c: int) -> tuple[int, int, int]:
    return (c >> 16) & 255, (c >> 8) & 255, c & 255


def draw(widgets: list[dict]) -> Image.Image:
    im = Image.new("RGB", (S, S), "#000000")
    d = ImageDraw.Draw(im)
    for w in widgets:
        o = w["opts"]
        if w["type"] == "W.IMG":
            pic = Image.open(ROOT / "apps" / "pozycja" / "assets" / "trex2" / o["src"]).convert("RGBA")
            im.paste(pic, (o["x"], o["y"]), pic)
            continue
        box = [o["x"], o["y"], o["x"] + o["w"] - 1, o["y"] + o["h"] - 1]
        if w["type"] == "W.FILL_RECT":
            d.rounded_rectangle(box, radius=o["radius"], fill=rgb(o["color"]))
        elif w["type"] == "W.BUTTON" and o["text"]:
            d.rounded_rectangle(box, radius=o["radius"], fill=rgb(o["normal_color"]))
        if o.get("text"):
            f = ImageFont.truetype(str(FONT), o["text_size"])
            d.text((o["x"] + o["w"] / 2, o["y"] + o["h"] / 2), o["text"], font=f, fill=rgb(o["color"]), anchor="mm")
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, S - 1, S - 1], fill=255)
    out = Image.new("RGB", (S, S), "#000000")
    out.paste(im, (0, 0), mask)
    return out


def main() -> None:
    res = subprocess.run(["node", str(ROOT / "tools" / "sim" / "position.mjs")], cwd=ROOT, check=True, capture_output=True, text=True)
    data = json.loads(res.stdout)
    for lang, prefix in (("pl", ""), ("en", "en-")):
        for name, scenes in SHEETS.items():
            row = Image.new("RGB", (S * len(scenes) + 20 * (len(scenes) - 1), S), "#000000")
            for i, key in enumerate(scenes):
                row.paste(draw(data[lang][key]), (i * (S + 20), 0))
            row.save(DOCS / f"{prefix}{name}.png")
    print("docs/images: position, position-base, position-save, position-delete (.png, also en-)")


if __name__ == "__main__":
    main()
