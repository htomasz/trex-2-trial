# Contributing

Thanks for helping! Issues and pull requests are welcome in Polish or English.

## Project layout

| Path | What it is |
| --- | --- |
| `src/watchface/index.js` | Watch-face code (the only place to edit logic) |
| `src/app.template.json` | `app.json` template shared by both variants |
| `tools/generate_assets.py` | Draws every image (layout, palettes, icons) |
| `tools/world_map.py`, `tools/world_zones.json` | Time zones of the world time page: cities, names, and the map (run by hand when they change) |
| `tools/sync-faces.mjs` | Builds `faces/color` and `faces/mono` from `src/` |
| `tools/preview.py` | Renders real previews into `docs/images/` |
| `tools/sim/simulate.mjs` | Small Zepp OS simulator used by tests and previews |
| `tools/pack_store.py` | Builds store upload packages (`npm run pack:store`) |
| `tools/pin-node.mjs` | Pins the Node.js version and SHA-256 sums used by the installers |
| `tools/verify-signatures.mjs` | Checks that npm signed every package in the `zeus-cli` lockfile (used by CI) |
| `faces/<variant>/` | Ready-to-install Zepp OS projects (generated, committed) |
| `install/` | Installers for non-technical users |
| `test/` | `node:test` suite |
| `docs/` | User manual (PL `manual.md`, EN `manual.en.md`), [technical docs](docs/technical.md), GitHub Pages site |

## Setup

```bash
npm ci
python3 -m pip install -r tools/requirements.txt
# the asset generator needs the Coda font visible to fontconfig (Linux/macOS):
mkdir -p ~/.fonts && cp tools/fonts/*.ttf ~/.fonts/ && fc-cache -f
```

## Workflow

1. Edit `src/` (code) or `tools/generate_assets.py` (design).
2. `npm run build:faces` – regenerates images, syncs both faces, renders previews.
3. `npm run check` – lint and tests.
4. Try it on a watch: `cd faces/color && npx zeus preview`.
5. Update the docs that describe your change (`README.md`, `README.en.md`, `docs/manual*.md`);
   a test checks that relative links and images resolve.
6. Add a line to `CHANGELOG.md` under **Unreleased**.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:` …).

## Repository rules

- `main` is protected: changes go through pull requests with green CI (lint, tests, assets, installers, CodeQL).
- GitHub Actions are pinned to full commit SHAs (with the version in a comment); Dependabot updates them monthly.
- Workflows get the least permissions they need (`contents: read` by default).
- Tool versions are pinned in one place each: Node in `.nvmrc`, Python packages in `tools/requirements.in`
  (with checksums in `tools/requirements.txt`; the command to regenerate it is in the first line),
  `@zeppos/zeus-cli` in `install/zeus/package.json`. The installers and the workflows install it with `npm ci`, only from
  `install/zeus/package-lock.json`. The `overrides` there replace old packages with known vulnerabilities by fixed ones;
  after a change run `npm install --ignore-scripts` in a copy of that folder, then check that `npm ci --ignore-scripts`,
  `npm audit` and `zeus build` still pass there.
- The Node.js the installers download is pinned with SHA-256 sums. To move to a new version run
  `node tools/pin-node.mjs vX.Y.Z`, review the diff and commit.

## Tests

`npm test` runs these suites with `node:test`:

| File | What it covers |
| --- | --- |
| `test/logic.test.js` | Unit tests of the face logic: night hours, pressure trend thresholds, battery-days estimate, time to dusk and sunrise (midnight, polar day/night, missing data), sensor readers, saved history, worst-case widths of every value, installer safety |
| `test/watchface.test.js` | The whole face in the simulator: modes, tap zones (size, no overlap, docs tables match), night images without blue, bolder amber text, storm arrow shape and vibration, seconds ring and version mark timing, battery (flash writes, redundant updates), alarm split, generated files in sync, pinned actions and tools, documentation links |
| `test/position.test.js` | Trail Pozycja, run in `tools/sim/position.mjs`: when a GPS position counts as confirmed, coordinate formats, MGRS, saving and replacing the base, the way back, dusk, texts that fit |
| `test/fuzz.test.js` | Property-based tests ([fast-check](https://fast-check.dev/)): hundreds of random inputs per rule, looking for crashes and impossible results |

Tests that need Python with Pillow skip themselves when it is missing; CI runs them in the assets job.

## Photos of the real watch

See [docs/images/photos/README.md](docs/images/photos/README.md): file names, size limit and no GPS location
(a test checks it).

## Releasing

1. Bump `version` in `package.json`, run `npm run build:faces` (it also redraws the `vX.Y.Z` mark on the face; a test
   fails if you forget), move the changelog entries to the new version.
2. Tag `vX.Y.Z` and push the tag. The release workflow builds the installer package, attaches it with
   `SHA256SUMS.txt` and signs a build provenance attestation (see [SECURITY.md](SECURITY.md)).

## Publishing on watch-face stores

`npm run pack:store` builds both variants with `zeus build` (needs a Zepp login, which the installer sets up) and
writes to `dist/store/`: the `.zab` packages, the `device.zip` inside them (what amazfitwatchfaces.com asks for)
454×454 previews and the listing texts from `store/`. `npm run pack:store -- --skip-build` only repacks existing builds.
Every GitHub release attaches the same kit as `Trail-T-Rex2-X.Y.Z-store.zip`. amazfitwatchfaces.com has no public
upload API, so the upload itself is manual: download the kit from the release and upload `device.zip` there.
