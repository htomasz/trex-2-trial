#!/usr/bin/env python3
"""Generate every image used by the Trail watch face.

Run from the repository root:

    pip install -r tools/requirements.txt
    python tools/generate_assets.py

Outputs PNG files into faces/<variant>/assets/trex2/ (variants: color, mono) and a layout manifest (tools/layout.json)
that the simulator and tests use. All drawing is done here, so the design can
be tweaked in one place and regenerated.
"""
from __future__ import annotations

import json
import math
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

try:
    import cairosvg  # used for vector icons and the static background
except ImportError as exc:  # pragma: no cover
    raise SystemExit("cairosvg is required: pip install -r tools/requirements.txt") from exc

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "faces" / "color" / "assets" / "trex2"
FONT_FILE = ROOT / "tools" / "fonts" / "Coda-Regular.ttf"

W = 454
C = W / 2
SS = 4  # supersampling factor for text rendering

# ---- palette (colour variant; the mono variant overrides it) -------------
# BTN: the buttons of the BAZA page (filled, black text)
# LAND, DOT: the world map (land that is not lit; the dot of the city and the ring of home)
# BATT: battery percent (green in colour, as bright as the other values in mono, amber at night)
PALETTES = {
    "color": dict(ARROW="#e8ff6a", SAND="#e9dcc0", MOSS="#8fb37a", ACC="#e8ff6a", ORANGE="#ff8a3d", HEART="#ff5a5a",
                  WHITE_SOFT="#d6d6d6", SUNC="#f5c76b", RAIN="#9cc7ff", SNOW="#ffffff", DUST="#d9b98a",
                  GREY="#8d8676", LOW="#ff6a4a", VER="#aaa08c", BOLD=0, BATT="#8fb37a", BTN="#78c85a", LAND="#5c574c", DOT="#ffffff"),
    "mono": dict(ARROW="#e9dcc0", SAND="#e9dcc0", MOSS="#9b927f", ACC="#fff6e0", ORANGE="#ffffff", HEART="#e9dcc0",
                 WHITE_SOFT="#d6d6d6", SUNC="#e9dcc0", RAIN="#e9dcc0", SNOW="#e9dcc0", DUST="#e9dcc0",
                 GREY="#8d8676", LOW="#e9dcc0", VER="#aaa08c", BOLD=0, BATT="#e9dcc0", BTN="#e9dcc0", LAND="#5c574c", DOT="#ffffff"),
    # full face during night hours: amber (no blue light), full brightness for every value so it stays readable;
    # GREY only for outlines and bezel ticks. Brighter amber for highlights. BOLD thickens all small text (px)
    # so it looks as bright as the bold time; units use the same amber as the values.
    "night": dict(ARROW="#ff9800", SAND="#ff9800", MOSS="#ff9800", ACC="#ffb000", ORANGE="#ffb000", HEART="#ff9800",
                  WHITE_SOFT="#ff9800", SUNC="#ff9800", RAIN="#ff9800", SNOW="#ff9800", DUST="#ff9800",
                  GREY="#a86400", LOW="#ffb000", VER="#b86e00", BOLD=0.5, BATT="#ff9800", BTN="#ff9800", LAND="#5a3600", DOT="#ffb000"),
}
ARROW = SAND = MOSS = BATT = ACC = ORANGE = HEART = WHITE_SOFT = SUNC = RAIN = SNOW = DUST = GREY = LOW = VER = BTN = LAND = DOT = ""
BOLD = 0.0


def set_palette(name: str) -> None:
    globals().update(PALETTES[name])


# night mode is amber: bright enough to read, no blue light, gentler on eyes adapted to the dark
# night screen (after a button press): the same amber as the full night face (PALETTES["night"])
NIGHT_H = "#ff9800"
NIGHT_M = "#ff9800"
NIGHT_DATE = "#ff9800"
NIGHT_DOT = "#ffb000"

# ---- layout (single source of truth, also exported to tools/layout.json) --
L = {
    "time": {"baseline": 262, "hours_right": 213, "minutes_left": 242, "size": 102, "stroke": 1.6},
    # battery: icon, percent and estimated days left (x positions computed in place_rows(), room for "100%" and "~25 dni";
    # baseline 70 keeps the row clear of the rim ticks and 8 px above the pressure pill)
    # v88 (1.15.0): every value except HH:MM is 35 px (32 before), except the battery row (30 px: the
    # widest that stays inside the rim ticks) and the next alarm (25 px)
    # clock-only night screen: battery icon + percentage above the time, digits as large as the date (set "dtn")
    "night_battery": {"baseline": 150, "icon_w": 41, "icon_h": 20, "gap": 10},
    "night_date": {"baseline": 327},  # as far below the time as the battery is above it
    "battery": {"baseline": 72, "size": 30, "gap": 8},
    # top pill 81..373 split at x 227: since 1.13.0 (v82) arrow + pressure (no "hPa") centred in the left half,
    # weather icon + temperature centred in the right half
    "pressure": {"x": 128, "baseline": 115, "size": 35},
    "weather_icon": {"center": [260, 102], "w": 48, "h": 44},
    "temp": {"x": 288, "baseline": 115, "size": 35},
    # UV + time to dusk row, right under the pill's two halves (x positions computed in place_rows()); since 1.13.0
    # no humidity on the face (it is on the TEREN page). In the evening "noc -6°" takes the UV place.
    "uv": {"baseline": 166, "size": 35, "label_size": 20, "left": 154},
    "dusk": {"baseline": 166, "size": 35, "right": 304},
    "night_low": {"word_size": 29, "gap": 4},
    "trend": {"center": [111, 102]},
    "alarm_icon": {"center": [396, 190.5]},
    # next alarm in two lines: hour above, minutes below (bold)
    "alarm_time": {"center_x": 396, "hour_baseline": 237, "minute_baseline": 263, "size": 25, "stroke": 0.5},
    "moon": {"center": [60, 197], "r": 14, "size": 32},  # v62 B: 28 px, a bit lower, on the hours' height
    # v1.10.0 (v64 B): weekday + date "PN 05/12/26" at 38 px (35 before 1.15.0), centred; sunrise / sunset times are gone (the countdown in
    # the UV row and the Sun app give them). weekday_w is the widest weekday picture, computed in place_rows().
    "date": {"baseline": 301, "size": 38, "h_space": 1, "gap": 12},
    # v67 (1.10.1): during a trip the date row moves left and a stopwatch + time since the start ("1h57", 33 px) follows
    "trip": {"size": 33, "gap": 6, "icon_w": 26, "weekday_gap": 6, "right": 424},
    # v65: the sun on its day arc under the moon, mirrored about y 227 (moon at y 197 -> icon centre y 257); 48 x 30
    # CZAS NA ŚWIECIE page (1.19.0): the map, 454 px = 360 degrees, lat0 = its upper edge
    "world": {"x": 0, "y": 62, "w": 454, "h": 169, "lat0": 78},
    "sky_icon": {"x": 36, "y": 242, "w": 48, "h": 30, "r": 18, "steps": 12},
    # steps in thousands ("8.3K") since 1.16.0: icon + digits + K, centred on center_x in the left part of the pill
    "steps": {"center_x": 153, "baseline": 349, "size": 35, "icon_w": 24, "icon_y": 314, "gap": 4},
    "heart": {"x": 136, "baseline": 400, "size": 35},
    "altitude": {"x": 254, "baseline": 400, "size": 35},
    # version "v1.13.0" centred at the bottom, shown for a few seconds after a wake (src/watchface: VERSION_SHOW_S)
    "version": {"baseline": 432, "size": 17},
    "seconds": {"outer": 224, "minor": 9, "major": 14, "grow": 1.25, "box": 26},
}

layout_out: dict = {"images": {}}


# ---- helpers ---------------------------------------------------------------
def P(angle_deg: float, r: float) -> tuple[float, float]:
    a = math.radians(angle_deg - 90)
    return C + r * math.cos(a), C + r * math.sin(a)


def rnd(v: float) -> int:
    """Round half up; mirrored in watchface/index.js (Math.floor(v + 0.5))."""
    return int(math.floor(v + 0.5))


def save_svg(name: str, w: int, h: int, body: str) -> None:
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'
    cairosvg.svg2png(bytestring=svg.encode(), write_to=str(OUT / name), output_width=w, output_height=h)


def font(size: float, file: Path | None = None) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(file or FONT_FILE), int(round(size * SS)))


def cap_height(size: float, file: Path | None = None) -> int:
    f = ImageFont.truetype(str(file or FONT_FILE), int(round(size)))
    top, bottom = f.getbbox("0")[1], f.getbbox("0")[3]
    return bottom - top


def glyph_image(text: str, size: float, color: str, cell_h: int, ascent: int, width: int | None = None,
                pad_left: int = 0, extra_bottom: int = 0, align: str = "left", letter_spacing: float = 0,
                file: Path | None = None, stroke: float = 0) -> Image.Image:
    """Render text so that its baseline sits `ascent` px below the top of the image.

    `stroke` (px) thickens the glyphs, used to make the time bolder. Without it, the palette's BOLD applies."""
    stroke = stroke or BOLD
    f = font(size, file)
    adv = sum(f.getlength(ch) for ch in text) / SS + letter_spacing * max(len(text) - 1, 0)
    w = width if width is not None else int(math.ceil(adv)) + pad_left
    h = cell_h + extra_bottom
    big = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    if align == "center":
        x0 = (w * SS - adv * SS) / 2
    elif align == "right":
        x0 = w * SS - adv * SS
    else:
        x0 = pad_left * SS
    x = x0
    for ch in text:
        d.text((x, ascent * SS), ch, font=f, fill=color, anchor="ls",
               stroke_width=int(round(stroke * SS)), stroke_fill=color)
        x += f.getlength(ch) + letter_spacing * SS
    return big.resize((w, h), Image.LANCZOS)


def digit_set(prefix: str, size: float, color: str, extra: dict[str, str] | None = None, tabular: bool = True,
              file: Path | None = None, stroke: float = 0) -> dict:
    """Digits 0-9 (+ extra glyphs). Returns metrics: cell height and ascent (baseline offset).

    Digits are tabular (same width, glyph centred): the watch advances every digit of a
    TEXT_IMG by one fixed width, so narrow digits such as "1" left gaps ("1 029")."""
    ch = cap_height(size, file) + int(math.ceil(2 * stroke))
    cell_h = ch + 4
    ascent = ch + 2 - int(math.ceil(stroke))
    f = font(size, file)
    tab_w = int(math.ceil(max(f.getlength(str(i)) for i in range(10)) / SS + 2 * stroke)) if tabular else None
    for i in range(10):
        glyph_image(str(i), size, color, cell_h, ascent, width=tab_w, align="center" if tabular else "left",
                    file=file, stroke=stroke).save(OUT / f"{prefix}_{i}.png")
    for name, text in (extra or {}).items():
        glyph_image(text, size, color, cell_h, ascent).save(OUT / f"{prefix}_{name}.png")
    meta = {"cell_h": cell_h, "ascent": ascent, "tab_w": tab_w}
    layout_out["images"][prefix] = meta
    return meta


def unit_image(name: str, text: str, size: float, color: str, cell_h: int, ascent: int, pad_left: int = 4) -> None:
    desc = int(math.ceil(size * 0.3))
    glyph_image(text, size, color, cell_h, ascent, pad_left=pad_left, extra_bottom=desc).save(OUT / name)


def txt(x, y, s, size, col, anchor="middle"):
    return (f'<text x="{x}" y="{y}" font-family="Coda" font-size="{size}" fill="{col}" '
            f'text-anchor="{anchor}">{s}</text>')


def text_w(text: str, size: float) -> float:
    f = font(size)
    return sum(f.getlength(ch) for ch in text) / SS


def glyphs_w(text: str, size: float, h_space: float = 0) -> int:
    """Width of `text` drawn as separate glyph images, as TEXT_IMG shows it (digits are tabular)."""
    f = font(size)
    tab = int(math.ceil(max(f.getlength(str(i)) for i in range(10)) / SS))
    return (sum(tab if ch.isdigit() else int(math.ceil(f.getlength(ch) / SS)) for ch in text)
            + h_space * max(len(text) - 1, 0))


def place_rows() -> None:
    """Fill in x positions that depend on font metrics (sample values as shown on the watch)."""
    nb = L["night_battery"]
    x0 = 227 - (nb["icon_w"] + nb["gap"] + glyphs_w("87%", L["date"]["size"])) / 2
    nb["icon"] = [rnd(x0), rnd(nb["baseline"] - cap_height(L["date"]["size"]) / 2 - nb["icon_h"] / 2)]
    nb["text_x"] = rnd(x0 + nb["icon_w"] + nb["gap"])
    bt = L["battery"]
    a = 27 + 5 + glyphs_w("100%", bt["size"]) + bt["gap"] + glyphs_w("~25", bt["size"]) + text_w(" dni", bt["size"])
    x0 = 227 - a / 2 - 3  # the icon sits lower than the digits, so there is more room on the left
    bt["icon"] = [rnd(x0), rnd(bt["baseline"] - cap_height(bt["size"]) / 2 - 6.5)]
    bt["text_x"] = rnd(x0 + 32)
    bt["days_x"] = rnd(x0 + 32 + glyphs_w("100%", bt["size"]) + bt["gap"])
    u, k, n = L["uv"], L["dusk"], L["night_low"]
    # "UV 3" centred under the pressure half, "2h57" under the weather half (centred for the usual widths)
    a = text_w("UV", u["label_size"]) + 5 + glyphs_w("3", u["size"])
    x0 = u["left"] - a / 2
    u["label_x"] = rnd(x0)
    u["x"] = rnd(x0 + text_w("UV", u["label_size"]) + 5)
    c = 19 + glyphs_w("2", k["size"]) + text_w("h", k["size"]) + glyphs_w("57", k["size"])
    xc = k["right"] - c / 2
    k["icon"] = [rnd(xc + 7), rnd(k["baseline"] - cap_height(k["size"]) / 2)]
    k["x"] = rnd(xc + 19)
    # evening: [moon or snowflake 30] [word "noc" / "night"] [-] [6] [°], centred under the pressure half for "-6°"
    for lang, word in (("pl", "noc"), ("en", "night")):
        ww = int(math.ceil(text_w(word, n["word_size"])))
        total = 30 + n["gap"] + ww + n["gap"] + 15 + glyphs_w("6", L["temp"]["size"]) + 14
        x = u["left"] - 8 - total / 2  # a bit left: "-12°" stays clear of "14h51"
        n[lang] = {"icon_x": rnd(x), "word_x": rnd(x + 30 + n["gap"]), "word_w": ww,
                   "minus_x": rnd(x + 30 + 2 * n["gap"] + ww), "x": rnd(x + 30 + 2 * n["gap"] + ww + 15)}
    # one row: "PN 05/12/26" (weekday picture, then the date; the "." of the date is drawn as a slash)
    d = L["date"]
    d["weekday_w"] = max(int(math.ceil(text_w(w, d["size"]))) for w in WEEKDAYS["pl"] + WEEKDAYS["en"])
    date_w = glyphs_w("05/12/26", d["size"], d["h_space"])
    start = 227 - (d["weekday_w"] + d["gap"] + date_w) / 2
    d["weekday_x"] = rnd(start)
    date_x = start + d["weekday_w"] + d["gap"]
    d["split_x"] = rnd(date_x + glyphs_w("05/12/", d["size"], d["h_space"]) + d["h_space"])
    # trip on: [weekday] [date] [stopwatch 1h57] as one row ending at tr["right"] (inside the rim ticks), so it
    # starts right of the sun icon under the moon; digits are tabular, so "9h59" is as wide as "1h57"
    tr = L["trip"]
    trip_w = tr["icon_w"] + 2 + glyphs_w("9h59", tr["size"])
    start_t = tr["right"] - (d["weekday_w"] + tr["weekday_gap"] + date_w + tr["gap"] + trip_w)
    d["trip_weekday_x"] = rnd(start_t)
    # a city chosen on the world map (v101): [weekday] [05/12] [globe 21:17], centred
    size = L["dusk"]["size"]
    short_w = glyphs_w("05/12", d["size"], d["h_space"])
    clock_w = glyphs_w("23:59", size)
    x = (W - (d["weekday_w"] + 8 + short_w + 18 + 28 + 5 + clock_w)) / 2
    row = L["world_row"] = {"weekday_x": rnd(x), "date_x": rnd(x + d["weekday_w"] + 8), "date_w": rnd(short_w)}
    row["icon_x"] = row["date_x"] + row["date_w"] + 18
    row["x"] = row["icon_x"] + 28 + 5
    row["right"] = rnd(row["x"] + clock_w)
    d["trip_split_x"] = rnd(start_t + d["weekday_w"] + tr["weekday_gap"] + glyphs_w("05/12/", d["size"], d["h_space"]) + d["h_space"])
    tr["icon_x"] = rnd(start_t + d["weekday_w"] + tr["weekday_gap"] + date_w + tr["gap"])
    tr["x"] = tr["icon_x"] + tr["icon_w"] + 2
    al = L["alarm_time"]
    half = glyphs_w("30", al["size"]) / 2 + al["stroke"]
    al["left_x"], al["right_x"] = rnd(al["center_x"] - half), rnd(al["center_x"] + half)


# ---- vector icons (SVG snippets) -----------------------------------------
def ic_arrow(x, y, col, up=True):
    """Plain arrow for sunrise (up) / sunset (down): one shape, mirrored for sunset."""
    flip = "" if up else " scale(1,-1)"
    return (f'<path transform="translate({x},{y}){flip}" d="M0,11 V-11 M-6,-5 L0,-11 L6,-5" fill="none" '
            f'stroke="{col}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>')


def ic_baro(x, y, s, col):
    o = [f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{col}" stroke-width="1.8" stroke-linecap="round">',
         '<path d="M-10,6 A11,11 0 1 1 10,6"/>']
    for a in (-120, -60, 0, 60, 120):
        r = math.radians(a - 90)
        o.append(f'<line x1="{8*math.cos(r):.1f}" y1="{8*math.sin(r):.1f}" x2="{10.5*math.cos(r):.1f}" y2="{10.5*math.sin(r):.1f}" stroke-width="1.2"/>')
    o.append(f'<line x1="0" y1="0" x2="4.5" y2="-4.5" stroke="{ACC}"/><circle cx="0" cy="0" r="1.6" fill="{col}"/></g>')
    return "".join(o)


def ic_steps(x, y, s, col, sw=2):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{col}" stroke-width="{sw}">'
            '<path d="M-7,-2 c-3,-6 -1,-13 3,-13 c4,0 5,7 3,13 z"/><path d="M-6.5,2 h5 v3 a2.5,2.5 0 0 1 -5,0z"/>'
            '<path d="M7,-6 c3,-6 1,-13 -3,-13 c-4,0 -5,7 -3,13 z"/><path d="M6.5,-2 h-5 v3 a2.5,2.5 0 0 0 5,0z"/></g>')


def ic_compass(x, y, s):
    """Compass: ring + needle; the north half is solid orange, the south half an outline (shape, not only colour)."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<circle r="12" fill="none" stroke="{SAND}" stroke-width="2"/>'
            f'<path d="M0,-9 L4,0 L-4,0 Z" fill="{ORANGE}" stroke="{ORANGE}" stroke-width="1.2" stroke-linejoin="round"/>'
            f'<path d="M0,9 L4,0 L-4,0 Z" fill="none" stroke="{SAND}" stroke-width="1.6" stroke-linejoin="round"/></g>')


def ic_house(x, y, r, col):
    """House: the BAZA page (the way back to the saved base)."""
    p = lambda a, b: f"{x + a * r:.1f},{y + b * r:.1f}"  # noqa: E731
    line = f'fill="none" stroke="{col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'
    return (f'<path d="M{p(-1, .05)} L{p(0, -.9)} L{p(1, .05)}" {line}/>'
            f'<path d="M{p(-.7, -.1)} L{p(-.7, .85)} L{p(.7, .85)} L{p(.7, -.1)}" {line}/>'
            f'<path d="M{p(-.2, .3)} L{p(.2, .3)} L{p(.2, .85)} L{p(-.2, .85)} Z" fill="{col}"/>')


def ic_heart(x, y, s):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0,6 C-9,0 -11,-6 -6,-9 C-3,-11 0,-9 0,-6 '
            f'C0,-9 3,-11 6,-9 C11,-6 9,0 0,6z" fill="none" stroke="{HEART}" stroke-width="2" stroke-linejoin="round"/>')


def ic_mtn(x, y, s, col):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{col}" stroke-width="1.8" stroke-linejoin="round" '
            'stroke-linecap="round"><path d="M-11,8 L-3,-6 L2,2 L5,-2 L11,8 Z"/><path d="M-5,-2.5 L-3,-1 L-1,-3" stroke-width="1.4"/></g>')


def ic_drop(x, y, s, col):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0,-9 C4,-3 7,0 7,4 a7,7 0 0 1 -14,0 C-7,0 -4,-3 0,-9z" '
            f'fill="none" stroke="{col}" stroke-width="1.8" stroke-linejoin="round"/>')


def ic_alarm(x, y, s, col):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{col}" stroke-width="1.8" stroke-linecap="round">'
            '<circle cx="0" cy="1" r="7.5"/><path d="M0,-3 v4 l3,2"/><path d="M-8,-7 l3,-3 M8,-7 l-3,-3 M-5,8 l-2,3 M5,8 l2,3"/></g>')


def ic_moon_crescent(x, y, s, col):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M3,-9 a9,9 0 1 0 7,13 a7,7 0 0 1 -7,-13z" fill="none" '
            f'stroke="{col}" stroke-width="2" stroke-linejoin="round"/>')


def ic_civil_dusk(x, y, col):
    """Civil dusk: a horizon line with the sun just below it (no rays): real daylight left."""
    return (f'<g fill="none" stroke="{col}" stroke-width="2" stroke-linecap="round">'
            f'<line x1="{x - 10}" y1="{y}" x2="{x + 10}" y2="{y}"/>'
            f'<path d="M{x - 5.5},{y + 3} A5.5,5.5 0 0 0 {x + 5.5},{y + 3}"/></g>')


def ic_sunrise(x, y, col):
    """Half sun over a horizon line with three rays: time until sunrise."""
    rays = "".join(f'<line x1="{x + 7.5 * math.cos(math.radians(a)):.1f}" y1="{y - 7.5 * math.sin(math.radians(a)):.1f}" '
                   f'x2="{x + 10.5 * math.cos(math.radians(a)):.1f}" y2="{y - 10.5 * math.sin(math.radians(a)):.1f}"/>'
                   for a in (25, 90, 155))
    return (f'<g fill="none" stroke="{col}" stroke-width="2" stroke-linecap="round">'
            f'<path d="M{x - 5.5},{y} A5.5,5.5 0 0 1 {x + 5.5},{y}"/><line x1="{x - 10}" y1="{y + 1}" x2="{x + 10}" y2="{y + 1}"/>'
            f'{rays}</g>')


def moon_phase_svg(cx, cy, r, phase, col):
    """phase 0..1 (0 = new, 0.5 = full). Outline + lit area."""
    o = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{col}" stroke-width="1.6"/>']
    k = math.cos(2 * math.pi * phase)  # 1 new, -1 full
    rx = abs(k) * r
    if phase < 0.5:  # waxing: right side lit
        sweep_outer, sweep_inner = 1, (0 if k > 0 else 1)
    else:  # waning: left side lit
        sweep_outer, sweep_inner = 0, (1 if k > 0 else 0)
    if phase not in (0.0,):
        o.append(f'<path d="M{cx},{cy-r} A{r},{r} 0 0 {sweep_outer} {cx},{cy+r} A{rx:.2f},{r} 0 0 {sweep_inner} {cx},{cy-r}z" fill="{col}"/>')
    return "".join(o)


# ---- weather icons (Zepp OS index 0-28) -----------------------------------


def w_cloud(dx=0, dy=0, col=None):
    col = col or SAND
    return (f'<path transform="translate({dx},{dy})" d="M14,30 h18 a6,6 0 0 0 0,-12 a8.5,8.5 0 0 0 -16,-1 a6.5,6.5 0 0 0 -2,13z" '
            f'fill="#000" stroke="{col}" stroke-width="1.8" stroke-linejoin="round"/>')


def w_sun(cx, cy, r=6, col=None):
    col = col or SUNC
    o = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{col}" stroke-width="1.8"/>']
    for i in range(8):
        a = math.radians(i * 45)
        o.append(f'<line x1="{cx+(r+3)*math.cos(a):.1f}" y1="{cy+(r+3)*math.sin(a):.1f}" x2="{cx+(r+6)*math.cos(a):.1f}" '
                 f'y2="{cy+(r+6)*math.sin(a):.1f}" stroke="{col}" stroke-width="1.8" stroke-linecap="round"/>')
    return "".join(o)


def w_moon(cx, cy, r=8, col=None):
    col = col or SAND
    return (f'<path d="M{cx+2},{cy-r} a{r},{r} 0 1 0 {r-1},{r+4} a{r*0.8},{r*0.8} 0 0 1 {-r+1},{-r-4}z" fill="none" '
            f'stroke="{col}" stroke-width="1.8" stroke-linejoin="round"/>')


def w_drops(n, y=33):
    xs = [16, 22, 28, 34][:n] if n < 4 else [14, 20, 26, 32]
    return "".join(f'<line x1="{x}" y1="{y}" x2="{x-2}" y2="{y+5}" stroke="{RAIN}" stroke-width="1.8" stroke-linecap="round"/>' for x in xs)


def w_flakes(n, y=35, xs=None):
    xs = xs or [17, 24, 31][:n]
    o = []
    for x in xs:
        for a in (0, 60, 120):
            r = math.radians(a)
            o.append(f'<line x1="{x-2.6*math.cos(r):.1f}" y1="{y-2.6*math.sin(r):.1f}" x2="{x+2.6*math.cos(r):.1f}" '
                     f'y2="{y+2.6*math.sin(r):.1f}" stroke="{SNOW}" stroke-width="1.4" stroke-linecap="round"/>')
    return "".join(o)


def w_hail():
    return "".join(f'<circle cx="{x}" cy="36" r="1.6" fill="{SNOW}"/>' for x in (18, 26))


def w_bolt():
    return f'<path d="M24,30 l-4,6 h4 l-3,5" fill="none" stroke="{ACC}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'


def w_lines(ys, col=None):
    col = col or SAND
    return "".join(f'<line x1="{8+(i%2)*4}" y1="{y}" x2="{36-(i%2)*4}" y2="{y}" stroke="{col}" stroke-width="1.8" stroke-linecap="round"/>'
                   for i, y in enumerate(ys))


def w_wind():
    return (f'<path d="M6,14 h22 a4,4 0 1 0 -4,-4 M6,21 h30 a4,4 0 1 1 -4,4 M6,28 h16" fill="none" stroke="{DUST}" '
            'stroke-width="1.8" stroke-linecap="round"/>')


def weather_icons() -> dict[int, str]:
    up = w_cloud(0, -6)
    return {
        0: w_sun(13, 12, 5.5) + w_cloud(), 1: w_sun(13, 10, 5) + w_cloud(0, -4) + w_drops(2, 31),
        2: w_sun(13, 10, 5) + w_cloud(0, -4) + w_flakes(2, 34), 3: w_sun(22, 20, 7),
        4: w_cloud(-6, -9, GREY) + w_cloud(2, -3), 5: up + w_drops(2, 30), 6: up + w_flakes(1, 33),
        7: up + w_drops(3, 30), 8: up + w_flakes(2, 33), 9: up + w_flakes(3, 33), 10: up + w_drops(4, 30),
        11: w_wind(), 12: up + w_drops(1, 30) + w_flakes(1, 34, [27]), 13: w_lines([14, 20, 26, 32]),
        14: w_sun(22, 14, 5) + w_lines([28, 34], GREY), 15: up + w_bolt(), 16: up + w_flakes(3, 33),
        17: w_lines([16, 24, 32], DUST), 18: up + w_drops(4, 30), 19: up + w_drops(2, 30) + w_hail(),
        20: up + w_bolt() + w_hail(), 21: up + w_drops(4, 30), 22: w_lines([16, 24, 32], DUST), 23: w_wind(),
        24: up + w_drops(3, 30),
        25: f'<text x="22" y="30" font-family="Coda" font-size="24" fill="{SAND}" text-anchor="middle">?</text>',
        26: w_moon(12, 12, 7) + w_cloud(), 27: w_moon(12, 10, 6) + w_cloud(0, -4) + w_drops(2, 31), 28: w_moon(22, 20, 10),
    }


# ---- static backgrounds ---------------------------------------------------
def background_full() -> str:
    o = [f'<rect width="{W}" height="{W}" fill="#000"/>']
    s = L["seconds"]
    for i in range(60):
        maj = i % 5 == 0
        ln = s["major"] if maj else s["minor"]
        a, b = P(i * 6, s["outer"] - ln), P(i * 6, s["outer"])
        col = ACC if i == 0 else SAND
        op = 1 if i == 0 else (0.9 if maj else 0.45)
        sw = 2.6 if i == 0 else (2.4 if maj else 1.8)
        o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{col}" '
                 f'stroke-opacity="{op}" stroke-width="{sw}" stroke-linecap="round"/>')
    # 1.13.0: only N marks the top. E S W are gone: they looked like a compass, but the face cannot read one
    x, y = P(0, 194)
    o.append(txt(f"{x:.1f}", f"{y+16*0.36:.1f}", "N", 16, SAND))
    # top pill: pressure | weather
    o.append(f'<rect x="81" y="78" width="292" height="48" rx="24" fill="none" stroke="{SAND}" stroke-opacity=".3"/>')
    o.append(f'<line x1="227" y1="88" x2="227" y2="116" stroke="{SAND}" stroke-opacity=".3"/>')
    # info row: the "UV" label is its own picture since 1.13.0 (uv_label.png), hidden when tonight's low shows
    # colon
    o.append(f'<circle cx="227" cy="210" r="4.5" fill="{ACC}"/><circle cx="227" cy="244" r="4.5" fill="{ACC}"/>')
    # steps | compass (the watch's Compass app) | house (the BAZA page). The steps icon is its own picture since
    # 1.16.0 (steps.png): it moves with the length of the number
    o.append(f'<rect x="84" y="313" width="286" height="47" rx="23.5" fill="none" stroke="{SAND}" stroke-opacity=".3"/>')
    for x in (222, 296):
        o.append(f'<line x1="{x}" y1="321" x2="{x}" y2="352" stroke="{SAND}" stroke-opacity=".3"/>')
    o.append(ic_compass(259, 336.5, 1.55))
    o.append(ic_house(333, 337, 18, ACC))
    # heart | altitude pill
    # wide enough for the worst case: "188 bpm" | "2499 m"
    o.append(f'<rect x="104" y="366" width="246" height="42" rx="21" fill="none" stroke="{SAND}" stroke-opacity=".3"/>')
    o.append(ic_heart(120, 386, 1.05))
    o.append(f'<line x1="227" y1="374" x2="227" y2="400" stroke="{SAND}" stroke-opacity=".3"/>')
    o.append(ic_mtn(240, 386, 0.95, SAND))
    return "".join(o)


def background_night() -> str:
    o = [f'<rect width="{W}" height="{W}" fill="#000"/>',
         f'<circle cx="227" cy="210" r="4.5" fill="{NIGHT_DOT}"/><circle cx="227" cy="244" r="4.5" fill="{NIGHT_DOT}"/>']
    return "".join(o)


# weekday pictures, Monday first (Zepp time.week: 1 = Monday); capitals without Polish letters, as the user asked
WEEKDAYS = {"pl": ["PN", "WT", "SR", "CZ", "PI", "SO", "NE"], "en": ["MO", "TU", "WE", "TH", "FR", "SA", "SU"]}

ALARM_GAP = 480  # px; wider than the distance from the alarm time to either screen edge


def main(variant: str = "color") -> None:
    global OUT
    base = ROOT / "faces" / variant / "assets" / "trex2"
    layout_out["images"] = {}
    base.mkdir(parents=True, exist_ok=True)
    for f in base.rglob("*.png"):
        f.unlink()
    place_rows()

    # the normal face and the night-only screen
    set_palette(variant)
    OUT = base
    face_assets(night_screen=True)

    # the same full face in amber, shown when you tap the screen during night hours
    set_palette("night")
    OUT = base / "night"
    OUT.mkdir(exist_ok=True)
    face_assets(night_screen=False)
    OUT = base

    # transparent image for tap buttons
    Image.new("RGBA", (4, 4), (0, 0, 0, 0)).save(OUT / "empty.png")

    # store preview (306x306 per Zepp spec) is produced by tools/preview.py
    layout_out["layout"] = L
    (ROOT / "tools" / "layout.json").write_text(json.dumps(layout_out, indent=1) + "\n")
    print(f"[{variant}] generated {len(list(OUT.rglob('*.png')))} images in {OUT.relative_to(ROOT)}")


def face_assets(night_screen: bool) -> None:
    """All images of the full face in the current palette (+ the night-only screen)."""
    save_svg("bg.png", W, W, background_full())
    if night_screen:
        save_svg("bg_night.png", W, W, background_night())

    # time digits (tabular so the layout never jumps)
    t = L["time"]
    # bold time: Coda Regular thickened with a stroke of L["time"]["stroke"] px
    bold = {"stroke": t.get("stroke", 0)}
    sets = [("th", SAND), ("tm", WHITE_SOFT)] + ([("nh", NIGHT_H), ("nm", NIGHT_M)] if night_screen else [])
    for prefix, col in sets:
        digit_set(prefix, t["size"], col, tabular=True, **bold)

    # data digit sets
    digit_set("p", L["pressure"]["size"], SAND)  # no "hPa" since 1.13.0: the only tiny label on the face
    m_t = digit_set("t", L["temp"]["size"], SAND, extra={"minus": "-"})
    unit_image("t_unit.png", "°", L["temp"]["size"], SAND, m_t["cell_h"], m_t["ascent"], pad_left=1)
    glyph_image("--", L["temp"]["size"], SAND, m_t["cell_h"], m_t["ascent"]).save(OUT / "t_invalid.png")
    su = L["uv"]["size"]
    m_s = digit_set("s", su, SAND)
    # "UV" label (it was printed on the background), baseline on the UV digits' baseline
    uh = cap_height(L["uv"]["label_size"]) + 2
    glyph_image("UV", L["uv"]["label_size"], MOSS, uh + 2, uh).save(OUT / "uv_label.png")
    layout_out["images"]["uv_label"] = {"ascent": uh}
    # evening: the word before tonight's low ("noc -6°"), on the temperature digits' baseline
    for lang, word in (("pl", "noc"), ("en", "night")):
        glyph_image(word, L["night_low"]["word_size"], SAND, m_t["cell_h"], m_t["ascent"]).save(
            OUT / f"nl_word{'' if lang == 'pl' else '_en'}.png")
    unit_image("s_pct.png", "%", su, SAND, m_s["cell_h"], m_s["ascent"], pad_left=1)
    glyph_image("--", su, SAND, m_s["cell_h"], m_s["ascent"]).save(OUT / "s_invalid.png")
    m_d = digit_set("d", L["altitude"]["size"], SAND, extra={"minus": "-"})
    glyph_image("--", L["altitude"]["size"], SAND, m_d["cell_h"], m_d["ascent"]).save(OUT / "d_invalid.png")
    # steps and heart rate: their own digit sets; heart rate and altitude show no unit (the heart and mountain
    # icons say what they are), so 35 px fits in the bottom pill
    m_st = digit_set("st", L["steps"]["size"], SAND, extra={"dot": ".", "k": "K"})
    m_st["dot_w"], m_st["k_w"] = Image.open(OUT / "st_dot.png").width, Image.open(OUT / "st_k.png").width
    save_svg("steps.png", L["steps"]["icon_w"], 34, ic_steps(12, 22, 0.85, ACC))
    m_h = digit_set("hb", L["heart"]["size"], SAND)
    glyph_image("--", L["heart"]["size"], SAND, m_h["cell_h"], m_h["ascent"]).save(OUT / "hb_invalid.png")
    bs = L["battery"]["size"]
    m_b = digit_set("b", bs, BATT)
    unit_image("b_pct.png", "%", bs, BATT, m_b["cell_h"], m_b["ascent"], pad_left=1)
    # estimated days left "~9 dni": a "~" image, then "9." with the "." drawn as " dni"
    m_bd = digit_set("bd", bs, SAND)
    tilde = glyph_image("~", bs, SAND, m_bd["cell_h"], m_bd["ascent"], pad_left=0)
    tilde.save(OUT / "bd_tilde.png")
    m_bd["tilde_w"] = tilde.width
    glyph_image(" dni", bs, SAND, m_bd["cell_h"], m_bd["ascent"]).save(OUT / "bd_unit.png")
    # watch not in Polish; room below the baseline for the "y"
    glyph_image(" days", bs, SAND, m_bd["cell_h"], m_bd["ascent"], extra_bottom=int(math.ceil(bs * 0.25))).save(OUT / "bd_unit_en.png")
    al = L["alarm_time"]
    m_a = digit_set("a", al["size"], SAND, stroke=al["stroke"])
    glyph_image("", al["size"], SAND, m_a["cell_h"], m_a["ascent"], width=2).save(OUT / "a_invalid.png")
    # transparent "colon" that pushes the other half of "7:30" off the screen (see src/watchface)
    Image.new("RGBA", (ALARM_GAP, m_a["cell_h"]), (0, 0, 0, 0)).save(OUT / "a_gap.png")
    layout_out["images"]["alarm_gap"] = ALARM_GAP

    # date DD/MM/YY: the "." of the text is drawn as a slash; weekday pictures "PN" ... "NE" (English "MO" ... "SU"),
    # all as wide as the widest one, text on the date's baseline (wd_0 = Monday; wdn_ = the amber night screen)
    dd = L["date"]
    for prefix, col in [("dt", SAND)] + ([("dtn", NIGHT_DATE)] if night_screen else []):
        m_dt = digit_set(prefix, dd["size"], col, extra={"slash": "/"})
        if prefix == "dtn":
            unit_image("n_pct.png", "%", dd["size"], col, m_dt["cell_h"], m_dt["ascent"], pad_left=2)
        wd = "wd" if prefix == "dt" else "wdn"
        for lang, names in WEEKDAYS.items():
            for i, name in enumerate(names):
                glyph_image(name, dd["size"], col, m_dt["cell_h"], m_dt["ascent"], width=dd["weekday_w"]).save(
                    OUT / f"{wd}_{i}{'' if lang == 'pl' else '_en'}.png")

    # time to dusk "2h15": the text "2.15" with the "." drawn as "h"
    digit_set("k", L["dusk"]["size"], SAND, extra={"h": "h", "colon": ":"})
    layout_out["images"]["k"]["h_w"] = Image.open(OUT / "k_h.png").width
    save_svg("dusk.png", 22, 22, ic_moon_crescent(11, 11, 0.85, ARROW))
    # time to sunrise (shown after sunset instead of time to dusk): half sun rising over the horizon
    save_svg("dawn.png", 22, 22, ic_sunrise(11, 17, ARROW))
    # time to civil dusk (the end of real daylight, about 40 min after sunset): the sun just below the horizon
    save_svg("civil.png", 22, 22, ic_civil_dusk(11, 9, ARROW))
    # night (after civil dusk): tonight's low instead of UV; the picture covers the "UV" label printed on the background.
    # Moon = above 0°, snowflake = frost (0° or less): told apart by shape, also in mono and amber
    blk = '<rect x="0" y="0" width="30" height="30" fill="#000"/>'
    save_svg("nl_moon.png", 30, 30, blk + ic_moon_crescent(15, 15, 0.95, ARROW))
    arms = "".join(
        f'<line x1="{15 - 11 * math.cos(math.radians(a)):.1f}" y1="{15 - 11 * math.sin(math.radians(a)):.1f}" '
        f'x2="{15 + 11 * math.cos(math.radians(a)):.1f}" y2="{15 + 11 * math.sin(math.radians(a)):.1f}"/>'
        + "".join(f'<line x1="{15 + s * 6.5 * math.cos(math.radians(a)):.1f}" y1="{15 + s * 6.5 * math.sin(math.radians(a)):.1f}" '
                  f'x2="{15 + s * 6.5 * math.cos(math.radians(a)) + 4 * math.cos(math.radians(a + s * 180 + b)):.1f}" '
                  f'y2="{15 + s * 6.5 * math.sin(math.radians(a)) + 4 * math.sin(math.radians(a + s * 180 + b)):.1f}"/>'
                  for s in (1, -1) for b in (40, -40))
        for a in (90, 30, -30))
    save_svg("nl_frost.png", 30, 30, blk + f'<g stroke="{SNOW}" stroke-width="2.2" stroke-linecap="round">{arms}</g>')
    # trip on: a stopwatch before the time since the start, right of the date (the flag stays for the turnaround)
    save_svg("trip_watch.png", 26, 30, f'<circle cx="13" cy="17" r="9.5" fill="none" stroke="{SAND}" stroke-width="2.6"/>'
             f'<rect x="10" y="2" width="6" height="3.5" rx="1" fill="{SAND}"/><line x1="13" y1="5" x2="13" y2="8" stroke="{SAND}" stroke-width="2"/>'
             f'<path d="M13,11 V17 H18" fill="none" stroke="{SAND}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>')
    digit_set("tr", L["trip"]["size"], SAND, extra={"h": "h"})
    # altitude below -30 m: a circled "?" over the mountain icon = calibrate the altitude
    q = Image.new("RGBA", (26 * SS, 26 * SS), (0, 0, 0, 255))
    qd = ImageDraw.Draw(q)
    qd.ellipse([SS, SS, 25 * SS, 25 * SS], outline=SAND, width=2 * SS)
    qd.text((13 * SS, 13.5 * SS), "?", font=font(18), fill=SAND, anchor="mm")
    q.resize((26, 26), Image.LANCZOS).save(OUT / "alt_q.png")
    # trip on (WYCHODZĘ), before the turnaround: a flag and the time left until you turn back
    save_svg("turn.png", 22, 22, f'<line x1="6" y1="2" x2="6" y2="21" stroke="{ARROW}" stroke-width="2.6" stroke-linecap="round"/>'
             f'<path d="M7.3,2 L19,6.8 L7.3,11.6 Z" fill="{ARROW}"/>')
    # after the turnaround the pressure / weather pill turns into a full bright "WRACAJ TERAZ" (go back now):
    # a filled pill, not an outline, so it stands out by shape too (mono, colour blindness)
    back = Image.new("RGBA", (296 * SS, 52 * SS), (0, 0, 0, 0))
    bd = ImageDraw.Draw(back)
    bd.rounded_rectangle([0, 0, 296 * SS - 1, 52 * SS - 1], radius=26 * SS, fill=ACC)
    pill = back.copy()
    bd.text((148 * SS, 26 * SS), "WRACAJ TERAZ", font=font(34), fill=(0, 0, 0, 255), anchor="mm")
    back.resize((296, 52), Image.LANCZOS).save(OUT / "back.png")
    ImageDraw.Draw(pill).text((148 * SS, 26 * SS), "GO BACK NOW", font=font(34), fill=(0, 0, 0, 255), anchor="mm")
    pill.resize((296, 52), Image.LANCZOS).save(OUT / "back_en.png")  # watch not in Polish

    # TEREN page (tap on the moon phase): rise / set arrows, a moon icon and the outline of its two buttons
    save_svg("t_moon.png", 24, 24, moon_phase_svg(12, 12, 10, 0.25, SAND))
    # round icon buttons (no text: a label in the system font would scroll), 56 x 56, the icon centred
    ring = lambda col: f'<circle cx="28" cy="28" r="26.5" fill="none" stroke="{col}" stroke-width="2"/>'
    stroke = f'fill="none" stroke="{SAND}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'
    # flashlight: three rays, a wide head and the handle; its outline spans y 11..45, centred on 28
    torch_rays = '<line x1="28" y1="16" x2="28" y2="10"/><line x1="21" y1="17" x2="17.5" y2="12"/><line x1="35" y1="17" x2="38.5" y2="12"/>'
    save_svg("b_torch.png", 56, 56, ring(GREY) + f'<g {stroke}>{torch_rays}<path d="M19,20 H37 L32.5,28.5 H23.5 Z"/>'
             '<rect x="23.5" y="28.5" width="9" height="16.5" rx="1.5"/><line x1="26.5" y1="34" x2="29.5" y2="34"/></g>')
    # position: a map pin (opens the Trail Pozycja app, GPS position in big digits)
    save_svg("b_pos.png", 56, 56, ring(GREY) + f'<path d="M28,43 C23,35.5 19.5,30.5 19.5,24.5 A8.5,8.5 0 0 1 36.5,24.5 '
             f'C36.5,30.5 33,35.5 28,43 Z" fill="none" stroke="{SAND}" stroke-width="2.4" stroke-linejoin="round"/>'
             f'<circle cx="28" cy="24.5" r="3.2" fill="{SAND}"/>')
    save_svg("b_diag.png", 44, 44, '<g transform="scale(0.7857)">' + ring(GREY) + f'<circle cx="28" cy="18" r="2.4" fill="{SAND}"/>'
             f'<line x1="28" y1="25" x2="28" y2="39" stroke="{SAND}" stroke-width="3.2" stroke-linecap="round"/></g>')
    # COFNIJ: the way back to the main face, on every page in the same place
    for suffix, label in (("", "COFNIJ"), ("_en", "BACK")):
        back_button(f"b_back{suffix}.png", label, SAND, GREY)
        if night_screen:  # on the white flashlight
            back_button(f"b_back_t{suffix}.png", label, "#3a3a3a", "#3a3a3a")
    # BAZA page (the house on the face): buttons with the text in the picture (a text button would scroll)
    for name, filled, pl, en in (("b_go", True, "DO BAZY", "TO BASE"), ("b_out", True, "WYCHODZĘ", "I'M LEAVING"),
                                 ("b_in", True, "JUŻ W BAZIE", "BACK AT BASE"), ("b_save", False, "ZAPISZ BAZĘ TU", "SAVE BASE HERE")):
        for suffix, label in (("", pl), ("_en", en)):
            base_button(f"{name}{suffix}.png", 300, 62, label, 33, BTN, filled)
    # the fourth one is smaller and grey: rarely needed, and it asks before it deletes
    for suffix, label in (("", "USUŃ BAZĘ"), ("_en", "DELETE BASE")):
        base_button(f"b_del{suffix}.png", 190, 46, label, 25, SAND, False, line=GREY)
    for name, filled, pl, en in (("b_yes", False, "USUŃ", "DELETE"), ("b_keep", True, "ZOSTAW", "KEEP IT")):  # the question
        for suffix, label in (("", pl), ("_en", en)):
            base_button(f"{name}{suffix}.png", 300, 62, label, 33, BTN, filled)
    if night_screen:  # the clock-only night screen: a house and "DO BAZY", straight to the bearing
        for suffix, label in (("", "DO BAZY"), ("_en", "TO BASE")):
            base_button(f"n_base{suffix}.png", 200, 54, label, 31, NIGHT_DATE, False, house=True)
    # NIEBO page: a compass dial with N E S W, the sun now and where it sets
    dial = (f'<circle cx="62" cy="62" r="59" fill="none" stroke="{GREY}" stroke-width="2"/>'
            + "".join(f'<line x1="{62 + 53 * math.sin(math.radians(a)):.1f}" y1="{62 - 53 * math.cos(math.radians(a)):.1f}" '
                      f'x2="{62 + 59 * math.sin(math.radians(a)):.1f}" y2="{62 - 59 * math.cos(math.radians(a)):.1f}" stroke="{GREY}" stroke-width="2"/>'
                      for a in range(0, 360, 45)))
    save_svg("n_dial.png", 124, 124, dial)
    im = Image.open(OUT / "n_dial.png").convert("RGBA")
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(str(FONT_FILE), 17)
    for a, letter in ((0, "N"), (90, "E"), (180, "S"), (270, "W")):
        d.text((62 + 42 * math.sin(math.radians(a)), 62 - 42 * math.cos(math.radians(a))), letter, font=f,
               fill=SAND if letter == "N" else GREY, anchor="mm")
    im.save(OUT / "n_dial.png")
    # sun = a disc with rays, sunrise/sunset point = an empty ring: told apart by shape, also in mono and at night
    sun_rays = "".join(f'<line x1="{12 + 7.5 * math.cos(math.radians(a)):.1f}" y1="{12 + 7.5 * math.sin(math.radians(a)):.1f}" '
                       f'x2="{12 + 11 * math.cos(math.radians(a)):.1f}" y2="{12 + 11 * math.sin(math.radians(a)):.1f}"/>' for a in range(0, 360, 45))
    save_svg("n_sun.png", 24, 24, f'<circle cx="12" cy="12" r="5" fill="{ACC}"/><g stroke="{ACC}" stroke-width="2" stroke-linecap="round">{sun_rays}</g>')
    # main face, under the moon: the sun dot on a half-circle arc over the horizon (sky_0 sunrise .. sky_12 sunset),
    # the arc alone without sun times, and a star (Polaris) after sunset; position, not colour, carries the meaning
    sk = L["sky_icon"]
    cx, cy, ra = sk["w"] / 2, 24, sk["r"]
    base_arc = (f'<line x1="{cx - ra - 4}" y1="{cy}" x2="{cx + ra + 4}" y2="{cy}" stroke="{GREY}" stroke-width="2"/>'
                f'<path d="M{cx - ra},{cy} A{ra},{ra} 0 0 1 {cx + ra},{cy}" fill="none" stroke="{GREY}" stroke-width="1.2"/>')
    save_svg("sky_none.png", sk["w"], sk["h"], base_arc)
    for i in range(sk["steps"] + 1):
        a = math.radians(180 + 180 * i / sk["steps"])
        x, y = cx + ra * math.cos(a), cy + ra * math.sin(a)
        save_svg(f"sky_{i}.png", sk["w"], sk["h"], base_arc + f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5.5" fill="{ACC}"/>')
    pts = " ".join(f"{cx + (10 if i % 2 == 0 else 4.2) * math.cos(math.radians(-90 + 36 * i)):.1f},"
                   f"{13 + (10 if i % 2 == 0 else 4.2) * math.sin(math.radians(-90 + 36 * i)):.1f}" for i in range(10))
    save_svg("sky_star.png", sk["w"], sk["h"], f'<polygon points="{pts}" fill="{SAND}"/>')
    # Polaris on the NIEBO dial at night (under the N), and before the "Gwiazda Polarna" line: a five-point star
    star = " ".join(f"{9 + (8 if i % 2 == 0 else 3.4) * math.cos(math.radians(-90 + 36 * i)):.1f},"
                    f"{9 + (8 if i % 2 == 0 else 3.4) * math.sin(math.radians(-90 + 36 * i)):.1f}" for i in range(10))
    save_svg("n_star.png", 18, 18, f'<polygon points="{star}" fill="{SAND}"/>')
    world_map(layout_out, night_screen)
    save_svg("n_set.png", 16, 16, f'<circle cx="8" cy="8" r="6" fill="none" stroke="{ORANGE}" stroke-width="2.5"/>')
    if night_screen:  # once, in the main folder: the flashlight screen is white, also at night
        # SOS button, label drawn into the picture so it cannot scroll
        sos = Image.new("RGBA", (120 * SS, 48 * SS), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sos)
        sd.rounded_rectangle([SS, SS, 119 * SS, 47 * SS], radius=23 * SS, outline=(58, 58, 58, 255), width=2 * SS)
        sd.text((60 * SS, 24 * SS), "SOS", font=font(26), fill=(58, 58, 58, 255), anchor="mm")
        sos.resize((120, 48), Image.LANCZOS).save(OUT / "b_sos.png")
        # 1.12.0: switch between the white light and the dim amber one (keeps night vision), in both languages
        for name, label in (("b_dim", "NOC"), ("b_dim_en", "NIGHT"), ("b_white", "BIAŁA"), ("b_white_en", "WHITE")):
            pill = Image.new("RGBA", (120 * SS, 48 * SS), (0, 0, 0, 0))
            pd = ImageDraw.Draw(pill)
            pd.rounded_rectangle([SS, SS, 119 * SS, 47 * SS], radius=23 * SS, outline=(58, 58, 58, 255), width=2 * SS)
            pd.text((60 * SS, 24 * SS), label, font=font(24), fill=(58, 58, 58, 255), anchor="mm")
            pill.resize((120, 48), Image.LANCZOS).save(OUT / f"{name}.png")

    # pressure: gauge icon until there is enough history, then a trend arrow
    save_svg("baro.png", 30, 30, ic_baro(15, 15, 1.15, SAND))
    for name, col, up, flat in (("trend_up", SAND, True, False), ("trend_down", SAND, False, False),
                                ("trend_fast", ORANGE, False, False), ("trend_steady", SAND, True, True)):
        if flat:
            body = (f'<path d="M4,15 H26 M20,9 L26,15 L20,21" fill="none" stroke="{col}" stroke-width="3.2" '
                    f'stroke-linecap="round" stroke-linejoin="round"/>')
        elif name == "trend_fast":
            # fast fall: one shaft with two arrowheads, so it differs by shape too, not only by colour
            # (colour-blind users, the mono face and the amber night face all see it)
            body = (f'<path d="M15,3 V26 M8,13 L15,20 L22,13 M8,19 L15,26 L22,19" fill="none" '
                    f'stroke="{col}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>')
        else:
            body = ic_arrow(15, 15, col, up)
        save_svg(f"{name}.png", 30, 30, body)

    # battery level icons (6 levels)
    for i, pct in enumerate([5, 20, 40, 60, 80, 100]):
        fill = LOW if i == 0 else MOSS
        fw = 17 * pct / 100
        icon = lambda line, inside: (  # noqa: E731
            f'<rect x="1" y="1" width="22" height="11" rx="2.5" fill="none" stroke="{line}" stroke-width="1.5"/>'
            f'<rect x="24.5" y="4.5" width="2" height="4" rx="1" fill="{line}"/>'
            f'<rect x="3.5" y="3.5" width="{fw:.1f}" height="6" rx="1" fill="{inside}"/>')
        save_svg(f"bat_{i}.png", 27, 13, icon(MOSS, fill))
        if night_screen:  # larger, for the clock-only night screen
            save_svg(f"n_bat_{i}.png", 41, 20, f'<g transform="scale(1.52)">{icon(NIGHT_DATE, NIGHT_DATE)}</g>')

    # weather icons 48x44 (drawn on a 44x40 grid, scaled 1.1)
    for i, body in weather_icons().items():
        save_svg(f"w_{i}.png", 48, 44, f'<g transform="scale(1.1)">{body}</g>')

    # moon phases (30)
    for i in range(30):
        save_svg(f"moon_{i}.png", 32, 32, moon_phase_svg(16, 16, 14, i / 30, SAND).replace('stroke-width="1.6"', 'stroke-width="2.2"'))

    # version mark right of the S: "v" + the version from package.json (dim, shown briefly after a wake)
    v = L["version"]
    ver = "v" + json.loads((ROOT / "package.json").read_text())["version"]
    m_v = cap_height(v["size"]) + 2
    vim = glyph_image(ver, v["size"], VER, m_v + 4, m_v)
    vim.save(OUT / "version.png")
    # 1.13.0: centred at the bottom (the S is gone), whatever the length of the version
    layout_out["images"]["version"] = {"text": ver, "ascent": m_v, "x": rnd(227 - vim.width / 2)}

    # alarm-on indicator
    save_svg("alarm_on.png", 26, 26, ic_alarm(13, 13, 1.0, SAND))

    # current-second highlight: 60 small images, each centred on its tick
    s = L["seconds"]
    box = s["box"]
    pos = []
    for i in range(60):
        maj = i % 5 == 0
        ln = (s["major"] if maj else s["minor"]) * s["grow"]
        mid = P(i * 6, s["outer"] - ln / 2)
        x0, y0 = rnd(mid[0]) - box // 2, rnd(mid[1]) - box // 2
        a, b = P(i * 6, s["outer"] - ln), P(i * 6, s["outer"])
        sw = 3 if maj else 2.4
        save_svg(f"sec_{i}.png", box, box,
                 f'<line x1="{a[0]-x0:.2f}" y1="{a[1]-y0:.2f}" x2="{b[0]-x0:.2f}" y2="{b[1]-y0:.2f}" '
                 f'stroke="{ORANGE}" stroke-width="{sw}" stroke-linecap="round"/>')
        pos.append([x0, y0])
    layout_out["seconds"] = pos


def zone_groups(zones: list[dict]) -> list[int]:
    """Cities with the same time and the same summer time rule share one group (one lit picture on the map)."""
    keys = list(dict.fromkeys((z["std"], z["dst"]) for z in zones))
    return [keys.index((z["std"], z["dst"])) for z in zones]


def world_taps(zones: list[dict], groups: list[int], index: Image.Image) -> list[list[int]]:
    """Tap zones of the map, [x, y, w, h, city]: a BUTTON does not say where it was tapped, so the map has many of them.

    Every cell of a grid opens the nearest city that keeps the time of most land in the cell (at sea: the nearest city);
    neighbours with the same city are one button.
    """
    m = L["world"]
    cols, rows, px, k = 24, 5, m["w"] / 360, index.width / m["w"]
    at = [((z["lon"] + 180) * px, (m["lat0"] - z["lat"]) * px) for z in zones]
    taps: list[list[int]] = []
    for r in range(rows):
        y0, y1 = rnd(r * m["h"] / rows), rnd((r + 1) * m["h"] / rows)
        for c in range(cols):
            x0, x1 = rnd(c * m["w"] / cols), rnd((c + 1) * m["w"] / cols)
            inside = [i for i, (x, y) in enumerate(at) if int(x * cols / m["w"]) == c and int(y * rows / m["h"]) == r]
            land = index.crop((int(x0 * k), int(y0 * k), int(x1 * k), int(y1 * k))).histogram()[1:max(groups) + 2]
            same = [i for i, g in enumerate(groups) if max(land) and g == land.index(max(land))]
            mid = ((x0 + x1) / 2, (y0 + y1) / 2)
            city = min(inside or same or range(len(at)), key=lambda i: math.dist(at[i], mid))
            if taps and taps[-1][4] == city and taps[-1][1] == m["y"] + y0:
                taps[-1][2] += x1 - x0
            else:
                taps.append([m["x"] + x0, m["y"] + y0, x1 - x0, y1 - y0, city])
    return taps


def world_map(layout_out: dict, first: bool) -> None:
    """The world map (dim land) and, for every group of cities, its land lit: cropped pictures laid on top of the map."""
    m = L["world"]
    zones = json.loads((ROOT / "tools" / "world_zones.json").read_text())
    groups = zone_groups(zones)
    index = Image.open(ROOT / "tools" / "data" / "world-zones.png").convert("L")

    def picture(mask: Image.Image, color: str) -> Image.Image:
        im = Image.new("RGBA", (m["w"], m["h"]), color)
        im.putalpha(mask.resize((m["w"], m["h"]), Image.BOX))
        return im

    picture(index.point(lambda v: 255 if v else 0), LAND).save(OUT / "map.png")
    boxes = []
    for g in range(max(groups) + 1):
        lit = picture(index.point(lambda v, g=g: 255 if v == g + 1 else 0), ACC)
        box = lit.getchannel("A").getbbox() or (0, 0, 1, 1)
        lit.crop(box).save(OUT / f"map_{g}.png")
        boxes.append([m["x"] + box[0], m["y"] + box[1]])
    # the city = a full dot, home = a ring: told apart by shape
    save_svg("m_city.png", 16, 16, f'<circle cx="8" cy="8" r="6" fill="{DOT}" stroke="#000" stroke-width="2"/>')
    save_svg("m_home.png", 16, 16, f'<circle cx="8" cy="8" r="5" fill="#000" stroke="{DOT}" stroke-width="2.4"/>')
    for name, s in (("b_prev", -1), ("b_next", 1)):  # one zone west / east
        save_svg(f"{name}.png", 68, 68, f'<circle cx="34" cy="34" r="31.5" fill="none" stroke="{SAND}" stroke-width="3"/>'
                 f'<path d="M{34 - 7 * s},20 L{34 + 8 * s},34 L{34 - 7 * s},48" fill="none" stroke="{SAND}" stroke-width="5" '
                 'stroke-linecap="round" stroke-linejoin="round"/>')
    # the main face, before the time of the chosen city
    save_svg("globe.png", 28, 28, f'<g fill="none" stroke="{SAND}" stroke-width="2.4"><circle cx="14" cy="14" r="12"/>'
             '<ellipse cx="14" cy="14" rx="5" ry="12"/><line x1="2" y1="14" x2="26" y2="14"/></g>')
    # on NIEBO: a globe, opens this page
    save_svg("b_world.png", 56, 56, f'<circle cx="28" cy="28" r="26.5" fill="none" stroke="{GREY}" stroke-width="2"/>'
             f'<g fill="none" stroke="{SAND}" stroke-width="2.4"><circle cx="28" cy="28" r="15.5"/>'
             '<ellipse cx="28" cy="28" rx="6.5" ry="15.5"/><line x1="12.5" y1="28" x2="43.5" y2="28"/></g>')
    if first:
        layout_out["world"] = {
            "taps": world_taps(zones, groups, index),
            "boxes": boxes,
            "zones": [{**{k: v for k, v in z.items() if k != "tz"}, "map": g} for z, g in zip(zones, groups)],
        }


def base_button(name: str, w: int, h: int, label: str, size: int, col: str, filled: bool, house: bool = False, line: str = "") -> None:
    """A pill button with its text: filled with black text, or an outline with coloured text; `house` = icon first, `line` = outline colour."""
    icon = ic_house(33, h / 2 + 1, 13, col) if house else ""
    save_svg(name, w, h, f'<rect x="1.5" y="1.5" width="{w - 3}" height="{h - 3}" rx="{h / 2 - 1.5}" '
             f'fill="{col if filled else "none"}" stroke="{line or col}" stroke-width="{2 if house or line else 3}"/>{icon}')
    im = Image.open(OUT / name).convert("RGBA")
    text = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
    x = (w + (42 if house else 0)) / 2
    ImageDraw.Draw(text).text((x * SS, h / 2 * SS), label, font=font(size), fill="#000000" if filled else col, anchor="mm")
    im.alpha_composite(text.resize((w, h), Image.LANCZOS))
    im.save(OUT / name)


def back_button(name: str, label: str, col: str, line: str) -> None:
    """COFNIJ / BACK, 160 x 48: an outline, an arrow to the left and the word."""
    im = Image.new("RGBA", (160 * SS, 48 * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([SS, SS, 159 * SS, 47 * SS], radius=23 * SS, outline=line, width=round(2.5 * SS))
    d.line([38 * SS, 24 * SS, 18 * SS, 24 * SS], fill=col, width=3 * SS)
    d.line([26 * SS, 16 * SS, 18 * SS, 24 * SS, 26 * SS, 32 * SS], fill=col, width=3 * SS, joint="curve")
    d.text((93 * SS, 24 * SS), label, font=font(27), fill=col, anchor="mm")
    im.resize((160, 48), Image.LANCZOS).save(OUT / name)


def position_app_icon() -> None:
    """Icon of the Trail Pozycja mini app (apps/pozycja): the map pin on black, 248 x 248."""
    global OUT
    OUT = ROOT / "apps" / "pozycja" / "assets" / "trex2"
    OUT.mkdir(parents=True, exist_ok=True)
    save_svg("icon.png", 248, 248, '<circle cx="124" cy="124" r="122" fill="#000000" stroke="#8fb37a" stroke-width="4"/>'
             '<path d="M124,200 C102,166 86,144 86,118 A38,38 0 0 1 162,118 C162,144 146,166 124,200 Z" fill="#8fb37a"/>'
             '<circle cx="124" cy="118" r="14" fill="#000000"/>')
    # COFNIJ, the same pictures as on the face: day and amber
    face = ROOT / "faces" / "color" / "assets" / "trex2"
    for suffix in ("", "_en"):
        for folder, night in (("", ""), ("night/", "_n")):
            (OUT / f"b_back{night}{suffix}.png").write_bytes((face / f"{folder}b_back{suffix}.png").read_bytes())
    # transparent picture of the full-screen tap (refresh)
    Image.new("RGBA", (4, 4), (0, 0, 0, 0)).save(OUT / "empty.png")


if __name__ == "__main__":
    import sys

    os.chdir(ROOT)
    for v in (sys.argv[1:] or ["color", "mono"]):
        main(v)
    position_app_icon()
