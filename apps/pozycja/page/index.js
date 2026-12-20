// Trail Pozycja: shows the current GPS position in big digits, only after a confirmed fix (see gps.js), with the MGRS
// grid reference, and since 1.12.0 a BASE: a saved place (car, camp) with the distance and bearing back to it.
// Nothing is sent anywhere. GPS runs only while this screen is open, at most SEARCH_S + KEEP_S seconds.
import { createWidget, widget, align, prop, text_style } from '@zos/ui'
import { Geolocation, Time } from '@zos/sensor'
import { getLanguage } from '@zos/settings'
import { setPageBrightTime } from '@zos/display'
import { localStorage } from '@zos/storage'
import { SEARCH_S, KEEP_S, POLISH, start, step, screen, degrees, baseScreen, buttonText, makeBase, readBase } from './gps'

const WHITE = 0xffffff
const SAND = 0xe9dcc0
const GREY = 0x9a9a9a
const DIM = 0x4a4a4a
const GREEN = 0x78c85a // the face's moss green; the state is also told by the title and by the dashes
const BASE_KEY = 'trail.base'

let gps = null
let timer = null
let state = null
let ui = null
let lang = 'en'
let fixClock = null // { hour, minute } of the last confirmed reading, from the watch clock (local time)
let view = 'pos' // 'pos' (position) or 'base' (distance and bearing to the saved base)
let armed = false // NOWA BAZA tapped once; the second tap overwrites the base
let base = null
const clock = new Time()
const seconds = () => Math.floor(clock.getTime() / 1000)
const STYLE = text_style.ELLIPSIS !== undefined ? text_style.ELLIPSIS : text_style.NONE // cut, never scroll

function text(y, h, size, color) {
  return createWidget(widget.TEXT, {
    x: 20, y, w: 414, h, text: '', text_size: size, color,
    align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: STYLE
  })
}

/** Two buttons side by side use 26 px, so "NOWA BAZA" fits 160 px also in the watch's wider system font. */
function button(x, w, size) {
  return createWidget(widget.BUTTON, {
    x, y: 320, w, h: 64, radius: 32, text: '', text_size: size, color: 0x000000,
    normal_color: GREEN, press_color: 0x4f8a3a, click_func: () => press(x)
  })
}

const show = (w, on) => w.setProperty(prop.VISIBLE, on)

/** The saved base, or null. Storage errors never stop the page (a missing or broken storage only loses the base). */
function loadBase() {
  try {
    return readBase(localStorage.getItem(BASE_KEY, ''))
  } catch (e) {
    console.log(`[pozycja] cannot read the base: ${e}`)
    return null
  }
}

function saveBase(b) {
  try {
    localStorage.setItem(BASE_KEY, JSON.stringify(b))
  } catch (e) {
    console.log(`[pozycja] cannot save the base: ${e}`)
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
  const id = ui.ids.length === 1 ? ui.ids[0] : ui.ids[x < 227 ? 0 : 1]
  if (id === 'again' || id === 'refresh') { stopGps(); startGps(); return }
  if (id === 'base') view = 'base'
  if (id === 'position') { view = 'pos'; armed = false }
  if (id === 'renew') armed = true
  if ((id === 'save' || id === 'sure') && state.fix) {
    base = makeBase(state.fix, { day: clock.getDate(), month: clock.getMonth(), hour: clock.getHours(), minute: clock.getMinutes() })
    saveBase(base)
    armed = false
  }
  draw()
}

function draw() {
  const v = screen(state, seconds(), lang, fixClock)
  const onBase = view === 'base' && v.ready
  ;[ui.lat, ui.lon, ui.dms, ui.grid, ui.info].forEach((w) => show(w, !onBase))
  ;[ui.dist, ui.az, ui.when, ui.how].forEach((w) => show(w, onBase))
  if (onBase) {
    const b = baseScreen(state.fix, base, lang, armed)
    ui.title.setProperty(prop.MORE, { text: b.title, color: GREEN })
    ui.dist.setProperty(prop.TEXT, b.dist)
    ui.az.setProperty(prop.TEXT, b.az)
    ui.when.setProperty(prop.TEXT, b.info)
    ui.how.setProperty(prop.TEXT, b.how)
    setButtons(b.buttons)
    return
  }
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
  state = step(state, now, status, ok ? degrees(gps.getLatitude(dd)) : null, ok ? degrees(gps.getLongitude(dd)) : null)
  if (state.fixAt === now) fixClock = { hour: clock.getHours(), minute: clock.getMinutes() }
  if (state.fix === null) view = 'pos'
  draw()
  if (state.phase === 'held' || state.phase === 'none') stopGps()
}

function startGps() {
  state = start(seconds())
  fixClock = null
  view = 'pos'
  armed = false
  gps = new Geolocation()
  gps.start()
  timer = setInterval(tick, 1000)
  setPageBrightTime({ brightTime: (SEARCH_S + KEEP_S) * 1000 }) // the screen stays on while it searches
  draw()
}

function stopGps() {
  if (timer !== null) clearInterval(timer)
  timer = null
  if (gps !== null) gps.stop()
  gps = null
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
      lat: text(104, 58, 48, DIM),
      lon: text(160, 58, 48, DIM),
      dms: text(220, 30, 22, GREY),
      grid: text(250, 36, 28, SAND),
      info: text(284, 30, 22, GREY),
      dist: text(98, 80, 64, WHITE),
      az: text(178, 46, 36, SAND),
      when: text(226, 30, 22, GREY),
      how: text(256, 30, 22, GREY),
      one: button(107, 240, 30),
      left: button(62, 160, 26),
      right: button(232, 160, 26)
    }
}
