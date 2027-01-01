#!/usr/bin/env node
// Minimal Zepp OS watch-face simulator: runs faces/<variant>/watchface/index.js
// against stubbed hmUI / hmSensor / hmApp / timer and records every widget.
// Used by the tests and by tools/preview.py (which draws the result).
//
//   node tools/sim/simulate.mjs color day   > widgets.json
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

const named = (prefix) => new Proxy({}, { get: (_, k) => (typeof k === 'string' ? `${prefix}.${k}` : undefined) })

export const SCENES = {
  day: { year: 2026, month: 12, day: 5, week: 6, hour: 13, minute: 17, second: 38 },
  night: { year: 2026, month: 12, day: 5, week: 6, hour: 23, minute: 12, second: 7 }
}

/** Sample sensor readings: pressure falling fast, ~9 days of battery, sunset 15:32. */
export const SENSORS = {
  pressure: 1009.4, pressure3hAgo: 1013.0, battery: 87, battery24hAgo: 97, altitude: 412.3, sunset: { hour: 15, minute: 32 },
  spo2: 97, stress: 32, steps: 8342, tomorrow: { high: 2, low: -6, index: 4 }
}

/** 25 hourly pressure readings (24 h ago .. now) (for the TEREN chart in previews): slowly falling, then faster. */
export const pressureDay = (nowMin, current = SENSORS.pressure) =>
  Array.from({ length: 25 }, (_, i) => [nowMin - (24 - i) * 60, Math.round((current + 3.4 * ((24 - i) / 24) ** 1.3) * 10) / 10])

export function simulate(variant = 'color', scene = 'day', { dataTypes, sensors = SENSORS, history, language = 9, base = true, sharedBase, tz = 0 } = {}) {
  const t = typeof scene === 'string' ? SCENES[scene] : { ...SCENES.day, ...scene }
  const widgets = []
  const handles = new Map() // widget handle -> recorded widget (for deleteWidget)
  const launched = []
  const params = [] // the `param` of every startApp call
  const timers = []
  const vibrations = []
  let face = null

  const dataTypeNames = dataTypes ||
    ['BATTERY', 'STEP', 'DISTANCE', 'HEART', 'WEATHER_CURRENT', 'ALTIMETER', 'ALTITUDE', 'UVI', 'HUMIDITY',
      'SUN_RISE', 'SUN_SET', 'ALARM_CLOCK', 'MOON', 'SPO2', 'STRESS']
  const dataType = Object.fromEntries(dataTypeNames.map((n) => [n, `D.${n}`]))

  const hmUI = {
    widget: named('W'),
    align: named('A'),
    prop: named('P'),
    data_type: dataType,
    system_status: named('S'),
    text_style: named('TS'),
    show_level: { ONLY_NORMAL: 1, ONLY_AOD: 2 },
    deleteWidget(handle) {
      const i = widgets.indexOf(handles.get(handle))
      if (i >= 0) widgets.splice(i, 1)
    },
    createWidget(type, opts) {
      const w = { type, opts: { ...opts }, visible: true }
      widgets.push(w)
      const handle = {
        setProperty(prop, value) {
          calls.setProperty++
          if (prop === 'P.VISIBLE') w.visible = value
          else if (prop === 'P.SRC') w.opts.src = value
          else if (prop === 'P.TEXT') w.opts.text = value
          else if (prop === 'P.MORE') Object.assign(w.opts, value)
          else if (prop === 'P.COLOR') w.opts.color = value
        },
        getProperty: () => undefined
      }
      handles.set(handle, w)
      return handle
    }
  }
  const timeSensor = {
    ...t,
    utc: Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute, t.second, 250) - tz * 60000, // tz: minutes east of UTC
    event: { DAYCHANGE: 'DAYCHANGE', MINUTEEND: 'MINUTEEND' },
    addEventListener() {}
  }
  const nowMin = Math.floor(timeSensor.utc / 60000)
  const store = new Map()
  const calls = { setProperty: 0, storageWrites: 0 }
  const screen = { brightness: 40, auto: true, keepOn: 0 }
  const seeded = history !== undefined
    ? history
    : {
        p: sensors.pressure3hAgo === undefined ? [] : [[nowMin - 180, sensors.pressure3hAgo]],
        b: sensors.battery24hAgo === undefined ? [] : [[nowMin - 1440, sensors.battery24hAgo]]
      }
  store.set('trail.history', JSON.stringify(seeded))
  // `base`: what the face remembers about a saved base (null = nothing yet); `sharedBase`: what Trail Pozycja left
  const files = new Map(base === null ? [] : [['base_saved.txt', base ? '1' : '0']])
  if (sharedBase !== undefined) store.set('trail.base', sharedBase)
  const fds = new Map()
  const sensorObjects = {
    TIME: timeSensor,
    BATTERY: { current: sensors.battery },
    BARO: { airPressure: sensors.pressure, altitude: sensors.altitude },
    VIBRATE: { scene: 0, start() { vibrations.push(this.scene) }, stop() {} },
    SPO2: { current: sensors.spo2 },
    STRESS: { current: sensors.stress },
    STEP: sensors.steps === undefined ? undefined : { current: sensors.steps },
    WEATHER: {
      getForecastWeather: () => ({
        tideData: { count: 1, data: [{ sunrise: { hour: 7, minute: 44 }, sunset: sensors.sunset }] },
        forecastData: { count: 3, data: [{ high: 1, low: -4, index: 4 }, sensors.tomorrow, { high: 4, low: -1, index: 1 }] }
      })
    }
  }
  const context = {
    hmUI,
    hmSensor: {
      id: { TIME: 'TIME', BATTERY: 'BATTERY', BARO: 'BARO', WEATHER: 'WEATHER', VIBRATE: 'VIBRATE', SPO2: 'SPO2', STRESS: 'STRESS', STEP: 'STEP' },
      createSensor: (id) => sensorObjects[id]
    },
    hmFS: {
      SysProGetChars: (k) => store.get(k),
      SysProSetChars: (k, v) => { calls.storageWrites++; store.set(k, v); return 0 },
      O_RDONLY: 0, O_RDWR: 2, O_CREAT: 64, O_TRUNC: 512,
      stat: (p) => (files.has(p) ? [{ size: files.get(p).length }, 0] : [undefined, 2]),
      open: (p) => { fds.set(fds.size + 1, p); return fds.size },
      close: () => 0,
      read: (fd, buf) => { new Uint8Array(buf)[0] = files.get(fds.get(fd)).charCodeAt(0); return 0 },
      write: (fd, buf) => { calls.storageWrites++; files.set(fds.get(fd), String.fromCharCode(...new Uint8Array(buf))); return 0 }
    },
    hmApp: {
      startApp: (o) => {
        launched.push(o.appid === 1 ? o.url : `${o.appid}/${o.url}`)
        params.push(o.param)
      }
    },
    hmSetting: {
      getLanguage: () => language, // Zepp OS code: 9 = Polish, 2 = English (US)
      getBrightness: () => screen.brightness,
      getScreenAutoBright: () => screen.auto,
      setBrightness: (v) => { screen.brightness = v; return 0 },
      setScreenAutoBright: (v) => { screen.auto = v; return 0 },
      setBrightScreen: (s) => { screen.keepOn = s; return 0 },
      setBrightScreenCancel: () => { screen.keepOn = 0; return 0 }
    },
    timer: {
      createTimer: (delay, period, cb) => timers.push({ delay, period, cb }) - 1,
      stopTimer: (id) => { if (timers[id]) timers[id].stopped = true }
    },
    console: { log() {} },
    App: () => {},
    WatchFace: (f) => { face = f }
  }
  vm.createContext(context)
  vm.runInContext(readFileSync(join(root, 'faces', variant, 'watchface', 'index.js'), 'utf8'), context)
  face.build()

  const find = (fn) => widgets.filter(fn)
  return {
    /** the face's global scope: top-level functions (pressureTrend, sunCountdown, …) for unit tests */
    context,
    widgets,
    vibrations,
    launched,
    params,
    store,
    files,
    /** display settings the face changed (flashlight): brightness, auto brightness, keep-on seconds */
    screen,
    /** counters for battery tests: widget property updates and writes to flash storage */
    calls,
    timers,
    face,
    tapAll() {
      for (const w of find((w) => w.type === 'W.BUTTON' && w.visible)) w.opts.click_func()
    },
    plain() {
      return widgets.map(({ type, opts, visible }) => ({
        type,
        visible,
        opts: Object.fromEntries(Object.entries(opts).filter(([, v]) => typeof v !== 'function'))
      }))
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [variant = 'color', scene = 'day', action] = process.argv.slice(2)
  const language = process.env.TRAIL_LANG === 'en' ? 2 : 9
  const t = SCENES[scene]
  const nowMin = Math.floor(Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute) / 60000)
  const page = ['terrain', 'diagnostics', 'torch', 'sky', 'sos', 'base', 'base-trip', 'base-delete', 'world'].includes(action)
  const sim = page
    ? simulate(variant, scene, {
      history: {
        p: pressureDay(nowMin),
        b: [[nowMin - 1440, SENSORS.battery24hAgo]],
        ...(action === 'base-trip' ? { start: nowMin - 117 } : {}), // a trip started at 11:20 (the day scene is 13:17)
        c: { day: `${t.year}-${t.month}-${t.day}`, up: 412, down: 380, max: 1245, ref: 410 }
      },
      language,
      tz: action === 'world' ? 60 : 0 // Poland: the ring of home on the map, "u ciebie"
    })
    : action === 'city'
      ? simulate(variant, scene, { history: { p: pressureDay(nowMin), b: [[nowMin - 1440, SENSORS.battery24hAgo]], city: 'tokyo' }, language, tz: 60 })
      : ['trip', 'back'].includes(action)
        ? simulate(variant, scene, {
          history: {
            p: pressureDay(nowMin),
            b: [[nowMin - 1440, SENSORS.battery24hAgo]],
            // trip: started 11:20, turn back at 13:47 (the day scene is 13:17); back: started 09:17, turn back at 12:45
            start: action === 'trip' ? nowMin - 117 : nowMin - (t.hour * 60 + t.minute) + 557
          },
          language
        })
        : simulate(variant, scene, { language })
  const tap = (x, y) => sim.widgets.findLast((w) => w.type === 'W.BUTTON' && w.visible && w.opts.x <= x &&
    x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).opts.click_func()
  if (action === 'reveal' || (['trip', 'back', 'city'].includes(action) && scene === 'night')) {
    sim.widgets.find((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w === 454).opts.click_func()
  } else if (page) {
    if (sim.widgets.some((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w === 454)) tap(227, 227) // night: wake the full face
    if (action.startsWith('base')) {
      tap(340, 336) // the house opens the BAZA page
      if (action === 'base-delete') tap(227, 348)
    } else if (action !== 'sky' && action !== 'world') tap(20, 200) // the moon phase zone opens the TEREN page
    if (action === 'diagnostics') tap(115, 402) // its diagnostics button (i)
    if (action === 'torch' || action === 'sos') tap(406, 196) // its flashlight button
    if (action === 'sos') { tap(227, 320); sim.timers.at(-1).cb() } // SOS: first flash
    if (action === 'sky' || action === 'world') tap(40, 250) // the sun under the moon opens NIEBO
    if (action === 'world') {
      tap(365, 114) // its globe opens the world time
      const [x, y] = (process.env.TRAIL_CITY ?? '403,115').split(',').map(Number) // Japan
      tap(x, y)
    }
  }
  process.stdout.write(JSON.stringify(sim.plain()))
}
