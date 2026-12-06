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

/** Night mode: between these hours a wake-up shows only time and date, in amber. */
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

/** Storm warning: vibrate once (four short pulses) when the face shows a new fast pressure fall. */
const STORM_VIBRATE = true

/** Seconds ring: runs for this many seconds after the screen turns on, then hides (0 = always runs). */
const SECONDS_RUN_S = 10

/** Version mark (e.g. "v1.7.6" right of the S): shown for this many seconds after a wake, then hidden (0 = never).
 *  10 = as long as the seconds ring, so it costs no extra timer. */
const VERSION_SHOW_S = 10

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
  [66, 178, 152, 84, APPS.alarm], // hours
  [236, 178, 152, 84, APPS.timer], // minutes
  [79, 76, 146, 52, APPS.pressure], // air pressure
  [229, 76, 146, 52, APPS.weather], // weather + temperature
  [116, 30, 222, 46, APPS.battery], // battery
  [54, 128, 346, 50, APPS.weather], // UV + humidity + sun countdown: the whole row
  [26, 262, 124, 48, APPS.sun], // sunrise
  [304, 262, 124, 48, APPS.sun], // sunset
  [150, 262, 154, 48, APPS.calendar], // date
  [62, 310, 226, 54, APPS.activity], // steps: the pill left of the compass icon (large: easy to hit with gloves)
  [288, 310, 104, 54, APPS.compass], // compass icon at the right end of the steps pill: the watch's Compass app
  [84, 366, 141, 62, APPS.heart], // heart rate
  [229, 366, 141, 62, APPS.pressure], // altitude
  [14, 178, 52, 84, 'diagnostics'] // moon phase: the hidden diagnostics screen (raw sensor data)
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
 * or until sunrise (at night), or null without weather data.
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

/**
 * Text lines of the diagnostics screen: what the sensors really return, so the pressure trend,
 * the sun times and the battery estimate can be checked on the watch.
 */
function diagLines({ raw, alt, hpa, old, sun, pct, days, readings, hours, version }) {
  const num = (v) => (typeof v === 'number' ? `${v}` : 'brak')
  return [
    'DIAGNOSTYKA',
    hpa === null ? 'Ciśnienie: brak danych' : `Ciśnienie ${hpa.toFixed(1)} hPa`,
    `czujnik ${num(raw)} · wys. ${typeof alt === 'number' ? `${Math.round(alt)} m` : 'brak'}`,
    old === null || hpa === null
      ? '3 h temu: za mało danych'
      : `3 h temu ${old.toFixed(1)}, zmiana ${(hpa - old).toFixed(1)}`,
    'Słońce z pogody',
    sun ? `wsch. ${hhmm(sun.sunrise)}  zach. ${hhmm(sun.sunset)}` : 'brak danych pogody',
    sun && sun.nextSunrise ? `jutro wsch. ${hhmm(sun.nextSunrise)}` : 'jutro: brak danych',
    typeof pct === 'number' ? `Bateria ${pct}%${days !== null ? `  ~${days} dni` : ''}` : 'Bateria: brak danych',
    `${readings} odczytów z ${hours} h`,
    `${version} · dotknij, aby zamknąć`
  ]
}

function readPressure(baro) {
  if (!baro) return null
  let v = baro.airPressure
  if (v === undefined && typeof baro.getAirPressure === 'function') v = baro.getAirPressure()
  if (typeof v !== 'number' || !(v > 0)) return null
  return v > 2000 ? v / 100 : v // some firmwares report Pa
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

function isNight(hour) {
  return NIGHT_START_HOUR > NIGHT_END_HOUR
    ? hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR
    : hour >= NIGHT_START_HOUR && hour < NIGHT_END_HOUR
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
 */
function buildFace(p) {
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
  add(numberWidget(p, L.battery.text_x, L.battery, 'b', hmUI.data_type.BATTERY, { unit: 'b_pct.png', w: 100 }))
  const batteryTilde = img(L.battery.days_x, topOf(L.battery, 'bd'), 'bd_tilde.png')
  const batteryDays = textWidget(L.battery.days_x + IMG.bd.tilde_w, L.battery, 'bd', 110, { dot: 'bd_unit.png' })

  // --- pressure (gauge icon until there are 3 hours of readings, then the trend arrow) | weather
  const trendIcon = img(L.trend.center[0] - 15, L.trend.center[1] - 15, 'baro.png')
  add(numberWidget(p, L.pressure.x, L.pressure, 'p', dataType('ALTIMETER'), { unit: 'p_unit.png', w: 104 }))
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
    unit: 't_unit.png', negative: 't_minus.png', invalid: 't_invalid.png', w: 84
  }))

  // --- UV, humidity, time to dusk or (at night) to sunrise ("2h15" is the text "2.15" with the "." drawn as "h")
  add(numberWidget(p, L.uv.x, L.uv, 's', dataType('UVI'), { invalid: 's_invalid.png', w: 50 }))
  add(numberWidget(p, L.humidity.x, L.humidity, 's', dataType('HUMIDITY'), { unit: 's_pct.png', invalid: 's_invalid.png', w: 115 }))
  const duskIcon = img(L.dusk.icon[0] - 11, L.dusk.icon[1] - 11, 'dusk.png')
  const duskText = textWidget(L.dusk.x, L.dusk, 'k', 105, { dot: 'k_h.png' })

  // --- sunrise (left of the hours) and sunset (right of the minutes) ---------------
  add(numberWidget(p, L.sunrise.x, L.sunrise, 'r', dataType('SUN_RISE'), { dot: 'r_colon.png', invalid: 'r_invalid.png', w: 112 }))
  add(numberWidget(p, L.sunset.x, L.sunset, 'r', dataType('SUN_SET'), { dot: 'r_colon.png', invalid: 'r_invalid.png', w: 112 }))

  // --- moon phase (left), alarm indicator + next alarm (right) ---------------------
  const moonType = dataType('MOON')
  if (moonType !== null) {
    add(hmUI.createWidget(hmUI.widget.IMG_LEVEL, {
      x: L.moon.center[0] - 11,
      y: L.moon.center[1] - 11,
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

  // --- date "05/12/26": two short texts ("05.12." and "26") meeting at split_x,
  // because one long text was cut off on the watch. The "." is drawn as a slash.
  const d = L.date
  const date = [
    textWidget(d.split_x - 120, d, 'dt', 120, { dot: 'dt_slash.png', align: hmUI.align.RIGHT, h_space: d.h_space }),
    textWidget(d.split_x, d, 'dt', 120, { dot: 'dt_slash.png', h_space: d.h_space })
  ]

  // --- steps, heart rate | altitude --------------------------------------
  add(numberWidget(p, L.steps.x, L.steps, 'st', hmUI.data_type.STEP, { w: 120 }))
  add(numberWidget(p, L.heart.x, L.heart, 'hb', dataType('HEART'), { invalid: 'hb_invalid.png', w: 88 }))
  add(numberWidget(p, L.altitude.x, L.altitude, 'd', dataType('ALTITUDE'), {
    negative: 'd_minus.png', invalid: 'd_invalid.png', w: 92
  }))

  // --- current second: the tick under the second grows 25% and lights up ------------
  const secMark = img(LAYOUT.seconds[0][0], LAYOUT.seconds[0][1], 'sec_0.png')

  // --- version mark right of the S, only for a moment after a wake --------------------
  const v = L.version
  const version = img(v.x, v.baseline - IMG.version.ascent, 'version.png')

  return { p, all, batteryTilde, batteryDays, trendIcon, duskIcon, duskText, date, secMark, version }
}

// ---------------------------------------------------------------------------
// Watch face
// ---------------------------------------------------------------------------

WatchFace({
  init_view() {
    // Three screens: the normal face (day), a minimal amber screen (night, after waking)
    // and the full face in amber (night, after a tap). The amber face is built only on the first
    // night tap (see amberFace()), so a normal start creates 45 widgets instead of 72.
    const day = buildFace('')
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
    const nightDateText = (x, align) => add(night, hmUI.createWidget(hmUI.widget.TEXT_IMG, {
      x,
      y: topOf(d, 'dtn'),
      w: 120,
      h: IMG.dtn.cell_h + 4,
      font_array: digits('dtn'),
      dot_image: 'dtn_slash.png',
      h_space: d.h_space,
      align_h: align,
      text: '',
      show_level: NORMAL
    }))
    const nightDate = [nightDateText(d.split_x - 120, hmUI.align.RIGHT), nightDateText(d.split_x, hmUI.align.LEFT)]

    // --- tap zones ----------------------------------------------------------------------
    // Each face gets its own set, created right after it, so the buttons are always on top of its images.
    const makeZones = () => ZONES.map(([x, y, w, h, url]) => hmUI.createWidget(hmUI.widget.BUTTON, {
      x, y, w, h,
      text: '',
      normal_src: 'empty.png',
      press_src: 'empty.png',
      click_func: () => (url === 'diagnostics' ? openDiagnostics() : openApp(url)),
      show_level: NORMAL
    }))
    zones.push(...makeZones())

    // --- night screen: one tap anywhere shows the full face, in amber------------------
    const reveal = add(night, hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 0, y: 0, w: 454, h: 454,
      text: '',
      normal_src: 'empty.png',
      press_src: 'empty.png',
      click_func: () => setMode('nightFull'),
      show_level: NORMAL
    }))

    // --- behaviour ------------------------------------------------------------------
    const time = hmSensor.createSensor(hmSensor.id.TIME)
    const battery = createSensor('BATTERY')
    const baro = createSensor('BARO')
    const weather = createSensor('WEATHER')
    let secTimer = null
    let minuteTimer = null
    let ticks = 0
    let vibrate = null
    let history = null // saved readings, read from flash once and written only when they change
    let mode = 'day' // 'day' | 'night' (minimal) | 'nightFull' (full face in amber)
    let shown = null // the mode whose widgets are currently visible
    const active = () => (mode === 'nightFull' ? amber : day)

    const show = (w, visible) => w.setProperty(hmUI.prop.VISIBLE, visible)

    const updateDate = () => {
      const pairs = [...faces.map((f) => f.date), nightDate]
      for (const [dayMonth, year] of pairs) {
        dayMonth.setProperty(hmUI.prop.TEXT, `${pad2(time.day)}.${pad2(time.month)}.`)
        year.setProperty(hmUI.prop.TEXT, pad2(time.year % 100))
      }
    }

    /** Time to dusk or sunrise, pressure trend and battery days. Runs on wake and every minute. */
    const updateExtras = () => {
      if (mode === 'night') return
      const f = active()
      const now = Math.floor(time.utc / 60000)
      if (history === null) history = loadHistory()
      let changed = false

      const sun = sunCountdown(weather && readSun(weather), time.hour, time.minute)
      if (sun !== null) {
        f.duskIcon.setProperty(hmUI.prop.SRC, f.p + (sun.kind === 'dusk' ? 'dusk.png' : 'dawn.png'))
        f.duskText.setProperty(hmUI.prop.TEXT, `${Math.floor(sun.minutes / 60)}.${pad2(sun.minutes % 60)}`)
      }
      show(f.duskIcon, sun !== null)
      show(f.duskText, sun !== null)

      const hpa = readPressure(baro)
      if (hpa !== null) {
        changed = addReading(history.p, now, Math.round(hpa * 10) / 10, (TREND_HOURS + 2) * 60) || changed
        const trend = pressureTrend(history.p, now, hpa)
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
      ticks = 0
      showSecond()
      const delay = 1000 - (time.utc % 1000)
      secTimer = timer.createTimer(delay, 1000, showSecond, {})
    }

    const stopSeconds = stopTimers

    // --- diagnostics: raw sensor data on a black screen, built on the first tap of the moon --
    let diag = null
    const DIAG_TOP = 52
    const DIAG_ROWS = [[26, 'hi'], [24, 'v'], [20, 'lo'], [24, 'v'], [20, 'mid'], [24, 'v'], [24, 'v'], [24, 'v'], [20, 'lo'], [18, 'lo']]
    const diagColors = () => (mode === 'nightFull'
      ? { hi: 0xffb000, v: 0xff9800, mid: 0xff9800, lo: 0xa86400 }
      : { hi: 0xe8ff6a, v: 0xe9dcc0, mid: 0x8fb37a, lo: 0x8d8676 })

    function openDiagnostics() {
      if (diag === null) {
        diag = { all: [], rows: [] }
        diag.all.push(hmUI.createWidget(hmUI.widget.FILL_RECT, { x: 0, y: 0, w: 454, h: 454, color: 0x000000, show_level: NORMAL }))
        let y = DIAG_TOP
        for (const [size] of DIAG_ROWS) {
          const row = hmUI.createWidget(hmUI.widget.TEXT, {
            x: 30, y, w: 394, h: size + 12, text: '', text_size: size, color: 0xe9dcc0,
            align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V, show_level: NORMAL
          })
          diag.rows.push(row)
          diag.all.push(row)
          y += size + 14
        }
        diag.all.push(hmUI.createWidget(hmUI.widget.BUTTON, {
          x: 0, y: 0, w: 454, h: 454, text: '', normal_src: 'empty.png', press_src: 'empty.png',
          click_func: closeDiagnostics, show_level: NORMAL
        }))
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

    /** Builds the amber face (and its tap zones) the first time it is needed. */
    function amberFace() {
      if (amber === null) {
        amber = buildFace('night/')
        amberZones = makeZones()
        if (diag !== null) { // keep the diagnostics screen on top: build it again next time
          diag.all.forEach((w) => hmUI.deleteWidget(w))
          diag = null
        }
        faces.push(amber)
        shown = null // the new widgets start visible: set every visibility again
        updateDate()
      }
      return amber
    }

    function setMode(next) {
      closeDiagnostics()
      mode = next
      if (mode === 'nightFull') amberFace()
      if (shown !== mode) { // a wake in the same mode skips every visibility update
        day.all.forEach((w) => show(w, mode === 'day'))
        if (amber) amber.all.forEach((w) => show(w, mode === 'nightFull'))
        night.forEach((w) => show(w, mode === 'night'))
        zones.forEach((w) => show(w, mode === 'day'))
        amberZones.forEach((w) => show(w, mode === 'nightFull'))
        shown = mode
      }
      faces.forEach((f) => show(f.version, VERSION_SHOW_S > 0 && f === active() && mode !== 'night'))
      stopSeconds()
      if (mode !== 'night') {
        updateExtras()
        startSeconds()
      }
    }

    const onWake = () => {
      updateDate()
      setMode(isNight(time.hour) ? 'night' : 'day')
    }

    try {
      time.addEventListener(time.event.DAYCHANGE, updateDate)
    } catch (e) {
      console.log(`[trail] DAYCHANGE not available: ${e}`)
    }

    hmUI.createWidget(hmUI.widget.WIDGET_DELEGATE, {
      resume_call: onWake,
      pause_call: stopSeconds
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
