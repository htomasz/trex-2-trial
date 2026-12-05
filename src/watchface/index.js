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

/** Night mode: between these hours a wake-up shows only time and date, in red. */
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
  heart: 'heart_app_Screen',
  sun: 'TideScreen',
  calendar: 'ScheduleCalScreen'
}

/** Tap zones: [x, y, w, h, app]. Kept in sync with docs/images/zones.png. */
const ZONES = [
  [66, 166, 152, 98, APPS.alarm], // hours
  [236, 166, 152, 98, APPS.timer], // minutes
  [102, 76, 123, 52, APPS.pressure], // air pressure
  [229, 76, 123, 52, APPS.weather], // weather + temperature
  [166, 30, 122, 44, APPS.battery], // battery
  [110, 134, 234, 34, APPS.weather], // UV + humidity
  [30, 266, 106, 40, APPS.sun], // sunrise
  [322, 266, 106, 40, APPS.sun], // sunset
  [138, 266, 182, 40, APPS.calendar], // date
  [62, 306, 163, 58, APPS.activity], // steps (large zones: easy to hit with gloves)
  [229, 306, 163, 58, APPS.activity], // distance
  [84, 366, 141, 62, APPS.heart], // heart rate
  [229, 366, 141, 62, APPS.pressure] // altitude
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

/** Adds [minute, value] at most every 10 minutes and drops readings older than keepMinutes. */
function addReading(list, now, value, keepMinutes) {
  const last = list[list.length - 1]
  if (!last || now - last[0] >= 10) list.push([now, value])
  while (list.length && now - list[0][0] > keepMinutes) list.shift()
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

/** Minutes until sunset, or null after sunset / without weather data. */
function minutesToDusk(sunset, hour, minute) {
  if (!sunset) return null
  const left = sunset.hour * 60 + sunset.minute - (hour * 60 + minute)
  return left > 0 ? left : null
}

function readPressure(baro) {
  if (!baro) return null
  let v = baro.airPressure
  if (v === undefined && typeof baro.getAirPressure === 'function') v = baro.getAirPressure()
  if (typeof v !== 'number' || !(v > 0)) return null
  return v > 2000 ? v / 100 : v // some firmwares report Pa
}

function readSunset(weather) {
  try {
    const today = weather.getForecastWeather().tideData.data[0]
    return today && today.sunset ? today.sunset : null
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

/** Number shown with a digit set, with optional unit / sign / invalid images. */
function numberWidget(x, block, set, type, extra = {}) {
  if (type === null) return null
  const opts = {
    x,
    y: topOf(block, set),
    w: extra.w || 110,
    h: IMG[set].cell_h + 8,
    font_array: digits(set),
    h_space: extra.h_space || 0,
    align_h: extra.align_h || hmUI.align.LEFT,
    type,
    show_level: NORMAL
  }
  if (extra.unit) Object.assign(opts, { unit_en: extra.unit, unit_sc: extra.unit, unit_tc: extra.unit })
  if (extra.negative) opts.negative_image = extra.negative
  if (extra.invalid) opts.invalid_image = extra.invalid
  if (extra.dot) opts.dot_image = extra.dot
  return hmUI.createWidget(hmUI.widget.TEXT_IMG, opts)
}

// ---------------------------------------------------------------------------
// Watch face
// ---------------------------------------------------------------------------

WatchFace({
  init_view() {
    const full = [] // hidden in night mode
    const night = [] // shown only in night mode
    const add = (list, w) => {
      if (w) list.push(w)
      return w
    }

    // --- backgrounds --------------------------------------------------------
    add(night, hmUI.createWidget(hmUI.widget.IMG, { x: 0, y: 0, src: 'bg_night.png', show_level: NORMAL }))
    add(full, hmUI.createWidget(hmUI.widget.IMG, { x: 0, y: 0, src: 'bg.png', show_level: NORMAL }))

    // --- time -----------------------------------------------------------------
    const t = L.time
    const timeWidget = (h, m) =>
      hmUI.createWidget(hmUI.widget.IMG_TIME, {
        hour_zero: 1,
        hour_startX: t.hours_right - 2 * IMG[h].tab_w,
        hour_startY: topOf(t, h),
        hour_array: digits(h),
        hour_space: 0,
        minute_zero: 1,
        minute_startX: t.minutes_left,
        minute_startY: topOf(t, m),
        minute_array: digits(m),
        minute_space: 0,
        minute_follow: 0,
        show_level: NORMAL
      })
    add(full, timeWidget('th', 'tm'))
    add(night, timeWidget('nh', 'nm'))

    // --- battery ----------------------------------------------------------------
    add(full, hmUI.createWidget(hmUI.widget.IMG_LEVEL, {
      x: L.battery.icon[0],
      y: L.battery.icon[1],
      image_array: range(6, (i) => `bat_${i}.png`),
      image_length: 6,
      type: hmUI.data_type.BATTERY,
      show_level: NORMAL
    }))
    add(full, numberWidget(L.battery.text_x, L.battery, 'b', hmUI.data_type.BATTERY, { unit: 'b_pct.png', w: 60 }))
    // "~9 dni": a "~" image, then the text "9." with the "." drawn as " dni"
    const batteryTilde = hmUI.createWidget(hmUI.widget.IMG, {
      x: L.battery.days_x, y: topOf(L.battery, 'bd'), src: 'bd_tilde.png', show_level: NORMAL
    })
    const batteryDaysText = hmUI.createWidget(hmUI.widget.TEXT_IMG, {
      x: L.battery.days_x + IMG.bd.tilde_w,
      y: topOf(L.battery, 'bd'),
      w: 90,
      h: IMG.bd.cell_h + 8,
      font_array: digits('bd'),
      dot_image: 'bd_unit.png',
      h_space: 0,
      align_h: hmUI.align.LEFT,
      text: '',
      show_level: NORMAL
    })

    // --- pressure | weather -------------------------------------------------------
    // gauge icon until the face has 3 hours of readings, then the trend arrow
    const tr = L.trend
    const trendIcon = add(full, hmUI.createWidget(hmUI.widget.IMG, {
      x: tr.center[0] - 15, y: tr.center[1] - 15, src: 'baro.png', show_level: NORMAL
    }))
    add(full, numberWidget(L.pressure.x, L.pressure, 'p', dataType('ALTIMETER'), { unit: 'p_unit.png', w: 76 }))
    const wi = L.weather_icon
    add(full, hmUI.createWidget(hmUI.widget.IMG_LEVEL, {
      x: wi.center[0] - wi.w / 2,
      y: wi.center[1] - wi.h / 2,
      image_array: range(29, (i) => `w_${i}.png`),
      image_length: 29,
      type: hmUI.data_type.WEATHER_CURRENT,
      show_level: NORMAL
    }))
    add(full, numberWidget(L.temp.x, L.temp, 't', hmUI.data_type.WEATHER_CURRENT, {
      unit: 't_unit.png', negative: 't_minus.png', invalid: 't_invalid.png', w: 66
    }))

    // --- UV + humidity row -------------------------------------------------------
    add(full, numberWidget(L.uv.x, L.uv, 's', dataType('UVI'), { invalid: 's_invalid.png', w: 40 }))
    add(full, numberWidget(L.humidity.x, L.humidity, 's', dataType('HUMIDITY'), { unit: 's_pct.png', invalid: 's_invalid.png', w: 70 }))
    // time to dusk "2h15": the text "2.15" with the "." drawn as "h"
    const k = L.dusk
    const duskIcon = hmUI.createWidget(hmUI.widget.IMG, {
      x: k.icon[0] - 11, y: k.icon[1] - 11, src: 'dusk.png', show_level: NORMAL
    })
    const duskText = hmUI.createWidget(hmUI.widget.TEXT_IMG, {
      x: k.x,
      y: topOf(k, 'k'),
      w: 90,
      h: IMG.k.cell_h + 8,
      font_array: digits('k'),
      dot_image: 'k_h.png',
      h_space: 0,
      align_h: hmUI.align.LEFT,
      text: '',
      show_level: NORMAL
    })

    // --- sunrise (left of the hours) and sunset (right of the minutes) -------------
    add(full, numberWidget(L.sunrise.x, L.sunrise, 'r', dataType('SUN_RISE'), { dot: 'r_colon.png', invalid: 'r_invalid.png', w: 100 }))
    add(full, numberWidget(L.sunset.x, L.sunset, 'r', dataType('SUN_SET'), { dot: 'r_colon.png', invalid: 'r_invalid.png', w: 100 }))

    // --- moon phase (left) and alarm indicator + next alarm time (right) ---------
    const moonType = dataType('MOON')
    if (moonType !== null) {
      add(full, hmUI.createWidget(hmUI.widget.IMG_LEVEL, {
        x: L.moon.center[0] - 11,
        y: L.moon.center[1] - 11,
        image_array: range(30, (i) => `moon_${i}.png`),
        image_length: 30,
        type: moonType,
        show_level: NORMAL
      }))
    }
    add(full, hmUI.createWidget(hmUI.widget.IMG_STATUS, {
      x: L.alarm_icon.center[0] - 13,
      y: L.alarm_icon.center[1] - 13,
      src: 'alarm_on.png',
      type: hmUI.system_status.CLOCK,
      show_level: NORMAL
    }))
    // Next alarm in two lines. The watch gives it as one text ("7:30"), so both
    // lines show that text with a very wide transparent colon: the hour line is
    // left-aligned and its minutes land far right, off the screen; the minute
    // line is right-aligned and its hour lands far left, off the screen.
    const al = L.alarm_time
    const alarmType = dataType('ALARM_CLOCK')
    const alarmLine = (baseline, x, w, align) => numberWidget(x, { baseline }, 'a', alarmType, {
      dot: 'a_gap.png', invalid: 'a_invalid.png', w, align_h: align
    })
    const reach = 2 * IMG.alarm_gap
    add(full, alarmLine(al.hour_baseline, al.left_x, reach, hmUI.align.LEFT))
    add(full, alarmLine(al.minute_baseline, al.right_x - reach, reach, hmUI.align.RIGHT))

    // --- date "05/12/26" (DD/MM/YY), by day and (in red) by night ---------------------
    // Two short texts ("05.12." and "26") that meet at split_x, because one long text
    // was cut off on the watch. The "." is drawn as a slash.
    const d = L.date
    const dateText = (set, x, w, align) => hmUI.createWidget(hmUI.widget.TEXT_IMG, {
      x,
      y: topOf(d, set),
      w,
      h: IMG[set].cell_h + 4,
      font_array: digits(set),
      dot_image: `${set}_slash.png`,
      h_space: d.h_space,
      align_h: align,
      text: '',
      show_level: NORMAL
    })
    const dates = ['dt', 'dtn'].map((set) => {
      const list = set === 'dt' ? full : night
      return [
        add(list, dateText(set, d.split_x - 120, 120, hmUI.align.RIGHT)),
        add(list, dateText(set, d.split_x, 120, hmUI.align.LEFT))
      ]
    })

    // --- steps | distance, heart rate | altitude ------------------------------------
    add(full, numberWidget(L.steps.x, L.steps, 'd', hmUI.data_type.STEP, { w: 76 }))
    add(full, numberWidget(L.distance.x, L.distance, 'd', dataType('DISTANCE'), { dot: 'd_comma.png', unit: 'd_km.png', w: 76 }))
    add(full, numberWidget(L.heart.x, L.heart, 'd', dataType('HEART'), { unit: 'd_bpm.png', invalid: 'd_invalid.png', w: 62 }))
    add(full, numberWidget(L.altitude.x, L.altitude, 'd', dataType('ALTITUDE'), {
      unit: 'd_m.png', negative: 'd_minus.png', invalid: 'd_invalid.png', w: 74
    }))

    // --- current second: the tick under the second grows 25% and turns orange ---
    const secPos = LAYOUT.seconds
    const secMark = add(full, hmUI.createWidget(hmUI.widget.IMG, {
      x: secPos[0][0], y: secPos[0][1], src: 'sec_0.png', show_level: NORMAL
    }))

    // --- tap zones ----------------------------------------------------------------
    ZONES.forEach(([x, y, w, h, url]) => {
      add(full, hmUI.createWidget(hmUI.widget.BUTTON, {
        x, y, w, h,
        text: '',
        normal_src: 'empty.png',
        press_src: 'empty.png',
        click_func: () => openApp(url),
        show_level: NORMAL
      }))
    })

    // --- night mode: one tap anywhere reveals the full face --------------------------
    const reveal = add(night, hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 0, y: 0, w: 454, h: 454,
      text: '',
      normal_src: 'empty.png',
      press_src: 'empty.png',
      click_func: () => setMode(false),
      show_level: NORMAL
    }))

    // --- behaviour ------------------------------------------------------------------
    const time = hmSensor.createSensor(hmSensor.id.TIME)
    const battery = createSensor('BATTERY')
    const baro = createSensor('BARO')
    const weather = createSensor('WEATHER')
    let secTimer = null
    let nightMode = false

    const updateDate = () => {
      for (const [dayMonth, year] of dates) {
        dayMonth.setProperty(hmUI.prop.TEXT, `${pad2(time.day)}.${pad2(time.month)}.`)
        year.setProperty(hmUI.prop.TEXT, pad2(time.year % 100))
      }
    }

    const show = (w, visible) => w.setProperty(hmUI.prop.VISIBLE, visible)

    /** Time to dusk, pressure trend and battery days. Runs on wake and every minute. */
    const updateExtras = () => {
      const now = Math.floor(time.utc / 60000)
      const history = loadHistory()

      const dusk = minutesToDusk(weather && readSunset(weather), time.hour, time.minute)
      if (dusk !== null) duskText.setProperty(hmUI.prop.TEXT, `${Math.floor(dusk / 60)}.${pad2(dusk % 60)}`)
      show(duskIcon, dusk !== null && !nightMode)
      show(duskText, dusk !== null && !nightMode)

      const hpa = readPressure(baro)
      if (hpa !== null) {
        addReading(history.p, now, Math.round(hpa * 10) / 10, (TREND_HOURS + 2) * 60)
        const trend = pressureTrend(history.p, now, hpa)
        trendIcon.setProperty(hmUI.prop.SRC, trend ? `trend_${trend}.png` : 'baro.png')
      }

      const pct = battery ? battery.current : undefined
      if (typeof pct === 'number') {
        const last = history.b[history.b.length - 1]
        if (last && pct > last[1]) history.b = [] // charged: start again
        addReading(history.b, now, pct, BATTERY_KEEP_HOURS * 60)
        const days = batteryDays(history.b, now, pct)
        if (days !== null) batteryDaysText.setProperty(hmUI.prop.TEXT, `${days}.`)
        const visible = days !== null && days >= 2 && !nightMode
        show(batteryTilde, visible)
        show(batteryDaysText, visible)
      } else {
        show(batteryTilde, false)
        show(batteryDaysText, false)
      }
      saveHistory(history)
    }

    const showSecond = () => {
      const s = time.second % 60
      if (s === 0) updateExtras()
      secMark.setProperty(hmUI.prop.MORE, { x: secPos[s][0], y: secPos[s][1], src: `sec_${s}.png` })
    }

    const startSeconds = () => {
      if (secTimer !== null) return
      showSecond()
      const delay = 1000 - (time.utc % 1000)
      secTimer = timer.createTimer(delay, 1000, showSecond, {})
    }

    const stopSeconds = () => {
      if (secTimer === null) return
      timer.stopTimer(secTimer)
      secTimer = null
    }

    function setMode(isNightMode) {
      nightMode = isNightMode
      full.forEach((w) => w.setProperty(hmUI.prop.VISIBLE, !isNightMode))
      night.forEach((w) => w.setProperty(hmUI.prop.VISIBLE, isNightMode))
      if (isNightMode) stopSeconds()
      else startSeconds()
      updateExtras()
    }

    const onWake = () => {
      updateDate()
      setMode(isNight(time.hour))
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
    this._trail = { reveal, stopSeconds, isNightMode: () => nightMode }
  },

  onInit() {},

  build() {
    this.init_view()
  },

  onDestroy() {
    if (this._trail) this._trail.stopSeconds()
  }
})
