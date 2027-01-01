---
title: Technical documentation
lang: en
---

# Trail · technical documentation

[Home](index.md) · [User manual](manual.en.md) · [Instrukcja](manual.md)

How the face is built, why it is built this way, and what we learned about Zepp OS on a real T-Rex 2.
For the contribution workflow see [CONTRIBUTING.md](https://github.com/htomasz/trex-2-trial/blob/main/CONTRIBUTING.md).

## Overview

```
tools/generate_assets.py ──► faces/<variant>/assets/trex2/*.png   (every image, both palettes + night/)
            │
            └──────────────► tools/layout.json                     (positions, sizes, glyph widths)
src/watchface/index.js ──┐
tools/layout.json ───────┼─► tools/sync-faces.mjs ─► faces/color, faces/mono (ready Zepp OS projects)
src/app.template.json ───┘
faces/* + tools/sim ────────► tools/preview.py ─────► docs/images/*.png (screenshots used in the docs)
```

- **One source of truth.** Logic lives only in `src/watchface/index.js`; design (sizes, colours, icons, positions)
  only in `tools/generate_assets.py`. The two variants differ only in their images and `app.json`.
- **Everything is an image.** Zepp OS 1.x renders custom fonts only as image digit sets, so the generator draws each
  digit, unit and icon with the Coda font (4× supersampling) and records its metrics in `layout.json`.
- **Generated files are committed** (`faces/`, `docs/images/`), so the installer and users never need Python.
  CI regenerates them and fails if they differ from the repository.

## Target

| | |
| --- | --- |
| Watch | Amazfit T-Rex 2, 454×454 round AMOLED, platform `trex2` |
| API | Zepp OS 1.x global API: `hmUI`, `hmSensor`, `hmApp`, `hmFS`, `timer` |
| Tooling | `@zeppos/zeus-cli` 1.10.3 (with all its packages in `install/zeus/package-lock.json`) |

## Screen modes

| Mode | When | Widgets visible |
| --- | --- | --- |
| `day` | civil dawn to civil dusk (06:00–22:00 without sun times) | full face, normal palette, seconds running |
| `night` | 22:00 (`NIGHT_START_HOUR`) to civil dawn, on every wake | amber weekday, time, date and, with a saved base, the DO BAZY button only (`nh_*`, `nm_*`, `dtn_*`, `wdn_*`, `n_base*`), no timers |
| `nightFull` | civil dusk to 22:00 at once; later after one tap | full face built from `night/` images, seconds running |

`screenFor(hour, local, civil)` picks the mode on every wake from the civil times worked out from the weather's
sunrise and sunset (see *Sky*); without them it falls back to `isNight(hour)` (22–6).

`buildFace(prefix)` creates the complete face from one image prefix (`''` or `'night/'`) and returns its widgets,
so the day and night faces are the same code. `setMode()` only toggles visibility. The `WIDGET_DELEGATE`
`resume_call` re-evaluates the mode on every wake and `pause_call` stops the seconds timer.

## Timers and battery

| What | When it runs |
| --- | --- |
| Seconds ring | Every second for `SECONDS_RUN_S` (10) seconds after the screen turns on, then hidden; not at all below `SAVER_PCT` (20 %) battery (`lowBattery()`, since 1.13.0) |
| Version mark | Shown on wake, hidden on the tick after `VERSION_SHOW_S` (10) seconds, together with the seconds ring; one image, `version.png`, generated from `package.json` |
| Extras (trend, civil dusk/dawn, battery days, storm check) | On wake, then on every full minute while the screen is on |
| Saved readings (flash) | Read once per face start, written only when a new reading is added (about every 10 minutes) or the storm flag changes; before 1.6.5 every minute |
| Amber night face (its widgets + its 15 tap zones) | Built only on the first night tap, not at start; its tap zones are created after it, so they stay on top |
| NIEBO page | Built on the first tap of the sun under the moon (since 1.10.0), like TEREN; sun position on every opening, tonight's darkness once a day (cached), full darkness (nautical twilight) on every opening |
| World time page (1.19.0) | Built on the first tap of the globe, hidden on the next wake; while open it follows the minute updates of the face. The city is saved only when it changes |
| Flashlight SOS | A 250 ms timer only while SOS runs; stopped on tap, screen off or wake |
| GPS (Trail Pozycja) | Never from the face. The separate app (`apps/pozycja`) runs GPS and a 1 s timer only while it is open: at most 3 min searching + `KEEP_S` (15 s, 0 below 20 % battery) after the fix, then both stop and the screen time drops to 30 s (10 s); `onDestroy` always stops them |
| BAZA page | Built on the first tap of the house, like TEREN; no GPS, no timer |
| TEREN page | Built on the first tap of the moon phase, filled on each opening, hidden on the next wake; rebuilt when the amber face is built later or the mode changes, so it stays on top and in the right colours |
| Diagnostics screen (12 widgets) | Built on the first tap of the TEREN page's diag. button, filled on each opening, hidden on the next wake; rebuilt if the amber face is built later, so it stays on top |
| Visibility of all widgets | Only when the mode changes (day, night, amber); a wake in the same mode skips it |
| TEREN / NIEBO / BAZA screen | `hmSetting.setBrightScreen(PAGE_ON_S)` while open, cancelled on close; skipped below `SAVER_PCT` |
| Everything else | Updated by the system (`IMG_TIME`, `TEXT_IMG` data types): weather, UV and humidity (TEREN) are not polled by the face |

When the screen turns off (`pause_call`) every timer stops. Throttling weather refreshes further would save nothing,
because the face never asks for them: the system pushes new values after a phone sync.

## Storm vibration

When the trend first becomes `fast`, the face stores the time in `history.storm` and vibrates once with the
`VIBRATE` sensor (scene 9, four short pulses). A later `up`, `down` or `steady` reading resets `storm` to 0, so the
next fall vibrates again; repeated wakes during the same fall stay silent. `STORM_VIBRATE` is `false` since 1.9.12
(a false alarm on the watch: the pressure comes from the altitude); the manual points to the Barometer app's storm alert.

The vibration can only happen while the face is on screen. A watch face cannot run in the background, and App
Service (background tasks) needs Zepp OS 3; the T-Rex 2 has API level 2.1
([device list](https://docs.zepp.com/docs/reference/related-resources/device-list/),
[App Service](https://docs.zepp.com/docs/guides/framework/device/app-service/)).

## Package size

Colour and mono are separate apps (different app ids), so they cannot share images. Each package already contains
only images the face uses (checked when the night assets were added: every generated PNG except the app icon is
referenced). At build time Zepp converts every PNG to its own TGA format, so compressing the PNGs would not make the
installed face smaller.

## Field features

All computed on the watch, from data the face stores itself.

| Feature | Source | Rule |
| --- | --- | --- |
| Pressure trend | `hmSensor BARO.airPressure` | Compare with a reading taken 3 h ± 1 h ago: ≥ +1 hPa ↑, ≤ −1 ↓, ≤ −3 ↓ with two heads (`fast`), else → |
| Time until civil dusk / dawn | `WEATHER.getForecastWeather().tideData.data[0..1]` + own astronomy (below) | Before civil dawn: to today's civil dawn; by day: to civil dusk (`civil.png`, sun below the horizon); after dusk: to tomorrow's civil dawn (`dawn.png`). Hidden without data or in polar day/night |
| Battery in days | `BATTERY.current` | Drain since the oldest reading (≥ 6 h, ≥ 2%), extrapolated to 0%, clamped 1–99 |

History is kept in `hmFS.SysProGetChars/SysProSetChars('trail.history')` as JSON
`{"p": [[minute, hPa], …], "b": [[minute, %], …]}`. A reading is added at most every 10 minutes, only while the
screen is on; pressure is kept for `PRESSURE_KEEP_HOURS` (25 h, for the TEREN 24 h change), battery for 24 h and cleared when the level
rises (charging).
Every sensor call is wrapped in `try`: if the firmware lacks a sensor, the field is simply hidden.

### Sun and moon without GPS

Watch faces get no position, so `index.js` (section *Sky*) works it out from the weather service's sunrise and sunset:

- **Sun**: declination and equation of time from the low-precision almanac formulas (~0.01°).
- **Latitude**: bisection on the day length with the sun at −0.833° (refraction + disc). `null` when |declination| < 3°
  (about 3 weeks around each equinox); then the last saved value (`history.lat`, default `DEFAULT_LATITUDE` = 50) is used.
  Saved only when it moves by ≥ 0.5°, so flash is not rewritten every minute.
- **Longitude**: from solar noon ((sunrise + sunset) / 2), the equation of time and the watch's time zone.
- **Civil dusk / dawn**: sunset + (half-day at −6° − half-day at −0.833°), sunrise − the same. Checked against
  timeanddate.com for Szczecin on 2026-12-06: estimated 53.4° N 14.5° E (true 53.43, 14.55), civil 07:18 / 16:27 (true 07:18 / 16:27).
- **Moon**: low-precision lunar theory (main Meeus terms, ~0.3°), altitude every 10 min of the local day, crossings of
  +0.125° interpolated. Warsaw 2026-12-06: 05:04 / 13:21 vs 05:01 / 13:21. Calculated once a day (cached per date and place).
- **Pressure on a T-Rex 2**: `BARO.airPressure` is empty for watch faces, `BARO.altitude` works (photo of the diagnostics, 1.8.2).
  `readPressure` falls back to `pressureFromAltitude` (standard atmosphere, 1013.25 hPa, 44330.8 m, 5.2559). Absolute
  values depend on the watch's altitude calibration, so the TEREN page shows only the change. `notWeather()`: a step from the last
  saved reading bigger than `JUMP_HPA` (1.5) and faster than `WEATHER_HPA_PER_HOUR` (1.5) clears the saved pressure and the
  storm flag (an altitude change while the screen was off is caught too, not only within 20 minutes as before 1.9.12).
- **SpO2** was removed in 1.12.0 (the sensor gave `--` on a real T-Rex 2), like stress in 1.10.0; so was the 24 h
  pressure chart (gaps whenever the screen was off). TEREN shows the change in words (`terrainTexts`).
- **Old forecast** (1.12.0): the weather API has no sync time, so `forecastSig()` makes a fingerprint of the daily
  highs/lows and today's sunrise and `forecastAge()` keeps `history.w = {sig, since}` (minutes); TEREN warns after
  `STALE_HOURS` (24) without a change. Checked only when TEREN opens (no extra work on the face).
- **Warnings** (1.13.0): `terrainWarning(forecast, local, civil)` from the daily forecast only (the API 1.0 face reads
  temperature and humidity only as system `TEXT_IMG` pictures, not as numbers): rain/sleet types (Zepp weather index
  1, 5, 7, 10, 12, 15, 18–21, 24, 27, or snow 2, 6, 8, 9, 16 with a high ≥ 0°) and a high ≤ `WET_MAX_C` (10) = wet;
  `nightLow()` ≤ 0 = frost; a high ≥ `HEAT_C` (30) before dusk = heat. One `FILL_RECT` pill (radius 16) + text in the
  old-forecast row; without either, a `TEXT_IMG` with the `HUMIDITY` data type.
- **Nautical twilight** (1.12.0): `nauticalTimes()` = `civilTimes(…, 12)`; `darkLine()` gives the NIEBO line.
- **Weekday + date** (1.10.0, in place of the sunrise and sunset times): `IMG` `wd_N.png` (N = `weekdayIndex(time.week)`,
  0 = Monday; `_en` pictures on a non-Polish watch), set in `updateDate()`; all seven pictures are `weekday_w` wide.
- **Tonight's low** (1.10.0): after civil dusk the UV value is hidden and `nightLow(forecast, local, civil)` shows the low
  of tomorrow's forecast day (today's after midnight), `nl_moon.png`, or `nl_frost.png` at 0° or below. The forecast
  is read at most once an hour (`forecastNow()`).
- **Trip time** (1.10.1): with `history.start` set, the weekday + date row is swapped for a second copy moved left
  (`trip_weekday_x`, `trip_split_x`, ending at `L.trip.right` = 424) followed by `trip_watch.png` (stopwatch) and the
  time since the start in the 33 px `tr_*` digits. Visibility changes only when the trip starts or ends (`f.tripOn`).
- **Altitude check** (1.10.0): altitude below `ALT_CHECK_M` (−30 m) shows `alt_q.png` (circled `?`) over the mountain icon.
- **Moving** (1.10.0): if the saved pressure changed more than `MOVE_HPA` (1.5) against the reading nearest to
  `MOVE_MINUTES` (30) ago (at least 10 min old), the trend is not shown and `baro.png` stands in for the arrow.
- **Dim amber flashlight** (1.12.0): `torchLight(dim)` switches the `FILL_RECT` between white at 100 % and `0xff9800`
  at `TORCH_DIM` (20 %); it starts dim whenever the face is in a night mode. SOS always sets 100 % and flashes white.
- **Flashlight**: `hmApp.startApp({ url: 'FlashLightScreen' })` did nothing on a real T-Rex 2 (1.8.0), so since 1.8.2 the face draws its own: white `FILL_RECT` + hint + close button (lazy), `hmSetting.setScreenAutoBright(false)`, `setBrightness(100)`, `setBrightScreen(TORCH_S = 120)`. On tap, screen off (`pause_call`) or the next wake it restores the saved brightness and auto brightness and calls `setBrightScreenCancel()`. Whether a watch face may change brightness on the T-Rex 2 is not yet verified; without it the screen is white at your brightness.

Tests compare these with the values above (`test/watchface.test.js`, *sky*).

### TEREN and NIEBO (1.9.0)

- **Language**: `init_view` reads `hmSetting.getLanguage()` (Zepp OS code, 9 = pl-PL per docs.zepp.com
  "Multilingual Mapping"); Polish -> `STR.pl`, anything else -> `STR.en`. Every text on the watch goes through
  `tx()`; pictures with words have an `_en` copy (`back_en.png`, `bd_unit_en.png`) picked by `langImg()`. A test checks
  that both languages have the same keys and that the English screens have no Polish letters.
- **Main face during a trip**: `updateExtras` puts `turn.png` + the time to the turnaround in the dusk slot; after it
  `back.png` (296 × 52, filled, over the pressure pill) is shown and `buzz()` runs once per trip (`history.turnBuzz` =
  the start it buzzed for; `TURN_VIBRATE`). WYCHODZĘ / JUŻ W BAZIE call `updateExtras` so the face changes at once.
- **Turnaround**: `history.start` (UTC minute, flash) set by WYCHODZĘ on the BAZA page (the TEREN flag before 1.16.0); `turnaround(start, dusk) = start + (dusk - start) / 2`
  in local minutes. A start from another day is ignored; JUŻ W BAZIE writes 0.
- **Steps** (1.16.0): `stepsText(hmSensor STEP.current)` -> `8.3` + a separate `st_k.png`, because `TEXT_IMG` has no letter K;
  the feet, the digits and the K are placed as one centred group (`updateSteps`). If the sensor gives no number when the
  face starts, the system's own `data_type.STEP` widget shows the full number instead.
- **Sun direction**: `sunAzimuth` (hour angle from UTC, longitude and the equation of time); sunrise/sunset azimuth from
  `cos A = (sin δ − sin φ sin h0) / (cos φ cos h0)`, h0 = −0.833°. Checked for Warsaw 2026-12-06 (202°/12.5° at 13:00 CET; 127°/233°).
- **Solar noon**: `720 − 4·lon − EoT + tz` (local minutes).
- **Shadow** (1.10.0, while the sun is up): sun azimuth + 180°, with one of 16 compass points (`POINTS16`), in the NIEBO noon line.
- **Moon light**: `moonIllumination` from the moon–sun elongation (main terms), `(1 − cos e) / 2`. `nightDarkness` samples
  the moon altitude every 10 min from civil dusk to civil dawn; under 25 % lit counts as dark.
- **Climb**: `climbStep` keeps `history.c = {day, up, down, max, ref}` and counts a change only when it reaches
  `CLIMB_STEP_M` (5 m) from the last counted point; a new day starts at 0. Saved only when it changes.
- **Buttons** are 56 × 56 `BUTTON`s with pictures only (`b_start` / `b_start_on`: two buttons in one place, only the one for the current trip state is shown, told apart by shape; `b_sky`, `b_torch`, `b_pos`, `b_sos`; since 1.18.0 `b_diag` is a 44 px picture with a 60 × 62 tap zone): BUTTON
  text uses the system font, which is wider than Coda and scrolls when it does not fit.
- **World time** (1.19.0): cities, names and summer time rules are in `tools/world_zones.json` and `SUMMER` / `zoneOffset()` in `index.js`; the
  watch gives a face no zone data. `tools/world_map.py` (run by hand) draws `tools/data/world-zones.png` and writes the IANA offsets for
  2027–2036 to `test/data/world-offsets.json`; a test compares the two. Greenland's change of 31 October 2027 is from tzdb after 2026f.
  The lit land is one cropped picture per group of cities with the same rules; all groups with the same offset *now* are shown.
- **Taps on the map**: a `BUTTON` does not say where it was tapped, so about 80 transparent ones cover the map (`world_taps()`), each for the
  nearest city. **Not verified on a watch**: how fast the page with its ~140 widgets opens.
- **COFNIJ** (1.18.0): `backButton()`, `b_back.png` 160 × 48 at (147, 389) on every page, `b_back_t.png` (dark) on the flashlight,
  hidden during SOS. A button and not a swipe: on a watch face the system takes every swipe (widgets, shortcut cards, control
  centre, notifications). In Trail Pozycja the same pictures, with a larger tap zone, call `home()` (`@zos/router`, API 2.0, "return to the
  watchface page"); `onGesture` does the same for a swipe to the right.
- **Back at night** (1.18.0): coming back from the app is an ordinary wake, which after 22:00 would show the clock only. `launchPosition()`
  saves `history.open` (UTC minute); the next `onWake()` within `BACK_MIN` (5) shows `nightFull` and removes it. **Not verified on a
  watch**: `home()` from an app opened by a face, and that the return calls `resume_call` or builds the face again (both are handled).
- **Battery on the clock-only screen** (1.18.0): `IMG_LEVEL` (`n_bat_*.png`) + `TEXT_IMG` with the date's digits, both bound to
  `data_type.BATTERY`, so the system updates them and the face needs no timer there.

## Zepp OS findings (tested on a real T-Rex 2)

- **Fixed digit advance.** `TEXT_IMG` moves by the same width for every character, regardless of image width.
  All digit sets are therefore generated *tabular* (equal width), and the generator places rows using those widths.
- **Long text is cut.** A `TEXT_IMG` with more than about 7 characters is truncated. The date is split into two widgets.
- **The `dot_image` trick.** A `.` in the text is drawn with `dot_image`, which can be any picture. Used for the
  date slash, the `h` in `2h15`, the ` dni` unit, and a 480 px transparent gap that pushes the minutes of the alarm
  time off screen, so one value can be shown on two lines by two widgets.
- **No pressure history** is available to watch faces, hence the own history above.
- **Native app URLs** for `hmApp.startApp` are not officially documented; the names in `APPS` are the ones used by
  common watch-face editors.

Not yet verified on hardware: BARO `airPressure`, the weather `sunset`, the battery-days estimate and the amber
night face. Please report results in an issue.

## Night palette

The night palette (`PALETTES["night"]`) is amber, `#ff9800` for every value and `#ffb000` for highlights, with blue
set to zero for every colour (checked by a test). Only outlines and bezel ticks are dimmer (`#a86400`).
All small text on the amber face is drawn 0.5 px bolder (`BOLD` in the night palette) and units share the value colour,
so the whole face looks as bright as the bold time. Glyph cells keep the same size, so the layout does not move.
Version 1.3.0 used pure red; on the watch the smaller text was unreadable even with glasses, so 1.3.1 switched to
amber: readability for every age comes first, and amber still has no blue light.
Power estimate used in the docs: mean of R+G+B over the face image, relative to a full white screen: colour face ≈5.1%,
amber full face ≈3.6%, amber time-and-date screen ≈1.9%.

## Accessibility rules

- Never encode state by colour alone: the storm warning is an arrow with two heads, the current second a longer tick.
- Large digits and high contrast: the time is 102 px, every value at least 15 px; small labels (units, `UV`) only
  next to large numbers.
- Large tap zones, usable with gloves: every zone is at least 44 px tall, the thin text rows at least 48 px, and no
  two zones overlap (`test/watchface.test.js` checks both, and that the zone tables in the docs match the code).

## Simulator and tests

`tools/sim/simulate.mjs` evaluates the generated face with stubbed `hmUI`, `hmSensor`, `hmFS` and `timer`,
records every widget and returns them, together with the face's global scope (so pure functions can be unit-tested).
`tools/preview.py` draws those widgets with the real PNGs and clips text to the widget width like the watch,
so the screenshots in the docs are made from the shipped images.

- `test/logic.test.js`: unit tests for every rule above (thresholds, window edges, midnight, polar day/night,
  missing or broken sensor data, corrupted storage), worst-case widths (`188 bpm`, `2499 m`, `1032 hPa`, `-27°`,
  `23456` steps) and installer safety (pinned Node.js with SHA-256, HTTPS only, no `sudo`/`eval`).
- `test/watchface.test.js`: the whole face in both variants: modes, tap zones (size, no overlap, docs tables match the
  code), images, night colours without blue, bolder amber text, storm arrow shape and vibration, seconds ring and
  version mark timing, battery (no flash write without new data, no redundant visibility updates on a wake), alarm
  split, generated files in sync with `src/`, pinned tools and actions, documentation links.
- `test/fuzz.test.js`: property-based tests (fast-check) with random input for the pure functions of the face and of
  Trail Pozycja.

## Supply chain

GitHub Actions are pinned to commit SHAs, workflows have least privilege, pull requests get a dependency review,
releases ship `SHA256SUMS.txt` and a build provenance attestation, and the installers verify the pinned Node.js
download with SHA-256 before unpacking it. All npm and Python packages are installed only with matching checksums. See [SECURITY.md](https://github.com/htomasz/trex-2-trial/blob/main/SECURITY.md).

## Trail Pozycja (apps/pozycja)

A watch face on Zepp OS cannot read GPS (the face uses the API 1.0 globals, which have no geolocation) and has no
side service, so the position is a separate mini app with its own id (`1085519`), API 2.1 (`@zos/*` modules, the
level of the T-Rex 2) and one permission, `device:os.geolocation`. The face opens it with
`hmApp.startApp({ appid: 1085519, url, native: false, param })`: the TEREN pin `page/index`, DO BAZY (BAZA page and the night
screen) `page/base`, ZAPISZ BAZĘ TU `page/save`, USUŃ BAZĘ `page/delete`.

The two cannot read each other's data (every app has its own folder), so the face passes what the app needs in `param`
(`positionParam()`), JSON: `v` view, `n` night colours, and during a trip `t`, `s`, `d` = UTC minutes of the turnaround, civil
dusk and the next dawn. `readParam()` checks it. **Not yet verified on a watch**: whether a third-party app gets `param` in the
page's `onInit`, in `App.onCreate`, or not at all. The app takes either. With nothing it still works: each page has its own
view, only the trip's times and the night colours are missing, and the position page shows a BAZA button so the base can
always be reached (also when the app is opened from the watch's list).

- `page/gps.js`: plain logic, no Zepp imports, tested in `test/position.test.js`. The watch reports only `A` (valid) /
  `V`; a fix counts as confirmed after `NEED` = 3 valid readings in a row within `AGREE_M` = 50 m. Phases
  `search` → `fix` → `held` (GPS off, last confirmed position and its time) or `none` (gave up after `SEARCH_S`).
- **Is a base saved?** (1.17.1, for the night button) The face cannot read the app's file: `hmFS` is limited to its own folder,
  and reading another app's data needs a higher API level than the T-Rex 2 has. So: (1) the app writes the base or `{}` to the system property
  `trail.base` on every start, save and delete, and `sharedBase()` reads it on every wake. **Not verified on a watch**: whether
  API 2.1 apps have `hmFS` at all and whether properties are shared; (2) otherwise the face's own one-byte file `base_saved.txt`:
  1 after ZAPISZ BAZĘ TU, 0 after a confirmed USUŃ BAZĘ; with no file (never tapped) DO BAZY on the BAZA page writes 1.
  Wrong only after a save that failed or a base saved or changed from the app's own list entry.
- `page/screens.js`: what the four views show (texts, sizes, places) as plain data, no Zepp imports; the tests check that every
  line of every state fits the round screen in the wide system font.
- `page/ui.js`: sensors, storage, drawing (`render()` updates only changed texts), a 1 s `setInterval` polling `getStatus()`,
  `setPageBrightTime` so the screen stays on while it searches. `index.js`, `base.js`, `save.js` and `delete.js` only name their view.
- 1.12.0: `mgrs()` (WGS84 UTM + MGRS letters, Norway/Svalbard zones, '' beyond 84° N / 80° S; checked against the
  Python `mgrs` library on 4000 random points, at most one 10 m digit off by rounding). **Base**: a file `trail_base.json` via `@zos/fs` (since 1.12.3), then `hmFS.SysProSetChars` and `localStorage` (neither kept it on the watch)
  (`@zos/storage`, API 2.0+) key `trail.base` = `{lat, lon, day, month, hour, minute}`; `distance()` (haversine),
  `bearing()` (initial, true north). One base only; since 1.16.0 saving another place asks ZASTĄP / ZOSTAW first (closer than
  `HERE_M` = 30 m it just saves), USUŃ BAZĘ asks on the face (since 1.17.1; `param.y` = 1 skips the app's own question), then writes `{}` to every store and reads them back.
- 1.13.0: `lightCheck()`: walk = `distance() × WINDING` (1.3) at `WALK_KMH` (4); `civilTwilight(lat, lon, utcMs, tz)`
  (the sun 6° below the horizon, almanac formulas as on the face, checked against the Python `astral` library) for the
  local day; `tzOffset()` from the watch's local clock and its UTC time. Status `late` shows the
  pill `! NIE ZDĄŻYSZ` (a `FILL_RECT` with radius under black text, width ~0.57 em per character). `batteryLine()` below
  `LOW_BATTERY` (20 %) from `@zos/sensor` `Battery`; then `step(..., keep = 0)` stops GPS at the fix.
- Nothing is sent: Zepp OS gives no SMS access, and a side service could only reach the internet (paid SMS gateway or a
  chat bot), which needs mobile data that is often missing where it matters.
- `tools/sync-faces.mjs` keeps its version equal to `package.json`; `tools/preview_position.py` draws the docs images
  from the widgets that `tools/sim/position.mjs` records while it runs the real app against stubbed `@zos/*` modules.
