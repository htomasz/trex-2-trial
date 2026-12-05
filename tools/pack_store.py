#!/usr/bin/env python3
"""Builds upload packages for watch-face stores (e.g. amazfitwatchfaces.com).

    python3 tools/pack_store.py               # zeus build both variants, then pack
    python3 tools/pack_store.py --skip-build  # only pack the .zab files already in faces/*/dist

For each variant it writes to dist/store/:
  Trail-<variant>-<version>.zab          the package Zepp's tools build (install via QR / Zepp app)
  Trail-<variant>-<version>-device.zip   the watch part inside the .zab (stores that ask for "device.zip")
  Trail-<variant>-preview-*.png          454x454 screenshots made from the real face images
  description.en.md, description.pl.md, tags.txt, CHANGES.md   texts for the store listing (from store/)

`zeus build` needs the Zepp CLI and a Zepp login (the installer sets both up); it is looked up in
$ZEUS, then ~/.trail-watchface (macOS/Linux) or %LOCALAPPDATA%\\trail-watchface (Windows), then PATH.
"""
from __future__ import annotations

import argparse
import io
import json
import os
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VARIANTS = ("color", "mono")
PREVIEWS = ("day", "night-full", "zones")


def find_zeus() -> str:
    if os.environ.get("ZEUS"):
        return os.environ["ZEUS"]
    home = Path(os.environ.get("LOCALAPPDATA", "")) / "trail-watchface" if os.name == "nt" \
        else Path.home() / ".trail-watchface"
    local = home / "zeus" / "node_modules" / ".bin" / ("zeus.cmd" if os.name == "nt" else "zeus")
    if local.exists():
        return str(local)
    found = shutil.which("zeus")
    if found:
        return found
    sys.exit("zeus not found: run the installer once (it installs it), or set ZEUS=/path/to/zeus")


def device_zip(zab: Path) -> bytes:
    """The device.zip inside the first .zpk of a .zab (a .zab is a zip of .zpk files, a .zpk a zip of parts)."""
    with zipfile.ZipFile(zab) as outer:
        zpks = sorted(n for n in outer.namelist() if n.endswith(".zpk"))
        if not zpks:
            raise ValueError(f"{zab.name}: no .zpk inside")
        with zipfile.ZipFile(io.BytesIO(outer.read(zpks[0]))) as zpk:
            names = [n for n in zpk.namelist() if Path(n).name == "device.zip"]
            if not names:
                raise ValueError(f"{zab.name}: no device.zip inside {zpks[0]}")
            return zpk.read(names[0])


def pack(faces: Path, out: Path, version: str, build: bool, if_built: bool = False) -> list[Path]:
    out.mkdir(parents=True, exist_ok=True)
    written = []
    zeus = find_zeus() if build else None
    for v in VARIANTS:
        project = faces / v
        if build:
            subprocess.run([zeus, "build"], cwd=project, check=True)
        zabs = sorted((project / "dist").glob("*.zab"), key=lambda p: p.stat().st_mtime)
        base = f"Trail-{v}-{version}"
        if zabs:
            shutil.copyfile(zabs[-1], out / f"{base}.zab")
            (out / f"{base}-device.zip").write_bytes(device_zip(zabs[-1]))
            written += [out / f"{base}.zab", out / f"{base}-device.zip"]
        elif if_built:
            print(f"warning: no .zab in {project / 'dist'}, packing texts and previews only", file=sys.stderr)
        else:
            sys.exit(f"no .zab in {project / 'dist'}: run without --skip-build")
        for p in PREVIEWS:
            src = ROOT / "docs" / "images" / f"{v}-{p}.png"
            if src.exists():
                shutil.copyfile(src, out / f"Trail-{v}-preview-{p}.png")
                written.append(out / f"Trail-{v}-preview-{p}.png")
    for text in sorted((ROOT / "store").glob("*")):
        if text.name != "README.md":
            shutil.copyfile(text, out / text.name)
            written.append(out / text.name)
    (out / "CHANGES.md").write_text(changes(version))
    written.append(out / "CHANGES.md")
    return written


def changes(version: str) -> str:
    """The CHANGELOG.md section of this version."""
    lines, keep = [], False
    for line in (ROOT / "CHANGELOG.md").read_text().splitlines():
        if line.startswith("## ["):
            keep = line.startswith(f"## [{version}]")
        if keep:
            lines.append(line)
    return "\n".join(lines) + "\n"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--skip-build", action="store_true", help="pack the existing faces/*/dist/*.zab")
    ap.add_argument("--if-built", action="store_true", help="skip variants without a .zab instead of failing")
    ap.add_argument("--faces", type=Path, default=ROOT / "faces", help=argparse.SUPPRESS)
    ap.add_argument("--out", type=Path, default=ROOT / "dist" / "store")
    args = ap.parse_args()
    version = json.loads((ROOT / "package.json").read_text())["version"]
    for f in pack(args.faces, args.out, version, not args.skip_build, args.if_built):
        print(f.relative_to(args.out.parent.parent) if f.is_relative_to(args.out.parent.parent) else f)


if __name__ == "__main__":
    main()
