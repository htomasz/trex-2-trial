/**
 * Trail — outdoor watch face for Amazfit T-Rex 2 (Zepp OS, 454×454 AMOLED).
 *
 * This is the shared source. `npm run build:faces` prepends the generated
 * LAYOUT constant (positions and image metrics from tools/layout.json) and
 * copies the result into faces/color and faces/mono.
 *
 * Uses the global Zepp OS 1.x/2.x watch-face API (hmUI, hmSensor, hmApp, timer).
 */

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

/**
 * Night mode since 1.10.0: from civil dusk the whole face turns amber, and from NIGHT_START_HOUR until civil dawn a
 * wake-up shows only time and date, in amber. Without sun times (no weather data) these two hours are used instead.
 */
const NIGHT_START_HOUR = 22
const NIGHT_END_HOUR = 6

/**
 * Pressure trend: compare with the reading about 3 hours ago (from readings the
 * face saves itself). A fall of at least FAST_FALL_HPA in that time is shown in
 * orange: in the mountains it is the classic warning of a coming storm.
 */
const TREND_HOURS = 3
const TREND_STEADY_HPA = 1
const FAST_FALL_HPA = 3

/**
 * Storm warning: vibrate when the face shows a new fast pressure fall. Off since 1.9.12: on a T-Rex 2 the face only
 * has pressure calculated from the barometric altitude, which a recalibration can move by several hPa (a false alarm
 * at 1021 hPa steady, seen on the watch). The watch's own Barometer app has a storm alert (the bell) that uses the
 * real pressure and works with the screen off; the manual points to it. The two-headed arrow stays.
 */
const STORM_VIBRATE = false
/** Turnaround (WYCHODZĘ on the BAZA page): vibrate once per trip when the face first shows "WRACAJ TERAZ". */
const TURN_VIBRATE = true

/** Seconds ring: runs for this many seconds after the screen turns on, then hides (0 = always runs). */
const SECONDS_RUN_S = 10

/** Version mark (e.g. "v1.10.1" right of the S): shown for this many seconds after a wake, then hidden (0 = never).
 *  10 = as long as the seconds ring, so it costs no extra timer. */
const VERSION_SHOW_S = 10

/** Flashlight on the TEREN page: how long (seconds) the white screen stays on at full brightness. */
const TORCH_S = 120
/** TEREN and NIEBO keep the screen on for up to this many seconds (1.12.4); closing the page gives back the system
 *  screen timeout at once. A limit, so a page left open cannot drain the battery. */
const PAGE_ON_S = 60

/** Below this battery percentage the face saves energy by itself, with nothing to set (since 1.13.0). */
const SAVER_PCT = 20
/** Dim amber light (since 1.12.0, the default at night): brightness in % (white is 100). Keeps night vision. */
const TORCH_DIM = 20
/** SOS on the flashlight screen: length of one Morse unit (ms). */
const SOS_UNIT_MS = 250

/** Pressure history kept for the 24-hour chart on the TEREN page (a reading every 10 minutes while the screen is on). */
const PRESSURE_KEEP_HOURS = 25
/**
 * A change between two saved readings bigger than JUMP_HPA, and faster than WEATHER_HPA_PER_HOUR, is not weather but
 * the altitude: recalibrated (also by GPS while the screen was off), a lift, a car, a climb. The saved readings start
 * again, so it raises no false storm warning. Weather rarely moves the pressure 1.5 hPa in an hour.
 */
const JUMP_HPA = 1.5
const WEATHER_HPA_PER_HOUR = 1.5

/** Altitude below this (m) shows a circled "?" over the mountain icon: almost surely an uncalibrated altimeter. */
const ALT_CHECK_M = -30
/** Moving up or down: more than MOVE_HPA (about 12 m) since the reading MOVE_MINUTES ago; weather is slower. */
const MOVE_HPA = 1.5
const MOVE_MINUTES = 30

/**
 * Tonight's low (°, whole number) from the daily forecast, which has only a high and a low per day: in the evening
 * the low of tomorrow (the coldest hour is before dawn), after midnight the low of today. Null without a forecast.
 */
function nightLow(forecast, local, civil) {
  if (!forecast || !civil) return null
  const day = local >= toMin(civil.sunset) ? forecast[1] : forecast[0]
  return day && typeof day.low === 'number' ? Math.round(day.low) : null
}

/**
 * The sun icon under the moon (opens NIEBO): its dot on a small arc over the horizon shows how much of the day has
 * gone, from sunrise (left) over noon (top) to sunset (right), in SKY_STEPS steps; after sunset a star (Polaris).
 * Without sun times only the arc.
 */
const SKY_STEPS = 12

/** TEREN warns when the forecast has not changed for this many hours (no phone sync since then). */
const STALE_HOURS = 24
function skyIcon(sun, local) {
  if (!sun || !sun.sunrise || !sun.sunset) return 'sky_none.png'
  const rise = toMin(sun.sunrise)
  const set = toMin(sun.sunset)
  if (set <= rise) return 'sky_none.png'
  if (local < rise || local >= set) return 'sky_star.png'
  return `sky_${Math.round((SKY_STEPS * (local - rise)) / (set - rise))}.png`
}

/**
 * TEREN warnings (since 1.13.0), from the daily forecast: the face cannot read the current temperature or humidity
 * as numbers (they are only system pictures). Short, no advice (the user's wish). One at a time, the most dangerous
 * first: rain or sleet (wet snow near 0°) on a day no warmer than WET_MAX_C = cold and wet (the classic way to get
 * chilled), then frost tonight, then heat (a high of HEAT_C or more, until dusk). Null when nothing applies.
 */
const WET_MAX_C = 10
const HEAT_C = 30
const RAIN_TYPES = [1, 5, 7, 10, 12, 15, 18, 19, 20, 21, 24, 27] // showers, rain, sleet, storms (Zepp weather index)
const SNOW_TYPES = [2, 6, 8, 9, 16] // snow: wet only when the day gets to 0° or above
function terrainWarning(forecast, local, civil) {
  const s = tx()
  const today = forecast && forecast[0]
  if (!today || typeof today.high !== 'number') return null
  const wet = RAIN_TYPES.includes(today.index) || (SNOW_TYPES.includes(today.index) && today.high >= 0)
  if (wet && today.high <= WET_MAX_C) return { kind: 'wet', text: s.warnWet }
  const low = civil ? nightLow(forecast, local, civil) : (forecast[1] && typeof forecast[1].low === 'number' ? Math.round(forecast[1].low) : null)
  if (low !== null && low <= 0) return { kind: 'frost', text: s.warnFrost(`${low}°`) }
  const day = !civil || local < toMin(civil.sunset)
  if (day && today.high >= HEAT_C) return { kind: 'heat', text: s.warnHeat }
  return null
}

/** Width (px) for a text of `size` px in the watch's system font, wider than Coda: about 0.57 em per character. */
const textWidth = (text, size) => Math.ceil(text.length * 0.57 * size)

/** True for a battery percentage below SAVER_PCT (0 or unknown = no reading: false). */
function lowBattery(pct) {
  return typeof pct === 'number' && pct > 0 && pct < SAVER_PCT
}

/** Weekday picture number 0..6 (0 = Monday) from the time sensor's week (1 = Monday ... 7 = Sunday); 0 if unknown. */
function weekdayIndex(week) {
  return Number.isInteger(week) && week >= 1 && week <= 7 ? week - 1 : 0
}

/** True when the step from the last saved reading [minute, hPa] to `hpa` now is too fast to be weather. */
function notWeather(last, now, hpa) {
  if (!last) return false
  const hours = Math.max(0, now - last[0]) / 60
  return Math.abs(hpa - last[1]) > Math.max(JUMP_HPA, WEATHER_HPA_PER_HOUR * hours)
}

/**
 * Civil twilight: the sun 6° below the horizon, when real daylight ends (dusk) or starts (dawn).
 * The watch does not give it, so the face calculates it from the sunrise and sunset times of the weather
 * service. Where those cannot tell the latitude (close to the equinox) it uses the last good estimate,
 * or this one.
 */
const DEFAULT_LATITUDE = 50

/** Climb and descent of the day count changes of at least this many metres (less is sensor noise). */
const CLIMB_STEP_M = 5

/** Battery days: estimated from the drain over at least the last 6 hours (up to 24 h). */
const BATTERY_MIN_HOURS = 6
const BATTERY_KEEP_HOURS = 24

/**
 * Built-in screens opened by tap zones. Zepp does not publish these names;
 * they are the ones used by community watch-face editors. If one does not
 * open on your firmware, change it here.
 */
const APPS = {
  alarm: 'AlarmInfoScreen',
  timer: 'CountdownAppScreen',
  weather: 'WeatherScreen',
  pressure: 'BaroAltimeterScreen',
  battery: 'Settings_batteryManagerScreen',
  activity: 'activityAppScreen',
  compass: 'CompassScreen',
  heart: 'heart_app_Screen',
  sun: 'TideScreen',
  calendar: 'ScheduleCalScreen'
}

/** Tap zones: [x, y, w, h, app]. Kept in sync with docs/images/zones.png. */
const ZONES = [
  [86, 178, 132, 84, APPS.alarm], // hours (the digits start at x 100)
  [236, 178, 152, 84, APPS.timer], // minutes
  [79, 76, 146, 52, APPS.pressure], // air pressure
  [229, 76, 146, 52, APPS.weather], // weather + temperature
  [116, 30, 222, 46, APPS.battery], // battery
  [54, 128, 173, 50, APPS.weather], // UV (in the evening: tonight's low), under the pressure half of the pill
  [227, 128, 173, 50, APPS.sun], // time to dusk / dawn, under the weather half: the Sun app (since 1.10.0)
  [86, 262, 342, 48, APPS.calendar], // weekday + date: the whole row right of the sun icon
  [62, 310, 160, 54, APPS.activity], // steps: the left part of the pill
  [222, 310, 75, 54, APPS.compass], // compass icon in the middle of the pill: the watch's Compass app
  [84, 366, 141, 62, APPS.heart], // heart rate
  [229, 366, 141, 62, APPS.pressure], // altitude
  [14, 178, 72, 44, 'terrain'], // moon phase: the TEREN page (pressure chart, daylight, turnaround, forecast, ...)
  [14, 222, 72, 68, 'sky'], // sun on its day arc under the moon (since 1.10.0): the NIEBO page
  [297, 310, 95, 54, 'base'] // house at the right end of the steps pill (since 1.16.0): the BAZA page
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const NORMAL = hmUI.show_level.ONLY_NORMAL
const L = LAYOUT.layout
const IMG = LAYOUT.images

const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
const digits = (prefix) => range(10, (i) => `${prefix}_${i}.png`)
const topOf = (block, set) => block.baseline - IMG[set].ascent
const pad2 = (n) => (n < 10 ? `0${n}` : `${n}`)

// ---------------------------------------------------------------------------
// Saved readings (pressure trend, battery days)
// ---------------------------------------------------------------------------

const STORE_KEY = 'trail.history'

function loadHistory() {
  try {
    const raw = hmFS.SysProGetChars(STORE_KEY)
    const h = raw ? JSON.parse(raw) : null
    if (h && Array.isArray(h.p) && Array.isArray(h.b)) return h
  } catch (e) {
    console.log(`[trail] cannot read history: ${e}`)
  }
  return { p: [], b: [] }
}

function saveHistory(h) {
  try {
    hmFS.SysProSetChars(STORE_KEY, JSON.stringify(h))
  } catch (e) {
    console.log(`[trail] cannot save history: ${e}`)
  }
}

// Whether a base is saved. The base is in Trail Pozycja's own folder, which the face cannot read (API 1.0 / 2.1), so:
// 1. the app also puts the base in a system property. If the watch shares those between apps, that is the truth;
//    the docs do not say whether it does, and a reboot clears them;
// 2. otherwise the face remembers what was tapped on its BAZA page, in a file of its own (kept after a reboot).
const BASE_KEY = 'trail.base' // the same as in apps/pozycja/page/ui.js
const BASE_FILE = 'base_saved.txt'

/** true / false from Trail Pozycja, or null when nothing (readable) is there. */
function sharedBase() {
  try {
    const raw = hmFS.SysProGetChars(BASE_KEY)
    if (!raw) return null
    const b = JSON.parse(raw)
    return Boolean(b) && typeof b.lat === 'number' && typeof b.lon === 'number'
  } catch {
    return null
  }
}

/** The face's own note: true, false, or null when there is none yet. */
function rememberedBase() {
  try {
    const [st, err] = hmFS.stat(BASE_FILE)
    if (err !== 0 || !st.size) return null
    const buf = new Uint8Array(1)
    const file = hmFS.open(BASE_FILE, hmFS.O_RDONLY)
    hmFS.read(file, buf.buffer, 0, 1)
    hmFS.close(file)
    return buf[0] === 49 ? true : buf[0] === 48 ? false : null // '1' / '0'
  } catch (e) {
    console.log(`[trail] cannot read ${BASE_FILE}: ${e}`)
    return null
  }
}

function rememberBase(saved) {
  try {
    const file = hmFS.open(BASE_FILE, hmFS.O_RDWR | hmFS.O_CREAT | hmFS.O_TRUNC)
    hmFS.write(file, new Uint8Array([saved ? 49 : 48]).buffer, 0, 1)
    hmFS.close(file)
  } catch (e) {
    console.log(`[trail] cannot write ${BASE_FILE}: ${e}`)
  }
}

/**
 * Adds [minute, value] at most every 10 minutes and drops readings older than keepMinutes.
 * Returns true when the list changed (so it has to be saved).
 */
function addReading(list, now, value, keepMinutes) {
  const before = list.length
  const last = list[list.length - 1]
  let changed = false
  if (!last || now - last[0] >= 10) {
    list.push([now, value])
    changed = true
  }
  while (list.length && now - list[0][0] > keepMinutes) list.shift()
  return changed || list.length !== before
}

/** 'up' | 'down' | 'fast' | 'steady', or null when there is no reading from about 3 hours ago. */
function pressureTrend(list, now, current) {
  const target = TREND_HOURS * 60
  let best = null
  for (const [t, v] of list) {
    const age = now - t
    if (age < target - 60 || age > target + 60) continue
    if (!best || Math.abs(age - target) < Math.abs(now - best[0] - target)) best = [t, v]
  }
  if (!best) return null
  const delta = current - best[1]
  if (delta <= -FAST_FALL_HPA) return 'fast'
  if (delta <= -TREND_STEADY_HPA) return 'down'
  if (delta >= TREND_STEADY_HPA) return 'up'
  return 'steady'
}

/** Whole days of battery left at the recent drain rate, or null while there is too little data. */
function batteryDays(list, now, current) {
  const oldest = list[0]
  if (!oldest || now - oldest[0] < BATTERY_MIN_HOURS * 60) return null
  const used = oldest[1] - current
  if (used < 2) return null
  const perDay = (used / (now - oldest[0])) * 1440
  return Math.max(1, Math.min(99, Math.round(current / perDay)))
}

/**
 * What the sun does next: { kind: 'dusk' | 'dawn', minutes } until sunset (during the day)
 * or until sunrise (at night), or null without weather data. Called with civil twilight times
 * (see civilTimes()) it counts to the end and the start of real daylight instead.
 */
function sunCountdown(sun, hour, minute) {
  if (!sun || !sun.sunrise || !sun.sunset) return null
  const now = hour * 60 + minute
  const rise = sun.sunrise.hour * 60 + sun.sunrise.minute
  const set = sun.sunset.hour * 60 + sun.sunset.minute
  if (set <= rise) return null // polar day or night, or bad data
  if (now < rise) return { kind: 'dawn', minutes: rise - now }
  if (now < set) return { kind: 'dusk', minutes: set - now }
  const next = sun.nextSunrise ? sun.nextSunrise.hour * 60 + sun.nextSunrise.minute : rise
  return { kind: 'dawn', minutes: next + 1440 - now }
}

// ---------------------------------------------------------------------------
// Sky: civil twilight and the moon, calculated on the watch (no GPS needed)
// ---------------------------------------------------------------------------

const RAD = Math.PI / 180
const sinD = (x) => Math.sin(x * RAD)
const cosD = (x) => Math.cos(x * RAD)
const toMin = (t) => t.hour * 60 + t.minute
const fromMin = (m) => {
  const v = ((Math.round(m) % 1440) + 1440) % 1440
  return { hour: Math.floor(v / 60), minute: v % 60 }
}

/** Days since 2000-01-01 12:00 UTC. */
function j2000(ms) {
  return ms / 86400000 - 10957.5
}

/** Sun declination and equation of time (minutes) on day `d` (low-precision almanac formulas, ~0.01°). */
function sunPosition(d) {
  const L = (280.46 + 0.9856474 * d) % 360
  const g = 357.528 + 0.9856003 * d
  const lam = L + 1.915 * sinD(g) + 0.02 * sinD(2 * g)
  const eps = 23.439 - 0.0000004 * d
  const dec = Math.asin(sinD(eps) * sinD(lam)) / RAD
  const ra = Math.atan2(cosD(eps) * sinD(lam), cosD(lam)) / RAD
  let eot = (L - ra) % 360
  if (eot > 180) eot -= 360
  if (eot < -180) eot += 360
  return { dec, eot: 4 * eot }
}

/** Half the time (minutes) the sun is above `alt` degrees, at latitude `lat`; NaN when it never crosses it. */
function halfDay(lat, dec, alt) {
  const c = (sinD(alt) - sinD(lat) * sinD(dec)) / (cosD(lat) * cosD(dec))
  return c < -1 || c > 1 ? NaN : (Math.acos(c) / RAD) * 4
}

/**
 * Where the watch is, roughly, from the weather service's sunrise and sunset (local minutes), the day `d`
 * and the time zone (minutes east of UTC): latitude from the day length, longitude from solar noon.
 * lat is null close to the equinox, when every latitude has about the same day length.
 */
function placeFromSun(rise, set, d, tz) {
  const { dec, eot } = sunPosition(d)
  const noonUtc = (rise + set) / 2 - tz
  let lon = (720 - eot - noonUtc) / 4
  lon = ((lon + 540) % 360) - 180
  if (Math.abs(dec) < 3) return { lat: null, lon }
  const half = (set - rise) / 2
  let lo = -89
  let hi = 89
  for (let i = 0; i < 40; i++) { // the day gets longer towards the summer pole: bisection
    const mid = (lo + hi) / 2
    const h = halfDay(mid, dec, -0.833)
    const longer = Number.isNaN(h) ? (sinD(mid) * sinD(dec) > 0) : h > half
    if (longer === dec > 0) hi = mid
    else lo = mid
  }
  return { lat: Math.round(((lo + hi) / 2) * 10) / 10, lon }
}

/**
 * Civil dawn and dusk (local times) for the sun times `sun` at latitude `lat` on day `d`: the same solar noon,
 * the sun 6° below the horizon. null in polar summer (no civil night) or without data.
 */
function civilTimes(sun, lat, d, depth = 6) {
  if (!sun || !sun.sunrise || !sun.sunset || typeof lat !== 'number') return null
  const rise = toMin(sun.sunrise)
  const set = toMin(sun.sunset)
  if (set <= rise) return null
  const { dec } = sunPosition(d)
  const ext = halfDay(lat, dec, -depth) - halfDay(lat, dec, -0.833) // how much longer than sunrise..sunset
  if (!(ext > 0)) return null
  const next = sun.nextSunrise ? toMin(sun.nextSunrise) - ext : null
  return { sunrise: fromMin(rise - ext), sunset: fromMin(set + ext), nextSunrise: next === null ? null : fromMin(next) }
}

/**
 * Nautical twilight: the sun 12° below the horizon. After nautical dusk it is fully dark (no horizon, only stars);
 * before nautical dawn the first grey light. null where the sun never gets that low (summer in the north).
 */
function nauticalTimes(sun, lat, d) {
  return civilTimes(sun, lat, d, 12)
}

/** NIEBO line about full darkness: "całkiem ciemno o 16:58" by day, "szarówka od 06:21" at night. */
function darkLine(nautical, civil, local) {
  const s = tx()
  if (!nautical) return civil ? s.noFullDark : ''
  if (local < toMin(nautical.sunrise)) return s.firstLight(hhmm(nautical.sunrise))
  if (local < toMin(nautical.sunset)) return s.fullDark(hhmm(nautical.sunset))
  return s.firstLight(hhmm(nautical.nextSunrise || nautical.sunrise))
}

/** Moon altitude (degrees, geocentric) at UTC `ms` seen from lat/lon (low-precision lunar theory, ~0.3°). */
function moonAltitude(ms, lat, lon) {
  const d = j2000(ms)
  const L = 218.316 + 13.176396 * d
  const M = 134.963 + 13.064993 * d
  const F = 93.272 + 13.22935 * d
  const D = 297.85 + 12.190749 * d
  const S = 357.529 + 0.98560028 * d
  const lam = L + 6.289 * sinD(M) - 1.274 * sinD(M - 2 * D) + 0.658 * sinD(2 * D) - 0.186 * sinD(S) -
    0.059 * sinD(2 * M - 2 * D) - 0.057 * sinD(M - 2 * D + S) + 0.053 * sinD(M + 2 * D) + 0.046 * sinD(2 * D - S) +
    0.041 * sinD(M - S) - 0.035 * sinD(D) - 0.031 * sinD(M + S) - 0.015 * sinD(2 * F - 2 * D) + 0.011 * sinD(M - 4 * D)
  const bet = 5.128 * sinD(F) + 0.281 * sinD(M + F) + 0.278 * sinD(M - F) + 0.173 * sinD(2 * D - F)
  const eps = 23.439 - 0.0000004 * d
  const ra = Math.atan2(sinD(lam) * cosD(eps) - Math.tan(bet * RAD) * sinD(eps), cosD(lam)) / RAD
  const dec = Math.asin(sinD(bet) * cosD(eps) + cosD(bet) * sinD(eps) * sinD(lam)) / RAD
  const h = 280.46061837 + 360.98564736629 * d + lon - ra
  return Math.asin(sinD(lat) * sinD(dec) + cosD(lat) * cosD(dec) * cosD(h)) / RAD
}

/** One bar per hour from 24 hours ago to now (25, oldest first): the reading nearest to each hour, or null. */
function pressureBars(list, now) {
  const bars = []
  for (let h = 24; h >= 0; h--) {
    let best = null
    for (const r of list) {
      const off = Math.abs(now - h * 60 - r[0])
      if (off <= 30 && (!best || off < Math.abs(now - h * 60 - best[0]))) best = r
    }
    bars.push(best ? best[1] : null)
  }
  return bars
}

/** Sun azimuth (degrees from north, clockwise) and altitude at UTC `ms`, seen from lat/lon. */
function sunAzimuth(ms, lat, lon) {
  const d = j2000(ms)
  const { dec, eot } = sunPosition(d)
  const utcMin = ((ms / 60000) % 1440 + 1440) % 1440
  const ha = (utcMin + 4 * lon + eot - 720) / 4 // hour angle, degrees (0 = solar noon)
  const alt = Math.asin(sinD(lat) * sinD(dec) + cosD(lat) * cosD(dec) * cosD(ha)) / RAD
  let az = Math.atan2(sinD(ha), cosD(ha) * sinD(lat) - Math.tan(dec * RAD) * cosD(lat)) / RAD + 180
  az = ((az % 360) + 360) % 360
  return { az, alt }
}

/** Where the sun rises and sets (azimuth, degrees from north) on day `d` at latitude `lat`; null in polar day/night. */
function sunRiseSetAzimuth(lat, d) {
  const { dec } = sunPosition(d)
  const c = (sinD(dec) - sinD(lat) * sinD(-0.833)) / (cosD(lat) * cosD(-0.833))
  if (c < -1 || c > 1) return null
  const a = Math.acos(c) / RAD
  return { rise: a, set: 360 - a }
}

/** Local time (minutes) of solar noon, when the sun is due south (north of the tropics) or due north. */
function solarNoon(lon, d, tz) {
  return Math.round(720 - 4 * lon - sunPosition(d).eot + tz)
}

/** Lit fraction of the moon (0..1) and whether it is waxing, at UTC `ms`. */
function moonIllumination(ms) {
  const d = j2000(ms)
  const M = 134.963 + 13.064993 * d
  const D = 297.85 + 12.190749 * d
  const elong = D + 6.289 * sinD(M) - 1.274 * sinD(M - 2 * D) + 0.658 * sinD(2 * D) // moon - sun longitude, roughly
  const e = ((elong % 360) + 360) % 360
  return { fraction: (1 - cosD(e)) / 2, waxing: e < 180 }
}

/**
 * How dark tonight is, from civil dusk to civil dawn (UTC ms): the moon lights the night only when it is up
 * and at least a quarter lit. Returns { kind: 'dark' | 'bright' | 'darkUntil' | 'darkFrom', at: ms }.
 */
function nightDarkness(duskMs, dawnMs, lat, lon, fraction) {
  if (!(dawnMs > duskMs)) return null
  if (fraction < 0.25) return { kind: 'dark' }
  const up = (t) => moonAltitude(t, lat, lon) > 0.125
  const first = up(duskMs)
  for (let t = duskMs + 600000; t <= dawnMs; t += 600000) {
    if (up(t) !== first) return { kind: first ? 'darkFrom' : 'darkUntil', at: t }
  }
  return { kind: first ? 'bright' : 'dark' }
}

/**
 * Today's climb and descent from the watch's barometric altitude. Counts a change only once it reaches
 * CLIMB_STEP_M from the last counted point, so sensor noise and pressure drift do not add up. A new day starts at 0.
 * Returns the new state and whether it changed (to be saved).
 */
function climbStep(c, alt, day) {
  if (typeof alt !== 'number' || !Number.isFinite(alt)) return { c, changed: false }
  if (!c || c.day !== day) return { c: { day, up: 0, down: 0, max: Math.round(alt), ref: Math.round(alt) }, changed: true }
  const diff = alt - c.ref
  if (Math.abs(diff) < CLIMB_STEP_M) return { c, changed: false }
  const next = { ...c, ref: Math.round(alt), max: Math.max(c.max, Math.round(alt)) }
  if (diff > 0) next.up += Math.round(diff)
  else next.down += Math.round(-diff)
  return { c: next, changed: true }
}

/**
 * Turnaround: half of the time from the start to civil dusk (local minutes) is the way out, the other half
 * the way back. Returns the turnaround time (local minutes) or null when the start is after dusk.
 */
function turnaround(start, dusk) {
  if (typeof start !== 'number' || typeof dusk !== 'number' || dusk <= start) return null
  return Math.floor(start + (dusk - start) / 2)
}

/**
 * The time on the BAZA page: until WYCHODZĘ how long the light lasts, then how long until the turnaround. `start` =
 * local minutes of today's start, or null. `accent` = the countdown runs.
 */
function baseLine({ now, civil, start }) {
  const s = tx()
  if (!civil) return { text: s.lightNone, accent: false }
  const dawn = toMin(civil.sunrise)
  const dusk = toMin(civil.sunset)
  if (typeof start === 'number') {
    const turn = turnaround(start, dusk)
    if (turn === null) return { text: s.dayOnly, accent: false }
    return { text: now < turn ? s.backIn(hmin(turn - now)) : s.goBack, accent: true }
  }
  if (now < dawn) return { text: s.dawnIn(hmin(dawn - now)), accent: false }
  if (now < dusk) return { text: s.darkIn(hmin(dusk - now)), accent: false }
  return { text: s.dawnIn(hmin(toMin(civil.nextSunrise || civil.sunrise) + 1440 - now)), accent: false }
}

/**
 * What the face tells Trail Pozycja when it opens it, as JSON: `v` = the view ('pos', 'base', 'save', 'del'), `n` = amber
 * (night colours), `y`: 1 = the deletion was confirmed on the face and, during a trip, UTC minutes of the turnaround `t`, civil dusk `s` and the next dawn `d`.
 * The app works without any of it (an app opened from the list gets nothing).
 */
function positionParam(view, night, { now, local, civil, start }) {
  const p = { v: view }
  if (view === 'del') p.y = 1 // USUŃ was tapped on the face: no second question
  if (night) p.n = 1
  if (civil && typeof start === 'number') {
    const at = (minutes) => now - local + minutes
    const dusk = toMin(civil.sunset)
    const turn = turnaround(start, dusk)
    if (turn !== null) {
      p.t = at(turn)
      p.s = at(dusk)
      p.d = at(toMin(civil.nextSunrise || civil.sunrise) + 1440)
    }
  }
  return JSON.stringify(p)
}

/** Steps in thousands, rounded down: 64, "0.1", "8.3", "12"; `k` = the K follows (100 steps or more). */
function stepsText(n) {
  if (!(n >= 100)) return { text: `${Math.max(0, Math.floor(n) || 0)}`, k: false }
  const tenths = Math.floor(n / 100)
  const whole = Math.floor(tenths / 10)
  return { text: whole >= 100 || tenths % 10 === 0 ? `${whole}` : `${whole}.${tenths % 10}`, k: true }
}

/** Today's steps from the sensor, or null when it gives no number. */
function readSteps(sensor) {
  try {
    const n = sensor ? sensor.current : null
    return typeof n === 'number' && n >= 0 && isFinite(n) ? n : null
  } catch {
    return null
  }
}

/** The saved reading closest to `minutes` ago (within an hour of it), or null. */
function readingNear(list, now, minutes) {
  let best = null
  for (const r of list) {
    const off = Math.abs(now - r[0] - minutes)
    if (off <= 60 && (!best || off < Math.abs(now - best[0] - minutes))) best = r
  }
  return best
}

const hhmm = (t) => (t && typeof t.hour === 'number' ? `${pad2(t.hour)}:${pad2(t.minute)}` : '--:--')
const hmin = (m) => `${Math.floor(m / 60)}h${pad2(m % 60)}`

/** Time zone of the watch in minutes east of UTC, from the local and the UTC time of the time sensor. */
function tzOffset(time) {
  const local = time.hour * 60 + time.minute
  const utc = Math.floor(time.utc / 60000) % 1440
  return ((local - utc + 2160) % 1440) - 720
}

// ---------------------------------------------------------------------------
// World time (since 1.19.0)
// ---------------------------------------------------------------------------

const WORLD = LAYOUT.world // from tools/world_zones.json: the cities, their lit land, the tap zones of the map
const HOUR = 3600000

/** UTC ms of 0:00 on the first weekday `wd` (0 = Sunday) on or after day `d` of month `m` (1-12). */
function dayOnOrAfter(y, m, d, wd) {
  const t = Date.UTC(y, m - 1, d)
  return t + ((wd - new Date(t).getUTCDay() + 7) % 7) * 24 * HOUR
}

/**
 * Summer time rules: [start, end] in UTC ms for year y; std = the winter offset in minutes. The watch gives the face no
 * time zone data, so they are written here: when a country changes its rules, this table needs an update (IANA tzdb, 2026f).
 */
const SUMMER = {
  eu: (y) => [dayOnOrAfter(y, 3, 25, 0) + HOUR, dayOnOrAfter(y, 10, 25, 0) + HOUR],
  us: (y, std) => [dayOnOrAfter(y, 3, 8, 0) + 2 * HOUR - std * 60000, dayOnOrAfter(y, 11, 1, 0) + HOUR - std * 60000],
  eg: (y, std) => [dayOnOrAfter(y, 4, 24, 5) - std * 60000, dayOnOrAfter(y, 10, 25, 4) + 23 * HOUR - std * 60000],
  // southern hemisphere: the summer runs over the new year, so the end comes before the start
  cl: (y) => [dayOnOrAfter(y, 9, 2, 0) + 4 * HOUR, dayOnOrAfter(y, 4, 2, 0) + 3 * HOUR],
  au: (y, std) => [dayOnOrAfter(y, 10, 1, 0) + 2 * HOUR - std * 60000, dayOnOrAfter(y, 4, 1, 0) + 2 * HOUR - std * 60000],
  nz: (y, std) => [dayOnOrAfter(y, 9, 24, 0) + 2 * HOUR - std * 60000, dayOnOrAfter(y, 4, 1, 0) + 2 * HOUR - std * 60000]
}

/** Minutes east of UTC in a city of WORLD.zones at a UTC time (ms), with summer time. */
function zoneOffset(z, utc) {
  const std = z.next && utc >= z.next[0] ? z.next[1] : z.std // next: a change of the zone that is already decided
  if (!z.dst) return std
  const [start, end] = SUMMER[z.dst](new Date(utc).getUTCFullYear(), std)
  const summer = start < end ? utc >= start && utc < end : utc >= start || utc < end
  return std + (summer ? 60 : 0)
}

/** The city one zone to the east (dir 1) or west (-1): the next other time, past the last one the first again. */
function nextZone(index, dir, utc) {
  const offsets = WORLD.zones.map((z) => zoneOffset(z, utc))
  const all = [...new Set(offsets)].sort((a, b) => a - b)
  const i = all.indexOf(offsets[index])
  return offsets.indexOf(all[(i + dir + all.length) % all.length]) // several cities: the first in the table
}

/** The home offset in minutes, from the watch's local date and time (not tzOffset(): that one ends at 12 hours). */
function homeOffset(time) {
  const local = Date.UTC(time.year, time.month - 1, time.day, time.hour, time.minute)
  return Math.round((local - Math.floor(time.utc / 60000) * 60000) / 60000)
}

/** The lines of the page: city, its time, "jutro, +8 h", the name of the zone, the time at home. */
function worldTexts(z, utc, home) {
  const s = tx()
  const off = zoneOffset(z, utc)
  const clock = (o) => {
    const min = Math.floor(utc / 60000) + o
    const m = ((min % 1440) + 1440) % 1440
    return { day: Math.floor(min / 1440), text: `${Math.floor(m / 60)}:${pad2(m % 60)}` }
  }
  const there = clock(off)
  const here = clock(home)
  const diff = Math.abs(off - home)
  const hours = `${Math.floor(diff / 60)}${diff % 60 ? `:${pad2(diff % 60)}` : ''}`
  return {
    city: LANG === 'pl' ? z.pl : z.en,
    time: there.text,
    diff: diff === 0 ? s.sameTime : `${s.dayNames[there.day - here.day + 2]}, ${off > home ? '+' : '-'}${hours} h`,
    zone: LANG === 'pl' ? z.zonePl : z.zoneEn,
    home: s.atHome(here.text)
  }
}

/**
 * Texts on the watch in Polish and English. The language follows the watch (hmSetting.getLanguage(): 9 = Polish,
 * see docs.zepp.com "Multilingual Mapping"); every other language gets English. Pictures with words have an
 * English copy with the suffix "_en" (back_en.png, bd_unit_en.png).
 */
const POLISH = 9
let LANG = 'pl'
const langOf = (code) => (code === POLISH ? 'pl' : 'en')
const STR = {
  pl: {
    noReading: 'brak odczytu',
    collecting: 'zbieram odczyty',
    change: (d, h) => `zmiana ${d} hPa / ${h} h`,
    falling: (d) => `spada ${d} hPa`,
    rising: (d) => `rośnie ${d} hPa`,
    steady: (d) => `stałe ${d} hPa`,
    stale: (t) => `stara prognoza (${t})`,
    warnWet: '! zimno i mokro',
    warnFrost: (t) => `! w nocy mróz ${t}`,
    warnHeat: '! upał',
    humidity: 'wilgotność',
    lightNone: 'światło: brak',
    needSun: 'brak godzin słońca z pogody',
    lightFrom: (t) => `jasno od ${t}`,
    lightUntil: (t) => `jasno do ${t}`,
    dawnIn: (t) => `świt za ${t}`,
    duskIn: (t) => `zmierzch za ${t}`,
    baseTitle: 'BAZA',
    darkIn: (t) => `ciemno za ${t}`,
    backIn: (t) => `wracaj za ${t}`,
    goBack: 'wracaj teraz',
    dayOnly: 'liczę tylko za dnia',
    baseOpening: 'Trail Pozycja…',
    baseError: 'brak Trail Pozycja',
    delAsk: 'USUNĄĆ BAZĘ?',
    delLine: 'zegarek ją zapomni',
    days3: ['dziś', 'jutro', 'pojutrze'],
    weekdays: ['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'],
    terrainTitle: (h) => (h ? `ciśnienie ${h} h` : 'ciśnienie'),
    now: 'teraz',
    sun: (d) => `słońce ${d}`,
    sunNone: 'słońce: brak danych',
    riseAz: (d) => `wsch. ${d}`,
    setAz: (d) => `zach. ${d}`,
    noon: (t, side) => `południe ${t} (słońce na ${side})`,
    noonAt: (t) => `południe ${t}`,
    below: 'słońce pod horyzontem',
    shadow: (d, dir) => `cień na ${d} (${dir})`,
    night: { dark: ' · noc ciemna', bright: ' · noc jasna', darkUntil: (t) => ` · ciemno do ${t}`, darkFrom: (t) => ` · ciemno od ${t}` },
    sunUp: (d, n) => `wysokość ${d} · ${n < 1 ? '< 1 pięść' : n === 1 ? '1 pięść' : `${n} pięści`}`,
    polaris: (d) => `Gwiazda Polarna ${d} nad N`,
    climb: (u, d) => `w górę ${u}, w dół ${d} m`,
    climbNone: 'przewyższenie: brak',
    max: (m) => `dziś najwyżej ${m} m`,
    fullDark: (t) => `całkiem ciemno o ${t}`,
    firstLight: (t) => `szarówka od ${t}`,
    noFullDark: 'bez pełnej ciemności',
    skyTitle: 'słońce i księżyc',
    atHome: (t) => `u ciebie ${t}`,
    sameTime: 'ten sam czas',
    dayNames: ['przedwczoraj', 'wczoraj', 'dziś', 'jutro', 'pojutrze'],
    none: 'brak',
    diagTitle: 'DIAGNOSTYKA',
    pressureNone: 'Ciśnienie: brak danych',
    pressure: (v, alt) => `Ciśnienie ${v} hPa${alt ? ' (z wys.)' : ''}`,
    sensor: (r, a) => `czujnik ${r} · wys. ${a}`,
    oldNone: '3 h temu: za mało danych',
    old: (o, d) => `3 h temu ${o}, zmiana ${d}`,
    sunTitle: 'Słońce z pogody',
    sunTimes: (r, s) => `wsch. ${r}  zach. ${s}`,
    weatherNone: 'brak danych pogody',
    tomorrow: (r) => `jutro wsch. ${r}`,
    tomorrowNone: 'jutro: brak danych',
    battery: (p, d) => `Bateria ${p}%${d !== null ? `  ~${d} dni` : ''}`,
    batteryNone: 'Bateria: brak danych',
    readings: (n, h) => `${n} odczytów z ${h} h`,
    sosOff: 'SOS · dotknij, aby przerwać'
  },
  en: {
    noReading: 'no reading',
    collecting: 'collecting data',
    change: (d, h) => `change ${d} hPa / ${h} h`,
    falling: (d) => `falls ${d} hPa`,
    rising: (d) => `rises ${d} hPa`,
    steady: (d) => `steady ${d} hPa`,
    stale: (t) => `old forecast (${t})`,
    warnWet: '! cold and wet',
    warnFrost: (t) => `! frost tonight ${t}`,
    warnHeat: '! heat',
    humidity: 'humidity',
    lightNone: 'no light data',
    needSun: 'no sun times from weather',
    lightFrom: (t) => `dawn at ${t}`,
    lightUntil: (t) => `dusk at ${t}`,
    dawnIn: (t) => `dawn in ${t}`,
    duskIn: (t) => `dusk in ${t}`,
    baseTitle: 'BASE',
    darkIn: (t) => `dark in ${t}`,
    backIn: (t) => `go back in ${t}`,
    goBack: 'go back now',
    dayOnly: 'only before dusk',
    baseOpening: 'Trail Position…',
    baseError: 'no Trail Position',
    delAsk: 'DELETE BASE?',
    delLine: 'the watch forgets it',
    days3: ['today', 'tomorrow', 'next day'],
    weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    terrainTitle: (h) => (h ? `pressure ${h} h` : 'pressure'),
    now: 'now',
    sun: (d) => `sun ${d}`,
    sunNone: 'sun: no data',
    riseAz: (d) => `rise ${d}`,
    setAz: (d) => `set ${d}`,
    noon: (t, side) => `noon ${t} (sun in the ${side})`,
    noonAt: (t) => `noon ${t}`,
    below: 'sun below horizon',
    shadow: (d, dir) => `shadow ${d} (${dir})`,
    night: { dark: ' · dark night', bright: ' · bright night', darkUntil: (t) => ` · dark until ${t}`, darkFrom: (t) => ` · dark from ${t}` },
    sunUp: (d, n) => `height ${d} · ${n < 1 ? '< 1 fist' : n === 1 ? '1 fist' : `${n} fists`}`,
    polaris: (d) => `Polaris ${d} above N`,
    climb: (u, d) => `up ${u}, down ${d} m`,
    climbNone: 'climb: no data',
    max: (m) => `today highest ${m} m`,
    fullDark: (t) => `full dark at ${t}`,
    firstLight: (t) => `first light ${t}`,
    noFullDark: 'no full dark tonight',
    skyTitle: 'sun and moon',
    atHome: (t) => `home ${t}`,
    sameTime: 'same time',
    dayNames: ['2 days ago', 'yesterday', 'today', 'tomorrow', 'in 2 days'],
    none: 'none',
    diagTitle: 'DIAGNOSTICS',
    pressureNone: 'Pressure: no data',
    pressure: (v, alt) => `Pressure ${v} hPa${alt ? ' (from alt.)' : ''}`,
    sensor: (r, a) => `sensor ${r} · alt. ${a}`,
    oldNone: '3 h ago: not enough data',
    old: (o, d) => `3 h ago ${o}, change ${d}`,
    sunTitle: 'Sun from weather',
    sunTimes: (r, s) => `rise ${r}  set ${s}`,
    weatherNone: 'no weather data',
    tomorrow: (r) => `tomorrow rise ${r}`,
    tomorrowNone: 'tomorrow: no data',
    battery: (p, d) => `Battery ${p}%${d !== null ? `  ~${d} days` : ''}`,
    batteryNone: 'Battery: no data',
    readings: (n, h) => `${n} readings over ${h} h`,
    sosOff: 'SOS · tap to stop'
  }
}
const tx = () => langTexts(LANG)
/** The texts of one language ('pl' | 'en'), for tests. */
function langTexts(lang) {
  return STR[lang]
}
/** Image name in the watch's language: 'back.png' -> 'back_en.png' in English. */
const langImg = (name) => (LANG === 'pl' ? name : name.replace('.png', '_en.png'))

/**
 * Texts of the TEREN page. `now` is the local time in minutes, `civil` comes from civilTimes(), `bars` from
 * pressureBars().
 */
function terrainTexts({ hpa, bars, now, civil, forecast, week, climb, staleHours }) {
  const s = tx()
  let pressure = s.noReading
  let title = s.terrainTitle(0)
  if (hpa !== null) {
    const first = bars.findIndex((v) => v !== null)
    const hours = bars.length - 1 - first
    pressure = s.collecting
    if (first >= 0 && hours >= 1) { // in words since 1.12.0 (the 24 h chart is gone: it had gaps when nobody looked)
      const delta = hpa - bars[first]
      const size = Math.abs(delta).toFixed(1)
      // 1.12.2: the hours go to the title ("ciśnienie 24 h"), so the value line is short enough for bigger text
      pressure = Math.abs(delta) < TREND_STEADY_HPA ? s.steady(size) : delta < 0 ? s.falling(size) : s.rising(size)
      title = s.terrainTitle(hours)
    }
  }
  let light = s.lightNone
  let turn = ''
  const sub = civil ? '' : s.needSun
  if (civil) {
    const dawn = toMin(civil.sunrise)
    const dusk = toMin(civil.sunset)
    if (now < dawn) {
      light = s.lightFrom(hhmm(civil.sunrise))
      turn = s.dawnIn(hmin(dawn - now))
    } else if (now < dusk) {
      light = s.lightUntil(hhmm(civil.sunset))
      turn = s.duskIn(hmin(dusk - now))
    } else {
      const next = civil.nextSunrise || civil.sunrise
      light = s.lightFrom(hhmm(next))
      turn = s.dawnIn(hmin(toMin(next) + 1440 - now))
    }
  }
  const deg = (v) => (typeof v === 'number' ? `${Math.round(v)}°` : '--')
  const days = (forecast || []).slice(0, 3).map((f, i) => ({
    label: typeof week === 'number' ? s.weekdays[(week - 1 + i) % 7] : s.days3[i],
    temps: f ? `${deg(f.high)}/${deg(f.low)}` : '--'
  }))
  // since 1.12.0 the climb of the day is here (it was on NIEBO), next to the pressure it comes from
  const climbLine = climb ? s.climb(climb.up, climb.down) : s.climbNone
  const maxLine = climb ? s.max(climb.max) : ''
  // the forecast has not changed for STALE_HOURS: the phone has not synced, so the days may be old
  const stale = typeof staleHours === 'number' && staleHours >= STALE_HOURS
    ? s.stale(staleHours < 48 ? `${staleHours} h` : `${Math.floor(staleHours / 24)} ${LANG === 'pl' ? 'dni' : 'days'}`) : ''
  return { title, pressure, light, turn, sub, days, climbLine, maxLine, stale }
}

/**
 * A short fingerprint of the forecast (the days' highs and lows and today's sunrise). The watch gives no time of the
 * last weather sync, so the face notes when this fingerprint last changed: with the phone connected it changes at
 * least once a day (the days move on), so no change for STALE_HOURS means the forecast is old.
 */
function forecastSig(forecast, sun) {
  if (!forecast || !forecast.length) return null
  const days = forecast.slice(0, 4).map((f) => (f ? `${f.high}/${f.low}` : '-')).join(',')
  return `${days};${sun && sun.sunrise ? toMin(sun.sunrise) : '-'}`
}

/** Hours since the forecast last changed; `w` = { sig, since } kept in the history (minutes). Updates `w`. */
function forecastAge(w, sig, now) {
  if (sig === null) return { w, hours: null, changed: false }
  if (!w || w.sig !== sig) return { w: { sig, since: now }, hours: 0, changed: true }
  return { w, hours: Math.floor(Math.max(0, now - w.since) / 60), changed: false }
}

const POINTS16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']

/** Texts of the NIEBO page (sun direction, shadow, moon, darkness of the night, sun height or Polaris, full dark). */
function skyTexts({ sun, riseSet, afterSunset, noon, lat, moonFrac, dark, full }) {
  const s = tx()
  const deg = (v) => `${Math.round(v)}°`
  const sunLine = sun ? s.sun(deg(sun.az)) : s.sunNone
  const pointLine = riseSet ? (afterSunset ? s.riseAz(deg(riseSet.rise)) : s.setAz(deg(riseSet.set))) : ''
  // two lines since 1.10.2 (bigger text): where the shadow points (or that the sun is down), then solar noon
  let noonLine = typeof noon === 'number' ? s.noon(hhmm(fromMin(noon)), lat < 0 ? 'N' : 'S') : ''
  let shadowLine = ''
  const noonAt = typeof noon === 'number' ? hhmm(fromMin(noon)) : '--:--'
  if (sun) noonLine = s.noonAt(noonAt)
  if (sun && sun.alt < 0) shadowLine = s.below
  else if (sun) { // where the shadows point: a direction without the compass (opposite the sun)
    const away = (Math.round(sun.az) + 180) % 360
    shadowLine = s.shadow(`${away}°`, POINTS16[Math.round(away / 22.5) % 16])
  }
  let moonLine = `${Math.round(moonFrac * 100)}%`
  if (dark) {
    const text = s.night[dark.kind]
    moonLine += typeof text === 'function' ? text(dark.at ? hhmm(dark.at) : '') : text
  }
  // by day how high the sun is (a fist at arm's length covers about 10°); at night where to look for Polaris,
  // which stands as high above the north as the latitude (northern hemisphere only)
  let height = ''
  const polaris = !(sun && sun.alt >= 0) && typeof lat === 'number' && lat > 0
  if (sun && sun.alt >= 0) height = s.sunUp(deg(sun.alt), Math.round(sun.alt / 10))
  else if (polaris) height = s.polaris(deg(lat))
  return { sunLine, pointLine, shadowLine, noonLine, moonLine, height, polaris, fullDark: full || '' }
}

/**
 * Text lines of the diagnostics screen: what the sensors really return, so the pressure trend,
 * the sun times and the battery estimate can be checked on the watch.
 */
function diagLines({ raw, alt, hpa, old, sun, pct, days, readings, hours, version }) {
  const s = tx()
  const fromAlt = hpa !== null && !(Number(raw) > 0)
  // the raw value as the firmware gives it: a number, text in quotes, or 'brak' / 'none' when there is none
  const num = (v) => (typeof v === 'number' ? `${v}` : typeof v === 'string' ? `"${v.slice(0, 10)}"` : s.none)
  return [
    `${s.diagTitle} ${version}`,
    hpa === null ? s.pressureNone : s.pressure(hpa.toFixed(1), fromAlt),
    s.sensor(num(raw), typeof alt === 'number' ? `${Math.round(alt)} m` : s.none),
    old === null || hpa === null ? s.oldNone : s.old(old.toFixed(1), (hpa - old).toFixed(1)),
    s.sunTitle,
    sun ? s.sunTimes(hhmm(sun.sunrise), hhmm(sun.sunset)) : s.weatherNone,
    sun && sun.nextSunrise ? s.tomorrow(hhmm(sun.nextSunrise)) : s.tomorrowNone,
    typeof pct === 'number' ? s.battery(pct, days) : s.batteryNone,
    s.readings(readings, hours)
  ]
}

function readPressure(baro) {
  if (!baro) return null
  let v = baro.airPressure
  if (!(Number(v) > 0) && typeof baro.getAirPressure === 'function') {
    try { v = baro.getAirPressure() } catch { /* not on this firmware */ }
  }
  v = Number(v) // some firmwares may give the value as text ("1013.2")
  if (v > 0) return v > 2000 ? v / 100 : v // some firmwares report Pa
  return pressureFromAltitude(readAltitude(baro))
}

/**
 * The T-Rex 2 gives watch faces the barometric altitude but no air pressure (seen on a real watch, 1.8.2).
 * The watch calculates that altitude from the pressure with the standard atmosphere, so turning it back gives
 * the pressure the trend needs. The absolute value can differ from the system's hPa by the altitude
 * calibration, but changes (trend, storm, chart) are the same, so the TEREN page shows only the change.
 */
function pressureFromAltitude(alt) {
  if (typeof alt !== 'number' || !Number.isFinite(alt) || alt < -500 || alt > 9000) return null
  return 1013.25 * Math.pow(1 - alt / 44330.8, 5.2559)
}

/** The watch's own barometric altitude in metres (as the system calculates it), or undefined. */
function readAltitude(baro) {
  if (!baro) return undefined
  try {
    const v = baro.altitude !== undefined ? baro.altitude : (typeof baro.getAltitude === 'function' ? baro.getAltitude() : undefined)
    return typeof v === 'number' && isFinite(v) ? v : undefined
  } catch {
    return undefined
  }
}

/** Today's sunrise and sunset, and tomorrow's sunrise when the forecast has it. */
function readSun(weather) {
  try {
    const days = weather.getForecastWeather().tideData.data
    const today = days[0]
    if (!today || !today.sunrise || !today.sunset) return null
    return { sunrise: today.sunrise, sunset: today.sunset, nextSunrise: days[1] ? days[1].sunrise : null }
  } catch {
    return null
  }
}

function createSensor(name) {
  try {
    const id = hmSensor.id[name]
    return id === undefined ? null : hmSensor.createSensor(id)
  } catch (e) {
    console.log(`[trail] sensor ${name} not available: ${e}`)
    return null
  }
}

/** Returns hmUI.data_type[name], or null when this firmware does not have it. */
function dataType(name) {
  const t = hmUI.data_type[name]
  if (t === undefined) console.log(`[trail] data_type ${name} not available`)
  return t === undefined ? null : t
}

/**
 * Which screen a wake shows: 'day', 'nightFull' (the whole face in amber) from civil dusk until NIGHT_START_HOUR,
 * or 'night' (time and date only, a tap shows the rest) from NIGHT_START_HOUR until civil dawn. Without sun times
 * (no weather sync) it falls back to the fixed hours NIGHT_START_HOUR..NIGHT_END_HOUR. `local` = minutes since midnight.
 */
function screenFor(hour, local, civil) {
  if (!civil) return isNight(hour) ? 'night' : 'day'
  if (hour >= NIGHT_START_HOUR || local < toMin(civil.sunrise)) return 'night'
  return local >= toMin(civil.sunset) ? 'nightFull' : 'day'
}

function isNight(hour) {
  return NIGHT_START_HOUR > NIGHT_END_HOUR
    ? hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR
    : hour >= NIGHT_START_HOUR && hour < NIGHT_END_HOUR
}

/** Text that does not fit is cut with "…" instead of scrolling (the system default, hmUI.text_style.NONE, scrolls). */
const STATIC = hmUI.text_style ? hmUI.text_style.ELLIPSIS : undefined

/** The Trail Pozycja mini app (apps/pozycja), installed separately: GPS position in big digits. */
const POSITION_APP_ID = 1085519

/** Coming back from it within this many minutes shows the full face, also at night (backFromPosition). */
const BACK_MIN = 5

/** Its page for each view; `param` also carries the view, in case the firmware always opens the first page. */
const POSITION_PAGES = { pos: 'page/index', base: 'page/base', save: 'page/save', del: 'page/delete' }

/** Returns false when the call fails (the BAZA page then says so). */
function openPosition(view, param) {
  try {
    hmApp.startApp({ appid: POSITION_APP_ID, url: POSITION_PAGES[view], native: false, param })
    return true
  } catch (e) {
    console.log(`[trail] cannot open Trail Pozycja: ${e}`)
    return false
  }
}

function openApp(url) {
  try {
    hmApp.startApp({ appid: 1, url, native: true })
  } catch (e) {
    console.log(`[trail] cannot open ${url}: ${e}`)
  }
}

/**
 * Number shown with a digit set, with optional unit / sign / invalid images.
 * `p` is the image folder prefix: '' for the normal face, 'night/' for the amber night face.
 */
function numberWidget(p, x, block, set, type, extra = {}) {
  if (type === null) return null
  const opts = {
    x,
    y: topOf(block, set),
    w: extra.w || 110,
    h: IMG[set].cell_h + 8,
    font_array: digits(p + set),
    h_space: extra.h_space || 0,
    align_h: extra.align_h || hmUI.align.LEFT,
    type,
    show_level: NORMAL
  }
  if (extra.unit) Object.assign(opts, { unit_en: p + extra.unit, unit_sc: p + extra.unit, unit_tc: p + extra.unit })
  if (extra.negative) opts.negative_image = p + extra.negative
  if (extra.invalid) opts.invalid_image = p + extra.invalid
  if (extra.dot) opts.dot_image = p + extra.dot
  return hmUI.createWidget(hmUI.widget.TEXT_IMG, opts)
}

/**
 * Creates every widget of the full face with images from folder `p`
 * ('' = normal colours, 'night/' = all amber for night hours) and returns them,
 * plus the widgets the behaviour code updates.
 * `ownSteps` = the step sensor gives a number, so the face shows it in thousands ("8.3K"); otherwise the system's own
 * full number, so the steps are never missing.
 */
function buildFace(p, ownSteps) {
  const all = []
  const add = (w) => {
    if (w) all.push(w)
    return w
  }
  const img = (x, y, src) => add(hmUI.createWidget(hmUI.widget.IMG, { x, y, src: p + src, show_level: NORMAL }))
  const textWidget = (x, block, set, w, extra) => add(hmUI.createWidget(hmUI.widget.TEXT_IMG, {
    x,
    y: topOf(block, set),
    w,
    h: IMG[set].cell_h + 8,
    font_array: digits(p + set),
    h_space: extra.h_space || 0,
    align_h: extra.align || hmUI.align.LEFT,
    dot_image: p + extra.dot,
    text: '',
    show_level: NORMAL
  }))

  img(0, 0, 'bg.png')

  // --- time ---------------------------------------------------------------------
  const t = L.time
  add(hmUI.createWidget(hmUI.widget.IMG_TIME, {
    hour_zero: 1,
    hour_startX: t.hours_right - 2 * IMG.th.tab_w,
    hour_startY: topOf(t, 'th'),
    hour_array: digits(p + 'th'),
    hour_space: 0,
    minute_zero: 1,
    minute_startX: t.minutes_left,
    minute_startY: topOf(t, 'tm'),
    minute_array: digits(p + 'tm'),
    minute_space: 0,
    minute_follow: 0,
    show_level: NORMAL
  }))

  // --- battery: icon, percent, "~9 dni" (a "~" image, then "9." with the "." drawn as " dni")
  add(hmUI.createWidget(hmUI.widget.IMG_LEVEL, {
    x: L.battery.icon[0],
    y: L.battery.icon[1],
    image_array: range(6, (i) => `${p}bat_${i}.png`),
    image_length: 6,
    type: hmUI.data_type.BATTERY,
    show_level: NORMAL
  }))
  add(numberWidget(p, L.battery.text_x, L.battery, 'b', hmUI.data_type.BATTERY, { unit: 'b_pct.png', w: 112 }))
  const batteryTilde = img(L.battery.days_x, topOf(L.battery, 'bd'), 'bd_tilde.png')
  const batteryDays = textWidget(L.battery.days_x + IMG.bd.tilde_w, L.battery, 'bd', 126, { dot: langImg('bd_unit.png') })

  // --- pressure (gauge icon until there are 3 hours of readings, then the trend arrow) | weather
  const trendIcon = img(L.trend.center[0] - 15, L.trend.center[1] - 15, 'baro.png')
  add(numberWidget(p, L.pressure.x, L.pressure, 'p', dataType('ALTIMETER'), { w: 98 })) // no "hPa" since 1.13.0
  const wi = L.weather_icon
  add(hmUI.createWidget(hmUI.widget.IMG_LEVEL, {
    x: wi.center[0] - wi.w / 2,
    y: wi.center[1] - wi.h / 2,
    image_array: range(29, (i) => `${p}w_${i}.png`),
    image_length: 29,
    type: hmUI.data_type.WEATHER_CURRENT,
    show_level: NORMAL
  }))
  add(numberWidget(p, L.temp.x, L.temp, 't', hmUI.data_type.WEATHER_CURRENT, {
    unit: 't_unit.png', negative: 't_minus.png', invalid: 't_invalid.png', w: 96
  }))
  // trip on and past the turnaround: "WRACAJ TERAZ" covers the pressure / weather pill (hidden otherwise)
  const back = img(79, 76, langImg('back.png'))

  // --- UV, time to dusk or (at night) to sunrise ("2h15" is the text "2.15" with the "." drawn as "h"), each under
  // its half of the pill. Since 1.13.0 no humidity here: it is on the TEREN page
  const uvLabel = img(L.uv.label_x, L.uv.baseline - IMG.uv_label.ascent, 'uv_label.png')
  const uv = add(numberWidget(p, L.uv.x, L.uv, 's', dataType('UVI'), { invalid: 's_invalid.png', w: 56 }))
  // after civil dusk: "noc -6°" instead of UV (moon icon, or a snowflake at 0° or less); "-" is its own picture
  const nl = L.night_low[LANG === 'pl' ? 'pl' : 'en']
  const nightLow = {
    icon: img(nl.icon_x, L.uv.baseline - 27, 'nl_moon.png'),
    word: img(nl.word_x, topOf(L.uv, 't'), langImg('nl_word.png')),
    minus: img(nl.minus_x, topOf(L.uv, 't'), 't_minus.png'),
    text: textWidget(nl.x, L.uv, 't', 72, { dot: 't_unit.png' })
  }
  const duskIcon = img(L.dusk.icon[0] - 11, L.dusk.icon[1] - 11, 'dusk.png')
  const duskText = textWidget(L.dusk.x, L.dusk, 'k', 122, { dot: 'k_h.png' })

  // --- moon phase (left), alarm indicator + next alarm (right) ---------------------
  const moonType = dataType('MOON')
  if (moonType !== null) {
    add(hmUI.createWidget(hmUI.widget.IMG_LEVEL, {
      x: L.moon.center[0] - L.moon.size / 2,
      y: L.moon.center[1] - L.moon.size / 2,
      image_array: range(30, (i) => `${p}moon_${i}.png`),
      image_length: 30,
      type: moonType,
      show_level: NORMAL
    }))
  }
  add(hmUI.createWidget(hmUI.widget.IMG_STATUS, {
    x: L.alarm_icon.center[0] - 13,
    y: L.alarm_icon.center[1] - 13,
    src: p + 'alarm_on.png',
    type: hmUI.system_status.CLOCK,
    show_level: NORMAL
  }))
  // Next alarm in two lines. The watch gives it as one text ("7:30"), so both
  // lines show that text with a very wide transparent colon: the hour line is
  // left-aligned and its minutes land far right, off the screen; the minute
  // line is right-aligned and its hour lands far left, off the screen.
  const al = L.alarm_time
  const alarmType = dataType('ALARM_CLOCK')
  const reach = 2 * IMG.alarm_gap
  const alarmLine = (baseline, x, align) =>
    add(numberWidget(p, x, { baseline }, 'a', alarmType, { dot: 'a_gap.png', invalid: 'a_invalid.png', w: reach, align_h: align }))
  alarmLine(al.hour_baseline, al.left_x, hmUI.align.LEFT)
  alarmLine(al.minute_baseline, al.right_x - reach, hmUI.align.RIGHT)

  // --- weekday + date "PN 05/12/26" (since 1.10.0 in place of the sunrise and sunset times). The date is two short
  // texts ("05.12." and "26") meeting at split_x, because one long text was cut off on the watch; the "." is drawn
  // as a slash. The weekday is a picture (wd_0 = Monday), changed by updateDate().
  const d = L.date
  // under the moon, mirrored about the clock's middle (y 227): the sun on its day arc, a tap opens NIEBO
  const skyIcon = img(L.sky_icon.x, L.sky_icon.y, 'sky_none.png')
  const dateRow = (wx, sx) => ({
    weekday: img(wx, topOf(d, 'dt'), 'wd_0.png'),
    date: [
      textWidget(sx - 160, d, 'dt', 160, { dot: 'dt_slash.png', align: hmUI.align.RIGHT, h_space: d.h_space }),
      textWidget(sx, d, 'dt', 120, { dot: 'dt_slash.png', h_space: d.h_space })
    ]
  })
  const calmRow = dateRow(d.weekday_x, d.split_x)
  // trip on (WYCHODZĘ): the same row moved left, then a stopwatch and the time since the start ("1h57")
  const tripRow = dateRow(d.trip_weekday_x, d.trip_split_x)
  const tr = L.trip
  tripRow.icon = img(tr.icon_x, d.baseline - 27, 'trip_watch.png')
  tripRow.text = textWidget(tr.x, { baseline: d.baseline }, 'tr', tr.right - tr.x + 4, { dot: 'tr_h.png' })

  // a city chosen on the world map (1.19.0): weekday and date without the year, a globe and the time there
  const wr = L.world_row
  const worldRow = {
    weekday: img(wr.weekday_x, topOf(d, 'dt'), 'wd_0.png'),
    date: [textWidget(wr.date_x, d, 'dt', wr.date_w + 4, { dot: 'dt_slash.png', h_space: d.h_space })],
    icon: img(wr.icon_x, d.baseline - 27, 'globe.png'),
    text: textWidget(wr.x, { baseline: d.baseline }, 'k', wr.right - wr.x + 4, { dot: 'k_colon.png' })
  }

  // --- steps, heart rate | altitude --------------------------------------
  const st = L.steps
  const steps = { shown: null, icon: img(88, st.icon_y, 'steps.png'), k: null, text: null }
  if (ownSteps) {
    steps.k = img(st.center_x, topOf(st, 'st'), 'st_k.png')
    steps.text = textWidget(st.center_x + (st.icon_w + st.gap - IMG.st.k_w) / 2 - 60, st, 'st', 120, { dot: 'st_dot.png', align: hmUI.align.CENTER_H })
  } else add(numberWidget(p, 112, st, 'st', hmUI.data_type.STEP, { w: 110 }))
  const heart = add(numberWidget(p, L.heart.x, L.heart, 'hb', dataType('HEART'), { invalid: 'hb_invalid.png', w: 90 }))
  add(numberWidget(p, L.altitude.x, L.altitude, 'd', dataType('ALTITUDE'), {
    negative: 'd_minus.png', invalid: 'd_invalid.png', w: 96
  }))
  // altitude below ALT_CHECK_M: a circled "?" over the mountain icon (calibrate the altitude in the Barometer app)
  const altCheck = img(228, 373, 'alt_q.png')

  // --- current second: the tick under the second grows 25% and lights up ------------
  const secMark = img(LAYOUT.seconds[0][0], LAYOUT.seconds[0][1], 'sec_0.png')

  // --- version mark centred at the bottom, only for a moment after a wake --------------------
  const v = L.version
  const version = img(IMG.version.x, v.baseline - IMG.version.ascent, 'version.png')

  return { p, all, batteryTilde, batteryDays, trendIcon, duskIcon, duskText, back, uv, uvLabel, nightLow, heart, altCheck, skyIcon, skySrc: 'sky_none.png', calmRow, tripRow, worldRow, row: null, steps, secMark, version }
}

// ---------------------------------------------------------------------------
// Watch face
// ---------------------------------------------------------------------------

WatchFace({
  init_view() {
    try { // texts and pictures with words follow the watch's language: Polish, else English
      LANG = langOf(hmSetting.getLanguage())
    } catch {
      LANG = 'pl'
    }
    // Three screens: the normal face (day), a minimal amber screen (night, after waking)
    // and the full face in amber (night, after a tap). The amber face is built only on the first
    // night tap (see amberFace()), so a normal start creates 45 widgets instead of 72.
    const stepSensor = createSensor('STEP')
    const ownSteps = readSteps(stepSensor) !== null
    const day = buildFace('', ownSteps)
    let amber = null
    const faces = [day]
    const night = []
    const zones = [] // tap zones of the normal face
    let amberZones = [] // tap zones of the amber face, created on top of it
    const add = (list, w) => {
      if (w) list.push(w)
      return w
    }

    // --- night screen: amber time and date only ------------------------------------
    add(night, hmUI.createWidget(hmUI.widget.IMG, { x: 0, y: 0, src: 'bg_night.png', show_level: NORMAL }))
    const t = L.time
    add(night, hmUI.createWidget(hmUI.widget.IMG_TIME, {
      hour_zero: 1,
      hour_startX: t.hours_right - 2 * IMG.nh.tab_w,
      hour_startY: topOf(t, 'nh'),
      hour_array: digits('nh'),
      hour_space: 0,
      minute_zero: 1,
      minute_startX: t.minutes_left,
      minute_startY: topOf(t, 'nm'),
      minute_array: digits('nm'),
      minute_space: 0,
      minute_follow: 0,
      show_level: NORMAL
    }))
    const d = L.date
    const nightDateText = (x, align, w) => add(night, hmUI.createWidget(hmUI.widget.TEXT_IMG, {
      x,
      y: topOf(L.night_date, 'dtn'),
      w,
      h: IMG.dtn.cell_h + 4,
      font_array: digits('dtn'),
      dot_image: 'dtn_slash.png',
      h_space: d.h_space,
      align_h: align,
      text: '',
      show_level: NORMAL
    }))
    const nightDate = [nightDateText(d.split_x - 160, hmUI.align.RIGHT, 160), nightDateText(d.split_x, hmUI.align.LEFT, 120)]
    const nightWeekday = add(night, hmUI.createWidget(hmUI.widget.IMG, { x: d.weekday_x, y: topOf(L.night_date, 'dtn'), src: 'wdn_0.png', show_level: NORMAL }))

    // since 1.18.0: the battery above the clock, a picture of a battery and the percentage in large digits
    const nb = L.night_battery
    add(night, hmUI.createWidget(hmUI.widget.IMG_LEVEL, {
      x: nb.icon[0],
      y: nb.icon[1],
      image_array: range(6, (i) => `n_bat_${i}.png`),
      image_length: 6,
      type: hmUI.data_type.BATTERY,
      show_level: NORMAL
    }))
    add(night, numberWidget('', nb.text_x, nb, 'dtn', hmUI.data_type.BATTERY, { unit: 'n_pct.png', w: 140 }))

    // --- tap zones ----------------------------------------------------------------------
    // Each face gets its own set, created right after it, so the buttons are always on top of its images.
    const makeZones = () => ZONES.map(([x, y, w, h, url]) => hmUI.createWidget(hmUI.widget.BUTTON, {
      x, y, w, h,
      text: '',
      normal_src: 'empty.png',
      press_src: 'empty.png',
      click_func: () => (url === 'terrain' ? openTerrain() : url === 'sky' ? openSky() : url === 'base' ? openBase() : openApp(url)),
      show_level: NORMAL
    }))
    zones.push(...makeZones())
    /** The time of the chosen city opens the map; above the calendar zone, shown only with that row (updateExtras). */
    const addWorldZone = (f) => {
      const x = L.world_row.icon_x - 8
      f.worldRow.zone = hmUI.createWidget(hmUI.widget.BUTTON, {
        x, y: 262, w: 428 - x, h: 48, text: '', normal_src: 'empty.png', press_src: 'empty.png', click_func: openWorld, show_level: NORMAL
      })
      f.all.push(f.worldRow.zone)
    }
    addWorldZone(day)

    // --- night screen: one tap anywhere shows the full face, in amber------------------
    const reveal = add(night, hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 0, y: 0, w: 454, h: 454,
      text: '',
      normal_src: 'empty.png',
      press_src: 'empty.png',
      click_func: () => setMode('nightFull'),
      show_level: NORMAL
    }))
    // since 1.16.0: "DO BAZY" under the date opens the bearing to the base at once; its tap zone is larger than it
    // since 1.17.1 only when a base is saved (updateNightBase)
    const nightBase = [
      hmUI.createWidget(hmUI.widget.IMG, { x: 127, y: 370, src: langImg('n_base.png'), show_level: NORMAL }),
      hmUI.createWidget(hmUI.widget.BUTTON, {
        x: 97, y: 362, w: 260, h: 88, text: '', normal_src: 'empty.png', press_src: 'empty.png',
        click_func: () => launchPosition('base'), show_level: NORMAL
      })
    ]
    let baseSaved = rememberedBase() // true, false or null = not known yet
    let nightBaseShown = null

    function setBaseSaved(saved) {
      if (saved === baseSaved) return
      baseSaved = saved
      rememberBase(saved)
    }

    /** On every wake: DO BAZY on the night screen, only with a saved base. */
    function updateNightBase() {
      const shared = sharedBase()
      if (shared !== null) setBaseSaved(shared)
      const visible = mode === 'night' && baseSaved === true
      if (visible === nightBaseShown) return
      nightBaseShown = visible
      nightBase.forEach((w) => show(w, visible))
    }

    // --- behaviour ------------------------------------------------------------------
    const time = hmSensor.createSensor(hmSensor.id.TIME)
    const battery = createSensor('BATTERY')
    /** Battery below SAVER_PCT: the face saves by itself (no seconds ring, TEREN / NIEBO do not keep the screen on). */
    const saving = () => lowBattery(battery ? battery.current : undefined)
    const baro = createSensor('BARO')
    const weather = createSensor('WEATHER')
    let forecastCache = null // { hour, data }: the forecast is read at most once an hour
    const forecastNow = () => {
      if (forecastCache === null || forecastCache.hour !== time.hour) {
        let data
        try {
          data = weather.getForecastWeather().forecastData.data
        } catch {
          data = null
        }
        forecastCache = { hour: time.hour, data }
      }
      return forecastCache.data
    }
    let secTimer = null
    let minuteTimer = null
    let ticks = 0
    let vibrate = null
    let history = null // saved readings, read from flash once and written only when they change
    let mode = 'day' // 'day' | 'night' (minimal) | 'nightFull' (full face in amber)
    let shown = null // the mode whose widgets are currently visible
    const active = () => (mode === 'nightFull' ? amber : day)

    const show = (w, visible) => w && w.setProperty(hmUI.prop.VISIBLE, visible) // null: data type missing on this firmware

    /** Latitude for the civil twilight: from today's sun times, else the last good one (saved), else the default. */
    const latitudeFor = (sunTimes) => {
      const place = placeFromSun(toMin(sunTimes.sunrise), toMin(sunTimes.sunset), j2000(time.utc), tzOffset(time))
      if (place.lat !== null) {
        if (history && (typeof history.lat !== 'number' || Math.abs(history.lat - place.lat) >= 0.5)) {
          history.lat = place.lat
          latChanged = true
        }
        return place.lat
      }
      return history && typeof history.lat === 'number' ? history.lat : DEFAULT_LATITUDE
    }
    let latChanged = false

    const updateDate = () => {
      const pairs = [...faces.flatMap((f) => [f.calmRow.date, f.tripRow.date]), nightDate]
      for (const [dayMonth, year] of pairs) {
        dayMonth.setProperty(hmUI.prop.TEXT, `${pad2(time.day)}.${pad2(time.month)}.`)
        year.setProperty(hmUI.prop.TEXT, pad2(time.year % 100))
      }
      const wd = (prefix) => langImg(`${prefix}_${weekdayIndex(time.week)}.png`)
      faces.forEach((f) => [f.calmRow, f.tripRow].forEach((row) => row.weekday.setProperty(hmUI.prop.SRC, f.p + wd('wd'))))
      nightWeekday.setProperty(hmUI.prop.SRC, wd('wdn'))
    }

    /** Steps "8.3K": the icon, the digits and the K as one centred group. Redrawn only when the text changes. */
    const updateSteps = (f) => {
      if (!ownSteps) return
      const v = stepsText(readSteps(stepSensor))
      const key = v.text + v.k
      if (key === f.steps.shown) return
      f.steps.shown = key
      const st = L.steps
      const w = v.text.split('').reduce((sum, ch) => sum + (ch === '.' ? IMG.st.dot_w : IMG.st.tab_w), 0)
      const mid = st.center_x + (st.icon_w + st.gap - IMG.st.k_w) / 2 // the digits' centre, see buildFace()
      f.steps.icon.setProperty(hmUI.prop.MORE, { x: Math.round(mid - w / 2 - st.gap - st.icon_w), y: st.icon_y, src: `${f.p}steps.png` })
      f.steps.text.setProperty(hmUI.prop.TEXT, v.text)
      show(f.steps.k, v.k)
      if (v.k) f.steps.k.setProperty(hmUI.prop.MORE, { x: Math.round(mid + w / 2), y: topOf(st, 'st'), src: `${f.p}st_k.png` })
    }

    /** Time to dusk or sunrise, pressure trend and battery days. Runs on wake and every minute. */
    const updateExtras = () => {
      if (mode === 'night') return
      const f = active()
      const now = Math.floor(time.utc / 60000)
      if (history === null) history = loadHistory()
      let changed = false
      updateSteps(f)

      // time to civil dusk (real daylight left) or, at night, to civil dawn; sunset / sunrise when it cannot be calculated
      const sunTimes = weather ? readSun(weather) : null
      const civil = sunTimes ? civilTimes(sunTimes, latitudeFor(sunTimes), j2000(time.utc)) : null
      const sun = sunCountdown(civil || sunTimes, time.hour, time.minute)
      if (sun !== null) {
        const duskIcon = civil ? 'civil.png' : 'dusk.png'
        f.duskIcon.setProperty(hmUI.prop.SRC, f.p + (sun.kind === 'dusk' ? duskIcon : 'dawn.png'))
        f.duskText.setProperty(hmUI.prop.TEXT, `${Math.floor(sun.minutes / 60)}.${pad2(sun.minutes % 60)}`)
      }
      show(f.duskIcon, sun !== null)
      show(f.duskText, sun !== null)
      const sky = skyIcon(sunTimes, time.hour * 60 + time.minute)
      if (sky !== f.skySrc) { // the picture changes at most every hour or so: no needless redraws
        f.skySrc = sky
        f.skyIcon.setProperty(hmUI.prop.SRC, f.p + sky)
      }

      // trip on (WYCHODZĘ on the BAZA page): flag + time to the turnaround instead of time to dusk; after it "WRACAJ TERAZ"
      // over the pressure pill and one vibration per trip (only while the face is on screen: no background)
      const local = time.hour * 60 + time.minute
      const started = startToday(now, local)
      const turn = started !== null && civil ? turnaround(started, toMin(civil.sunset)) : null
      if (turn !== null && local < turn) {
        f.duskIcon.setProperty(hmUI.prop.SRC, f.p + 'turn.png')
        f.duskText.setProperty(hmUI.prop.TEXT, `${Math.floor((turn - local) / 60)}.${pad2((turn - local) % 60)}`)
        show(f.duskIcon, true)
        show(f.duskText, true)
      }
      const goBack = turn !== null && local >= turn
      show(f.back, goBack)
      if (goBack && history.turnBuzz !== history.start) {
        history.turnBuzz = history.start
        changed = true
        if (TURN_VIBRATE) buzz()
      }

      // the date row: as it is; during a trip moved left, with the time since the start (stopwatch); else with the time
      // in the city chosen on the world map, unless it is the same as at home
      const city = WORLD.zones.find((z) => z.id === history.city)
      const there = city && zoneOffset(city, time.utc) !== homeOffset(time) ? worldTexts(city, time.utc, homeOffset(time)).time : null
      const row = started !== null ? 'tripRow' : there !== null ? 'worldRow' : 'calmRow'
      if (f.row !== row) { // only when it changes: no needless redraws on a wake
        f.row = row
        for (const name of ['calmRow', 'tripRow', 'worldRow']) {
          const { weekday, date, icon, text, zone } = f[name]
          for (const w of [weekday, ...date, icon, text, zone]) show(w, name === row)
        }
      }
      if (row === 'worldRow') { // its date is set here, not in updateDate(): no cost for who does not use it
        f.worldRow.weekday.setProperty(hmUI.prop.SRC, f.p + langImg(`wd_${weekdayIndex(time.week)}.png`))
        f.worldRow.date[0].setProperty(hmUI.prop.TEXT, `${pad2(time.day)}.${pad2(time.month)}`)
        f.worldRow.text.setProperty(hmUI.prop.TEXT, there.replace(':', '.'))
      }
      if (started !== null) f.tripRow.text.setProperty(hmUI.prop.TEXT, `${Math.floor((local - started) / 60)}.${pad2((local - started) % 60)}`)

      // after civil dusk (until civil dawn): tonight's low instead of UV, a snowflake when it freezes
      const low = civil && (local >= toMin(civil.sunset) || local < toMin(civil.sunrise)) ? nightLow(forecastNow(), local, civil) : null
      show(f.uv, low === null)
      show(f.uvLabel, low === null)
      show(f.nightLow.icon, low !== null)
      show(f.nightLow.word, low !== null)
      show(f.nightLow.minus, low !== null && low < 0)
      show(f.nightLow.text, low !== null)
      if (low !== null) {
        f.nightLow.icon.setProperty(hmUI.prop.SRC, f.p + (low <= 0 ? 'nl_frost.png' : 'nl_moon.png'))
        f.nightLow.text.setProperty(hmUI.prop.TEXT, `${Math.abs(low)}.`)
      }

      // altitude far below sea level: the barometric altitude needs calibrating (Barometer app)
      const alt = readAltitude(baro)
      show(f.altCheck, typeof alt === 'number' && alt < ALT_CHECK_M)

      const hpa = readPressure(baro)
      if (hpa !== null) {
        const last = history.p[history.p.length - 1]
        if (notWeather(last, now, hpa)) { // the altitude changed (recalibrated, moved): not weather
          history.p = []
          history.storm = 0
          changed = true
        }
        changed = addReading(history.p, now, Math.round(hpa * 10) / 10, PRESSURE_KEEP_HOURS * 60) || changed
        // walking up or down: the pressure from the altitude says nothing about the weather, show the gauge instead
        const before = readingNear(history.p, now, MOVE_MINUTES)
        const moving = before !== null && now - before[0] >= 10 && Math.abs(hpa - before[1]) > MOVE_HPA
        const trend = moving ? null : pressureTrend(history.p, now, hpa)
        f.trendIcon.setProperty(hmUI.prop.SRC, f.p + (trend ? `trend_${trend}.png` : 'baro.png'))
        if (trend === 'fast' && !history.storm) {
          history.storm = now // warn once per fall
          changed = true
          if (STORM_VIBRATE) buzz()
        } else if (trend !== null && trend !== 'fast' && history.storm) {
          history.storm = 0
          changed = true
        }
      }

      // climb and descent of the day, from the barometric altitude
      const step = climbStep(history.c, readAltitude(baro), `${time.year}-${time.month}-${time.day}`)
      if (step.changed) {
        history.c = step.c
        changed = true
      }

      const pct = battery ? battery.current : undefined
      let days = null
      if (typeof pct === 'number') {
        const last = history.b[history.b.length - 1]
        if (last && pct > last[1]) history.b = [] // charged: start again
        changed = addReading(history.b, now, pct, BATTERY_KEEP_HOURS * 60) || changed
        days = batteryDays(history.b, now, pct)
        if (days !== null) f.batteryDays.setProperty(hmUI.prop.TEXT, `${days}.`)
      }
      show(f.batteryTilde, days !== null && days >= 2)
      show(f.batteryDays, days !== null && days >= 2)
      if (latChanged) {
        changed = true
        latChanged = false
      }
      if (world !== null && world.open) updateWorld() // the page is open over the face: its minutes go on too
      if (changed) saveHistory(history) // flash writes cost energy: about once per 10 minutes, not every minute
    }

    function buzz() {
      try {
        if (vibrate === null) vibrate = createSensor('VIBRATE') || false
        if (!vibrate) return
        vibrate.stop()
        vibrate.scene = 9 // four short pulses
        vibrate.start()
      } catch (e) {
        console.log(`[trail] cannot vibrate: ${e}`)
      }
    }

    const stopTimers = () => {
      if (secTimer !== null) timer.stopTimer(secTimer)
      if (minuteTimer !== null) timer.stopTimer(minuteTimer)
      secTimer = minuteTimer = null
    }

    /** After the seconds ring stops, extras still update once a minute (on the minute). */
    const startMinutes = () => {
      if (minuteTimer !== null) return
      const delay = 60000 - (time.utc % 60000)
      minuteTimer = timer.createTimer(delay, 60000, updateExtras, {})
    }

    const showSecond = () => {
      const s = time.second % 60
      if (s === 0) updateExtras()
      const f = active()
      ticks++
      if (ticks > VERSION_SHOW_S) show(f.version, false)
      if (SECONDS_RUN_S && ticks > SECONDS_RUN_S) {
        show(f.secMark, false)
        show(f.version, false)
        if (secTimer !== null) timer.stopTimer(secTimer)
        secTimer = null
        startMinutes()
        return
      }
      show(f.secMark, true)
      f.secMark.setProperty(hmUI.prop.MORE, { x: LAYOUT.seconds[s][0], y: LAYOUT.seconds[s][1], src: `${f.p}sec_${s}.png` })
    }

    const startSeconds = () => {
      if (secTimer !== null) return
      if (saving()) { // below SAVER_PCT: no seconds ring, no version mark, only the minute updates
        const f = active()
        show(f.secMark, false)
        show(f.version, false)
        updateExtras()
        startMinutes()
        return
      }
      ticks = 0
      showSecond()
      const delay = 1000 - (time.utc % 1000)
      secTimer = timer.createTimer(delay, 1000, showSecond, {})
    }

    const stopSeconds = stopTimers

    // --- diagnostics: raw sensor data on a black screen, built on the first tap of the moon --
    let diag = null
    const DIAG_TOP = 54 // the middle of the first row
    const DIAG_STEP = 37
    const DIAG_ROWS = [[26, 'hi'], [25, 'v'], [21, 'lo'], [25, 'v'], [21, 'mid'], [25, 'v'], [25, 'v'], [25, 'v'], [21, 'lo']]
    const diagColors = () => {
      if (mode === 'nightFull') return { hi: 0xffb000, v: 0xff9800, mid: 0xff9800, lo: 0xa86400, now: 0xffb000 }
      if (VARIANT === 'mono') return { hi: 0xfff6e0, v: 0xe9dcc0, mid: 0x9b927f, lo: 0x8d8676, now: 0xffffff }
      return { hi: 0xe8ff6a, v: 0xe9dcc0, mid: 0x8fb37a, lo: 0x8d8676, now: 0xff8a3d }
    }

    function openDiagnostics() {
      if (diag !== null && diag.p !== (mode === 'nightFull' ? 'night/' : '')) { // day <-> amber: rebuild
        diag.all.forEach((w) => hmUI.deleteWidget(w))
        diag = null
      }
      if (diag === null) {
        const { p, all, text, back } = page(closeDiagnostics)
        const rows = DIAG_ROWS.map(([size], i) => text(30, Math.round(DIAG_TOP + i * DIAG_STEP - (size + 12) / 2), 394, size))
        back()
        diag = { p, all, rows }
      }
      if (history === null) history = loadHistory()
      const now = Math.floor(time.utc / 60000)
      const hpa = readPressure(baro)
      const near = readingNear(history.p, now, TREND_HOURS * 60)
      const pct = battery ? battery.current : undefined
      const oldest = history.b[0]
      const lines = diagLines({
        raw: baro ? baro.airPressure : undefined,
        alt: readAltitude(baro),
        hpa,
        old: near ? near[1] : null,
        sun: weather ? readSun(weather) : null,
        pct,
        days: typeof pct === 'number' ? batteryDays(history.b, now, pct) : null,
        readings: history.b.length,
        hours: oldest ? Math.floor((now - oldest[0]) / 60) : 0,
        version: IMG.version.text
      })
      const colors = diagColors()
      diag.rows.forEach((row, i) => {
        row.setProperty(hmUI.prop.TEXT, lines[i])
        row.setProperty(hmUI.prop.COLOR, colors[DIAG_ROWS[i][1]])
      })
      diag.all.forEach((w) => show(w, true))
    }

    function closeDiagnostics() {
      if (diag !== null) diag.all.forEach((w) => show(w, false))
    }

    // --- TEREN page: pressure change, climb, daylight, 3-day forecast (no chart / SpO2 since 1.12.0) --
    // Built on the first tap of the moon phase, on top of everything. Round icon buttons (no text, which the
    // system font would scroll): position (left), flashlight (right), diagnostics (bottom).
    let terrain = null
    let pageLit = false // TEREN, NIEBO or BAZA is keeping the screen on (pageLight)
    let sky = null
    let moonCache = null // { key, lat, lon, dark }: tonight's darkness is calculated once a day

    /** COFNIJ (1.18.0): on every page in the same place, the bottom centre. `src`: b_back.png, or b_back_t.png on the flashlight. */
    const backButton = (src, onTap) => hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 147, y: 389, w: 160, h: 48, text: '', normal_src: src, press_src: src, click_func: onTap, show_level: NORMAL
    })

    /** Shared builder for a full-screen page: black background, a full-screen close button, texts, icon buttons, COFNIJ. */
    function page(onClose) {
      const p = mode === 'nightFull' ? 'night/' : ''
      const all = []
      const add = (w) => { all.push(w); return w }
      add(hmUI.createWidget(hmUI.widget.FILL_RECT, { x: 0, y: 0, w: 454, h: 454, color: 0x000000, show_level: NORMAL }))
      add(hmUI.createWidget(hmUI.widget.BUTTON, { // a tap outside the buttons closes the page
        x: 0, y: 0, w: 454, h: 454, text: '', normal_src: 'empty.png', press_src: 'empty.png',
        click_func: onClose, show_level: NORMAL
      }))
      const text = (x, y, w, size, align = hmUI.align.CENTER_H) => add(hmUI.createWidget(hmUI.widget.TEXT, {
        x, y, w, h: size + 12, text: '', text_size: size, color: 0xe9dcc0,
        align_h: align, align_v: hmUI.align.CENTER_V, text_style: STATIC, show_level: NORMAL
      }))
      const image = (x, y, src) => add(hmUI.createWidget(hmUI.widget.IMG, { x, y, src: p + src, show_level: NORMAL }))
      // icon buttons last, so they are above the close button
      const button = (x, y, src, onTap) => () => add(hmUI.createWidget(hmUI.widget.BUTTON, {
        x, y, w: 56, h: 56, text: '', normal_src: p + src, press_src: p + src, click_func: onTap, show_level: NORMAL
      }))
      const back = () => add(backButton(p + langImg('b_back.png'), onClose))
      return { p, all, add, text, image, button, back }
    }

    function buildTerrain() {
      const { p, all, add, text, image, button, back } = page(closeTerrain)
      const t = {
        p,
        all,
        // since 1.12.0: the pressure change in words and the climb of the day instead of the 24 h chart
        // 1.15.0: texts 3 px bigger again (climb 1; the 3-day temperatures stay: "-12°/-18°" fills its column)
        title: text(77, 15, 300, 30),
        pressure: text(47, 49, 360, 37),
        climb: text(27, 93, 400, 28),
        max: text(57, 125, 340, 28),
        light: text(72, 163, 310, 40), // between the round buttons (they end at x 76 and start at x 378)
        turn: text(12, 217, 430, 38), // just below the buttons: the whole width
        sub: text(9, 237, 436, 28), // only without sun times (then the line above is empty)
        dayLabels: [0, 1, 2].map((i) => text(31 + i * 128, 261, 136, 28)),
        dayTemps: [0, 1, 2].map((i) => text(35 + i * 128, 291, 128, 32)),
        // SpO2 gone since 1.12.0 (mostly "--", and no decision below ~2500 m): here a warning when the forecast is old
        stale: text(32, 333, 390, 28),
        // 1.13.0, the same place: a warning pill (one at a time), else the old-forecast line, else the humidity
        warnPill: add(hmUI.createWidget(hmUI.widget.FILL_RECT, { x: 77, y: 338, w: 300, h: 32, radius: 16, color: 0xe8ff6a, show_level: NORMAL })),
        warn: text(32, 335, 390, 25),
        humLabel: text(22, 333, 202, 28, hmUI.align.RIGHT),
        hum: (() => {
          const w = numberWidget(p, 234, { baseline: 364 }, 's', dataType('HUMIDITY'), { unit: 's_pct.png', invalid: 's_invalid.png', w: 115 })
          return w ? add(w) : null
        })()
      }
      // 1.16.0: the flag is gone (its countdown starts on the BAZA page), the position pin took its place
      t.pos = button(20, 168, 'b_pos.png', () => { closeTerrain(); launchPosition('pos') })()
      t.flashlight = button(378, 168, 'b_torch.png', openTorch)()
      // the "i" left of COFNIJ is smaller than the other two, so its tap zone is larger than the picture
      image(99, 378, 'b_diag.png')
      t.diag = add(hmUI.createWidget(hmUI.widget.BUTTON, {
        x: 85, y: 371, w: 60, h: 62, text: '', normal_src: 'empty.png', press_src: 'empty.png',
        click_func: () => { closeTerrain(); openDiagnostics() }, show_level: NORMAL
      }))
      back()
      return t
    }

    /** Local minutes of the saved start, or null (none, or from another day). */
    function startToday(now, local) {
      const s = history && typeof history.start === 'number' ? history.start : null
      if (s === null || now - s > local || now < s) return null
      return local - (now - s)
    }

    function toggleStart() {
      if (history === null) history = loadHistory()
      const now = Math.floor(time.utc / 60000)
      const local = time.hour * 60 + time.minute
      history.start = startToday(now, local) === null ? now : 0 // WYCHODZĘ starts, JUŻ W BAZIE ends
      saveHistory(history)
      updateExtras() // the main face under the page: flag countdown or back to time to dusk
      openBase()
    }

    // --- BAZA page (since 1.16.0): the one place for the way back. The base itself (a GPS position) is kept by Trail
    // Pozycja; the face cannot read it, so DO BAZY is always there. WYCHODZĘ needs no GPS: it only starts the countdown.
    let basePage = null

    function buildBase() {
      const { p, all, text, back } = page(closeBase)
      const button = (y, src, onTap, bw = 300, bh = 62) => {
        const w = hmUI.createWidget(hmUI.widget.BUTTON, {
          x: 227 - bw / 2, y, w: bw, h: bh, text: '', normal_src: p + langImg(src), press_src: p + langImg(src), click_func: onTap, show_level: NORMAL
        })
        all.push(w)
        return w
      }
      const t = { p, all, title: text(77, 24, 300, 36), line: text(37, 66, 380, 32), askTitle: text(77, 42, 300, 36), askLine: text(37, 89, 380, 32) }
      t.go = button(112, 'b_go.png', () => launchFromBase('base'))
      t.out = button(181, 'b_out.png', toggleStart)
      t.in = button(181, 'b_in.png', toggleStart)
      t.save = button(250, 'b_save.png', () => launchFromBase('save'))
      t.del = button(325, 'b_del.png', () => openBase(true), 190, 46) // asks first
      t.yes = button(182, 'b_yes.png', deleteBase)
      t.keep = button(256, 'b_keep.png', () => openBase())
      back()
      return t
    }

    /** `asking` = the question before the base is deleted, on the same page. */
    function openBase(asking = false) {
      closeTerrain()
      closeSky()
      if (basePage !== null && basePage.p !== (mode === 'nightFull' ? 'night/' : '')) { // day <-> amber: rebuild
        basePage.all.forEach((w) => hmUI.deleteWidget(w))
        basePage = null
      }
      if (basePage === null) basePage = buildBase()
      if (history === null) history = loadHistory()
      const { civil, local } = sky0()
      const start = startToday(Math.floor(time.utc / 60000), local)
      const line = baseLine({ now: local, civil, start })
      const c = diagColors()
      const set = (w, value, color) => {
        w.setProperty(hmUI.prop.TEXT, value)
        w.setProperty(hmUI.prop.COLOR, color)
      }
      set(basePage.title, asking ? '' : tx().baseTitle, c.mid)
      set(basePage.line, asking ? '' : line.text, line.accent ? c.hi : c.v)
      set(basePage.askTitle, asking ? tx().delAsk : '', c.mid) // lower, where the round screen is wider
      set(basePage.askLine, asking ? tx().delLine : '', c.v)
      basePage.all.forEach((w) => show(w, true))
      const { go, out, in: back, save, del, yes, keep } = basePage
      const hidden = asking ? [go, out, back, save, del] : [yes, keep, start === null ? back : out]
      hidden.forEach((w) => show(w, false))
      pageLight(true)
    }

    function closeBase() {
      if (basePage !== null) basePage.all.forEach((w) => show(w, false))
      pageLight(false)
    }

    /** Opens Trail Pozycja in a view, with the trip's times and the night colours. */
    function launchPosition(view) {
      if (history === null) history = loadHistory()
      const { civil, local } = sky0()
      const now = Math.floor(time.utc / 60000)
      history.open = now // see backFromPosition()
      saveHistory(history)
      return openPosition(view, positionParam(view, mode !== 'day', { now, local, civil, start: startToday(now, local) }))
    }

    /** USUŃ in the question: Trail Pozycja deletes the base at once and says so; back here the page is as usual. */
    function deleteBase() {
      openBase()
      launchFromBase('del')
    }

    function launchFromBase(view) {
      // the page stays: if the app is not installed nothing opens, and the line says what is needed (coming back from
      // the app is a wake, which closes it)
      const opened = launchPosition(view)
      basePage.line.setProperty(hmUI.prop.TEXT, opened ? tx().baseOpening : tx().baseError)
      if (!opened) return
      if (view === 'save') setBaseSaved(true)
      else if (view === 'del') setBaseSaved(false)
      // a base from before 1.17.1 or saved in the app itself: who asks for the way back has one, as far as we know
      else if (baseSaved === null) setBaseSaved(true)
    }

    /** Sun times, place and civil twilight for today, shared by TEREN and NIEBO. */
    function sky0() {
      const tz = tzOffset(time)
      const d = j2000(time.utc)
      const sun = weather ? readSun(weather) : null
      const place = sun ? placeFromSun(toMin(sun.sunrise), toMin(sun.sunset), d, tz) : null
      const lat = sun ? latitudeFor(sun) : DEFAULT_LATITUDE
      return { tz, d, sun, place, lat, civil: civilTimes(sun, lat, d), local: time.hour * 60 + time.minute }
    }

    function openTerrain() {
      closeSky()
      closeBase()
      if (terrain !== null && terrain.p !== (mode === 'nightFull' ? 'night/' : '')) { // day <-> amber: rebuild
        terrain.all.forEach((w) => hmUI.deleteWidget(w))
        terrain = null
      }
      if (terrain === null) terrain = buildTerrain()
      if (history === null) history = loadHistory()
      const now = Math.floor(time.utc / 60000)
      const { civil, local } = sky0()
      let forecast
      try {
        forecast = weather.getForecastWeather().forecastData.data
      } catch {
        forecast = null
      }
      const hpa = readPressure(baro)
      const bars = pressureBars(history.p, now)
      const age = forecastAge(history.w, forecastSig(forecast, weather ? readSun(weather) : null), now)
      if (age.changed) {
        history.w = age.w
        saveHistory(history)
      }
      const today = `${time.year}-${time.month}-${time.day}`
      const texts = terrainTexts({
        hpa,
        bars,
        now: local,
        civil,
        forecast,
        week: time.week,
        climb: history.c && history.c.day === today ? history.c : null,
        staleHours: age.hours
      })
      const c = diagColors()
      const set = (w, value, color) => {
        w.setProperty(hmUI.prop.TEXT, value)
        w.setProperty(hmUI.prop.COLOR, color)
      }
      set(terrain.title, texts.title, c.v)
      set(terrain.pressure, texts.pressure, c.v)
      set(terrain.climb, texts.climbLine, c.v)
      set(terrain.max, texts.maxLine, c.mid)
      set(terrain.light, texts.light, c.v)
      set(terrain.turn, texts.turn, c.v)
      set(terrain.sub, texts.sub, c.mid)
      terrain.dayLabels.forEach((w, i) => set(w, texts.days[i] ? texts.days[i].label : '', c.mid))
      terrain.dayTemps.forEach((w, i) => set(w, texts.days[i] ? texts.days[i].temps : '', c.v))
      const warning = terrainWarning(forecast, local, civil)
      set(terrain.stale, warning ? '' : texts.stale, c.hi)
      set(terrain.warn, warning ? warning.text : '', 0x000000)
      set(terrain.humLabel, tx().humidity, c.mid)
      if (warning) {
        const w = Math.min(390, textWidth(warning.text, 25) + 36)
        terrain.warnPill.setProperty(hmUI.prop.MORE, { x: Math.round(227 - w / 2), y: 338, w, h: 32, radius: 16, color: c.hi })
      }
      terrain.all.forEach((w) => show(w, true))
      show(terrain.warnPill, warning !== null)
      show(terrain.warn, warning !== null)
      const humidity = warning === null && !texts.stale && terrain.hum !== null
      show(terrain.humLabel, humidity)
      if (terrain.hum !== null) show(terrain.hum, humidity)
      pageLight(true)
    }

    function closeTerrain() {
      if (terrain !== null) terrain.all.forEach((w) => show(w, false))
      pageLight(false)
    }

    /** Screen kept on while TEREN, NIEBO or BAZA is open (at most PAGE_ON_S), the system timeout again after it closes. */
    function pageLight(on) {
      if (on && saving()) return // low battery: TEREN and NIEBO go dark like the face
      if (on === pageLit) return
      pageLit = on
      try {
        if (on) hmSetting.setBrightScreen(PAGE_ON_S)
        else hmSetting.setBrightScreenCancel()
      } catch (e) {
        console.log(`[trail] screen timeout not available: ${e}`)
      }
    }

    function closePages() {
      closeTerrain()
      closeSky()
      closeBase()
      closeWorld()
    }

    // --- NIEBO page: where the sun is and sets, solar noon, the moon and the night, full darkness ---------------
    const DIAL = { x: 165, y: 52, r: 62 } // n_dial.png, 124 x 124
    const MOON_ICON_W = 24 // t_moon.png

    function buildSky() {
      const { p, all, text, image, back } = page(closeSky)
      const t = {
        p,
        all,
        // 1.15.0: texts up to 3 px bigger (moon 1, full darkness 2; the title already reaches the round edge)
        title: text(77, 10, 300, 29),
        dial: image(DIAL.x, DIAL.y, 'n_dial.png'),
        // legend under the dial: the sun symbol + its azimuth, the ring + the sunset (sunrise) azimuth
        sunKey: image(9, 183, 'n_sun.png'),
        sunLine: text(36, 172, 205, 33, hmUI.align.LEFT),
        pointKey: image(243, 187, 'n_set.png'),
        pointLine: text(262, 172, 185, 33, hmUI.align.LEFT),
        shadow: text(17, 207, 420, 31),
        height: text(7, 241, 440, 30),
        noon: text(22, 274, 410, 31),
        moonIcon: image(34, 318, 't_moon.png'),
        moon: text(62, 308, 372, 31, hmUI.align.LEFT),
        star: image(DIAL.x + DIAL.r - 9, DIAL.y + 30, 'n_star.png'),
        // since 1.12.0 full darkness (nautical twilight) here; the climb of the day moved to TEREN
        full: text(27, 343, 400, 29)
      }
      // since 1.19.0: the globe right of the dial opens the world time; its tap zone is larger than the picture
      image(337, 86, 'b_world.png')
      all.push(hmUI.createWidget(hmUI.widget.BUTTON, {
        x: 312, y: 62, w: 108, h: 106, text: '', normal_src: 'empty.png', press_src: 'empty.png', click_func: openWorld, show_level: NORMAL
      }))
      back()
      t.dots = []
      return t // a tap anywhere else closes the page
    }

    function openSky() {
      closeTerrain()
      closeBase()
      if (sky !== null && sky.p !== (mode === 'nightFull' ? 'night/' : '')) {
        sky.all.forEach((w) => hmUI.deleteWidget(w))
        sky = null
      }
      if (sky === null) sky = buildSky()
      if (history === null) history = loadHistory()
      const { tz, d, sun, place, lat, civil, local } = sky0()
      const lon = place ? place.lon : null
      const midnight = time.utc - (local * 60 + time.second) * 1000 - (time.utc % 1000)
      let dark = null
      if (lon !== null) {
        const key = `${time.year}-${time.month}-${time.day}`
        if (!moonCache || moonCache.key !== key || Math.abs(moonCache.lat - lat) > 1 || Math.abs(moonCache.lon - lon) > 1) {
          moonCache = { key, lat, lon, dark: undefined }
        }
        if (civil && moonCache.dark === undefined) { // tonight: from civil dusk to tomorrow's civil dawn
          const dawn = toMin(civil.nextSunrise || civil.sunrise) + 1440
          const r = nightDarkness(midnight + toMin(civil.sunset) * 60000, midnight + dawn * 60000, lat, lon,
            moonIllumination(time.utc).fraction)
          moonCache.dark = r && r.at ? { kind: r.kind, at: fromMin(Math.round((r.at - midnight) / 60000) % 1440) } : r
        }
        dark = moonCache.dark || null
      }
      const pos = lon !== null ? sunAzimuth(time.utc, lat, lon) : null
      const riseSet = sunRiseSetAzimuth(lat, d)
      const afterSunset = sun ? local >= toMin(sun.sunset) || local < toMin(sun.sunrise) : false
      const texts = skyTexts({
        sun: pos,
        riseSet,
        afterSunset,
        noon: lon !== null ? solarNoon(lon, d, tz) : null,
        lat,
        moonFrac: moonIllumination(time.utc).fraction,
        dark,
        full: darkLine(sun ? nauticalTimes(sun, lat, d) : null, civil, local)
      })
      const c = diagColors()
      const set = (w, value, color) => {
        w.setProperty(hmUI.prop.TEXT, value)
        w.setProperty(hmUI.prop.COLOR, color)
      }
      set(sky.title, tx().skyTitle, c.v)
      set(sky.sunLine, texts.sunLine, c.v)
      set(sky.pointLine, texts.pointLine, c.v)
      set(sky.shadow, texts.shadowLine, c.mid)
      set(sky.noon, texts.noonLine, c.mid)
      set(sky.moon, texts.moonLine, c.v)
      // 1.13.0: the moon icon right before its text, the pair centred (the width estimated for the system font)
      const moonW = Math.min(372, textWidth(texts.moonLine, 31) * 0.95)
      const moonX = Math.round(227 - (MOON_ICON_W + 8 + moonW) / 2)
      sky.moonIcon.setProperty(hmUI.prop.MORE, { x: Math.max(20, moonX), y: 318, src: sky.p + 't_moon.png' })
      sky.moon.setProperty(hmUI.prop.MORE, { x: Math.max(20, moonX) + MOON_ICON_W + 8, y: 308, w: 400 - Math.max(0, moonX), h: 43, text: texts.moonLine, color: c.v })
      set(sky.height, texts.height, c.v)
      set(sky.full, texts.fullDark, c.v)
      // the two dots are created where they belong on every opening (simpler and surer than moving images)
      sky.dots.forEach((w) => {
        hmUI.deleteWidget(w)
        sky.all.splice(sky.all.indexOf(w), 1)
      })
      const dot = (az, size, src) => {
        const w = hmUI.createWidget(hmUI.widget.IMG, {
          x: Math.round(DIAL.x + DIAL.r + (DIAL.r - 4) * sinD(az) - size / 2),
          y: Math.round(DIAL.y + DIAL.r - (DIAL.r - 4) * cosD(az) - size / 2),
          src: sky.p + src,
          show_level: NORMAL
        })
        sky.all.push(w)
        return w
      }
      sky.dots = []
      if (riseSet) sky.dots.push(dot(afterSunset ? riseSet.rise : riseSet.set, 16, 'n_set.png'))
      if (pos) sky.dots.push(dot(pos.az, 24, 'n_sun.png'))
      sky.all.forEach((w) => show(w, true))
      show(sky.star, texts.polaris) // Polaris under the N only at night, in the northern hemisphere
      pageLight(true)
    }

    function closeSky() {
      if (sky !== null) sky.all.forEach((w) => show(w, false))
      pageLight(false)
    }

    // --- World time (1.19.0): a map with the chosen zone lit, the city, its time and the name of the zone -----------
    let world = null

    function buildWorld() {
      const { p, all, add, text, image, back } = page(closeWorld)
      const m = L.world
      image(m.x, m.y, 'map.png')
      const t = {
        p,
        all,
        open: false,
        lit: WORLD.boxes.map(([x, y], i) => image(x, y, `map_${i}.png`)),
        home: image(0, 0, 'm_home.png'),
        dot: image(0, 0, 'm_city.png'),
        atHome: text(97, 23, 260, 26),
        city: text(92, 224, 270, 34),
        time: text(112, 258, 230, 68),
        diff: text(97, 325, 260, 29),
        zone: text(64, 356, 326, 23)
      }
      const zone = (x, y, w, h, onTap) => add(hmUI.createWidget(hmUI.widget.BUTTON, {
        x, y, w, h, text: '', normal_src: 'empty.png', press_src: 'empty.png', click_func: onTap, show_level: NORMAL
      }))
      // a button does not say where it was tapped, so the map is covered with them, each for the nearest city
      WORLD.taps.forEach(([x, y, w, h, city]) => zone(x, y, w, h, () => pickCity(city)))
      image(24, 264, 'b_prev.png')
      image(362, 264, 'b_next.png')
      zone(4, 234, 108, 116, () => pickCity(nextZone(cityIndex(), -1, time.utc)))
      zone(342, 234, 108, 116, () => pickCity(nextZone(cityIndex(), 1, time.utc)))
      back()
      return t
    }

    /** The chosen city (kept in the history), at first London. */
    function cityIndex() {
      const i = WORLD.zones.findIndex((z) => z.id === history.city)
      return i >= 0 ? i : WORLD.zones.findIndex((z) => z.id === 'london')
    }

    function pickCity(index) {
      if (WORLD.zones[index].id !== history.city) {
        history.city = WORLD.zones[index].id
        saveHistory(history)
      }
      pageLit = false // still in use: the screen stays on for PAGE_ON_S from this tap
      pageLight(true)
      updateExtras() // the time on the main face under the page, and the page itself
    }

    /** Moves a 16 px mark to a place on the map. */
    function moveMark(w, src, lon, lat) {
      const px = L.world.w / 360
      w.setProperty(hmUI.prop.MORE, {
        x: Math.round(L.world.x + (lon + 180) * px - 8), y: Math.round(L.world.y + (L.world.lat0 - lat) * px - 8), src: world.p + src
      })
    }

    function updateWorld() {
      const z = WORLD.zones[cityIndex()]
      const texts = worldTexts(z, time.utc, homeOffset(time))
      const c = diagColors()
      const set = (w, value, color) => {
        w.setProperty(hmUI.prop.TEXT, value)
        w.setProperty(hmUI.prop.COLOR, color)
      }
      set(world.atHome, texts.home, c.v)
      set(world.city, texts.city, c.v)
      set(world.time, texts.time, mode === 'nightFull' ? c.hi : 0xffffff)
      set(world.diff, texts.diff, c.v)
      set(world.zone, texts.zone, c.v)
      // lit: all land with the same time at this moment, so it changes by itself with summer time
      const off = zoneOffset(z, time.utc)
      const lit = new Set(WORLD.zones.filter((o) => zoneOffset(o, time.utc) === off).map((o) => o.map))
      world.lit.forEach((w, i) => show(w, lit.has(i)))
      moveMark(world.dot, 'm_city.png', z.lon, z.lat)
    }

    function openWorld() {
      closeSky()
      if (world !== null && world.p !== (mode === 'nightFull' ? 'night/' : '')) { // day <-> amber: rebuild
        world.all.forEach((w) => hmUI.deleteWidget(w))
        world = null
      }
      if (world === null) world = buildWorld()
      if (history === null) history = loadHistory()
      world.all.forEach((w) => show(w, true))
      world.open = true
      const { place, lat } = sky0() // home: the place worked out from the sun times, no GPS
      if (place) moveMark(world.home, 'm_home.png', place.lon, lat)
      show(world.home, place !== null)
      updateWorld()
      pageLight(true)
    }

    function closeWorld() {
      if (world !== null && world.open) {
        world.all.forEach((w) => show(w, false))
        world.open = false
      }
      pageLight(false)
    }

    // --- Flashlight: a white screen at full brightness, or (1.12.0, default at night) dim amber ------------
    // A watch face cannot open the system flashlight (it lives in the control centre, not as an app), so the
    // face draws its own: white, brightness 100, screen kept on for TORCH_S seconds. Brightness and auto
    // brightness are put back when it closes (tap, screen off or the next wake).
    let torch = null // { all, saved }

    function openTorch() {
      closePages()
      if (torch === null) {
        torch = { all: [], saved: null }
        torch.all.push(hmUI.createWidget(hmUI.widget.FILL_RECT, { x: 0, y: 0, w: 454, h: 454, color: 0xffffff, show_level: NORMAL }))
        torch.light = torch.all[0]
        torch.hint = hmUI.createWidget(hmUI.widget.TEXT, {
          x: 47, y: 300, w: 360, h: 40, text: '', text_size: 26, color: 0x5a5a5a,
          align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V, text_style: STATIC, show_level: NORMAL
        })
        torch.all.push(torch.hint)
        torch.all.push(hmUI.createWidget(hmUI.widget.BUTTON, {
          x: 0, y: 0, w: 454, h: 454, text: '', normal_src: 'empty.png', press_src: 'empty.png',
          click_func: closeTorch, show_level: NORMAL
        }))
        torch.sos = hmUI.createWidget(hmUI.widget.BUTTON, {
          x: 167, y: 296, w: 120, h: 48, text: '', normal_src: 'b_sos.png', press_src: 'b_sos.png',
          click_func: startSos, show_level: NORMAL
        })
        torch.all.push(torch.sos)
        // white <-> dim amber; each button shows what it switches to
        torch.toDim = hmUI.createWidget(hmUI.widget.BUTTON, {
          x: 167, y: 96, w: 120, h: 48, text: '', normal_src: langImg('b_dim.png'), press_src: langImg('b_dim.png'),
          click_func: () => torchLight(true), show_level: NORMAL
        })
        torch.toWhite = hmUI.createWidget(hmUI.widget.BUTTON, {
          x: 167, y: 96, w: 120, h: 48, text: '', normal_src: langImg('b_white.png'), press_src: langImg('b_white.png'),
          click_func: () => torchLight(false), show_level: NORMAL
        })
        torch.back = backButton(langImg('b_back_t.png'), closeTorch)
        torch.all.push(torch.toDim, torch.toWhite, torch.back)
      }
      torch.hint.setProperty(hmUI.prop.TEXT, '') // only SOS has a hint: there a tap anywhere stops it
      torch.all.forEach((w) => show(w, true))
      try {
        if (torch.saved === null) torch.saved = { bright: hmSetting.getBrightness(), auto: hmSetting.getScreenAutoBright() }
        hmSetting.setScreenAutoBright(false)
        hmSetting.setBrightScreen(TORCH_S)
      } catch (e) {
        console.log(`[trail] brightness not available: ${e}`)
      }
      torchLight(mode !== 'day') // after dusk dim amber first: a white flash would blind you for minutes
    }

    /** dim = amber at TORCH_DIM %, else white at 100 %. */
    function torchLight(dim) {
      if (torch === null) return
      torch.light.setProperty(hmUI.prop.COLOR, dim ? 0xff9800 : 0xffffff)
      show(torch.toDim, !dim)
      show(torch.toWhite, dim)
      try {
        hmSetting.setBrightness(dim ? TORCH_DIM : 100)
      } catch (e) {
        console.log(`[trail] brightness not available: ${e}`)
      }
    }

    /**
     * SOS: the screen flashes · · · — — — · · · (white = on) and repeats, until a tap or the screen goes off.
     * One unit is SOS_UNIT_MS; a dot is 1 unit, a dash 3, the gap inside a letter 1, between letters 3, and 7
     * before the signal repeats.
     */
    const SOS_PATTERN = [1, 1, 1, 1, 1, 3, 3, 1, 3, 1, 3, 3, 1, 1, 1, 1, 1, 7] // on, off, on, off, ... in units
    let sosTimer = null

    function startSos() {
      if (torch === null || sosTimer !== null) return
      show(torch.sos, false)
      show(torch.toDim, false)
      show(torch.toWhite, false)
      show(torch.back, false) // dark on a flashing screen: it would come and go
      torch.hint.setProperty(hmUI.prop.TEXT, tx().sosOff)
      try {
        hmSetting.setBrightness(100) // a signal: always white at full brightness
      } catch (e) {
        console.log(`[trail] brightness not available: ${e}`)
      }
      let step = 0
      let left = 0
      sosTimer = timer.createTimer(0, SOS_UNIT_MS, () => {
        if (left === 0) {
          torch.light.setProperty(hmUI.prop.COLOR, step % 2 === 0 ? 0xffffff : 0x000000)
          left = SOS_PATTERN[step]
          step = (step + 1) % SOS_PATTERN.length
        }
        left--
      })
    }

    function stopSos() {
      if (sosTimer === null) return
      timer.stopTimer(sosTimer)
      sosTimer = null
    }

    function closeTorch() {
      if (torch === null) return
      stopSos()
      torch.all.forEach((w) => show(w, false))
      if (torch.saved === null) return
      try {
        if (typeof torch.saved.bright === 'number') hmSetting.setBrightness(torch.saved.bright)
        hmSetting.setScreenAutoBright(!!torch.saved.auto)
        hmSetting.setBrightScreenCancel()
      } catch (e) {
        console.log(`[trail] cannot restore brightness: ${e}`)
      }
      torch.saved = null
    }


    /** Builds the amber face (and its tap zones) the first time it is needed. */
    function amberFace() {
      if (amber === null) {
        amber = buildFace('night/', ownSteps)
        amberZones = makeZones()
        addWorldZone(amber)
        if (diag !== null) { // keep the diagnostics screen on top: build it again next time
          diag.all.forEach((w) => hmUI.deleteWidget(w))
          diag = null
        }
        if (torch !== null) { // and the flashlight
          closeTorch()
          torch.all.forEach((w) => hmUI.deleteWidget(w))
          torch = null
        }
        if (terrain !== null) { // the same for the TEREN page
          terrain.all.forEach((w) => hmUI.deleteWidget(w))
          terrain = null
        }
        if (sky !== null) { // and NIEBO
          sky.all.forEach((w) => hmUI.deleteWidget(w))
          sky = null
        }
        if (world !== null) { // and the world time
          world.all.forEach((w) => hmUI.deleteWidget(w))
          world = null
        }
        if (basePage !== null) { // and BAZA
          basePage.all.forEach((w) => hmUI.deleteWidget(w))
          basePage = null
        }
        faces.push(amber)
        shown = null // the new widgets start visible: set every visibility again
        updateDate()
      }
      return amber
    }

    function setMode(next) {
      closeDiagnostics()
      closePages()
      closeTorch()
      mode = next
      if (mode === 'nightFull') amberFace()
      if (shown !== mode) { // a wake in the same mode skips every visibility update
        day.all.forEach((w) => show(w, mode === 'day'))
        if (amber) amber.all.forEach((w) => show(w, mode === 'nightFull'))
        night.forEach((w) => show(w, mode === 'night'))
        zones.forEach((w) => show(w, mode === 'day'))
        amberZones.forEach((w) => show(w, mode === 'nightFull'))
        faces.forEach((f) => { f.row = null; f.steps.shown = null }) // everything was just shown: updateExtras sorts the date rows again
        shown = mode
      }
      updateNightBase()
      faces.forEach((f) => show(f.version, VERSION_SHOW_S > 0 && f === active() && mode !== 'night'))
      stopSeconds()
      if (mode !== 'night') {
        updateExtras()
        startSeconds()
      }
    }

    /**
     * True once, when Trail Pozycja was opened from the face in the last BACK_MIN minutes: COFNIJ there leads to the full
     * face, also when a wake would show only the clock. The app cannot tell the face how it was closed (screen off
     * counts too), and the face may have been started again meanwhile, so the time is in the saved history.
     */
    function backFromPosition() {
      if (typeof history.open !== 'number') return false
      const passed = Math.floor(time.utc / 60000) - history.open
      delete history.open
      saveHistory(history)
      return passed >= 0 && passed <= BACK_MIN
    }

    const onWake = () => {
      updateDate()
      if (history === null) history = loadHistory()
      const sunTimes = weather ? readSun(weather) : null
      const civil = sunTimes ? civilTimes(sunTimes, latitudeFor(sunTimes), j2000(time.utc)) : null
      const screen = screenFor(time.hour, time.hour * 60 + time.minute, civil)
      setMode(backFromPosition() && screen === 'night' ? 'nightFull' : screen)
    }

    try {
      time.addEventListener(time.event.DAYCHANGE, updateDate)
    } catch (e) {
      console.log(`[trail] DAYCHANGE not available: ${e}`)
    }

    hmUI.createWidget(hmUI.widget.WIDGET_DELEGATE, {
      resume_call: onWake,
      pause_call: () => { stopSeconds(); closeTorch() }
    })

    onWake()
    this._trail = { reveal, stopSeconds, mode: () => mode, diagnostics: () => diag }
  },

  onInit() {},

  build() {
    this.init_view()
  },

  onDestroy() {
    if (this._trail) this._trail.stopSeconds()
  }
})
