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
- [Back to the face](#back-to-the-face)
- [BASE page: back before dark](#base-page)
- [TEREN page](#teren-page)
- [NIEBO page](#niebo-page)
- [World time](#world-time)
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
| 6 | Until dusk / dawn | By day the time until civil dusk (`2h57`, sun below the horizon), at night the time until civil dawn (`14h02` with a rising-sun icon). After a tap on **I'M LEAVING** on the [BASE page](#base-page): a flag and the time until you turn back. |
| 7 | Moon phase | The current moon phase from the watch (30 pictures, changes by itself every day). A tap opens the [TEREN page](#teren-page). [What it looks like](#moon-phase). |
| 8 | Hours | Large bold digits. |
| 9 | Minutes | Large bold digits. |
| 10 | Alarm | Alarm-clock icon when an alarm is on, and the next alarm below it (hour above minutes). |
| 11 | Weekday and date | E.g. `MO 05/12/26` (`PN` … `NE` on a Polish watch). Since 1.10.0 in place of the sunrise and sunset times: the countdown (7) tells how much light is left, and the Sun and moon app (tap the countdown) has the sunrise and sunset times. During a trip the date moves left, followed by a stopwatch and the time since the start (`⏱1h57`). With a city chosen on the map the date has no year, followed by a globe and the [time in that city](#world-time). |
| 12 | Steps | Steps today, in thousands: `8.3K` is 8300 steps, `0.1K` is 100, `1K` is 1000. Below 100 the exact number. Always rounded down, so it never shows more than you walked. The app behind the tap has the full number. |
| 13 | Heart rate | Last heart-rate reading (beats per minute). No "bpm" label: the heart icon says what it is. |
| 14 | Altitude | Altitude in metres (no "m" label: the mountain icon says what it is), as the watch calculates it from air pressure. Without calibration it can be wrong, even below zero: see [Troubleshooting](#troubleshooting). Below -30 m a **circled `?`** appears on the mountain icon: the altitude is not calibrated. |
| 15 | Version | A small version mark at the bottom centre, e.g. `v1.19.0`. Shows for 10 s after a wake, then hides. |
| 16 | Compass | Compass icon in the middle of the steps pill. Tap it to open the watch's Compass app. |
| 17 | Sun on an arc | Under the moon, mirrored to it. An arc over a horizon line with the sun dot: low on the left in the morning, at the top at noon, low on the right before sunset (how much of the day has gone). After sunset a star (Polaris). Without weather data only the arc. A tap opens the [NIEBO page](#niebo-page). |
| 18 | House | At the right end of the steps pill. Opens the [BASE page](#base-page): the way back to your camp or car and a countdown to be back before dark. |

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
| steps (left part of the pill) | Today's activity | 160 × 54 |
| compass icon (middle of the pill) | Compass | 75 × 54 |
| house (right end of the pill) | BASE page: the way back to your camp or car | 95 × 54 |
| heart rate | Heart rate | 141 × 62 |
| altitude | Barometer / altimeter | 141 × 62 |
| moon phase | TEREN page, with the GPS position, the flashlight and diagnostics (BACK returns) | 72 × 44 |
| sun on its arc under the moon | NIEBO page (BACK returns) | 72 × 68 |

The screen is 454 × 454 px. Zones never overlap and neighbouring rows are at most 2 px apart, so a tap between rows
almost always opens something. Tests check on every change that zones do not overlap and that this table matches the code.

The bottom zones (steps, compass, house, heart rate, altitude) are large and reach almost to the rim, so they are easy
to hit with gloves. The thin text rows have tall zones too (at least 48 px): UV (under the left half of the pill) is one zone, the
sun countdown (under the right half; opens Sun, with the sunrise and sunset times) another, and the whole weekday and date row a third. The alarm icon is an indicator only.

## Night mode

| After waking | After a tap |
| :-: | :-: |
| ![Night mode](images/color-night.png) | ![Full face in amber](images/color-night-full.png) |

Since 1.10.0 the night follows the sun, not the clock. The face is then **amber** (warm orange, no blue light):

- **From civil dusk to 22:00**: the full face in amber, with all data and tap zones.
  In the evening at camp you see everything while your eyes adapt to the dark.
- **From 22:00 to civil dawn**: a wake shows only the battery percentage, the time, the date and, when you have a saved base, a **TO BASE** button (`DO BAZY`).
  The button shows at once which way your base is ([how to save it](#base-page)).
  **One tap** outside the button shows the full face in the same colour. Tap zones work as usual.
  When the screen goes off, the next wake shows the battery, the time, the date and the button again.
- **BACK** on every page returns to the whole amber face, not to the clock-only screen.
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
`GO BACK NOW` instead of `WRACAJ TERAZ`, `~9 days` instead of `~9 dni`, and the BASE, TEREN, NIEBO, diagnostics and flashlight
screens in English (`dusk at 16:14`, `go back now`, `cold and wet`, …). The face checks the language when
it starts; after changing it on the watch, go back to the face or select it again. This manual quotes the Polish texts
(with the English meaning in brackets); on an English watch you see the English ones.

| Face | BASE | TEREN | NIEBO | Diagnostics |
| :-: | :-: | :-: | :-: | :-: |
| <img src="images/en-trip-back.png" width="180" alt="The face in English"> | <img src="images/en-base.png" width="180" alt="BASE in English"> | <img src="images/en-terrain.png" width="180" alt="TEREN in English"> | <img src="images/en-sky.png" width="180" alt="NIEBO in English"> | <img src="images/en-diagnostics.png" width="180" alt="Diagnostics in English"> |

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

## Back to the face

Every page has a **← BACK** button (`← COFNIJ` on a Polish watch), always in the same place: the bottom centre. It returns to the
full face: the normal one by day, the amber one with all its data at night.

- On the face's own pages (TEREN, NIEBO, BASE, diagnostics, flashlight) a tap outside the buttons does the same.
- In the Trail Pozycja add-on (position, TO BASE, saving and deleting the base) **a swipe to the right** does the same.
  A tap next to the button measures the position again there.
- If you do nothing, the screen turns off by itself. The next wake shows the face, and from 22:00 to dawn the night screen.
  One exception: up to 5 minutes after Trail Pozycja was opened from the face it is the full face, once.

## BASE page

Your base is the place you want to get back to: a camp, a tent, the car, a hut. You save it **once**, and from then on the
watch can tell you which way it is at any moment.

**Tap the house** at the right end of the steps pill. You see three big buttons and a small one (Polish names in brackets):

| On an English watch | Before you leave | On the way | Night |
| :-: | :-: | :-: | :-: |
| <img src="images/en-base.png" width="200" alt="BASE page: dark in 2h57, buttons TO BASE, I'M LEAVING, SAVE BASE HERE, DELETE BASE"> | <img src="images/base.png" width="200" alt="BASE page in Polish: DO BAZY, WYCHODZĘ, ZAPISZ BAZĘ TU"> | <img src="images/base-trip.png" width="200" alt="BASE page during a trip: wracaj za 0h30, JUŻ W BAZIE"> | <img src="images/base-night.png" width="200" alt="BASE page at night, amber"> |

| Button | When to tap it | What happens |
| --- | --- | --- |
| **SAVE BASE HERE** (`ZAPISZ BAZĘ TU`) | once, calmly, while you stand at your camp or car | the watch gets a GPS fix and remembers this place for good, also for the next days |
| **I'M LEAVING** (`WYCHODZĘ`) | when you set off | a countdown starts: the face tells you when to turn back to be home before dark. Works at once, no GPS needed |
| **TO BASE** (`DO BAZY`) | when you want to go back or do not know where the camp is | the watch gets a GPS fix and shows the direction, the distance and the time |
| **BACK AT BASE** (`JUŻ W BAZIE`) | when you are back (it replaces I'M LEAVING) | the countdown ends, the saved base stays |
| **DELETE BASE** (`USUŃ BAZĘ`, small, below them) | when you no longer need the base | the watch asks before it deletes it |

**Example.** On Friday you pitch the tent: house, **SAVE BASE HERE**. On Saturday you go for a walk: house, **I'M LEAVING**.
The face counts down and says GO BACK NOW in time. Lost your way? House, **TO BASE**. At the camp: house, **BACK AT BASE**.
On Sunday the base is still saved.

**TO BASE**, **SAVE BASE HERE** and **DELETE BASE** need the **Trail Pozycja** add-on (a watch face cannot read GPS itself). If a tap opens
nothing, or you see `no Trail Position`, install it: [installation, choose 3](install.en.md#4-choose-a-version-and-sign-in).
**I'M LEAVING** works without it.

**← BACK** at the bottom returns to the face ([the same on every page](#back-to-the-face)).

### Save the base

<p align="center"><img src="images/en-position-save.png" width="880" alt="Saving the base: searching GPS, stay here a moment; BASE SAVED; YOU HAVE A BASE, replace it, buttons REPLACE and KEEP OLD; NO GPS, base not saved"></p>

(In Polish: [position-save.png](images/position-save.png).)

1. Stand under open sky at the place you want to come back to. House, **SAVE BASE HERE**.
2. Wait until `searching GPS` turns into `BASE SAVED`. The watch saves only a confirmed position.
3. There is one base, and it stays until you save a new one. If the old one is somewhere else, the watch asks first:
   **REPLACE** or **KEEP OLD**. A stray tap cannot lose it.
4. `NO GPS`: no signal for 3 minutes, nothing was saved (an old base stays). Move out from under the trees and tap the
   screen to try again.

### Delete the base

<p align="center"><img src="images/en-base-delete.png" width="220" alt="DELETE BASE? the watch forgets it, buttons DELETE and KEEP IT"> <img src="images/en-position-delete.png" width="220" alt="BASE DELETED"></p>

(In Polish: [base-delete.png](images/base-delete.png), [position-delete.png](images/position-delete.png).)

House, the small **DELETE BASE** button at the bottom. The watch asks: **DELETE** (`USUŃ`) or **KEEP IT** (`ZOSTAW`). It needs
no GPS. A deleted base cannot be brought back. To change the place you do not have to delete it: at the new place tap SAVE
BASE HERE.

### I'm leaving: be back before dark

After a tap on **I'M LEAVING** the watch splits the time to dusk in half: one half for the way out, one for the way back.

- The BASE page shows `go back in 1h28`. Before you left it said `dark in 2h57` (at night `dawn in …`).
- When the time is up, it says `go back now`.
- After dusk it says `only before dusk`: at night there is nothing to count down to.

**On the main face** you see it without opening the page:

| Before the turnaround | After the turnaround |
| :-: | :-: |
| <img src="images/trip.png" width="220" alt="A flag and 0h30 in the UV row"> | <img src="images/trip-back.png" width="220" alt="WRACAJ TERAZ instead of pressure and weather"> |
| a flag and the time left until you turn back (`0h30`) in the UV row instead of the time to dusk, and the date moves left, followed by **a stopwatch and the time since you left** (`⏱2h15`) | the pressure and weather pill becomes a full, bright **GO BACK NOW** (`WRACAJ TERAZ`); the UV row shows the time to dusk again (light left for the way back) |

When the face first shows GO BACK NOW, the watch **starts vibrating and keeps going until you silence it** (once per
trip, like an alarm). **To stop the vibration: press and hold the face.** Then go back to Trail. A watch face does
not run in the background, so the vibration comes the first time you look at the watch after the turnaround, not at
that exact minute.

The countdown assumes the way back takes as long as the way out. After a descent, with a heavy pack or in winter, turn
back earlier. Forgot to tap **BACK AT BASE**? The countdown ends by itself at midnight.

### To base: which way to go

<p align="center"><img src="images/en-position-base.png" width="880" alt="TO BASE: 226°, south-west, 2.2 km, go back in 0h30; GO BACK NOW, 1h10 to dusk; 4.2 km, ! TOO LATE; at night in amber, 7h50 to dawn"></p>

(In Polish: [position-base.png](images/position-base.png).)

House, **TO BASE**. At night it is even quicker: the button is right under the time and date, but only when
you have a saved base.

> **The night button is wrong?** The face cannot see the base itself (the Trail Pozycja add-on keeps it), so it remembers what you
> tapped on the BASE page. There is a base but no button (e.g. saved with an older version): tap the house and TO BASE once.
> There is a button but no base (e.g. saving failed without GPS): tap the house, DELETE BASE and DELETE.

| On the screen | Meaning |
| --- | --- |
| `226°` | **Bearing**: the direction to the base in degrees. 0° is north, 90° east, 180° south, 270° west. |
| `south-west` | The same in words. |
| `2.2 km, measured 14:15` | The straight-line distance and when it was measured. After a few minutes of walking **tap the screen** to measure again. |
| `go back in` | Time left until you should turn back (if you tapped I'M LEAVING). |
| `GO BACK NOW` | Time to turn back; below it the time left to dusk. |
| `! TOO LATE` | The walk to the base takes longer than the light lasts. Shown also without I'M LEAVING. Get your torch ready. |
| `to dawn` | After dusk: the time left until morning (until midnight, if you tapped I'M LEAVING). |
| `at the base` | You are closer than 30 m: GPS cannot give a direction that close. |

**How to follow it.** Tap the compass icon on the face and turn until the compass shows the same number. Walk straight
ahead, go round obstacles and measure again every few minutes. Without a compass, the [NIEBO page](#niebo-page) shows the
direction of your shadow. It is a straight line, not a route: the watch knows no rivers, cliffs or paths.

Details: degrees are from true north. A magnetic compass points a few degrees off it (in Poland about 5–7° east); over
several kilometres that is hundreds of metres, so with a needle compass subtract an eastern difference from the bearing.
The walking time for the warning is the distance times 1.3 (paths wind) at 4 km/h; uphill it takes longer. Dusk (civil: the
sun 6° below the horizon) is calculated from your position.

## TEREN page

| Colour | Night |
| :-: | :-: |
| <img src="images/terrain.png" width="280" alt="TEREN page: pressure falls 3.4 hPa / 24 h, climb of the day, light until, dusk in, 3-day forecast, round buttons"> | <img src="images/terrain-night.png" width="280" alt="TEREN page at night, amber"> |

**Tap the moon phase** (left of the hours). **← BACK** (`COFNIJ`) returns to the face; the page also closes when
the screen turns off. TEREN is Polish for terrain; the page is in Polish like the face labels.
While the page is open the screen stays on (at most a minute, to save battery); back on the face the watch's own
screen timeout applies again. The NIEBO and BASE pages work the same.

| Line | Meaning |
| --- | --- |
| `ciśnienie 24 h`, below it `spada 3.4 hPa` (falls) | How much the pressure changed since the oldest saved reading (at most 24 h ago; the title says over how many hours), in words: `spada` / `falls`, `rośnie` / `rises` or `stałe` / `steady` (under 1 hPa). At first `zbieram odczyty` (collecting readings). Only the change, because on a T-Rex 2 the face calculates pressure from the altitude (see below), and the value itself depends on the altitude calibration. A fast fall (3 hPa in 3 h or more) is the classic sign of a coming storm. No chart since 1.12.0: it had gaps (the face records pressure only while the screen is on), and the Barometer app has the full one. |
| `w górę 412, w dół 380 m` (up, down) | Today's climb and descent from the barometric altitude (counted while the screen is on, steps of 5 m or more). Weather also moves the barometric altitude (about 8 m per hPa), so it is an estimate. On the NIEBO page until 1.11.0. |
| `dziś najwyżej 1245 m` (today highest) | Today's highest altitude as the watch gives it (negative = uncalibrated altitude, see Troubleshooting). |
| `jasno do 16:14` (light until) | Civil dusk; at night `jasno od 07:02` (light from, civil dawn). |
| `zmierzch za 2h57` (dusk in) | How much light is left; at night `świt za …` (dawn in). When to turn back is on the [BASE page](#base-page). |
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
| pin (left) | Opens the **Trail Pozycja** add-on: your GPS position in big digits. The add-on is installed separately, see [GPS position](#gps-position-trail-pozycja). |
| flashlight (right) | A screen light for 2 minutes (a watch face cannot open the system flashlight, so it draws its own). By day white at full brightness; the **NOC** (night) button at the top turns it **dim amber at 20%**, **BIAŁA** (white) back to white. After civil dusk it starts amber: a white flash blinds you in the dark for minutes, amber is enough for a map and a pack. The **SOS** button (always white, full brightness) flashes the screen `··· — — — ···` in Morse timing until you tap. **BACK** (or a tap anywhere else) turns it off and restores your brightness; it also goes off with the screen. Picture: [flashlight.png](images/flashlight.png). |
| “i” (bottom, next to BACK) | Opens [diagnostics](#diagnostics). |

At night (from civil dusk) the page is amber like the whole face.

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

The **globe** right of the dial opens the [world time](#world-time).
**← BACK** (or a tap anywhere else) returns to the face. The page also closes when the screen turns off.

## World time

| Next to the date | Map | Night |
| :-: | :-: | :-: |
| <img src="images/city-mono.png" width="260" alt="Main face: SO 05/12, a globe and 21:17"> | <img src="images/en-world.png" width="260" alt="World map: Tokyo 21:17, today, +8 h, Japan Time, arrows left and right"> | <img src="images/world-night.png" width="260" alt="World map at night, amber, in Polish"> |

1. On the [NIEBO page](#niebo-page) tap the **globe** (right of the dial).
2. Tap a place on the map. The watch picks the nearest city of its list.
3. The arrows **<** and **>** go one zone to the west and to the east.
4. **← BACK** returns to the face. The chosen time is now **next to the date**, after a globe. Tapping it opens the map.

| What you see | What it means |
| --- | --- |
| `home 13:17` | The time set on the watch. |
| bright countries on the map | Everywhere there it is the same time now. The full dot is the chosen city, the ring is where you are (roughly, without GPS). |
| `Tokyo`, `21:17` | The city and its time. |
| `today, +8 h` | Which day it is there (`yesterday`, `today`, `tomorrow`) and how many hours it differs from your time. |
| `Japan Time` | The name of the zone. |

**How do I remove that time from the face?** Choose your own zone on the map. The date with the year comes back.

During a trip (I'M LEAVING) the stopwatch is next to the date; the city's time returns when the trip ends. It is not on the clock-only night screen either.

Summer time is written into the face by the rules known at the end of 2026. When a country changes its rules, a new version of the face is needed.
The time comes from the time and zone set on the watch, so these must be right. The borders on the map are simplified.
Some countries with a time of their own are not on the list (e.g. Cuba and Israel).

## GPS position (Trail Pozycja)

<p align="center"><img src="images/en-position.png" width="660" alt="Trail Pozycja: searching GPS with dashes instead of digits, a confirmed GPS position in big digits with the MGRS grid, the last position with its time and the words tap: refresh"></p>

On the TEREN page tap the **pin** (left). A small app, **Trail Pozycja** (Trail Position), shows where you are:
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
   last confirmed position stays with its time (`at 16:05`). **Tap the screen** to measure again.
4. **NO GPS** – after 3 minutes without a signal the app stops searching. Tap the screen to try again.

**← BACK** at the bottom or a swipe to the right returns to the face and turns GPS off at once.

The pin only shows **where you are**. Everything about the way back is behind the house: [BASE page](#base-page).

Good to know:

- The app **sends nothing**: it needs no phone and no signal. The watch cannot send a text message by itself (Zepp OS
  gives no access to it), so you read the position out or type it into a message on your phone.
- GPS runs only while the app is open, at most about 3.5 minutes. Below 20 % battery `! battery 18%` shows at the
  top and GPS turns off right after the fix. Leaving the app always turns it off. The face itself
  never turns GPS on.
- The watch does not report accuracy in metres, so the app does not show it. Under open sky GPS is usually a few
  metres off.
- Trail Pozycja is a separate app (a watch face cannot read GPS), so it is installed separately: run the installer a
  second time and choose **3**, see [installation](install.en.md). Without it the pin, TO BASE
  and SAVE BASE HERE do nothing. **After updating the face, update the add-on too.**
- The app is also in the watch's app list. Opened from there it shows the position and a small **BASE** button (the way
  back, and there SAVE HERE), so the base can be reached without the face too.
- Texts are in Polish when the watch is set to Polish; in every other language in English.

## Diagnostics

<p align="center"><img src="images/diagnostics.png" width="300" alt="Diagnostics screen with raw sensor data"></p>

**Tap the moon phase, then the “i” button** to see what the watch sensors really return. **← BACK** (or a tap
anywhere) returns to the face; it also closes when the screen turns off.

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
