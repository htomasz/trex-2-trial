<div align="center">

# Trail

**Outdoor watch face for the Amazfit T-Rex 2** · colour and monochrome · Zepp OS

[![CI](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/htomasz/trex-2-trial?sort=semver)](https://github.com/htomasz/trex-2-trial/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/htomasz/trex-2-trial/badge)](https://scorecard.dev/viewer/?uri=github.com/htomasz/trex-2-trial)
[![CodeQL](https://github.com/htomasz/trex-2-trial/actions/workflows/codeql.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/codeql.yml)

[Polski](README.md) · **English** · [User manual](docs/manual.en.md) · [Project site](https://htomasz.github.io/trex-2-trial/)

![Trail: colour, monochrome, night mode, full face at night](docs/images/overview.png)

*Colour · Monochrome · Night · Night after a tap (simulator screenshots made from the real face images)*

</div>

---

## What it shows

| | |
| --- | --- |
| **Time** | Large bold HH:MM. Seconds on a 60-tick bezel: the current tick is 25% longer and changes colour. |
| **Weather** | Icon and temperature, pressure (hPa) with a **trend arrow**, UV index, humidity, **time until dusk** (`☾ 2h15`), large sunrise and sunset times next to the time, moon phase |
| **Activity** | Steps, distance (km), heart rate, altitude |
| **Status** | Battery in percent and **in days** (`87% ~9 dni`), alarm icon with the next alarm (hour above minutes), large date (`05/12/26`) |

The labels on the watch are in Polish (`dni` = days); everything else is numbers and icons.

### Built for the backcountry

- **Pressure trend.** An arrow before “hPa”: ↑ rising, ↓ falling, → steady (compared with about 3 hours ago).
  A **down arrow with two arrowheads** (orange in the colour face) is a fall of 3 hPa or more in 3 hours, the classic sign of an
  incoming storm. The watch does not give watch faces a pressure history, so the face records readings itself whenever
  you look at it. For the first ~3 hours after installing, a barometer icon is shown instead of the arrow.
- **Time until dusk.** `☾ 2h15` is the time left until sunset: how much light you have to pitch camp.
  It disappears after sunset. The sunset time comes from the watch's weather data (sync with the phone now and then).
- **Battery in days.** `~9 dni` is an **estimate** from the discharge rate over the last day (at least 6 hours of data).
  It restarts after charging; until then only the percentage is shown. Below 2 days the estimate hides.
- **Large tap zones at the bottom.** Steps, distance, heart rate and altitude have big zones, easy to hit with gloves.

### Tap zones

| Tap | Opens |
| --- | --- |
| hours | Alarm |
| minutes | Countdown timer |
| date | Calendar |
| battery | Battery |
| pressure, altitude | Barometer / altimeter |
| weather, UV, humidity | Weather |
| sunrise / sunset | Sun and moon |
| steps, distance | Today's activity |
| heart rate | Heart rate |

### Night mode (22:00–06:00)

| On wake | After a tap |
| :-: | :-: |
| <img src="docs/images/color-night.png" width="260" alt="Night mode: red time and date"> | <img src="docs/images/color-night-full.png" width="260" alt="The whole face in red"> |

At night the face is **all red**. When the watch wakes you see only the time and date.
**One tap** shows the full face, also in red, so your eyes stay adapted to the dark.
When the screen turns off, it goes back to time and date. Normal colours return at 06:00.

#### Why red

- **Eyesight.** The rods we use to see in the dark barely react to red light. After a glance at a red screen you
  can still see the trail and the inside of the tent. White light blinds you for minutes.
- **Animals.** Deer, wild boar and foxes have two kinds of cones: they see blue and ultraviolet best, green well and
  red worst, as a dark colour. A green screen would be clearly visible to them. No colour is invisible to every animal
  (birds see red well), but pure red comes closest.
  Sources: [Penn State Deer Research](https://www.deer.psu.edu/the-eyes-have-it/),
  [Newman & D'Angelo 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10854973).
- **Battery.** An AMOLED screen only lights what is drawn, and pure red lights one sub-pixel out of three.
  The full red face uses about **60% less screen energy** than the colour one (estimate: ~1.2% vs ~3.3% of a full
  white screen). At night you look for a few seconds, so the real saving is a fraction of a percent. The main gain is
  your eyesight.

### Readability and colour blindness

Large digits, high contrast and no tiny labels, so people of any age can read it.
The face **never says anything with colour alone**: the storm warning is an arrow with two heads and the current second is
a longer tick. So everything works in mono, in the red night face and for colour-blind people. The night red is pure
(no green or blue), so people with the most common colour blindness see it normally, and with protanopia darker but
still readable.

### Battery saving

Black background (black AMOLED pixels draw no power), thin outlines instead of fills, seconds only while the screen is
on (at night only after a tap), red face at night, no power-hungry compass.

| Colour | Monochrome |
| :---: | :---: |
| <img src="docs/images/color-day.png" width="300" alt="Colour face"> | <img src="docs/images/mono-day.png" width="300" alt="Monochrome face"> |

---

## Installation

No skills needed. You need a computer (Windows, Mac or Linux), a phone with the **Zepp** app and the watch paired with
the phone.

1. **Download.** Open **[Releases → latest](https://github.com/htomasz/trex-2-trial/releases/latest)**, download
   `Trail-T-Rex2-….zip` and unzip it.
2. **Enable developer mode in Zepp (once).** Zepp → **Profile** → **Settings** → **About** → tap the Zepp logo **7 times**.
3. **Run the installer.**

   | System | What to do |
   | --- | --- |
   | **Windows** | Double-click **`Zainstaluj-Windows.bat`**. If “Windows protected your PC” appears, click *More info → Run anyway*. |
   | **macOS** | Right-click **`Zainstaluj-macOS.command`** → *Open* → *Open* (first time only). |
   | **Linux** | Double-click **`zainstaluj-linux.sh`** → *Run in terminal* (or `./zainstaluj-linux.sh`). |

   The installer downloads the tools into a private folder (no admin password, nothing changed in the system),
   asks for the version (**1 – colour**, **2 – mono**), opens a browser to sign in with your **Zepp account** and
   shows a **QR code**.
4. **Scan the QR code.** Zepp → **Profile** → **Settings** → **Developer mode** → **Scan**. Done!

> **Removing the tools:** delete `%LOCALAPPDATA%\trail-watchface` (Windows) or `~/.trail-watchface` (Mac, Linux).

To check that a download is genuine, see [SECURITY.md](SECURITY.md).

---

## Troubleshooting

The full FAQ and troubleshooting guide is in the [user manual](docs/manual.en.md#troubleshooting).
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
