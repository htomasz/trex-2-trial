# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.19.0] - 2027-01-01

World time. Only the face has to be installed again (installer: 1 or 2); Trail Pozycja has not changed.

### Added
- **World time page**: the globe on the NIEBO page opens a map of the world. Tap a place, or step zone by zone with the arrows: the
  city, its time, the day and the difference (`jutro, +8 h`), the name of the zone, and the time at home. All land with the same time is
  lit. Summer time included (52 cities, IANA rules 2026f).
- **Main face**: the time of the chosen city next to the date, after a globe; the date has no year then. Tap it to open the map. To remove
  it choose your own zone. During a trip the stopwatch keeps this place.

### Security
- Fixed versions of packages with newly reported vulnerabilities (12 reports from December 2026): minimatch, glob, tar, ws
  and axios inside Zepp's build tool, and minimatch used by ESLint. They are only used to build, install and test;
  nothing on the watch changes.

### Fixed
- `test/fuzz.test.js` works with fast-check 5 (it has no default export any more); `npm test` failed since that update.

### Changed
- Project site and README: five photos of the real watch at night (1.18.1) instead of one from 1.12.5: the clock-only screen, the
  full face, TEREN, NIEBO and BAZA.

## [1.18.1] - 2026-12-30

### Changed
- Night screen: the date is lower, as far from the time as the battery above it. The small moon under the date is gone: it was
  only a decoration (the real moon phase is on the full face).

## [1.18.0] - 2026-12-30

A visible way back from every screen. Install both the face and Trail Pozycja again (installer: 1 or 2, then 3).

### Added
- **`← COFNIJ`** (`← BACK`) at the bottom centre of every page: TEREN, NIEBO, BAZA, diagnostics, flashlight, and all of Trail
  Pozycja (position, DO BAZY, saving and deleting the base). It always leads to the full main face, at night to the amber
  one, not to the clock-only screen. In Trail Pozycja a swipe to the right does the same.
- Night screen (22:00 to dawn): the battery percentage above the time.

### Changed
- To make room, texts moved up a little and some on DO BAZY are slightly smaller; the buttons on the BAZA page are 62 px high (were 68);
  the "i" on TEREN is left of `COFNIJ`; SOS on the flashlight moved up. A tap outside the buttons still closes the face's pages.
- After Trail Pozycja was opened from the face, the next wake within 5 minutes shows the full face, also at night.
- Diagnostics: the version is in the title.

### Fixed
- Diagnostics opened by day and again at night is drawn in amber and above the amber face.

## [1.17.1] - 2026-12-29

### Fixed
- Night screen: the `DO BAZY` button shows only when a base is saved. The face cannot read the base itself, so it remembers
  `ZAPISZ BAZĘ TU` and `USUŃ BAZĘ`; for a base saved with an older version tap the house and `DO BAZY` once.

### Changed
- The question before deleting the base is on the BAZA page now, so the face knows the answer.
- Tests: the random test of the steps no longer fails now and then on input the watch cannot give.

## [1.17.0] - 2026-12-29

### Added
- BAZA page: a small `USUŃ BAZĘ` button at the bottom deletes the saved base. Trail Pozycja shows when it was saved and asks
  `USUŃ` / `ZOSTAW` first; it needs no GPS. Install both the face and Trail Pozycja again (installer: 1 or 2, then 3).

## [1.16.0] - 2026-12-29

One place for the way back: the house on the face. Install both the face and Trail Pozycja again (installer: 1 or 2, then 3).

### Added
- **House** at the right end of the steps pill: opens the new **BAZA** page (BASE) with three big buttons.
  - `ZAPISZ BAZĘ TU` saves your camp or car once; it stays for the next days until you save a new one. If a base already
    exists somewhere else, it asks `ZASTĄP` / `ZOSTAW` first.
  - `WYCHODZĘ` starts the countdown to be back before dark (the former flag), at once and without GPS; `JUŻ W BAZIE` ends it.
  - `DO BAZY` shows the bearing in big digits, the direction in words, the distance with the time it was measured, and the
    time until you turn back, until dusk or until dawn. `! NIE ZDĄŻYSZ` when the walk takes longer than the light lasts.
- Night screen (22:00 to dawn): a `DO BAZY` button under the date, one tap to the direction.
- The project site and the manuals explain the base step by step, with an example.

### Changed
- Steps are shown in thousands, rounded down: `0.1K`, `1K`, `8.3K`; below 100 the exact number.
- The compass icon moved to the middle of the steps pill. There are 15 tap zones now.
- Trail Pozycja, position: coordinates 60 px (were 48), MGRS 43 px (was 36), degrees and minutes 28 px (were 22). A tap
  anywhere measures again. Everything about the base moved to the house.
- Trail Pozycja opened by the face at night is amber too.
- TEREN: the position pin took the flag's place, diagnostics is centred at the bottom, the small line under the dusk time is
  gone.

### Removed
- The flag on TEREN and its line `zawracaj o …`: the countdown is on the main face and on the BAZA page.
- `USUŃ BAZĘ`: saving a new base replaces the old one.

### Fixed
- The manuals said to add the magnetic difference to the bearing with a needle compass; an eastern one is subtracted.

## [1.15.0] - 2026-12-28

Bigger text on the face, TEREN, NIEBO and the BAZA view, easier to read at any age.

### Changed
- Main face: every value except the time is 3 px bigger: pressure, temperature, UV, countdown, steps, heart rate and
  altitude 35 px, date 38, battery 30, next alarm 25, trip time 33, also the `UV` label, `noc` and the version mark.
  The time, the icons and `N` stay as they were. `noc -12°` and a long countdown (`14h51`) are kept apart.
- TEREN: texts 3 px bigger, the climb line 1 px; the 3-day temperatures stay, `-12°/-18°` already fills its column.
- NIEBO: texts 3 px bigger, the full-darkness line 2 px, the moon line 1 px; the title already reaches the round edge.
- Trail Pozycja, BAZA: texts 3 px bigger, the two buttons 2 px and a bit wider. The position view does not change,
  except its two buttons and the low-battery line.
- Shorter texts where the bigger ones would not fit: `dojście ~45 min` instead of `dojście ok. 45 min`, `światło: brak`,
  `brak odczytu`; in English `dusk at 16:14` / `dawn at 07:14` instead of `light till` / `light from`.

### Fixed
- The pictures of the diagnostics screen in the docs showed the main face since 1.11.0; they show the screen again.

### Security
- `tools/verify-signatures.mjs` encodes the whole package name in the address, not only the first `/` (CodeQL).
- Pillow (draws the images, not on the watch) has a new reported vulnerability without a fixed version. It is in
  `ImageMath`, which we do not use, so it is listed with the reason and an end date in `tools/osv-scanner.toml`.

## [1.14.0] - 2026-12-22

A safer way to build and install; the face and Trail Pozycja work exactly as in 1.13.0 (only the version mark changes).

### Security
- Zepp's build tool (`zeus-cli`) and all the packages it needs are now pinned with sha512 checksums in
  `install/zeus/package-lock.json`. CI, releases and the installers use only `npm ci` from that file, and no package
  runs its own install script (Scorecard: Pinned-Dependencies).
- Old packages inside `zeus-cli` with known vulnerabilities (tar, lodash, sharp and others, 31 reports in `npm audit`)
  are replaced with fixed versions: 0 reports now. The built `.zab` files have the same contents as before.
- Releases include their signed build provenance as a file (`*.intoto.jsonl`), covering every `.zip` and `.zab`
  (Scorecard: Signed-Releases).
- CI checks npm's signature of every `zeus-cli` package with `tools/verify-signatures.mjs`; `npm audit signatures`
  stopped there with `EMISSINGSIGNATUREKEY` on a correctly signed package.
- Python packages for the images are pinned with sha256 checksums (`--require-hashes`).
- Updated GitHub Actions and ESLint (Dependabot).

### Added
- Property-based tests with random input (`test/fuzz.test.js`, fast-check) for the face and Trail Pozycja
  (Scorecard: Fuzzing).

### Changed
- Installers: a new `zeus-cli` lockfile in a newer Trail is picked up automatically (before, the first installed version
  stayed). A system Node.js is used from version 22.12 (was 22.0); with an older one the installer downloads its own, as
  before.

### Documentation
- The project site (htomasz.github.io/trex-2-trial) has a new look, the same as htomasz.github.io: dark, big readable
  text, a round watch picture at the top, cards with what the face shows, the TEREN, NIEBO, flag and flashlight
  screens, Trail Pozycja with the base, the real photo at night and the installation in 4 steps with buttons for
  Windows, macOS and Linux. Own layout and style (`docs/_layouts/`, `docs/assets/css/trail.css`) instead of the old
  `jekyll-theme-minimal`; the manual and install pages use it too, with a PL/EN switch. New English start page
  `docs/en.md`. No JavaScript, no cookies, no tracking (strict Content-Security-Policy).
- The site shows the current version from `docs/_config.yml`; a test checks that it matches `package.json`.

## [1.13.0] - 2026-12-20

Everything on the screen explains itself (the user's rule): short plain words, a "!" pill for a warning, no advice.

### Added
- Trail Pozycja, BAZA: will you be back before dark? Under the azimuth one green line `zdążysz przed zmrokiem`, or a
  `!` pill `! NIE ZDĄŻYSZ PRZED ZMROKIEM` / `! JUŻ CIEMNO`, and below it why: `dojście ok. 1 h, ciemno o 16:27`.
  Walk = the straight line × 1.3 (paths wind) at 4 km/h; civil dusk from the GPS position itself (checked against the
  astral library: Kraków, Sydney, Svalbard). The `z kompasem albo cieniem (NIEBO)` line is gone to make room.
- Trail Pozycja: `! bateria 18%` (orange) under the buttons below 20 %.
- TEREN: one warning pill at a time, from the daily forecast (the face cannot read the current temperature or the
  humidity as numbers): `! zimno i mokro` (rain, sleet or wet snow on a day of 10° or less), `! w nocy mróz -6°`,
  `! upał` (30° or more, until dusk). Without a warning or an old forecast: the humidity (`wilgotność 82%`).
- Below 20 % battery the face saves by itself, nothing to set: no seconds ring, TEREN and NIEBO do not keep the
  screen on.

### Changed
- Main face, tidier: no E, S, W letters on the rim (they looked like a compass; N stays at the top), no small `hPa`,
  humidity moved to TEREN, in the evening `noc -6°` instead of a bare `-6°` next to the current temperature.
- Main face, aligned (v82): arrow + pressure and weather + temperature centred in their halves of the pill; UV (or
  `noc -6°`) right under the pressure half and the dusk countdown under the weather half (tap zones 173 × 50 each);
  the version mark centred at the bottom. Anatomy numbers: 6 (humidity) is gone, 7–18 are now 6–17.
- NIEBO: the moon icon sits right before its text, the pair centred.
- Trail Pozycja: no `podaj ratownikom` under a fresh position; GPS stays live 15 s after the fix (was 60 s), 0 s on a
  low battery; once GPS is off the screen stays on 30 s (10 s on a low battery) instead of the whole search time.

### Documentation
- The tap-zone pictures (`docs/images/*-zones.png`) name every zone right again (the date row was labelled ZACHÓD,
  the steps KALENDARZ, the moon BAROMETR since 1.10.0).
- New real photo `docs/images/photos/noc-pelna.jpg`: the whole amber face on a T-Rex 2 in the evening, version 1.12.5
  (bigger values, weekday + date, dimmer bezel letters). Without any metadata, 1600 px.
- The photo caption now tells the truth: 18:38 in the evening (after dusk, before 22:00), full face without a tap,
  only cropped (the old caption still described the 0:47 photo).

## [1.12.5] - 2026-12-20

### Changed
- Trail Pozycja: the MGRS grid reference is bigger (28 → 36 px). The `112` after the time is gone (it was only a
  reminder of the emergency number and was unclear): `z godz. 18:27`, and `podaj ratownikom` after a fresh fix.

## [1.12.4] - 2026-12-20

### Changed
- TEREN and NIEBO keep the screen on while open (up to 60 s, `PAGE_ON_S`), so they do not go dark while you read.
  Closing the page gives back the watch's own screen timeout at once.

## [1.12.3] - 2026-12-20

### Fixed
- Trail Pozycja: the base still was not kept on the T-Rex 2 (1.12.2 showed `nie zapisano, tylko do wyjścia`). It is
  now written first to a file of the app (`@zos/fs`, `trail_base.json`), then to the two stores as before. If none
  keeps it, the line under the warning says what each one did (`fs:ok sys:w! ls:0`), so a photo shows why.

## [1.12.2] - 2026-12-20

### Fixed
- Trail Pozycja: the base was not kept on the watch (`localStorage` saved nothing). It is now saved in the system
  key-value store the Trail face already uses on the T-Rex 2 (`hmFS.SysProSetChars`), with `localStorage` as a second
  copy, and read back right away: if neither keeps it, the base view says `nie zapisano, tylko do wyjścia`
  instead of a save time. Button errors are shown on the screen too.

### Changed
- Trail Pozycja: one base only. **NOWA BAZA** is now **USUŃ BAZĘ** (second tap **NA PEWNO?**): delete the base, then
  **ZAPISZ TU** saves a new one.
- Bigger text on TEREN (+3 px, temperatures +2: `jasno do` 37, `zawracaj o` 35, pressure 34) and NIEBO (+2 to +4 px),
  checked against the round edge with a wider font than the watch's. To fit: TEREN title `ciśnienie 24 h` with
  `spada 3.4 hPa` below, `zawracaj o` below the buttons, `w górę 412, w dół 380 m`, `stara prognoza (30 h)`; NIEBO sun
  height `wysokość 11° · 1 pięść` moved up under the shadow (widest part of the screen), `bez pełnej ciemności`.

## [1.12.1] - 2026-12-20

### Fixed
- Trail Pozycja: a black screen on the watch after 1.12.0. The page now never stops on an error: reading or saving
  the base cannot break it (the base is only lost), and any other error is written on the screen (orange text) instead
  of leaving it black, so a photo shows the cause.

## [1.12.0] - 2026-12-20

Survival review: what does not help in the field goes, what helps comes in.

### Added
- **Trail Pozycja: BAZA** (the way back). Save a place (car, camp) with **ZAPISZ TU**; later the **BAZA** button shows
  the distance and the true bearing to it (`2.2 km`, `azymut 226° (SW)`, when it was saved). It uses the same one-shot
  confirmed fix (no workout, GPS off after a minute). Closer than 30 m: `jesteś przy bazie`. **NOWA BAZA** overwrites
  only after a second tap (**NA PEWNO?**), so one stray tap cannot lose the base. Kept in the app's own storage.
- **Trail Pozycja: MGRS** grid reference under the coordinates (`34U DA 2393 4600`, 10 m): the military grid, the same
  UTM grid as Polish topographic maps and mountain rescue. Previews `position.png`, `position-base.png` (+ `en-`).
- **Dim amber flashlight**: the **NOC** button turns the light amber at 20 % brightness (keeps night vision, for a map);
  **BIAŁA** goes back to white 100 %. After civil dusk the flashlight starts amber. SOS always flashes white at 100 %.
- TEREN: **old forecast warning** (`prognoza bez zmian od 30 h`) when the forecast has not changed for 24 h, i.e. the
  phone has not synced. The watch gives no sync time, so the face notes when the forecast last changed (approximate).
- NIEBO: **full darkness** from nautical twilight (sun 12° down): `całkiem ciemno o 16:52` by day, `szarówka od 06:21`
  at night, `dziś bez pełnej ciemności` where the sun never gets that low.

### Changed
- TEREN: the pressure change in words (`spada 3.4 hPa / 24 h`, `rośnie …`, `stałe, …` under 1 hPa) instead of the
  24 h chart, which had gaps (readings only while the screen is on) and duplicated the Barometer app.
- The climb of the day (`w górę 412 m, w dół 380 m`, `dziś najwyżej 1245 m`) moved from NIEBO to TEREN, next to the
  pressure it comes from.
- Bezel letters dimmer (N sand, E S W grey): decoration, not a compass.

### Removed
- TEREN: SpO2 (mostly `--` on the T-Rex 2, and no decision to make from it below ~2500 m) and the 24 h chart.

### Fixed
- Flashlight hints were always Polish; now in the watch's language.

## [1.11.0] - 2026-12-20

### Added
- **Trail Pozycja** (`apps/pozycja`), a small add-on app (Zepp OS API 2.1) that shows the GPS position in big digits
  (`N 50.06142°` / `E 19.93721°`, and degrees-minutes-seconds below) to read out to rescuers. The digits appear only
  after a confirmed fix: 3 valid readings in a row, no more than 50 m apart (one bad reading starts again). GPS stops
  1 minute after the fix or when the fix is lost (the last confirmed position stays, with its time, and **ODŚWIEŻ**
  searches again), and after 3 minutes without a fix (**SZUKAJ**). Leaving the app always stops GPS. Nothing is sent
  anywhere: Zepp OS gives apps no SMS access. Polish or English like the face.
- TEREN: a pin button (bottom right) opens Trail Pozycja; the `i` (diagnostics) button moves left next to it.
- Installers: a third choice, **3 – Trail Pozycja**. CI and releases build `apps/pozycja` too
  (`trail-pozycja.zab`). Previews `docs/images/position.png` / `en-position.png` from the app's own logic
  (`tools/preview_position.py`).

## [1.10.2] - 2026-12-07

### Changed
- Bigger text on the TEREN and NIEBO pages (nothing overlaps; checked with a wide font as well, since the watch's
  system font is wider than Coda). TEREN: title 26 px, chart labels 15 → 20, `jasno do` 34, `zawracaj o` 32, the
  start line 18 → 22, weekdays 18 → 22, forecast temperatures 26 → 30 (wider columns); the chart is 4 px lower and
  the `i` button 14 px lower. NIEBO: title 26, sun / sunset row 28, all small lines 20–22 → 24.
- NIEBO: the shadow and solar noon are two lines (`cień na 34° (NE)` / `południe 11:52`; at night
  `słońce pod horyzontem`), so they fit at 24 px.
- Shorter texts so they fit: `liczę tylko za dnia` (was `zawracanie liczę w dzień`), `w górę 412 m, w dół 380 m` and
  `dziś najwyżej 1245 m` (English: `up … , down …`, `today highest …`).

## [1.10.1] - 2026-12-07

### Changed
- The time since the start of a trip no longer replaces the heart rate under a second flag (two flags were confusing):
  during a trip the weekday + date row moves left and a stopwatch with the time since the start follows it
  (`SO 05/12/26 ⏱1h57`). The flag stays only for the turnaround (`⚑0h30`); the heart rate is always shown.

## [1.10.0] - 2026-12-07

### Added
- Night low instead of UV after civil dusk: a moon icon and tonight's lowest temperature, or a snowflake when it falls to
  0° or below (frost). From the daily forecast, so it is the day's low, not an hourly value.
- During a trip (flag on) the heart rate pill shows a flag and the time since the start (`2h15`); moved next to the date in 1.10.1.
- A circled `?` on the mountain icon when the altitude is below -30 m: the barometric altitude is not calibrated (set it
  in the watch's Barometer app).
- NIEBO, while the sun is up: shadow direction at solar noon, e.g. `cień na 34° (NE) · południe 11:52`.
- Under the moon, mirrored to it: the sun on a small arc over the horizon (where in its day it is: sunrise left,
  noon top, sunset right), a star after sunset. A tap opens NIEBO (its own 72 × 68 zone; 14 tap zones).
- NIEBO: by day the sun's height (`12° nad horyzontem · 1 pięść`, a fist at arm's length is about 10°), at night where
  to look for Polaris (`Gwiazda Polarna 53° nad N`, the angle = latitude) and a star under the N on the dial.

### Changed
- Under the clock: a large weekday and date (`PN 05/12/26`, 35 px; English `MO`…`SU`) in place of the sunrise and
  sunset times, which repeated the countdown above. The whole row opens the calendar; the countdown (time to dusk or
  dawn) now opens the Sun and moon app, which has the sunrise and sunset times.
- Night mode follows the sun: the full amber face from civil dusk, and the clock-only night screen from 22:00 until
  civil dawn (before: 22:00 to 6:00). Without sun times the old hours stay.
- While walking up or down (altitude-derived pressure changed more than 1.5 hPa in 30 min) the trend arrow gives way to
  a gauge icon, so a climb is not shown as a storm.
- TEREN: stress removed (it was always empty on the T-Rex 2), SpO2 centred. The sun button is gone (NIEBO opens from
  the face); the flashlight takes its place opposite the flag, diagnostics sits alone at the bottom.
- NIEBO: moonrise and moonset removed (the watch's Sun and moon app has them, exactly).
- The forecast is read at most once an hour.

### Fixed
- NIEBO on an English watch: the sunrise point was drawn where the sun sets at night.

## [1.9.12] - 2026-12-07

### Fixed
- False storm alarm on a real T-Rex 2: the pressure stayed at 1021–1022 hPa (Barometer app), but the barometric altitude
  moved from -82 m to -20 m while the screen was off, which the face read as a 7 hPa fall. A step between two saved
  readings bigger than 1.5 hPa and faster than 1.5 hPa an hour is now taken as an altitude change (`notWeather()`),
  whatever the time between them, and the readings start again.

### Changed
- The face no longer vibrates on a storm (`STORM_VIBRATE = false`); the two-headed arrow stays. The manual (PL/EN) and
  README point to the watch's own storm alert (the bell in the Barometer app), which uses the real pressure and works
  with the screen off.

## [1.9.11] - 2026-12-07

### Added
- Docs (README, manual PL/EN): the moon phase icon shows the real phase from the watch (30 pictures); around new moon it
  is an empty circle, which is correct. Picture of the phases through a month: `docs/images/moon-phases.png`.

## [1.9.10] - 2026-12-07

### Changed
- Docs (README, manual PL/EN): the WRACAJ TERAZ reminder and the storm warning vibrate until you silence them, like an
  alarm (seen on a real T-Rex 2, and kept on purpose so it is not missed while walking). To stop it: press and hold
  the face. New troubleshooting entry "The watch vibrates and does not stop".

## [1.9.9] - 2026-12-06

### Added
- English on the watch: when the watch language is not Polish (`hmSetting.getLanguage()` other than 9), every text
  (TEREN, NIEBO, diagnostics, flashlight) is in English, and the pictures with words too (`GO BACK NOW`, `~9 days`).
  Polish watches see no change. English previews `docs/images/en-*.png` in README and the manuals.

### Changed
- TEREN: the "light until" and "turn back" lines are 294 px wide (was 280) and the line under them 360 px (was 300),
  so longer texts fit.

## [1.9.8] - 2026-12-06

### Fixed
- Store texts (`store/description.*.md`, `tags.txt`) were from 1.6: they still said the moon opens diagnostics and
  listed 12 zones. Now they describe TEREN, the trip flag and WRACAJ TERAZ, NIEBO, the flashlight with SOS, the
  compass shortcut and 14 zones. A test keeps the zone count and the pages in them.

## [1.9.7] - 2026-12-06

### Changed
- Moon phase (opens the TEREN page) 28 px instead of 18 px, a bit lower, on the hours' height (v62 variant B); its
  tap zone is 72 × 84 instead of 52 × 84, the hours zone starts at x 86 (132 × 84; the digits start at x 100).

## [1.9.6] - 2026-12-06

### Added
- Main face during a trip (flag on the TEREN page): the UV row shows a flag and the time to the turnaround instead of
  the time to dusk. After the turnaround the pressure and weather pill becomes a full, bright "WRACAJ TERAZ"
  (filled shape, readable in colour, mono and at night), the UV row shows the time to dusk again, and the watch
  vibrates once per trip (`TURN_VIBRATE`, the first time the face is on screen after the turnaround: faces do not
  run in the background). Without the flag nothing changes. Previews `docs/images/trip*.png` in README PL/EN.

## [1.9.5] - 2026-12-06

### Added
- Docs: the start flag step by step (README and manual, PL/EN): both icons (`docs/images/flag-off.png`,
  `flag-on.png`, drawn by `tools/preview.py`), start, `zawracaj o`, `wracaj teraz`, after dusk, ending the trip, and
  that the reminder is only on the TEREN page (no vibration). A test checks that every text the flag can show is
  explained in both manuals.

### Fixed
- README: the moon-phase tap zone row and the English TEREN picture description still listed the old page.

## [1.9.4] - 2026-12-06

### Changed
- TEREN: the start flag shows whether a trip is on, by shape, so it reads the same in colour, mono and at night.
  No trip: an empty flag in a thin ring (tap to start). Trip on: a full bright disc with a black flag (tap to end).

## [1.9.3] - 2026-12-06

### Fixed
- CI: the "Dependency review" job failed pull requests with "Forbidden" when GitHub's dependency graph was not
  available to it (graph turned off, or a token without access, as on some Dependabot pull requests). The job now
  asks the dependency graph first and, if it refuses, skips the review with a warning that says what to turn on.

## [1.9.2] - 2026-12-06

### Changed
- NIEBO page: no back and diagnostics buttons any more (asked for on the watch). A tap anywhere closes the page and
  shows the face; diagnostics open from the "i" button on TEREN.

## [1.9.1] - 2026-12-06

### Fixed
- TEREN: a tap on the flag after civil dusk changed nothing on screen. The flag now always answers: "zawracaj o …",
  "wracaj teraz", or after dusk "po zmierzchu · start 17:57 · zawracanie liczę w dzień". A start before dawn counts
  to that day's dusk.
- NIEBO: on the watch (mono) the sun and the sunset point were two identical dots. The sun is now a disc with rays and
  the sunset/sunrise point an empty ring, and the same two symbols stand next to the numbers below the dial
  ("☀ słońce 260°  ○ wsch. 128°"). After sunset the next line says "pod horyzontem". The dots are drawn anew at
  each opening instead of being moved.

## [1.9.0] - 2026-12-06

### Added
- TEREN page, new layout (v59): round icon buttons without text (nothing can scroll): flag = start a trip (left),
  sun = NIEBO page (right), flashlight and diagnostics (bottom).
- **Turnaround**: after a tap on the flag the page shows "zawracaj o 13:47" (halfway between the start and civil dusk)
  and the time left, then "wracaj teraz". A second tap ends the trip; the start is saved and dropped the next day.
- 3-day forecast (high/low with Polish day names) instead of the moon line.
- **NIEBO page**: a direction dial with the sun now and where it sets (or rises), the azimuths in degrees, solar noon
  (sun due south), how much of the moon is lit and whether the night will be dark ("ciemno do 02:10"), moonrise and
  moonset, and today's climb, descent and highest altitude (from the barometric altitude, 5 m steps).
- **SOS** on the flashlight screen: flashes · · · — — — · · · in Morse timing (250 ms unit) until a tap.
- Previews `sky.png`, `sky-mono.png`, `sky-night.png`; manual (PL/EN) sections for TEREN, NIEBO and SOS; tests checked
  against published sun data for Warsaw.

### Changed
- Moonrise and moonset moved from TEREN to NIEBO. Diagnostics open from the "i" button (TEREN or NIEBO).

## [1.8.4] - 2026-12-06

### Fixed
- TEREN page: the moonrise/moonset line scrolled on the watch (the system font is wider than the preview font and
  Zepp OS scrolls text that does not fit). The line is 28 px in a wider field and every text on the TEREN page,
  the diagnostics and the flashlight is now static (`text_style` ELLIPSIS): it never scrolls. A test checks it.
- Previews now honour left/right text alignment.

## [1.8.3] - 2026-12-06

### Fixed
- Pressure trend, storm warning and the TEREN chart had no data on a real T-Rex 2: the watch gives watch faces the
  barometric altitude but no air pressure (diagnostics photo: "czujnik brak · wys. -85 m"). The face now turns the
  altitude back into pressure (standard atmosphere). A jump of more than 2.5 hPa within 20 minutes (altitude
  recalibrated) starts the readings again, so it raises no false storm warning. Diagnostics mark it "(z wys.)".
- SpO2 and stress showed "--": they are now shown from the system data (`SPO2`, `STRESS` data types) where the
  firmware has them, with the old sensor text as a fallback.

### Changed
- TEREN page: the title "ciśnienie 24 h" is bigger and brighter; the pressure line shows only the change
  ("zmiana -3.4 hPa / 24 h"), because the absolute value depends on the altitude calibration; moonrise/moonset and
  tomorrow's temperatures use words instead of arrows that looked like a "1" ("wsch. 05:20  zach. 13:28",
  "jutro  max 3°  min 0°").

## [1.8.2] - 2026-12-06

### Fixed
- The TEREN page's "latarka" button did nothing on the watch: a watch face cannot open the system flashlight.
  It now shows the face's own flashlight: a white screen at full brightness for 2 minutes with "dotknij, aby zgasić".
  A tap, the screen going off or the next wake turns it off and puts back your brightness and auto brightness.
  Preview `docs/images/flashlight.png`; manual (PL/EN) and technical notes updated.
- The TEREN page showed "Ciśnienie: brak danych" on the watch although the face shows the pressure (the face
  digits come from the system, the trend and chart from the barometer sensor). The sensor reading is now also
  accepted as text and taken from `getAirPressure()` when the property is 0, and the diagnostics screen shows the
  raw value exactly as the firmware gives it (text in quotes), so a photo of it shows what the watch returns.
  Without a reading the TEREN page says "Ciśnienie: brak odczytu (diag.)".

## [1.8.1] - 2026-12-06

### Fixed
- The TEREN page previews (colour, mono, night) are now shown in README (PL/EN), not only in the manual; the manual
  shows the night version too. A test checks that they stay there.

## [1.8.0] - 2026-12-06

### Added
- TEREN page: a tap on the moon phase opens a full-screen page with a 24-hour pressure chart (one bar per hour,
  "1009 hPa · -3.4 / 24 h"), "jasno do 16:14" (civil dusk; at night "jasno od" = civil dawn) with the time left,
  today's moonrise and moonset, tomorrow's high/low from the forecast, SpO2 and stress, and two buttons:
  **latarka** (opens the watch flashlight, `FlashLightScreen`) and **diag.** (the diagnostics screen, which the moon
  tap opened before). A tap outside the buttons closes it. Amber at night, mono in the mono face. Built lazily.
- Sun and moon without GPS: approximate latitude from the day length and longitude from solar noon (weather sunrise
  and sunset + time zone), civil twilight and moonrise/moonset calculated on the watch. Tests check them against
  published times for Szczecin and Warsaw.
- Previews `docs/images/terrain.png`, `terrain-mono.png`, `terrain-night.png`; manual (PL/EN) section "Strona TEREN".

### Changed
- The UV row now counts to **civil dusk** (sun 6° below the horizon, when it really gets dark) instead of sunset,
  and at night to **civil dawn** instead of sunrise. New icon for dusk: the sun just below the horizon line.
- Pressure readings are kept for 25 h instead of 5 h (for the chart; still at most one every 10 minutes).
- Diagnostics now open from the TEREN page (button "diag.").

## [1.7.6] - 2026-12-06

### Added
- Compass shortcut: a compass icon at the right end of the steps pill (behind a thin divider) opens the watch's
  Compass app (`CompassScreen`). The face itself still does not run the magnetometer. Its tap zone is 104 × 54;
  the steps zone is now 226 × 54 and the steps moved left. 14 tap zones; README and manual (PL/EN) updated,
  anatomy badge 19 (the other badges moved next to the bigger values).

### Fixed
- Mono: the battery percent was dim grey (the label colour), while "~9 dni" next to it was bright. It now has the
  same colour as the other values (palette key `BATT`; colour stays green, night stays amber).

## [1.7.5] - 2026-12-06

### Changed
- Every value except the time is now 32 px instead of 30 (the biggest that fits: at 34 px the sunrise | date | sunset
  row reaches the rim ticks and "2499 m" leaves the bottom pill). The battery row stays 27 px and the next alarm 22 px.
- Heart rate and altitude show no "bpm" / "m" label any more: the heart and mountain icons say what they are, and
  the numbers get the room. The manual (PL/EN) says so.
- Wider fields for temperature, humidity, sunrise and sunset so "-12°", "100%" and "20:58" are never cut; the
  sunrise | date | sunset row has 10 px gaps. Nothing overlaps with the longest values. Tap zones are unchanged.

## [1.7.4] - 2026-12-06

### Changed
- One size for every value except the time: 30 px for pressure, temperature, UV, humidity, time to dusk (or
  sunrise), sunrise, date, sunset, steps, heart rate and altitude (also the date on the night screen). Two exceptions,
  because bigger does not fit: the battery row stays 27 px (rim ticks) and the next alarm 22 px (a two-digit hour
  would reach the E). Pressure (34 px) and steps (36 px) are a little smaller than in 1.7.3, so everything matches.
- The sunrise | date | sunset row has 14 px gaps instead of 24; the altitude icon and value moved 6-7 px left.
  Nothing overlaps, also with the longest values (-12°, 2499 m, alarm 10:30). Tap zones are unchanged.

## [1.7.3] - 2026-12-06

### Changed
- Battery and the battery-days estimate 22 -> 27 px, air pressure 30 -> 34 px: as big as fits without dropping the
  "hPa" unit or the battery icon. The battery row is centred for "100%" and "~25 dni" and sits a little lower
  (clear of the rim ticks); the pressure | weather pill reaches almost to the rim (x 81..373).
- Tap zones: battery 222 × 46, pressure and weather 146 × 52 each.

## [1.7.2] - 2026-12-06

### Changed
- Bigger digits for battery (15 -> 22 px), air pressure (26 -> 30 px), steps (24 -> 36 px), heart rate
  (24 -> 30 px) and the UV, humidity and time-to-dusk (or sunrise) row (21 -> 28 px, "UV" label 13 -> 17 px), so they
  are easier to read at any age. The time, date, sunrise/sunset, alarm and altitude keep their size. Steps and
  heart rate have their own digit sets; altitude keeps the old one.
- To make room: the pressure | weather pill is 28 px wider (trend arrow and pressure moved left), the battery row is
  sized for "100%", the UV row for "UV 11" and "100%", and the heart icon moved 8 px left. Nothing overlaps, also
  with the longest values (UV 11, 100%, 1038 hPa, 28888 steps, 188 bpm).
- Tap zones follow the bigger text: battery 182 × 46, pressure and weather 137 × 52 each.

## [1.7.1] - 2026-12-06

### Added
- Diagnostics: the third line shows the altitude the watch calculates from pressure next to the raw sensor value
  (e.g. `czujnik 1028.3 · wys. -82 m`), so one photo shows whether the altitude needs calibration. Read from the
  barometer sensor (`altitude`, or `getAltitude()`); `brak` when the firmware does not give it. The manual explains it.

## [1.7.0] - 2026-12-06

### Fixed
- Installers: a system Node.js is used only when npm is installed next to it. Some Linux packages (and some Node
  version managers on Windows) ship `node` without `npm`; the installer then stopped with "nie udało się
  zainstalować zeus-cli". Now it downloads its own checked Node.js instead.

### Added
- Manual (PL/EN): why the altitude can be wrong or below zero (the watch calculates it from air pressure, about 8 m
  per 1 hPa of weather change) and how to calibrate it in the watch's Barometer app (known altitude or GPS).
  The altitude row of the face table links to it, and the README troubleshooting list mentions it.

## [1.6.9] - 2026-12-06

### Added
- The first photo of the real watch: the whole amber night face at 0:47, version 1.6.8
  (`docs/images/photos/noc-pelna.jpg`), shown in the README next to the night screenshots.

### Security
- Release: building and publishing are separate jobs. npm, zeus-cli and Python run with a read-only token; the job
  that signs the build provenance and creates the release runs no packages, only checks the files against their
  checksums, signs and uploads them. The release no longer uses the npm cache.
- npm never runs package install scripts in this repository (`.npmrc`), and CI checks the registry signatures of
  every package (`npm audit signatures`).
- Dependabot waits 7 days after a new version is published before proposing it (protects against hijacked
  releases).
- Installers: the Windows installer downloads Node.js into a new private temporary folder; both installers clean up
  after a failed download.
- Photos must have no EXIF or XMP metadata at all, not only no GPS.
- New tests keep this in place: workflows have a read-only token by default, no `pull_request_target`/`workflow_run`,
  no event data in scripts, `checkout` without a stored token; the release publish job runs no packages; every
  locked npm package comes from registry.npmjs.org with a sha512 checksum; Dependabot has a cooldown.
- `SECURITY.md` describes the protections and the known limits.

## [1.6.8] - 2026-12-05

### Added
- `docs/install.md` and `docs/install.en.md`: a step-by-step installation guide for everyone, without git: developer
  mode in Zepp, which file to download, Windows, macOS and Linux (with what to do when the system blocks the file),
  choosing colour or mono, signing in, scanning the QR code, checking the version on the watch, updating, removing,
  and a table of installation problems. The README links it at the top; the release package and release notes
  include it.

## [1.6.7] - 2026-12-05

### Added
- Diagnostics: tap the moon phase to see the raw sensor data on a black screen: pressure in hPa and the raw sensor
  value, the saved reading from 3 hours ago and the change, sunrise and sunset from the weather (today and
  tomorrow), battery percent and days, and how many battery readings are saved. A tap closes it, and so does the
  next wake. Built only on the first tap. Amber at night, without blue. The manual (PL/EN) explains every line and
  `docs/images/diagnostics.png` shows it. 13 tap zones (12 open apps).

## [1.6.6] - 2026-12-05

### Changed
- Battery and memory: the amber night face is built only on the first tap at night, not every time the face starts.
  A normal start creates 45 widgets instead of 72. The amber face gets its own tap zones, created on top of it.

### Added
- `docs/images/photos/`: a place for photos of the real watch, with file names and rules. A test checks that every
  photo is at most 1600 px and 600 KB, has no GPS location and is shown in the README.

## [1.6.5] - 2026-12-05

### Changed
- Battery: saved readings (pressure trend, battery days, storm flag) are read from flash once and written only when
  they change, about once every 10 minutes instead of every minute while the screen is on.
- Battery: a wake in the same mode no longer sets the visibility of all ~70 widgets again (only the few that change).
- Docs: the numbered face legend lists the version mark (18); CONTRIBUTING says to run `npm run build:faces` when
  releasing (needed for the version mark); test descriptions are up to date.
- Tests: flash writes and per-wake updates are counted in the simulator, and a calm reading re-arms the storm warning.

## [1.6.4] - 2026-12-05

### Changed
- Amber night face (after a tap): all smaller text is drawn 0.5 px bolder and the units (`hPa`, `bpm`, `m`, `%`,
  battery) use the same amber as the values, so the whole face looks as bright as the bold time. Outlines and bezel
  ticks are a little brighter (`#a86400` instead of `#7a4900`). Still no blue light. The day face, the mono day face
  and the first night screen are unchanged; the layout does not move.

## [1.6.3] - 2026-12-05

### Changed
- The version mark next to the S now shows for 10 seconds (was 3) and hides together with the seconds ring, so it is
  easy to spot. At night it shows after you tap the screen; the first night screen stays clean. No extra battery use:
  the seconds timer runs for those 10 seconds anyway.

## [1.6.2] - 2026-12-05

### Added
- Version mark: a small, dim `v1.6.2` right of the S at the bottom of the face, so you can see which version is on the
  watch. It shows for 3 seconds after the screen turns on, then hides (`VERSION_SHOW_S`, 0 turns it off). Works on
  the colour, mono and amber night face; the minimal night screen stays clean. The image is generated from the
  version in `package.json`, and a test fails if they differ.

## [1.6.1] - 2026-12-05

### Changed
- Easier to tap the two thin text rows. The UV / humidity / sun countdown row is now one zone across the whole row
  (50 px tall instead of 34, opens Weather). Sunrise, date and sunset zones are 48 px tall instead of 40 and touch
  each other with no gaps. The hour and minute zones are a little lower (84 px) so that no zones overlap; the digits
  still sit fully inside them. The look of the face is unchanged.
- A test checks that no two tap zones overlap and that the thin rows stay at least 48 px tall.
- Docs: the tap-zone tables in README and the manual (PL/EN) now list all 12 zones with their size in pixels, and a
  test fails if a table no longer matches the code. The tap-zone pictures are regenerated.

## [1.6.0] - 2026-12-05

### Added
- Storm warning vibration: when a glance shows a new fast pressure fall, the watch vibrates once (four short pulses).
  It does not repeat for the same fall. `STORM_VIBRATE` turns it off. Background alerts are not possible on the
  T-Rex 2 (Zepp OS 2.1 has no background services).

### Changed
- Battery: the seconds ring runs for 10 seconds after the screen turns on (`SECONDS_RUN_S`), then hides; extras
  refresh on every full minute instead. All timers stop when the screen turns off.
- Technical docs explain timers, why weather refreshes are not throttled (the system pushes them) and why colour and
  mono cannot share images (separate apps).

## [1.5.0] - 2026-12-05

### Changed
- Less clutter: the distance field and the small NE/SE/SW/NW rim letters are gone.
  Steps sit alone in the middle of their pill, and the whole pill is one tap zone for Activity (twice as large).
  12 tap zones instead of 13; all the others are unchanged.
- README: a legend under the numbered face picture lists every element and what tapping it opens.

## [1.4.1] - 2026-12-05

### Added
- `npm run pack:store` (`tools/pack_store.py`): builds both variants and writes store upload packages to `dist/store/`
  (`.zab`, the `device.zip` inside it, previews, descriptions, tags, changes), for sites such as amazfitwatchfaces.com.
- Every GitHub release attaches the store kit `Trail-T-Rex2-X.Y.Z-store.zip` (with checksums and provenance), so
  publishing a new version on a watch-face site is a manual upload of ready files. Those sites have no public
  upload API, so this step cannot be automated safely.
- Store listing texts in `store/` (EN, PL, tags).

## [1.4.0] - 2026-12-05

### Added
- After sunset (and before dawn) the dusk field shows the time until sunrise with a rising-sun icon,
  so the row is never empty at night. Handles midnight, a missing next-day forecast and polar day/night.
- Unit tests for all face logic (`test/logic.test.js`): night hours, pressure trend thresholds and window, battery-days
  estimate, sun countdowns, sensor readers, corrupted storage, worst-case value widths, installer safety.
- Installers download a pinned Node.js and verify its SHA-256 before unpacking; HTTPS only.
  `tools/pin-node.mjs` updates the pin. CI tests the download and checksum on Linux, macOS and Windows.
- Dependency review on pull requests.
- README badges for everything the repository really uses, screenshots of the numbered face and the tap zones.

### Fixed
- Heart rate of 100 or more and altitude of 1000 m or more no longer run into the icon or out of the pill:
  the heart-rate | altitude pill is wider and the pressure, heart-rate and altitude fields fit their longest values.
- Pages workflow no longer fails when GitHub Pages is not enabled yet: it builds the site as a check and shows how to
  turn Pages on; pull requests build the site without deploying. Links from the site to repository files work.

### Changed
- Previews clip text to the field width, like the watch.

## [1.3.1] - 2026-12-05

### Changed
- Night mode is amber instead of red: on the watch the red face was too dark to read, even with glasses.
  Every value is drawn at full brightness; no image uses blue light (checked by a test).
- The time-and-date night screen uses exactly the same colour as the full night face.
- Night images moved from `red/` to `night/`; README and manuals explain why amber (readability, night vision,
  wildlife, battery, colour blindness).

## [1.3.0] - 2026-12-05

### Added
- Night mode: after a tap the whole face is shown in pure red (green and blue off), so your eyes stay adapted to the dark.
- User manual in Polish and English (`docs/manual.md`, `docs/manual.en.md`) with screenshots of every element,
  tap zones and modes, FAQ and troubleshooting.
- English README (`README.en.md`) with a language switch, technical documentation (`docs/technical.md`)
  and a GitHub Pages project site built from `docs/`.
- README explains why the night face is red: night vision, what animals see, battery use; and how the face stays
  readable for colour-blind people.
- Tests: pure-red night images, storm arrow shape, documentation links, every workflow pinned to SHAs.

### Changed
- The storm warning (pressure fall of 3 hPa or more in 3 hours) is a down arrow with two arrowheads, not only an
  orange one, so it is recognisable in mono, in the red night face and with colour blindness.

## [1.2.1] - 2026-12-05

### Security
- GitHub Actions pinned to commit SHAs, checkout without persisted credentials, least-privilege permissions per job.
- CodeQL code scanning (JavaScript, Python, workflows) and OpenSSF Scorecard.
- Releases include `SHA256SUMS.txt` and a signed build provenance attestation.
- Pinned tool versions: `@zeppos/zeus-cli` 1.10.3 in installers and CI, exact Python packages, Node in `.nvmrc`.

### Changed
- SECURITY.md and CONTRIBUTING.md describe supported versions, private reporting, release verification and repository rules.

## [1.2.0] - 2026-12-05

### Added
- Pressure trend arrow before `hPa` (3-hour change; orange on a fall of 3 hPa or more, a storm warning). The face saves its own readings, so the arrow appears after about 3 hours.
- Time left until sunset (`☾ 2h15`) next to UV and humidity.
- Estimated battery days (`~9 dni`) next to the percentage, from the drain over the last 6–24 hours; restarts after charging.

### Changed
- Night mode is red instead of dimmed white.
- Date format is `DD/MM/YY` (`05/12/26`), leaving more room in the sunrise/date/sunset row.
- Larger tap zones for steps, distance, heart rate and altitude (easier with gloves).
- Battery percentage is slightly larger.

## [1.1.3] - 2026-12-05

### Changed
- Date format is `DD.MM.YYYY` (`05.12.2026`).

## [1.1.2] - 2026-12-05

### Fixed
- The date was darker than sunrise and sunset; it now has the same colour.

## [1.1.1] - 2026-12-05

### Fixed
- Sunrise time ran into the date on the watch: the watch gives every digit the same width, so narrow digits such as `1` left gaps (`1 029`, `1 5:32`) and rows were wider than designed. All digits are now drawn with equal width, and the sunrise, date and sunset row is laid out from those widths (26.6 px, with room for `15.12.2026`).
- `hPa` overlapped the weather icon; pressure and steps moved slightly left.

## [1.1.0] - 2026-12-05

### Changed
- Sunrise and sunset moved next to the time (left of the hours, right of the minutes) and are much larger (32 px), with plain up/down arrows.
- UV index and humidity have their own, larger row under the weather.
- Next alarm time is larger and shown in two lines: hour above, minutes below.
- Date is larger (32 px), shown as `5.12.2026` in one row with sunrise and sunset; the weekday name was removed.
- Tap zones follow the new layout (separate zones for sunrise and sunset).

### Fixed
- The year in the date was cut off on the watch (`5.12.20`).
- Humidity `100%` overlapped the sunrise time.

## [1.0.0] - 2026-12-05

### Added
- Trail watch face for Amazfit T-Rex 2 in two variants: **colour** and **monochrome**.
- Large bold HH:MM time; seconds shown on a 60-tick bezel, the current tick grows 25% and changes colour.
- Air pressure, weather icon and temperature, UV index, humidity, sunrise and sunset.
- Steps, distance (km), heart rate, altitude, battery, moon phase, alarm indicator with next alarm time.
- Date in Polish (`SOBOTA 5.12.2026`).
- Tap zones: hours → alarm, minutes → timer, date → calendar, and each data field opens its app.
- Night mode (22:00–06:00): a wake-up shows only time and date; one tap shows the full face.
- Battery-friendly design for AMOLED: black background, thin outlines, seconds only while the screen is on.
- One-click installers for Windows, macOS and Linux.
- Asset generator, simulator-based tests, preview renderer and CI.

[Unreleased]: https://github.com/htomasz/trex-2-trial/compare/v1.19.0...HEAD
[1.19.0]: https://github.com/htomasz/trex-2-trial/compare/v1.18.1...v1.19.0
[1.18.1]: https://github.com/htomasz/trex-2-trial/compare/v1.18.0...v1.18.1
[1.18.0]: https://github.com/htomasz/trex-2-trial/compare/v1.17.1...v1.18.0
[1.17.1]: https://github.com/htomasz/trex-2-trial/compare/v1.17.0...v1.17.1
[1.17.0]: https://github.com/htomasz/trex-2-trial/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/htomasz/trex-2-trial/compare/v1.15.0...v1.16.0
[1.15.0]: https://github.com/htomasz/trex-2-trial/compare/v1.14.0...v1.15.0
[1.14.0]: https://github.com/htomasz/trex-2-trial/compare/v1.13.0...v1.14.0
[1.13.0]: https://github.com/htomasz/trex-2-trial/compare/v1.12.5...v1.13.0
[1.11.0]: https://github.com/htomasz/trex-2-trial/compare/v1.10.2...v1.11.0
[1.10.2]: https://github.com/htomasz/trex-2-trial/compare/v1.10.1...v1.10.2
[1.10.1]: https://github.com/htomasz/trex-2-trial/compare/v1.10.0...v1.10.1
[1.10.0]: https://github.com/htomasz/trex-2-trial/compare/v1.9.12...v1.10.0
[1.9.12]: https://github.com/htomasz/trex-2-trial/compare/v1.9.11...v1.9.12
[1.9.11]: https://github.com/htomasz/trex-2-trial/compare/v1.9.10...v1.9.11
[1.9.10]: https://github.com/htomasz/trex-2-trial/compare/v1.9.9...v1.9.10
[1.9.9]: https://github.com/htomasz/trex-2-trial/compare/v1.9.8...v1.9.9
[1.9.8]: https://github.com/htomasz/trex-2-trial/compare/v1.9.7...v1.9.8
[1.9.7]: https://github.com/htomasz/trex-2-trial/compare/v1.9.6...v1.9.7
[1.9.6]: https://github.com/htomasz/trex-2-trial/compare/v1.9.5...v1.9.6
[1.9.5]: https://github.com/htomasz/trex-2-trial/compare/v1.9.4...v1.9.5
[1.9.4]: https://github.com/htomasz/trex-2-trial/compare/v1.9.3...v1.9.4
[1.9.3]: https://github.com/htomasz/trex-2-trial/compare/v1.9.2...v1.9.3
[1.9.2]: https://github.com/htomasz/trex-2-trial/compare/v1.9.1...v1.9.2
[1.9.1]: https://github.com/htomasz/trex-2-trial/compare/v1.9.0...v1.9.1
[1.9.0]: https://github.com/htomasz/trex-2-trial/compare/v1.8.4...v1.9.0
[1.8.4]: https://github.com/htomasz/trex-2-trial/compare/v1.8.3...v1.8.4
[1.8.3]: https://github.com/htomasz/trex-2-trial/compare/v1.8.2...v1.8.3
[1.8.2]: https://github.com/htomasz/trex-2-trial/compare/v1.8.1...v1.8.2
[1.8.1]: https://github.com/htomasz/trex-2-trial/compare/v1.8.0...v1.8.1
[1.8.0]: https://github.com/htomasz/trex-2-trial/compare/v1.7.6...v1.8.0
[1.7.6]: https://github.com/htomasz/trex-2-trial/compare/v1.7.5...v1.7.6
[1.7.5]: https://github.com/htomasz/trex-2-trial/compare/v1.7.4...v1.7.5
[1.7.4]: https://github.com/htomasz/trex-2-trial/compare/v1.7.3...v1.7.4
[1.7.3]: https://github.com/htomasz/trex-2-trial/compare/v1.7.2...v1.7.3
[1.7.2]: https://github.com/htomasz/trex-2-trial/compare/v1.7.1...v1.7.2
[1.7.1]: https://github.com/htomasz/trex-2-trial/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/htomasz/trex-2-trial/compare/v1.6.9...v1.7.0
[1.6.9]: https://github.com/htomasz/trex-2-trial/compare/v1.6.8...v1.6.9
[1.6.8]: https://github.com/htomasz/trex-2-trial/compare/v1.6.7...v1.6.8
[1.6.7]: https://github.com/htomasz/trex-2-trial/compare/v1.6.6...v1.6.7
[1.6.6]: https://github.com/htomasz/trex-2-trial/compare/v1.6.5...v1.6.6
[1.6.5]: https://github.com/htomasz/trex-2-trial/compare/v1.6.4...v1.6.5
[1.6.4]: https://github.com/htomasz/trex-2-trial/compare/v1.6.3...v1.6.4
[1.6.3]: https://github.com/htomasz/trex-2-trial/compare/v1.6.2...v1.6.3
[1.6.2]: https://github.com/htomasz/trex-2-trial/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/htomasz/trex-2-trial/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/htomasz/trex-2-trial/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/htomasz/trex-2-trial/compare/v1.4.1...v1.5.0
[1.4.1]: https://github.com/htomasz/trex-2-trial/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/htomasz/trex-2-trial/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/htomasz/trex-2-trial/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/htomasz/trex-2-trial/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/htomasz/trex-2-trial/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/htomasz/trex-2-trial/compare/v1.1.3...v1.2.0
[1.1.3]: https://github.com/htomasz/trex-2-trial/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/htomasz/trex-2-trial/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/htomasz/trex-2-trial/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/htomasz/trex-2-trial/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/htomasz/trex-2-trial/releases/tag/v1.0.0
