<div align="center">

# Trail

**Outdoor watch face for the Amazfit T-Rex 2** · colour and monochrome · Zepp OS

[![CI](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml)
[![CodeQL](https://github.com/htomasz/trex-2-trial/actions/workflows/codeql.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/codeql.yml)
[![Pages](https://github.com/htomasz/trex-2-trial/actions/workflows/pages.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/pages.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/htomasz/trex-2-trial/badge)](https://scorecard.dev/viewer/?uri=github.com/htomasz/trex-2-trial)
[![Release](https://img.shields.io/github/v/release/htomasz/trex-2-trial?sort=semver)](https://github.com/htomasz/trex-2-trial/releases/latest)
<br>
[![Amazfit T-Rex 2](https://img.shields.io/badge/device-Amazfit%20T--Rex%202-orange)](https://www.amazfit.com/)
[![Zepp OS API 1.0](https://img.shields.io/badge/Zepp%20OS%20API-1.0-blue)](faces/color/app.json)
[![Node.js 22](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)](.nvmrc)
[![Dependabot](https://img.shields.io/badge/Dependabot-enabled-025E8C?logo=dependabot)](.github/dependabot.yml)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-fe5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

[Polski](README.md) · **English** · **[How to install](docs/install.en.md)** · [User manual](docs/manual.en.md) · [Project site](https://htomasz.github.io/trex-2-trial/)

![Trail: colour, monochrome, night mode, full face at night](docs/images/overview.png)

*Colour · Monochrome · Night · Night after a tap (simulator screenshots made from the real face images)*

</div>

---

## What it shows

<p align="center"><img src="docs/images/anatomy.png" width="420" alt="Numbered parts of the face"></p>

Details in the [user manual](docs/manual.en.md#what-is-on-the-face).

| No. | Element | Tap opens |
| :-: | --- | --- |
| 1 | Seconds bezel (current second longer, for 10 s after the screen turns on) | |
| 2 | Battery: percent and `~9 dni` (days) | Battery |
| 3 | Pressure with trend arrow (two heads = storm) | Barometer |
| 4 | Weather and temperature | Weather |
| 5 | UV, after dusk tonight's low (snowflake = frost) | Weather |
| 6 | Until civil dusk, at night until civil dawn | Sun and moon |
| 7 | Moon phase | TEREN page (pressure change, climb, light until, 3-day forecast, buttons: a pin with the GPS position, flashlight with SOS, diagnostics) |
| 8 | Hours | Alarm |
| 9 | Minutes | Countdown timer |
| 10 | Next alarm (hour above minutes) | |
| 11 | Weekday and date, e.g. `MO 05/12/26` (`PN` on a Polish watch); during a trip moved left, followed by a stopwatch and the time since the start (`⏱1h57`) | Calendar |
| 12 | Steps in thousands (`8.3K` = 8300, `0.1K` = 100) | Today's activity |
| 13 | Heart rate | Heart rate |
| 14 | Altitude (circled `?` = not calibrated) | Barometer / altimeter |
| 15 | Version mark (10 s after a wake) | |
| 16 | Compass icon in the steps pill | Compass |
| 17 | Sun on an arc under the moon: the dot shows how much of the day has gone (sunrise left, sunset right), a star after sunset | NIEBO page |
| 18 | House in the steps pill | BASE page (the way back to your camp or car) |

| | |
| --- | --- |
| **Time** | Large bold HH:MM. Seconds on a 60-tick bezel: the current tick is 25% longer and changes colour. |
| **Weather** | Icon and temperature, pressure (hPa, no label) with a **trend arrow**, UV index, **time until civil dusk**, and at night **until civil dawn** (`2h57`), after dusk `night -6°`, tonight's low, instead of UV (a snowflake for frost); humidity is on the TEREN page, moon phase (the real one, from the watch; an empty circle around new moon, [what it looks like](docs/manual.en.md#moon-phase)) |
| **Activity** | Steps (`8.3K`), heart rate, altitude (circled `?` when not calibrated) |
| **Status** | Battery in percent and **in days** (`87% ~9 dni`), alarm icon with the next alarm (hour above minutes), large weekday and date (`MO 05/12/26`, with a stopwatch and the time since the start during a trip), a small version mark at the bottom centre for 10 s after the screen turns on |

The labels on the watch are in Polish (`dni` = days); everything else is numbers and icons.

### Built for the backcountry

- **Pressure trend.** An arrow before the pressure: ↑ rising, ↓ falling, → steady (compared with about 3 hours ago).
  A **down arrow with two arrowheads** (orange in the colour face) is a fall of 3 hPa or more in 3 hours, the classic sign of an
  incoming storm. The face does not vibrate on a storm (it calculates pressure from the altitude, so a recalibration could give a false alarm). For a vibration on a storm use the **watch's own storm alert**: open the **Barometer** app (tap the pressure on the face) and turn on the **bell** at the bottom. It uses the real pressure and works with the screen off. The watch does not give watch faces a pressure history, so the face records readings itself whenever
  you look at it. For the first ~3 hours after installing, a barometer icon is shown instead of the arrow.
- **Time until dusk and dawn.** By day `2h57` (icon: the sun just below the horizon) is the time until **civil dusk**,
  when it really gets dark without a torch (sun 6° below the horizon, usually 35–60 min after sunset).
  After dusk a rising-sun icon shows the time until **civil dawn**, e.g. `14h02`.
  The face calculates this itself from the sunrise and sunset in the watch's weather data (sync with the phone now and then).
- **TEREN page** (Polish for terrain). Tap the moon phase: the pressure change in words (“ciśnienie 24 h: spada 3.4 hPa”,
  falls), the climb of the day, “jasno do 16:14” (light until), a 3-day forecast and one short warning at a time: `! cold and wet`,
  `! frost tonight -6°`, `! heat` or an old forecast (no phone sync for a day); without a warning the humidity shows
  there. Round buttons: a pin with the GPS position, a flashlight (dim amber or white, with Morse **SOS**) and diagnostics.
- **BASE: the way back to your camp or car.** Save the place once, and one tap shows which way and how far it is. The
  I'M LEAVING button starts a countdown so you are back before dark. [How it works](#base-page).
- **GPS position** (the Trail Pozycja add-on, installed separately): the pin on the TEREN page shows your coordinates in
  very big digits and as an **MGRS** grid reference (`34U DA 2393 4600`), only after a confirmed GPS fix. Below 20 % battery
  `! battery 18%`. GPS runs only while the app is open (off 15 s after the fix); it sends nothing. [More](docs/manual.en.md#gps-position-trail-pozycja).
  <img src="docs/images/en-position.png" width="480" alt="Trail Pozycja: searching GPS, GPS position with the MGRS grid, last position">
- **NIEBO page** (sky). Sun direction on a dial and in degrees, where it sets, shadow direction, solar noon (sun due south), how much of
  the moon is lit and whether the night will be dark, the sun's height (in fists), Polaris at night, when it gets fully dark (nautical dusk).
  Open it with the sun under the moon on the face.
- **World time.** Tap a country on the map or step through the zones with the arrows: city, time, "tomorrow, +8 h" and the name
  of the zone, with summer time. The chosen time is on the face too, next to the date.
- **The way back is always visible.** Every page has **← BACK** (`COFNIJ`) at the bottom centre: it returns to the full face, also at night.
- **Battery in days.** `~9 dni` is an **estimate** from the discharge rate over the last day (at least 6 hours of data).
  It restarts after charging; until then only the percentage is shown. Below 2 days the estimate hides.
- **Large tap zones.** Steps, the compass icon, the house, heart rate and altitude have big zones, easy to hit with gloves.
  The thin text rows (UV, the sun countdown, weekday and date) have zones at least 48 px tall, with no gaps between them.

### BASE page

Your base is the place you want to get back to: a camp, a tent, the car. Tap the **house** at the right end of the steps pill:

1. **SAVE BASE HERE** (`ZAPISZ BAZĘ TU`): once, while you stand at your camp. The watch remembers it for the next days,
   until you save a new one.
2. **I'M LEAVING** (`WYCHODZĘ`): when you set off. The face counts down and says **GO BACK NOW** (with a vibration) so you
   are back before dark. When you return, **BACK AT BASE** (`JUŻ W BAZIE`) is in the same place.
3. **TO BASE** (`DO BAZY`): the direction in degrees and in words, the distance and the time left. When it is too late:
   `! TOO LATE`.

The small **DELETE BASE** button (`USUŃ BAZĘ`) at the bottom removes a base you no longer need (it asks first).

At night, when you have a saved base, the TO BASE button is right under the time and date. TO BASE, SAVE BASE HERE and DELETE BASE need the Trail Pozycja add-on
([installation](docs/install.en.md), choose 3); I'M LEAVING works without it.
Step by step, with an example: [manual, BASE page](docs/manual.en.md#base-page).

| Before you leave | On the way | Mono | Night |
| :-: | :-: | :-: | :-: |
| <img src="docs/images/base.png" width="200" alt="BASE page (Polish): dark in 2h57, DO BAZY, WYCHODZĘ, ZAPISZ BAZĘ TU"> | <img src="docs/images/base-trip.png" width="200" alt="BASE page during a trip: go back in 0h30, JUŻ W BAZIE"> | <img src="docs/images/base-mono.png" width="200" alt="BASE page in mono"> | <img src="docs/images/base-night.png" width="200" alt="BASE page at night, amber"> |

**TO BASE** (on the way, time to go back, too late, night; [in Polish](docs/images/position-base.png)):

<img src="docs/images/en-position-base.png" width="800" alt="TO BASE: 226°, south-west, 2.2 km, go back in 0h30; GO BACK NOW; ! TOO LATE; night in amber, 7h50 to dawn">

**SAVE BASE HERE** (searching, saved, another base exists, no GPS; [in Polish](docs/images/position-save.png)):

<img src="docs/images/en-position-save.png" width="800" alt="Saving the base: searching GPS; BASE SAVED; YOU HAVE A BASE, REPLACE or KEEP OLD; NO GPS, base not saved">

**DELETE BASE** (the question, deleted; in Polish: [question](docs/images/base-delete.png), [deleted](docs/images/position-delete.png)):

<img src="docs/images/en-base-delete.png" width="200" alt="DELETE BASE? DELETE or KEEP IT"> <img src="docs/images/en-position-delete.png" width="200" alt="BASE DELETED">

After a tap on I'M LEAVING the main face shows a flag and the time until you turn back, then a big **GO BACK NOW**
(`WRACAJ TERAZ` on a Polish watch). The watch vibrates until you press and hold the face.

| Before the turnaround | Go back now | Mono | Night |
| :-: | :-: | :-: | :-: |
| <img src="docs/images/trip.png" width="200" alt="Main face during a trip: a flag and 0h30 to the turnaround in the UV row"> | <img src="docs/images/trip-back.png" width="200" alt="After the turnaround: a full WRACAJ TERAZ pill instead of pressure and weather"> | <img src="docs/images/trip-back-mono.png" width="200" alt="WRACAJ TERAZ in mono"> | <img src="docs/images/trip-back-night.png" width="200" alt="WRACAJ TERAZ at night, amber"> |

### TEREN page

Tap the moon phase (left of the hours). What each line means: [manual, TEREN page](docs/manual.en.md#teren-page).

| Colour | Mono | Night |
| :-: | :-: | :-: |
| <img src="docs/images/terrain.png" width="260" alt="TEREN page in colour: pressure falls 3.4 hPa, climb of the day, light until, dusk in, 3-day forecast, round buttons"> | <img src="docs/images/terrain-mono.png" width="260" alt="TEREN page in mono"> | <img src="docs/images/terrain-night.png" width="260" alt="TEREN page at night, amber, light from civil dawn"> |

### NIEBO page

The sun under the moon on the face opens the NIEBO page: [manual, NIEBO page](docs/manual.en.md#niebo-page).

| Colour | Mono | Night |
| :-: | :-: | :-: |
| <img src="docs/images/sky.png" width="260" alt="NIEBO page in colour: direction dial with the sun, solar noon, moon, full dark at"> | <img src="docs/images/sky-mono.png" width="260" alt="NIEBO page in mono"> | <img src="docs/images/sky-night.png" width="260" alt="NIEBO page at night, amber"> |

### World time

On the NIEBO page tap the **globe**, then a place on the map. You see the city, its time, the difference and the name of the
zone, and the chosen time is on the face too, next to the date. More: [manual, World time](docs/manual.en.md#world-time).

| Next to the date | Map | Night |
| :-: | :-: | :-: |
| <img src="docs/images/city-mono.png" width="260" alt="Main face: SO 05/12, a globe and 21:17"> | <img src="docs/images/world-mono.png" width="260" alt="World map on a Polish watch: Tokio 21:17, today, +8 h, Japan time, arrows left and right"> | <img src="docs/images/world-night.png" width="260" alt="World map at night, amber"> |

### Language

The texts on the watch (BASE, TEREN, NIEBO, diagnostics, flashlight, WRACAJ TERAZ, "~9 dni") are in Polish when the watch is
set to Polish and in English for every other language. The face checks this itself when it starts; there is nothing
to set. After changing the watch language, go back to the face (or select it again).

| Face | BASE | TEREN | NIEBO | Diagnostics |
| :-: | :-: | :-: | :-: | :-: |
| <img src="docs/images/en-trip-back.png" width="200" alt="The face in English: GO BACK NOW and ~9 days"> | <img src="docs/images/en-base.png" width="200" alt="BASE in English"> | <img src="docs/images/en-terrain.png" width="200" alt="TEREN in English"> | <img src="docs/images/en-sky.png" width="200" alt="NIEBO in English"> | <img src="docs/images/en-diagnostics.png" width="200" alt="Diagnostics in English"> |

### Tap zones

| Tap | Opens | Zone (w × h, px) |
| --- | --- | --- |
| battery | Battery settings | 222 × 46 |
| pressure | Barometer / altimeter | 146 × 52 |
| weather and temperature | Weather | 146 × 52 |
| UV (in the evening "night -6°"), under the left half of the pill | Weather | 173 × 50 |
| time to dusk or dawn, under the right half | Sun and moon (sunrise and sunset times) | 173 × 50 |
| hours | Alarm | 132 × 84 |
| minutes | Countdown timer | 152 × 84 |
| the whole weekday and date row | Calendar | 342 × 48 |
| steps (left part of the pill) | Today's activity | 160 × 54 |
| compass icon (middle of the pill) | Compass | 75 × 54 |
| house (right end of the pill) | BASE page: the way back to your camp or car | 95 × 54 |
| heart rate | Heart rate | 141 × 62 |
| altitude | Barometer / altimeter | 141 × 62 |
| moon phase | TEREN page, with the GPS position, the flashlight and diagnostics (BACK returns) | 72 × 44 |
| sun on its arc under the moon | NIEBO page (BACK returns) | 72 × 68 |

The screen is 454 × 454 px. Zones never overlap and neighbouring rows are at most 2 px apart, so a tap between rows
almost always opens something. Tests check on every change that zones do not overlap and that this table matches the code.

<p align="center"><img src="docs/images/color-zones.png" width="320" alt="Tap zones marked in colour"></p>

### Night mode (from civil dusk)

| On wake | After a tap |
| :-: | :-: |
| <img src="docs/images/color-night.png" width="260" alt="Night mode: battery 87%, amber time, date and the DO BAZY (to base) button"> | <img src="docs/images/color-night-full.png" width="260" alt="The whole face in amber"> |

From **civil dusk** the whole face is **amber** (warm orange, no blue light), with all its data.
From **22:00 to civil dawn** a wake shows only the battery percentage, the time, the date and, with a saved base, a **TO BASE** button (straight to the direction),
and **one tap** anywhere else shows the full face in the same colour, so your eyes stay adapted to the dark. Normal colours return at civil dawn.
Without weather data (no sunrise and sunset times) night mode runs from 22:00 to 06:00 as before.

| Right after a wake | After one tap |
| :-: | :-: |
| <img src="docs/images/photos/noc-start.jpg" width="320" alt="Photo of a real T-Rex 2 at night: battery 85%, time 00:39, date SR 30/12/26"> | <img src="docs/images/photos/noc-pelna.jpg" width="320" alt="Photo of a real T-Rex 2 at night: the whole amber face, 00:39, 6 degrees, 6h41 to dawn"> |

| TEREN | NIEBO | BASE (BAZA) |
| :-: | :-: | :-: |
| <img src="docs/images/photos/strona-teren.jpg" width="220" alt="Photo of the TEREN page on a real watch, in Polish: steady pressure, light from 07:20, 3-day forecast, a cold and wet warning, the COFNIJ (back) button"> | <img src="docs/images/photos/strona-niebo.jpg" width="220" alt="Photo of the NIEBO page on a real watch, in Polish: a compass dial, the sun below the horizon, Polaris 53 degrees above north, the COFNIJ (back) button"> | <img src="docs/images/photos/strona-baza.jpg" width="220" alt="Photo of the BASE page on a real watch, in Polish: dawn in 6h40, buttons DO BAZY, WYCHODZĘ, ZAPISZ BAZĘ TU, USUŃ BAZĘ, COFNIJ"> |

*The real watch, 30 December 2026, just after midnight, version 1.18.1, set to Polish. Phone photos, only cropped.*

#### Why amber and not red

- **Readability first.** Pure red protects night vision best, but on a small screen it is dark: the smaller text
  was unreadable, even with glasses. Amber looks many times brighter to the eye, so everything stays readable,
  and every value is drawn at full brightness.
- **Night vision.** Amber has no blue light, the part that hurts dark adaptation most and keeps you awake.
  It dazzles far less than a white screen, a little more than pure red.
- **Wildlife.** Deer, wild boar and foxes see blue and ultraviolet best, green well and red worst. They see amber better
  than red but worse than white, because it has no blue. The screen is small and lit for a few seconds.
  Sources: [Penn State Deer Research](https://www.deer.psu.edu/the-eyes-have-it/),
  [Newman & D'Angelo 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10854973).
- **Battery.** An AMOLED screen only lights what is drawn. Amber never lights the blue sub-pixels, so the full night
  face uses about **30% less screen energy** than the colour one (estimate from the face image), and the time-and-date
  screen about 60% less. At night you look for a few seconds, so the real saving is a fraction of a percent.

### Readability and colour blindness

Large digits, high contrast and no tiny labels, so people of any age can read it.
The face **never says anything with colour alone**: the storm warning is an arrow with two heads and the current
second is a longer tick. So everything works in mono, in the amber night face and for colour-blind people. Amber is
bright for every type of colour blindness, including protanopia, where pure red looks very dark.

### Battery saving

Black background (black AMOLED pixels draw no power), thin outlines instead of fills, the seconds ring runs only for **10 seconds**
after the screen turns on (at night only after a tap), then data refreshes once a minute; amber face at night,
the compass is only a shortcut to the app (the face does not measure direction itself).

| Colour | Monochrome |
| :---: | :---: |
| <img src="docs/images/color-day.png" width="300" alt="Colour face"> | <img src="docs/images/mono-day.png" width="300" alt="Monochrome face"> |

---

## Installation

> **[Full step-by-step installation guide →](docs/install.en.md)** Windows, macOS and Linux, updating to a new
> version, removing, and fixes for common problems. No git or GitHub account needed.

You need a computer (Windows, Mac or Linux), a phone with the **Zepp** app and the watch paired with the phone.
In short:

1. **Developer mode (once):** Zepp → **Profile** → **Settings** → **About** → tap the Zepp icon **7 times**.
2. **Download** `Trail-T-Rex2-X.Y.Z.zip` from the **[latest release](https://github.com/htomasz/trex-2-trial/releases/latest)**
   (under *Assets*) and unzip it.
3. **Run the installer** from the unzipped folder:

   | System | What to do |
   | --- | --- |
   | **Windows** | Double-click **`Zainstaluj-Windows.bat`**. If "Windows protected your PC" appears: *More info → Run anyway*. |
   | **macOS** | Right-click **`Zainstaluj-macOS.command`** → *Open* → *Open* (first time only). |
   | **Linux** | Double-click **`zainstaluj-linux.sh`** → *Run in terminal*, or in a terminal: `bash zainstaluj-linux.sh`. |

4. **Choose the version** (1 – colour, 2 – mono; on a second run 3 – Trail Pozycja, the add-on for BASE and GPS) and sign in in the browser with your **Zepp account** (the same as on
   the phone).
5. **Scan the QR code:** Zepp → **Profile** → **Settings** → **Developer mode** → **Scan**. Done!
   For 10 s after a wake the version number shows at the bottom centre.

**Updating:** download the new `.zip`, run the installer from the new folder and scan the new QR code. No need to
remove the old version. Update the Trail Pozycja add-on too (choose 3).

> **Removing the tools:** delete `%LOCALAPPDATA%\trail-watchface` (Windows) or `~/.trail-watchface` (Mac, Linux).

To check that a download is genuine, see [SECURITY.md](SECURITY.md).

---

## Troubleshooting

The full FAQ and troubleshooting guide is in the [user manual](docs/manual.en.md#troubleshooting)
(wrong or negative altitude, no trend arrow, battery days or time to dusk, a tap zone that opens nothing).
Installation problems:

<details>
<summary><b>The installer says there is no internet</b></summary>

The installer downloads Node.js from `nodejs.org` and the Zepp tool from `npmjs.com`. Check your connection or
firewall and try again.
</details>

<details>
<summary><b>No QR code / sign-in error</b></summary>

Sign in with the same account as in the Zepp app on the phone and keep the watch connected. Run the installer again.
</details>

---

## For developers

```bash
npm ci
python3 -m pip install -r tools/requirements.txt
npm run build:faces    # images → faces/color, faces/mono → previews in docs/images
npm run check          # ESLint + tests (Zepp OS simulator in Node)
npm run pack:store     # .zab and device.zip for watch-face stores → dist/store
cd faces/color && npx zeus preview
```

```
src/                 watch-face code (the only place to edit logic)
tools/               image generator, variant sync, previews, simulator
faces/color|mono/    ready Zepp OS projects (generated, committed for the installer)
install/             installers for Windows / macOS / Linux
test/                node:test suite
docs/                manual PL/EN, technical docs, GitHub Pages site, screenshots
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [technical documentation](docs/technical.md).
Changes: [CHANGELOG.md](CHANGELOG.md).

## License

Code: [MIT](LICENSE). Coda font: SIL OFL 1.1 ([NOTICE.md](NOTICE.md)).
Independent project, not affiliated with Zepp Health or any watch maker.
