#!/usr/bin/env node
// Runs the Trail Pozycja mini app (apps/pozycja) against stubbed @zos/* modules and records its widgets, like
// simulate.mjs does for the face. Used by the tests and by tools/preview_position.py.
//
//   node tools/sim/position.mjs   > widgets of the scenes shown in the docs, as JSON
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'apps', 'pozycja')
/** The app's modules as one script: imports become the stubs below, exports plain declarations. */
const code = (...files) => files.map((f) => readFileSync(join(dir, f), 'utf8')
  .replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n')

export const KRK = { lat: 50.06142, lon: 19.93721 }
const named = (prefix) => new Proxy({}, { get: (_, k) => `${prefix}.${String(k)}` })

/**
 * `page`: which page opens. `param`: what the face passes; `paramTo`: 'page', 'app' or 'none' (where the firmware gives
 * it). `at`: UTC ms, `tz`: minutes. `base`: the saved base. `disk`: false = nothing can be stored.
 */
export function openApp({ page = 'index', param, paramTo = 'page', at, tz = 60, base = null, language = 9, battery = 87, disk = true, props, fix = KRK } = {}) {
  const files = new Map(base ? [['trail_base.json', JSON.stringify(base)]] : [])
  const widgets = []
  const sim = { widgets, files, gpsOn: false, left: false, fix, now: at, bright: [] }
  const local = () => new Date(sim.now + tz * 60000)
  let tick = null
  let app = null
  let opened = null
  let text = ''
  const fds = new Map()
  const no = () => { throw new Error('no storage') }
  const context = {
    ...(props ? { hmFS: { SysProGetChars: (k) => props.get(k), SysProSetChars: (k, v) => props.set(k, v) } } : {}), // `props`: a Map, or none
    console: { log() {} },
    widget: named('W'), align: named('A'), prop: named('P'), text_style: named('TS'),
    createWidget(type, opts) {
      const w = { type, opts: { ...opts }, visible: true, setProperty(p, v) { if (p === 'P.MORE') Object.assign(w.opts, v) } }
      widgets.push(w)
      return w
    },
    deleteWidget: (w) => widgets.splice(widgets.indexOf(w), 1),
    Geolocation: class {
      start() { sim.gpsOn = true }
      stop() { sim.gpsOn = false }
      getStatus() { return sim.fix ? 'A' : 'V' }
      getLatitude() { return sim.fix.lat }
      getLongitude() { return sim.fix.lon }
    },
    Time: class {
      getTime() { return sim.now }
      getHours() { return local().getUTCHours() }
      getMinutes() { return local().getUTCMinutes() }
      getDate() { return local().getUTCDate() }
      getMonth() { return local().getUTCMonth() + 1 }
    },
    Battery: class { getCurrent() { return battery } },
    getLanguage: () => language,
    home: () => { sim.left = true },
    onGesture: ({ callback }) => { sim.swipe = callback },
    offGesture() {},
    GESTURE_RIGHT: 'right',
    setPageBrightTime: ({ brightTime }) => sim.bright.push(brightTime / 1000),
    localStorage: { getItem: no, setItem: no }, // on the real T-Rex 2 only the file keeps the base
    O_RDONLY: 0, O_WRONLY: 1, O_CREAT: 2, O_TRUNC: 4,
    statSync: ({ path }) => (files.has(path) ? { size: files.get(path).length } : undefined),
    openSync: ({ path }) => { if (!disk) no(); fds.set(fds.size + 1, path); return fds.size },
    closeSync() {},
    writeSync: ({ fd, buffer }) => files.set(fds.get(fd), String.fromCharCode(...new Uint8Array(buffer))),
    readSync({ fd, buffer }) { text = files.get(fds.get(fd)); new Uint8Array(buffer).set([...text].map((ch) => ch.charCodeAt(0))) },
    setInterval: (f) => { tick = f; return 1 },
    clearInterval: () => { tick = null },
    App: (o) => { app = o },
    getApp: () => ({ _options: app }),
    Page: (o) => { opened = o }
  }
  vm.createContext(context)
  vm.runInContext(code('app.js'), context)
  app.onCreate(paramTo === 'app' ? param : undefined)
  vm.runInContext(code('page/gps.js', 'page/screens.js', 'page/ui.js', `page/${page}.js`), context)
  opened.onInit(paramTo === 'page' ? param : undefined)
  opened.build()
  return Object.assign(sim, {
    /** `n` seconds pass (GPS gives one reading a second). */
    wait(n) { for (let i = 0; i < n; i++) { sim.now += 1000; if (tick) tick() } return sim },
    texts: () => widgets.filter((w) => w.type === 'W.TEXT' && w.opts.text).map((w) => w.opts.text),
    buttons: () => widgets.filter((w) => w.type === 'W.BUTTON' && w.opts.text).map((w) => w.opts.text),
    /** Taps the topmost button at (x, y). */
    tap(x = 227, y = 227) {
      const b = widgets.findLast((w) => w.type === 'W.BUTTON' && w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h)
      if (b) b.opts.click_func()
      return Boolean(b)
    },
    close: () => opened.onDestroy()
  })
}

/** 5 Dec 2026, local time in Poland (UTC+1). */
export const at = (h, m) => Date.UTC(2026, 11, 5, h - 1, m)
/** The face's words, as positionParam() builds them for a trip from 13:17 (turn 14:45, dusk 16:14, dawn 7:03). */
export const word = (v, trip = true, n) => JSON.stringify({ v, ...(n ? { n: 1 } : {}), ...(trip ? { t: at(14, 45) / 60000, s: at(16, 14) / 60000, d: at(31, 3) / 60000 } : {}) })
export const CAMP = { lat: 50.0478, lon: 19.9152, day: 3, month: 12, hour: 9, minute: 12 } // 2.2 km from KRK
export const FAR_CAMP = { ...CAMP, lat: 50.0350, lon: 19.8950 } // 4.2 km

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = {}
  for (const [lang, language] of [['pl', 9], ['en', 2]]) {
    const run = (o, wait = 4) => openApp({ language, ...o }).wait(wait)
    const base = (o, wait) => run({ page: 'base', param: word('base'), base: CAMP, ...o }, wait)
    const save = (o, wait) => run({ page: 'save', param: word('save', false), at: at(13, 17), ...o }, wait)
    const scenes = {
      search: run({ param: word('pos'), at: at(14, 15), fix: null }, 42),
      fix: run({ param: word('pos'), at: at(14, 15) }),
      held: run({ param: word('pos'), at: at(14, 15), battery: 18 }, 30),
      trip: base({ at: at(14, 15) }, 30),
      back: base({ at: at(15, 4) }, 30),
      late: base({ at: at(15, 4), base: FAR_CAMP }, 30),
      night: base({ at: at(23, 13), param: word('base', true, 1) }, 30),
      calm: base({ at: at(14, 15), param: word('base', false) }, 30),
      saving: save({ fix: null }, 12),
      saved: save({}),
      ask: save({ base: CAMP }),
      delask: run({ page: 'delete', param: word('del', false), at: at(13, 17), base: CAMP }, 1),
      deleted: (() => { const s = run({ page: 'delete', param: word('del', false), at: at(13, 17), base: CAMP }, 1); s.tap(227, 240); return s })(),
      nogps: save({ fix: null }, 190)
    }
    out[lang] = Object.fromEntries(Object.entries(scenes).map(([k, s]) => [k, s.widgets.map(({ type, opts }) => ({ type, opts }))]))
  }
  process.stdout.write(JSON.stringify(out))
}
