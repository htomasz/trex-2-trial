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

/** Night mode: between these hours a wake-up shows only time and date. */
const NIGHT_START_HOUR = 22
const NIGHT_END_HOUR = 6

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
  [66, 166, 152, 114, APPS.alarm], // hours
  [236, 166, 152, 114, APPS.timer], // minutes
  [102, 76, 123, 52, APPS.pressure], // air pressure
  [229, 76, 123, 52, APPS.weather], // weather + temperature
  [166, 30, 122, 44, APPS.battery], // battery
  [98, 130, 104, 34, APPS.weather], // UV + humidity
  [208, 130, 148, 34, APPS.sun], // sunrise / sunset
  [110, 280, 234, 28, APPS.calendar], // date
  [104, 310, 121, 52, APPS.activity], // steps
  [229, 310, 121, 52, APPS.activity], // distance
  [120, 364, 105, 46, APPS.heart], // heart rate
  [229, 364, 105, 46, APPS.pressure] // altitude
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
    add(full, numberWidget(L.battery.text_x, L.battery, 'b', hmUI.data_type.BATTERY, { unit: 'b_pct.png', w: 50 }))

    // --- pressure | weather -------------------------------------------------------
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

    // --- info row: UV, humidity, sunrise, sunset ---------------------------------
    add(full, numberWidget(L.uv.x, L.uv, 's', dataType('UVI'), { invalid: 's_invalid.png', w: 26 }))
    add(full, numberWidget(L.humidity.x, L.humidity, 's', dataType('HUMIDITY'), { unit: 's_pct.png', invalid: 's_invalid.png', w: 46 }))
    add(full, numberWidget(L.sunrise.x, L.sunrise, 's', dataType('SUN_RISE'), { dot: 's_colon.png', invalid: 's_invalid.png', w: 48 }))
    add(full, numberWidget(L.sunset.x, L.sunset, 's', dataType('SUN_SET'), { dot: 's_colon.png', invalid: 's_invalid.png', w: 52 }))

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
    add(full, numberWidget(L.alarm_time.center_x - 40, L.alarm_time, 'a', dataType('ALARM_CLOCK'), {
      dot: 'a_colon.png', invalid: 'a_invalid.png', w: 80, align_h: hmUI.align.CENTER_H
    }))

    // --- date (visible by day and by night) -------------------------------------
    const d = L.date
    const dateTop = topOf(d, 'dt')
    const weekday = hmUI.createWidget(hmUI.widget.IMG, {
      x: Math.round(227 - d.gap - IMG.weekday_w),
      y: dateTop,
      src: 'wd_0.png',
      show_level: NORMAL
    })
    const dateText = hmUI.createWidget(hmUI.widget.TEXT_IMG, {
      x: 227 + d.gap,
      y: dateTop,
      w: 120,
      h: IMG.dt.cell_h + 4,
      font_array: digits('dt'),
      dot_image: 'dt_dot.png',
      h_space: 0,
      align_h: hmUI.align.LEFT,
      text: '',
      show_level: NORMAL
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
    let secTimer = null
    let nightMode = false

    const updateDate = () => {
      weekday.setProperty(hmUI.prop.SRC, `wd_${(time.week + 6) % 7}.png`)
      dateText.setProperty(hmUI.prop.TEXT, `${time.day}.${time.month}.${time.year}`)
    }

    const showSecond = () => {
      const s = time.second % 60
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
