---
title: User manual
lang: en
other: /manual.html
---

# Trail · user manual

[Polski](manual.md) · **English** · [Home](index.md)

Trail is a field watch face for the **Amazfit T-Rex 2**. It shows what matters on the trail and at camp:
time, weather with the pressure trend, daylight left, battery in days and activity. Everything is large and
easy to read, and every field opens the matching app on the watch. The face itself is in Polish
(`dni` = days); the numbers and symbols are universal.

Installing and updating: [step-by-step installation guide](install.en.md).

- [What is on the face](#what-is-on-the-face)
- [Tap zones](#tap-zones)
- [Night mode](#night-mode)
- [Field features](#field-features)
- [Colour or monochrome](#colour-or-monochrome)
- [Battery: how the face saves power](#battery-how-the-face-saves-power)
- [Settings](#settings)
- [FAQ](#faq)
- [TEREN page](#teren-page)
- [NIEBO page](#niebo-page)
- [GPS position (Trail Pozycja)](#gps-position-trail-pozycja)
- [Diagnostics](#diagnostics)
- [Troubleshooting](#troubleshooting)

---

## What is on the face

![Numbered parts of the face](images/anatomy.png)

| No. | Part | What it shows |
| :-: | --- | --- |
| 1 | Seconds ring | 60 ticks. The tick of the current second is 25% longer and orange (white in mono), so you can spot it without telling colours apart. It runs for 10 seconds after the screen turns on, then hides to save battery. |
| 2 | Battery | Icon, percent and an estimate of **days left** (`~9 dni`). |
| 3 | Pressure | Air pressure in hPa (no "hPa" label since 1.13.0) and a **trend arrow** for the last 3 hours. |
| 4 | Weather | Weather icon and temperature. |
| 5 | UV / night | By day the UV index (0–11+). After civil dusk, instead of UV: **a moon icon, the word `night` and tonight's lowest temperature** (`night -4°`, so it is not taken for the temperature now), or a **snowflake** when it falls to 0° or below (frost: water will freeze, dress warmer). Taken from the daily forecast (after dusk from tomorrow's), so it is an approximation. |
| 6 | Until dusk / dawn | By day the time until civil dusk (`2h57`, sun below the horizon), at night the time until civil dawn (`14h02` with a rising-sun icon). During a trip (flag on the TEREN page): a flag and the time until you turn back. |
| 7 | Moon phase | The current moon phase from the watch (30 pictures, changes by itself every day). A tap opens the [TEREN page](#teren-page). [What it looks like](#moon-phase). |
| 8 | Hours | Large bold digits. |
| 9 | Minutes | Large bold digits. |
| 10 | Alarm | Alarm-clock icon when an alarm is on, and the next alarm below it (hour above minutes). |
| 11 | Weekday and date | E.g. `MO 05/12/26` (`PN` … `NE` on a Polish watch). Since 1.10.0 in place of the sunrise and sunset times: the countdown (7) tells how much light is left, and the Sun and moon app (tap the countdown) has the sunrise and sunset times. During a trip the date moves left, followed by a stopwatch and the time since the start (`⏱1h57`). |
| 12 | Steps | Steps today. |
| 13 | Heart rate | Last heart-rate reading (beats per minute). No "bpm" label: the heart icon says what it is. |
| 14 | Altitude | Altitude in metres (no "m" label: the mountain icon says what it is), as the watch calculates it from air pressure. Without calibration it can be wrong, even below zero: see [Troubleshooting](#troubleshooting). Below -30 m a **circled `?`** appears on the mountain icon: the altitude is not calibrated. |
| 15 | Version | A small version mark at the bottom centre, e.g. `v1.13.0`. Shows for 10 s after a wake, then hides. |
| 16 | Compass | Compass icon at the right end of the steps pill. Tap it to open the watch's Compass app. |
| 17 | Sun on an arc | Under the moon, mirrored to it. An arc over a horizon line with the sun dot: low on the left in the morning, at the top at noon, low on the right before sunset (how much of the day has gone). After sunset a star (Polaris). Without weather data only the arc. A tap opens the [NIEBO page](#niebo-page). |

Only the letter **N** is on the rim: it marks the top of the face. Since 1.13.0 there is no E, S, W: they looked like a compass, but the face does not know where north is. The face does not measure direction itself:
running the magnetometer all the time drains the battery. When you need a compass, tap the compass icon in the
steps pill: the watch's Compass app opens.

### Moon phase

<img src="images/moon-phases.png" width="540" alt="The moon phase icon through a month: new, crescent, first quarter, full, last quarter, crescent, new">

From the left: new moon, waxing crescent, first quarter, gibbous, **full moon**, gibbous, last quarter, waning crescent, new.
The icon shows the real phase from the watch, with no text or percent. **Around new moon it looks like an empty circle**
with a very thin crescent (or none): that is correct, not a bug. How much of the moon is lit in percent is on the
[NIEBO page](#niebo-page).

## Tap zones

![Tap zones](images/color-zones.png)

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
| steps (the pill without the compass icon) | Today's activity | 226 × 54 |
| compass icon (right end of the steps pill) | Compass | 104 × 54 |
| heart rate | Heart rate | 141 × 62 |
| altitude | Barometer / altimeter | 141 × 62 |
| moon phase | TEREN page, with the trip start, NIEBO, the flashlight and diagnostics (tap outside the buttons to close) | 72 × 44 |
| sun on its arc under the moon | NIEBO page (tap to close) | 72 × 68 |

The screen is 454 × 454 px. Zones never overlap and neighbouring rows are at most 2 px apart, so a tap between rows
almost always opens something. Tests check on every change that zones do not overlap and that this table matches the code.

The bottom zones (steps, compass, heart rate, altitude) are large and reach almost to the rim, so they are easy
to hit with gloves. The thin text rows have tall zones too (at least 48 px): UV (under the left half of the pill) is one zone, the
sun countdown (under the right half; opens Sun, with the sunrise and sunset times) another, and the whole weekday and date row a third. The alarm icon is an indicator only.

## Night mode

| After waking | After a tap |
| :-: | :-: |
| ![Night mode](images/color-night.png) | ![Full face in amber](images/color-night-full.png) |

Since 1.10.0 the night follows the sun, not the clock. The face is then **amber** (warm orange, no blue light):

- **From civil dusk to 22:00**: the full face in amber, with all data and tap zones.
  In the evening at camp you see everything while your eyes adapt to the dark.
- **From 22:00 to civil dawn**: a wake shows only the time and date.
  **One tap** shows the full face in the same colour. Tap zones work as usual.
  When the screen goes off, the next wake shows the time and date only again.
- All smaller amber text is slightly bolder, so it looks as bright as the time.
- At civil dawn the normal colours come back.
- Without weather data (no sunrise and sunset times) the old hours apply: amber from 22:00 to 6:00.

### Why amber and not red

- **Readability first.** Pure red protects night vision best, but on a small screen it is dark: the smaller text
  was unreadable, even with glasses. Amber looks many times brighter to the eye, so everything stays readable,
  and every value is drawn at full brightness.
- **Night vision.** Amber has no blue light, the part that hurts dark adaptation most and keeps you awake.
  It dazzles far less than a white screen, a little more than pure red.
- **Wildlife.** Deer, wild boar and foxes see blue and ultraviolet best, green well and red worst. They see amber better
  than red but worse than white, because it has no blue. The screen is small and lit for a few seconds.
- **Battery.** An AMOLED screen only lights what is drawn. Amber never lights the blue sub-pixels, so the full night
  face uses about **30% less screen energy** than the colour one (estimate from the face image), and the time-and-date
  screen about 60% less. At night you look for a few seconds, so the real saving is a fraction of a percent.
- **Colour blindness.** Amber is bright for every type of colour blindness, including protanopia, where pure red
  looks very dark. The face never relies on colour alone: the storm warning is an arrow with two heads and the
  current second is a longer tick.

> Tip: at night you can also turn off raise-to-wake on the watch (Settings → Display), so the screen only turns on
> when you press a button.

Sources: [Penn State Deer Research: deer vision](https://www.deer.psu.edu/the-eyes-have-it/),
[Newman & D'Angelo 2024, *Animals*: vision in cervids](https://pmc.ncbi.nlm.nih.gov/articles/PMC10854973).

## Field features

### Pressure trend (3)

| Arrow | Meaning |
| :-: | --- |
| ↑ | Pressure rose by 1 hPa or more in 3 hours. Usually improving weather. |
| → | No significant change. |
| ↓ | Falling by 1–3 hPa in 3 hours. The weather may get worse. |
| **↓ with two heads** | Falling by **3 hPa or more** in 3 hours. The classic warning of a storm or strong wind: find shelter. The face does not vibrate for it: the bell in the Barometer app does (see below). |

The watch does not give watch faces a pressure history, so the face saves its own readings every time you look at it
(at most every 10 minutes). For about 3 hours after installing, the barometer icon is shown instead of an arrow.

Note: the barometer also measures altitude changes. Walking uphill makes the pressure drop even if the weather does
not change. So when the pressure changed by more than 1.5 hPa in the last 30 minutes (usually walking up or down),
the face shows the **barometer icon** instead of the arrow: a climb does not look like a storm. The arrow comes back when
you stay in one place. The trend is most reliable at camp.

The storm warning is an **arrow with two heads**, not just a different colour (in the colour face it is also orange).
You can recognise it in mono, in the amber night face and with colour blindness.

### Time until dusk and dawn (7)

Since 1.8.0 the face counts to **civil dusk**, not to sunset. Civil dusk is when the sun is 6° below the horizon:
in open terrain you can still walk and work without a torch, after that it gets dark. In Poland it is usually
35–60 minutes after sunset (longest in June).

| When | Icon | Meaning |
| --- | --- | --- |
| from civil dawn to civil dusk | sun just below the horizon line | `2h57` until dusk: how much light is left to reach camp, pitch the tent or collect firewood |
| after dusk and before dawn | rising sun (half sun over the horizon) | `14h02` until civil dawn: how long the night still lasts |

The watch does not give watch faces a GPS position. The face takes sunrise and sunset from the weather data, works out
the approximate latitude from the day length and from it civil dusk and dawn (accurate to about 1–2 minutes).
For about 3 weeks around the equinoxes (March, September) the day length says nothing about latitude; the face then
uses the last one it worked out (50° by default, central Poland).

In forests and valleys it gets dark earlier than sunset. Sunrise and sunset come from the weather data synced from
your phone. North of the Arctic Circle, when the sun does not rise or set, the field stays empty.

### Battery in days (2)

`~9 dni` (9 days) is an **estimate** based on how fast the battery dropped since the last charge (at least 6 hours,
at most the last 24 hours). If you change how you use the watch (e.g. turn on GPS), the estimate adapts within a few
hours. After charging it starts again. Below 2 days the estimate is hidden: look at the percent and charge the watch.

## Language

When the watch is set to **Polish**, the face shows Polish texts. With **any other language** it shows English:
`GO BACK NOW` instead of `WRACAJ TERAZ`, `~9 days` instead of `~9 dni`, and the TEREN, NIEBO, diagnostics and flashlight
screens in English (`turn back 13:47`, `light till 16:14`, `go back now`, `after dusk`, …). The face checks the language when
it starts; after changing it on the watch, go back to the face or select it again. This manual quotes the Polish texts
(with the English meaning in brackets); on an English watch you see the English ones.

| Face | TEREN | NIEBO | Diagnostics |
| :-: | :-: | :-: | :-: |
| <img src="images/en-trip-back.png" width="180" alt="The face in English"> | <img src="images/en-terrain.png" width="180" alt="TEREN in English"> | <img src="images/en-sky.png" width="180" alt="NIEBO in English"> | <img src="images/en-diagnostics.png" width="180" alt="Diagnostics in English"> |

## Colour or monochrome

| Colour | Monochrome |
| :-: | :-: |
| ![Colour](images/color-day.png) | ![Monochrome](images/mono-day.png) |

Both have the same layout and features. **Colour** highlights icons (lime accents, a red heart, an orange second and
storm warning). **Monochrome** is calmer, in sand and white. You pick the variant in the installer and can install both.

## Battery: how the face saves power

- Black background: on AMOLED, black pixels are off and use no power.
- Thin outlines instead of large bright areas.
- The seconds ring runs only for 10 seconds after the screen turns on (at night only after a tap), then hides;
  time to dusk, trend and battery then refresh once a minute.
- Extra data (trend, dusk or sunrise, battery days) is computed once a minute, only while the screen is on.
- Amber at night, the compass is only a shortcut to the app (no magnetometer in the background), no map background.
- **Below 20 % battery the face saves by itself**, with nothing to set: no seconds ring, and the TEREN and NIEBO pages
  do not keep the screen on (they go dark like the face). Trail Pozycja then turns GPS off right after the fix and
  shows `! battery 18%`.

## Settings

There is no settings menu on the watch. A few values can be changed at the top of `src/watchface/index.js`;
then rebuild and reinstall (see [CONTRIBUTING.md](https://github.com/htomasz/trex-2-trial/blob/main/CONTRIBUTING.md)):

| Setting | Default | What it changes |
| --- | --- | --- |
| `NIGHT_START_HOUR`, `NIGHT_END_HOUR` | 22, 6 | From this hour until dawn a wake shows only time and date; without sun data: the hours of the whole night mode |
| `TREND_HOURS` | 3 | Time window of the pressure trend |
| `TREND_STEADY_HPA` | 1 | Change below which the trend is → |
| `FAST_FALL_HPA` | 3 | Fall that shows the arrow with two heads |
| `STORM_VIBRATE` | `false` | The face vibrates on a new storm warning (`true` turns it on; the bell in the Barometer app is better) |
| `SECONDS_RUN_S` | 10 | How long the seconds ring runs after the screen turns on (`0` = always) |
| `VERSION_SHOW_S` | 10 | How long the version mark at the bottom centre shows after the screen turns on (`0` = never) |
| `BATTERY_MIN_HOURS` | 6 | Hours after charging before battery days appear |
| `APPS` | | Apps opened by the tap zones |

## FAQ

**Will the watch warn me of a storm when I am not looking at it?**
The face does not, the watch does. The face only runs while the screen is on and calculates pressure from the
barometric altitude, so it only shows the two-headed arrow and does not vibrate (since 1.9.12; before, an altitude
recalibration gave a false alarm while the pressure stayed at 1021 hPa). For a vibration on a storm use the **watch's own storm alert**: open the **Barometer** app (tap the pressure on the face) and turn on the **bell** at the bottom. It uses the real pressure and works with the screen off.

**Why does the seconds ring disappear?**
To save battery. It runs for 10 seconds after the screen turns on, about as long as a glance. Change `SECONDS_RUN_S`
(`0` = always) if you prefer.

**How do I see which version is on the watch?**
Right after the screen turns on (at night: after you tap the screen), for 10 seconds, a small mark such as `v1.6.8`
shows at the bottom centre. It hides together with the seconds ring. The installer prints the version too, e.g. `[Trail Mono - 1.6.8]`.

**Does it work without the phone?**
Yes. Time, seconds, battery, steps, heart rate, altitude, pressure and the trend work without the phone.
Weather, UV, humidity, sunrise, sunset and time to dusk or sunrise come from the last sync, so on a long trip without
signal they can be out of date.

**Does the face collect my data?**
No. It has no internet access. On the watch it only stores its own pressure and battery readings from the last day.

**Does it support Always-On Display?**
It is designed without AOD to save battery.

**Will it work on another Amazfit?**
Not without changes: the layout is made for the round 454×454 screen of the T-Rex 2.

**Why is the date 05/12/26?**
With large digits a full date does not fit between the sunrise and sunset times.

## TEREN page

| Colour | Night |
| :-: | :-: |
| <img src="images/terrain.png" width="280" alt="TEREN page: pressure falls 3.4 hPa / 24 h, climb of the day, light until, turn back by, 3-day forecast, round buttons"> | <img src="images/terrain-night.png" width="280" alt="TEREN page at night, amber"> |

**Tap the moon phase** (left of the hours). A tap anywhere outside the buttons closes the page; it also closes when
the screen turns off. TEREN is Polish for terrain; the page is in Polish like the face labels.
While the page is open the screen stays on (at most a minute, to save battery); back on the face the watch's own
screen timeout applies again. The NIEBO page works the same.

| Line | Meaning |
| --- | --- |
| `ciśnienie 24 h`, below it `spada 3.4 hPa` (falls) | How much the pressure changed since the oldest saved reading (at most 24 h ago; the title says over how many hours), in words: `spada` / `falls`, `rośnie` / `rises` or `stałe` / `steady` (under 1 hPa). At first `zbieram odczyty` (collecting readings). Only the change, because on a T-Rex 2 the face calculates pressure from the altitude (see below), and the value itself depends on the altitude calibration. A fast fall (3 hPa in 3 h or more) is the classic sign of a coming storm. No chart since 1.12.0: it had gaps (the face records pressure only while the screen is on), and the Barometer app has the full one. |
| `w górę 412, w dół 380 m` (up, down) | Today's climb and descent from the barometric altitude (counted while the screen is on, steps of 5 m or more). Weather also moves the barometric altitude (about 8 m per hPa), so it is an estimate. On the NIEBO page until 1.11.0. |
| `dziś najwyżej 1245 m` (today highest) | Today's highest altitude as the watch gives it (negative = uncalibrated altitude, see Troubleshooting). |
| `jasno do 16:14` (light until) | Civil dusk; at night `jasno od 07:02` (light from, civil dawn). |
| `zmierzch za 2h57` (dusk in) | How much light is left. After a tap on the flag instead: |
| `zawracaj o 13:47` (turn back by) | When to turn back to be back before civil dusk: half the time from the start to dusk is the way out, the other half the way back. Below: the start time and the time left. After it: `wracaj teraz` (go back now). It assumes the way back takes as long as the way out; turn back earlier after a climb. |
| `sb nd pn`, `1°/-4°` | Forecast for today and the next 2 days: high / low (Polish day names). |
| `! zimno i mokro` (cold and wet) | A warning (yellow `!` pill): rain, sleet or wet snow in today's forecast and a high of 10° or less. The usual way to get chilled. The face cannot read the current temperature or humidity as numbers (they are only system pictures), so it uses the daily forecast. |
| `! w nocy mróz -6°` (frost tonight) | Tonight's forecast low is 0° or less (before dusk today's, after dusk tomorrow's). |
| `! upał` (heat) | Today's high is 30° or more (until dusk). |
| `wilgotność 82%` (humidity) | When there is no warning and no old forecast: the air humidity (here since 1.13.0, not on the face). |
| `stara prognoza (30 h)` (old forecast) | A warning: the forecast has not changed for 30 hours (shown after a day without a change), so the phone has not synced with the watch for a long time and the forecast days may be old. With the phone connected the forecast changes at least once a day. The watch gives no sync time, so the face counts from the moment it first saw this forecast on the TEREN page (approximate, rather too short than too long). No line while the forecast is fresh. SpO2 is gone since 1.12.0: on the T-Rex 2 it mostly showed `--`, and below ~2500 m it gives no decision to make. |

The warnings, the old forecast and the humidity share one place under the forecast: always one at a time, the most
important first (cold and wet, then frost, then heat, then old forecast). No advice: only what is going on.

Buttons (icons only, no text, so nothing can scroll):

| Icon | What it does |
| --- | --- |
| flag (left) | Empty flag in a thin ring = no trip. Full bright disc with a black flag = trip on. **Start a trip**: saves the start time and shows `zawracaj o …`. After dusk it shows `po zmierzchu` (after dusk: the turnaround is for daytime). A second tap ends the trip. A start from an earlier day is dropped. Step by step: [Flag](#flag-turn-back-before-dark). |
| flashlight (right) | A screen light for 2 minutes (a watch face cannot open the system flashlight, so it draws its own). By day white at full brightness; the **NOC** (night) button at the top turns it **dim amber at 20%**, **BIAŁA** (white) back to white. After civil dusk it starts amber: a white flash blinds you in the dark for minutes, amber is enough for a map and a pack. The **SOS** button (always white, full brightness) flashes the screen `··· — — — ···` in Morse timing until you tap. A tap turns it off and restores your brightness; it also goes off with the screen. Picture: [flashlight.png](images/flashlight.png). |
| “i” (bottom left) | Opens [diagnostics](#diagnostics). |
| pin (bottom right) | Opens the **Trail Pozycja** add-on: your GPS position in big digits. The add-on is installed separately, see [GPS position](#gps-position-trail-pozycja). |

At night (from civil dusk) the page is amber like the whole face.

### Flag: turn back before dark

| No trip | Trip on |
| :-: | :-: |
| <img src="images/flag-off.png" width="64" alt="Empty flag in a thin ring: no trip"> | <img src="images/flag-on.png" width="64" alt="Full bright disc with a black flag: trip on"> |
| empty flag in a thin ring | full bright disc with a black flag |

1. **At the start** (car park, trailhead) tap the moon phase, then the flag. The flag turns into a full disc and the
   watch remembers the start time (also when the screen goes off or you leave the page).
2. The TEREN page shows `zawracaj o 14:45` (turn back by 14:45) and below `start 13:17 · zostało 1h28`
   (time left until you turn back). The turnaround is halfway between the start and civil dusk.
3. **After that time** it says `wracaj teraz` (go back now), and below `zmierzch za …` (dusk in).
4. **Started after dusk** (or once dusk has passed): `po zmierzchu` (after dusk) and `liczę tylko za dnia`
   (the turnaround is counted in daylight). There is nothing to count towards at night.
5. **End**: tap the flag again. The flag is empty again and the page shows `zmierzch za …` and
   `na starcie dotknij flagi` (tap the flag at the start). If you forget, a start from an earlier day is dropped.

**On the main face** (while the flag is on):

| Before the turnaround | After the turnaround |
| :-: | :-: |
| <img src="images/trip.png" width="220" alt="A flag and 0h30 in the UV row"> | <img src="images/trip-back.png" width="220" alt="WRACAJ TERAZ instead of pressure and weather"> |
| a flag and the time left until you turn back (`0h30`) in the UV row instead of the time to dusk, and the date moves left, followed by **a stopwatch and the time since the start** (`⏱2h15`; the flag is only for the turnaround) | the pressure and weather pill becomes a full, bright **WRACAJ TERAZ** (go back now); the UV row shows the time to dusk again (light left for the way back) |

When the face first shows WRACAJ TERAZ, the watch **starts vibrating and keeps going until you silence it** (once per
trip, like an alarm). **To stop the vibration: press and hold the face.** Then go back to Trail. A watch face does
not run in the background, so the vibration comes the first time you look at the watch after the turnaround, not at
that exact minute. Without the flag the face looks as always. It assumes the way back takes as long as the way out; after a climb, with a heavy pack
or in winter, turn back earlier.

## NIEBO page

| Colour | Night |
| :-: | :-: |
| <img src="images/sky.png" width="280" alt="NIEBO page: direction dial with the sun, solar noon, moon, full dark at"> | <img src="images/sky-night.png" width="280" alt="NIEBO page at night, amber"> |

NIEBO is Polish for sky. Open it by tapping the sun under the moon on the face (18). Everything is calculated on the watch from the
approximate position (from sunrise and sunset, see 7), without GPS.

| Line | Meaning |
| --- | --- |
| direction dial | N at the top. **Sun with rays** = where the sun is now, **empty ring** = where it sets (at night: where it rises). The same symbols stand next to the numbers below the dial, so it works in mono and at night too. Turn the watch to match a compass. |
| `☀ słońce 214°  ○ zach. 231°` | Azimuth of the sun now and of the sunset (at night `wsch.`, sunrise), in degrees from north. About 1–2° accurate. After sunset the line below says `słońce pod horyzontem` (sun below the horizon). |
| `cień na 34° (NE)`, below it `południe 11:52` | By day (English watch: `shadow 34° (NE)`, `noon 11:52`): where your shadow points now (azimuth and compass point), exactly opposite the sun. Without a compass: stand with your back to the sun and you face that direction. At solar noon (the time given) shadows point north. |
| `południe 11:52 (słońce na S)` | At night: solar noon, the sun is due south. In the southern hemisphere `słońce na N`. |
| `38% · ciemno do 02:10` | How much of the moon is lit and what the night will be like (civil dusk to civil dawn): `noc ciemna` (dark night: no moon, or under 25% lit), `noc jasna` (bright: up all night), `ciemno do …` (dark until it rises), `ciemno od …` (dark after it sets). |
| `wysokość 12° · 1 pięść` | By day (English watch: `height 12° · 1 fist`): how high the sun is above the horizon. A fist at arm's length covers about 10° of sky, so it is easy to check and to judge the time left to sunset (in a Polish winter the sun sinks about a fist an hour, or slower). Sun and moon rise and set times are in the Sun and moon app (tap the countdown on the face). |
| `Gwiazda Polarna 53° nad N` | At night (`Polaris 53° above N`): how high above the north to look for Polaris (the angle = your latitude). A star under the N on the dial. Polaris stands almost exactly north, so it gives north without a compass. Empty in the southern hemisphere. |
| `całkiem ciemno o 16:52` | By day (`full dark at 16:52`): when nautical dusk ends (the sun 12° below the horizon). After civil dusk (no. 6) you can still tell shapes and the horizon; after this time it is fully dark, only stars. At night `szarówka od 06:21` (`first light 06:21`): the first grey light. In summer in the north (from about 54° N in June) the sun does not get that low: `bez pełnej ciemności` (no full dark tonight). The climb of the day is on the TEREN page since 1.12.0. |

The page has no buttons: a tap anywhere closes it (back to the face). It also closes when the screen turns off.

## GPS position (Trail Pozycja)

<p align="center"><img src="images/en-position.png" width="660" alt="Trail Pozycja: searching GPS with dashes instead of digits, a confirmed GPS position in big digits with the MGRS grid, the last position with its time and REFRESH and BASE buttons"></p>

On the TEREN page tap the **pin** (bottom right). A small app, **Trail Pozycja** (Trail Position), shows where you are:
latitude and longitude in big digits, below the same in degrees, minutes and seconds, and as an **MGRS** grid reference
(`34U DA 2393 4600`, 10 m). MGRS is the military grid, on the same UTM grid as topographic maps; mountain rescue uses it
too. You can read it out to
rescuers on the phone (**112**).

Step by step:

1. **SEARCHING GPS…** – dashes instead of digits. Go under open sky (away from walls, dense forest, ravines). The time
   it has been searching is shown. The screen stays on.
2. **GPS POSITION** (green title, white digits) – the position is **confirmed**: the watch gave 3 valid readings in a
   row, no more than 50 m apart. Only then do the digits appear. One bad reading starts the count again, so the screen
   never shows a guessed position.
3. **LAST POSITION** – 15 seconds after the fix (right away below 20 % battery, or when the watch loses the signal) GPS
   turns off to save battery; the screen stays on 30 s more. The
   last confirmed position stays with its time (`at 16:05`). **REFRESH** searches again.
4. **NO GPS** – after 3 minutes without a signal the app stops searching. **SEARCH** tries again.

### Base: the way back

<p align="center"><img src="images/en-position-base.png" width="880" alt="Trail Pozycja, base: no base saved with POSITION and SAVE HERE buttons; 2.2 km, bearing 226° (SW), back before dark, walk about 45 min, dark at 16:18; 10.8 km, ! DARK BEFORE YOU ARRIVE, walk about 3.5 h; ! ALREADY DARK"></p>

The **BASE** button appears once the position is confirmed.

1. **At the start** (car park, camp): wait for `GPS POSITION`, tap **BASE**, then **SAVE HERE**. The watch keeps the
   place, also after the app is closed.
2. **On the way back**: open Trail Pozycja, wait for the position and tap **BASE**. You see `TO BASE`, the straight-line
   distance (`2.2 km`), the **bearing** (`226° (SW)`, degrees from true north) and when the base was saved. Set the
   direction with the compass (the compass icon on the face) or with your shadow from the NIEBO page. A magnetic compass
   points a few degrees off true north (in Poland about 5–7° east); over several kilometres that is hundreds of metres,
   so add it with a needle compass.
3. **Back before dark?** Under the bearing one sentence, and below it why:
   - `back before dark` (green), below it `walk about 45 min, dark at 16:18`;
   - `! DARK BEFORE YOU ARRIVE` (yellow pill): the walk takes longer than the light lasts;
   - `! ALREADY DARK`: after civil dusk and before dawn.

   The walk is the straight-line distance times 1.3 (paths wind) at 4 km/h; uphill and in rough ground it takes
   longer. Dusk (civil: the sun 6° below the horizon) is calculated from your GPS position.
4. Closer than 30 m: `you are at the base` (GPS cannot give a direction that close).
5. There is always one base. **DELETE** removes it, but only after a second tap (**SURE?**), so a stray tap cannot
   lose it. Then **SAVE HERE** saves a new one. **POSITION** goes back to the coordinates.

It is the straight-line direction, not a route: go round obstacles and check the distance on the way. It needs no
workout and no continuous GPS, so it saves battery (one fix each time you open it).

Good to know:

- The app **sends nothing**: it needs no phone and no signal. The watch cannot send a text message by itself (Zepp OS
  gives no access to it), so you read the position out or type it into a message on your phone.
- GPS runs only while the app is open, at most about 3.5 minutes. Below 20 % battery `! battery 18%` shows under the
  buttons and GPS turns off right after the fix. Leaving the app always turns it off. The face itself
  never turns GPS on.
- The watch does not report accuracy in metres, so the app does not show it. Under open sky GPS is usually a few
  metres off.
- Trail Pozycja is a separate app (a watch face cannot read GPS), so it is installed separately: run the installer a
  second time and choose **3**, see [installation](install.en.md). Without it the pin does nothing. The app is also in
  the watch's app list.
- Texts are in Polish when the watch is set to Polish; in every other language in English.

## Diagnostics

<p align="center"><img src="images/diagnostics.png" width="300" alt="Diagnostics screen with raw sensor data"></p>

**Tap the moon phase, then the “i” button** to see what the watch sensors really return. A tap anywhere closes it;
it also closes when the screen turns off.

| Line | Meaning |
| --- | --- |
| Ciśnienie (pressure) | Pressure in hPa as the face uses it. `brak danych` = the watch gives no barometer reading. |
| czujnik … · wys. (sensor, altitude) | The raw pressure sensor value (some firmware reports Pa instead of hPa) and the altitude the watch calculates from pressure. A negative or wrong altitude means the watch needs calibration (see below). |
| 3 h temu, zmiana (3 h ago, change) | The saved reading from about 3 hours ago and the difference; the trend arrow comes from it. |
| Słońce z pogody (sun from weather) | Sunrise and sunset from the watch weather forecast, today and tomorrow. `brak` = not synced with the phone. |
| Bateria (battery) | Percent and the estimate in days. |
| odczytów z … h (readings over … h) | How many battery readings are saved and over what time (the estimate needs at least 6 h). |

The screen is in Polish, like the face labels. Take a photo of it when something on the face looks wrong: it is the
quickest way to find out where the problem comes from.

## Troubleshooting

<details>
<summary><b>The watch vibrates and does not stop</b></summary>

That is how the turnaround reminder (WRACAJ TERAZ) works: the watch vibrates until you silence it,
so you do not miss it while walking. **Press and hold the face** and the vibration stops (checked on a T-Rex 2). Then go back to Trail.
</details>

<details>
<summary><b>A tap zone opens nothing</b></summary>

Zepp does not officially publish the names of built-in screens. The face uses the names used by popular watch-face
editors, which can differ between firmware versions.
[Report it](https://github.com/htomasz/trex-2-trial/issues/new/choose) with your firmware version.
The names are in one place: `src/watchface/index.js`, object `APPS`.
</details>

<details>
<summary><b>No trend arrow, time to dusk / sunrise or battery days</b></summary>

- **The trend arrow** appears after about 3 hours of wear, because the face collects pressure readings itself.
- **Battery days** appear at least 6 hours after the last charge, once the battery has dropped by 2% or more.
- **Time to dusk and sunrise** needs recent weather data (sync the watch with the phone).

The pressure digits on the face come from the system. The arrow, the storm warning and the TEREN pressure change are calculated
by the face. A T-Rex 2 gives watch faces no air pressure, only the barometric altitude, so since 1.8.3 the face turns the
altitude back into pressure (diagnostics then say "(z wys.)"). Changes are real, but the value can differ by a few hPa
from the face digits, depending on the altitude calibration. After an altitude change (a recalibration, also by GPS, a lift, a car, a climb: a step of more than 1.5 hPa, faster
than 1.5 hPa an hour) the face starts collecting readings again, so there is no false storm warning. If the TEREN page says
"brak odczytu" (no reading), open **diag.** and take a photo.

If after a day of wear there is still no arrow or time to dusk, your firmware may not give this data to watch faces.
Please [report it](https://github.com/htomasz/trex-2-trial/issues/new/choose).
</details>

<details>
<summary><b>The altitude is wrong or below zero (e.g. −82 m)</b></summary>

The **watch** calculates the altitude, not the face: from air pressure. The face shows exactly the number the system
gives. But pressure also changes with the weather: **a rise of 1 hPa lowers the shown altitude by about 8 m**. In a
high (e.g. 1028 hPa) a watch that has not been calibrated for a while shows tens of metres too little, and near sea
level even a value below zero. This is not a fault of the face or the sensor.

How to fix it:

1. **Tap the altitude on the face.** The watch's **Barometer** (altimeter) app opens.
2. Find **calibration** in it (usually further down; the exact name depends on the firmware).
3. Choose one:
   - **enter a known altitude**, e.g. from a hiking map, a trail sign or a summit; this is the most accurate;
   - **use your position (GPS)**: stand outdoors under open sky and wait until the watch gets a fix.
4. Calibrate again **before you head out** and when the weather changes: the altitude drifts with the pressure,
   about 8 m for every 1 hPa.
</details>

<details>
<summary><b>The trend shows a fall although the weather is fine</b></summary>

Were you walking uphill? The barometer cannot tell a weather change from an altitude change. Check the trend when
you stay in one place.
</details>

<details>
<summary><b>The installer says there is no internet</b></summary>

The installer downloads Node.js from `nodejs.org` and the Zepp tool from `npmjs.com`. Check the connection or
firewall and try again.
</details>

<details>
<summary><b>No QR code / login error</b></summary>

Log in with the same account as in the Zepp app on your phone and make sure the watch is connected.
Run the installer again.
</details>

<details>
<summary><b>I want to report a bug or suggest an idea</b></summary>

[Open an issue](https://github.com/htomasz/trex-2-trial/issues/new/choose). A photo of the face and the watch
firmware version (Zepp → watch → Device info) help most.
</details>
