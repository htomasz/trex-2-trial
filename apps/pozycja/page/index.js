// Trail Pozycja: shows the current GPS position in big digits, only after a confirmed fix (see gps.js), with the MGRS
// grid reference, and since 1.12.0 a BASE: a saved place (car, camp) with the distance and bearing back to it.
// Nothing is sent anywhere. GPS runs only while this screen is open, at most SEARCH_S + KEEP_S seconds.
import { createWidget, widget, align, prop, text_style } from '@zos/ui'
import { Geolocation, Time, Battery } from '@zos/sensor'
import { getLanguage } from '@zos/settings'
import { setPageBrightTime } from '@zos/display'
import { localStorage } from '@zos/storage'
import { openSync, readSync, writeSync, closeSync, statSync, O_RDONLY, O_WRONLY, O_CREAT, O_TRUNC } from '@zos/fs'
import { SEARCH_S, KEEP_S, POLISH, start, step, screen, degrees, baseScreen, buttonText, makeBase, readBase, batteryLine, tzOffset } from './gps'

const WHITE = 0xffffff
const SAND = 0xe9dcc0
const GREY = 0x9a9a9a
const DIM = 0x4a4a4a
const GREEN = 0x78c85a // the face's moss green; the state is also told by the title and by the dashes
const ACC = 0xe8ff6a // the face's accent: the "!" pills (black text), told by the "!" and the words too
const ORANGE = 0xff9800
const AFTER_S = 30 // after GPS stops: the screen stays on this long to read it (10 s on a low battery)
const BASE_KEY = 'trail.base'

let gps = null
let timer = null
let state = null
let ui = null
let lang = 'en'
let fixClock = null // { hour, minute } of the last confirmed reading, from the watch clock (local time)
let view = 'pos' // 'pos' (position) or 'base' (distance and bearing to the saved base)
let armed = false // USUŃ BAZĘ tapped once; the second tap deletes the base
let base = null
let saveFailed = false // the last ZAPISZ TU could not be read back: say so instead of pretending
const clock = new Time()
const seconds = () => Math.floor(clock.getTime() / 1000)

/** Battery percentage, or undefined when it cannot be read. */
function batteryPct() {
  try {
    return new Battery().getCurrent()
  } catch {
    return undefined
  }
}
const lowBattery = () => batteryLine(batteryPct(), 'en') !== ''

/** The watch's time zone (minutes east of UTC), from its local clock and its UTC time. */
function zone() {
  try {
    return tzOffset(clock.getHours() * 60 + clock.getMinutes(), clock.getTime())
  } catch {
    return 0
  }
}
const STYLE = text_style.ELLIPSIS !== undefined ? text_style.ELLIPSIS : text_style.NONE // cut, never scroll

function text(y, h, size, color, x = 20) {
  return createWidget(widget.TEXT, {
    x, y, w: 454 - 2 * x, h, text: '', text_size: size, color,
    align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: STYLE
  })
}

/** Two buttons side by side use 28 px, so "USUŃ BAZĘ" fits 170 px also in the watch's wider system font. */
function button(x, w, size) {
  return createWidget(widget.BUTTON, {
    x, y: 320, w, h: 64, radius: 32, text: '', text_size: size, color: 0x000000,
    normal_color: GREEN, press_color: 0x4f8a3a, click_func: () => press(x)
  })
}

const show = (w, on) => w.setProperty(prop.VISIBLE, on)

/* global hmFS */
const BASE_FILE = 'trail_base.json' // in the app's own data folder

/** ASCII only (the base is digits and punctuation): one byte per character. */
function toBytes(text) {
  const b = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) b[i] = text.charCodeAt(i) & 0xff
  return b.buffer
}

function readFile() {
  const st = statSync({ path: BASE_FILE })
  if (!st || !st.size) return ''
  const fd = openSync({ path: BASE_FILE, flag: O_RDONLY })
  const buf = new ArrayBuffer(st.size)
  readSync({ fd, buffer: buf })
  closeSync({ fd })
  return String.fromCharCode.apply(null, new Uint8Array(buf))
}

function writeFile(text) {
  const fd = openSync({ path: BASE_FILE, flag: O_WRONLY | O_CREAT | O_TRUNC })
  if (text.length) writeSync({ fd, buffer: toBytes(text) })
  closeSync({ fd })
}

/**
 * Where the base is kept, tried one by one; an error in one never stops the page or the others.
 * 1.12.3: a file of the app (@zos/fs) first: on the user's T-Rex 2 neither localStorage nor the system store kept it
 * (1.12.2 said "nie zapisano"). `name` goes into the on-screen note when nothing works, so a photo shows why.
 */
const STORES = [
  { name: 'fs', get: readFile, set: writeFile },
  {
    name: 'sys',
    get: () => (typeof hmFS !== 'undefined' ? hmFS.SysProGetChars(BASE_KEY) : null),
    set: (v) => { hmFS.SysProSetChars(BASE_KEY, v) }
  },
  {
    name: 'ls',
    get: () => localStorage.getItem(BASE_KEY, ''),
    set: (v) => { localStorage.setItem(BASE_KEY, v) }
  }
]

/** The saved base, or null. */
function loadBase() {
  for (const store of STORES) {
    try {
      const b = readBase(store.get())
      if (b) return b
    } catch (e) {
      console.log(`[pozycja] cannot read the base (${store.name}): ${e}`)
    }
  }
  return null
}

/**
 * Saves to every store; true when at least one gives it back. `storeNote` says per store what happened
 * (ok = kept, w! = write failed, r! = read failed, 0 = read back empty), shown when nothing kept it.
 */
let storeNote = ''
function saveBase(b) {
  const text = JSON.stringify(b)
  const notes = []
  let kept = false
  for (const store of STORES) {
    let mark = 'ok'
    try {
      store.set(text)
    } catch (e) {
      mark = 'w!'
      console.log(`[pozycja] cannot save the base (${store.name}): ${e}`)
    }
    if (mark === 'ok') {
      try {
        if (readBase(store.get())) kept = true
        else mark = '0'
      } catch {
        mark = 'r!'
      }
    }
    notes.push(`${store.name}:${mark}`)
  }
  storeNote = notes.join(' ')
  return kept
}

/** Clears the base in every store. */
function deleteBase() {
  for (const store of STORES) {
    try {
      store.set('')
    } catch (e) {
      console.log(`[pozycja] cannot delete the base: ${e}`)
    }
  }
}

/** Today's date and time from the watch clock (or the JS clock if a call is missing). */
function now() {
  try {
    return { day: clock.getDate(), month: clock.getMonth(), hour: clock.getHours(), minute: clock.getMinutes() }
  } catch {
    const d = new Date()
    return { day: d.getDate(), month: d.getMonth() + 1, hour: d.getHours(), minute: d.getMinutes() }
  }
}

/** Shows an error on the screen instead of a black page, so a photo tells what went wrong. */
function fail(where, e) {
  console.log(`[pozycja] ${where}: ${e}`)
  try {
    createWidget(widget.TEXT, {
      x: 40, y: 150, w: 374, h: 160, text: `${where}: ${e}`, text_size: 22, color: 0xff9800,
      align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP
    })
  } catch { /* nothing more to do */ }
}

/** One centred button, or two side by side; the ids are kept so a press knows what it was. */
function setButtons(ids) {
  ui.ids = ids
  show(ui.one, ids.length === 1)
  show(ui.left, ids.length === 2)
  show(ui.right, ids.length === 2)
  if (ids.length === 1) ui.one.setProperty(prop.TEXT, buttonText(ids[0], lang))
  if (ids.length === 2) {
    ui.left.setProperty(prop.TEXT, buttonText(ids[0], lang))
    ui.right.setProperty(prop.TEXT, buttonText(ids[1], lang))
  }
}

function press(x) {
  try {
    pressed(x)
  } catch (e) {
    fail('press', e)
  }
}

function pressed(x) {
  const id = ui.ids.length === 1 ? ui.ids[0] : ui.ids[x < 227 ? 0 : 1]
  if (id === 'again' || id === 'refresh') { stopGps(); startGps(); return }
  if (id === 'base') view = 'base'
  if (id === 'position') { view = 'pos'; armed = false }
  if (id === 'delete') armed = true
  if (id === 'sure') { // one base only: delete it, then ZAPISZ TU saves the new one
    deleteBase()
    base = null
    saveFailed = false
    armed = false
  }
  if (id === 'save' && state.fix) {
    base = makeBase(state.fix, now())
    saveFailed = !saveBase(base)
    armed = false
  }
  draw()
}

function draw() {
  const v = screen(state, seconds(), lang, fixClock)
  const onBase = view === 'base' && v.ready
  ;[ui.lat, ui.lon, ui.dms, ui.grid, ui.info].forEach((w) => show(w, !onBase))
  show(ui.title, !onBase)
  ;[ui.baseTitle, ui.dist, ui.az, ui.when, ui.why].forEach((w) => show(w, onBase))
  ui.battery.setProperty(prop.TEXT, batteryLine(batteryPct(), lang))
  if (onBase) {
    const b = baseScreen(state.fix, base, lang, armed, saveFailed, clock.getTime(), zone())
    ui.baseTitle.setProperty(prop.TEXT, b.title)
    ui.dist.setProperty(prop.TEXT, b.dist)
    ui.az.setProperty(prop.TEXT, b.az)
    ui.when.setProperty(prop.TEXT, b.info)
    ui.why.setProperty(prop.TEXT, saveFailed ? storeNote : b.why)
    // you will make it: a green line; you will not, or it is dark: a "!" pill as wide as its text
    const pill = b.status === 'late' || b.status === 'dark'
    show(ui.light, b.status === 'ok')
    show(ui.pill, pill)
    show(ui.pillText, pill)
    if (b.status === 'ok') ui.light.setProperty(prop.TEXT, b.light)
    if (pill) {
      const w = Math.min(440, Math.ceil(b.light.length * 0.57 * 25) + 36)
      ui.pill.setProperty(prop.MORE, { x: Math.round(227 - w / 2), y: 215, w, h: 38, radius: 19, color: ACC })
      ui.pillText.setProperty(prop.TEXT, b.light)
    }
    setButtons(b.buttons)
    return
  }
  ;[ui.light, ui.pill, ui.pillText].forEach((w) => show(w, false))
  ui.title.setProperty(prop.MORE, { text: v.title, color: v.ready ? GREEN : GREY })
  ui.lat.setProperty(prop.MORE, { text: v.lat, color: v.ready ? WHITE : DIM })
  ui.lon.setProperty(prop.MORE, { text: v.lon, color: v.ready ? WHITE : DIM })
  ui.dms.setProperty(prop.TEXT, v.dms)
  ui.grid.setProperty(prop.TEXT, v.grid)
  ui.info.setProperty(prop.TEXT, v.info)
  setButtons(v.buttons)
}

function tick() {
  try {
    step1()
  } catch (e) {
    stopGps()
    fail('gps', e)
  }
}

function step1() {
  if (gps === null) return
  const now = seconds()
  const status = gps.getStatus()
  const ok = status === 'A'
  const dd = { format: 'DD' }
  const keep = low ? 0 : KEEP_S // low battery: GPS off right after the fix
  state = step(state, now, status, ok ? degrees(gps.getLatitude(dd)) : null, ok ? degrees(gps.getLongitude(dd)) : null, keep)
  if (state.fixAt === now) fixClock = { hour: clock.getHours(), minute: clock.getMinutes() }
  if (state.fix === null) view = 'pos'
  draw()
  if (state.phase === 'held' || state.phase === 'none') stopGps()
}

let low = false // battery below LOW_BATTERY when GPS started

function startGps() {
  low = lowBattery()
  state = start(seconds())
  fixClock = null
  view = 'pos'
  armed = false
  gps = new Geolocation()
  gps.start()
  timer = setInterval(tick, 1000)
  setPageBrightTime({ brightTime: (SEARCH_S + (low ? 0 : KEEP_S)) * 1000 }) // the screen stays on while it searches
  draw()
}

function stopGps() {
  if (timer !== null) clearInterval(timer)
  timer = null
  if (gps === null) return
  gps.stop()
  gps = null
  try { // GPS is off: the screen no longer needs to stay on for the whole search time
    setPageBrightTime({ brightTime: (low ? 10 : AFTER_S) * 1000 })
  } catch (e) {
    console.log(`[pozycja] screen time: ${e}`)
  }
}

Page({
  build() {
    try {
      lang = getLanguage() === POLISH ? 'pl' : 'en'
    } catch {
      lang = 'en'
    }
    base = loadBase()
    try {
      buildPage()
      startGps()
    } catch (e) {
      fail('build', e)
    }
  },
  onDestroy() {
    stopGps() // leaving the app always turns GPS off
  }
})

function buildPage() {
    ui = {
      ids: [],
      title: text(64, 40, 30, GREY),
      lat: text(102, 58, 48, DIM),
      lon: text(154, 58, 48, DIM),
      dms: text(210, 30, 22, GREY),
      grid: text(240, 46, 36, SAND), // 1.12.5: MGRS bigger (28 -> 36 px)
      info: text(286, 30, 22, GREY),
      // 1.15.0: the base view 3 px bigger, a bit higher; its own title, so the position view does not move
      baseTitle: text(51, 42, 33, GREEN),
      dist: text(84, 82, 67, WHITE),
      az: text(165, 48, 39, SAND, 7),
      // 1.13.0: before dark? A green line or a "!" pill (FILL_RECT under its text), then why, then the base's date
      light: text(212, 40, 31, GREEN),
      pill: createWidget(widget.FILL_RECT, { x: 7, y: 215, w: 440, h: 38, radius: 19, color: ACC }),
      pillText: text(215, 38, 25, 0x000000, 7),
      why: text(255, 30, 25, SAND, 7),
      when: text(287, 28, 23, GREY),
      battery: text(388, 32, 25, ORANGE), // under the buttons: "! bateria 18%" below 20 %, else empty
      one: button(107, 240, 30),
      left: button(52, 170, 28),
      right: button(232, 170, 28)
    }
}
