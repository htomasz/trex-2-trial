// Trail Pozycja: the shared screen of its four pages (index = position, base = the way back, save / delete = the base).
// What each view shows is in screens.js, the GPS logic in gps.js; here are the watch's sensors, storage and widgets.
// Nothing is sent anywhere. GPS runs only while the app is open, at most SEARCH_S + KEEP_S seconds.
import { createWidget, deleteWidget, widget, align, prop, text_style } from '@zos/ui'
import { Geolocation, Time, Battery } from '@zos/sensor'
import { getLanguage } from '@zos/settings'
import { setPageBrightTime } from '@zos/display'
import { home } from '@zos/router'
import { onGesture, offGesture, GESTURE_RIGHT } from '@zos/interaction'
import { localStorage } from '@zos/storage'
import { openSync, readSync, writeSync, closeSync, statSync, O_RDONLY, O_WRONLY, O_CREAT, O_TRUNC } from '@zos/fs'
import { SEARCH_S, KEEP_S, HERE_M, start, step, degrees, distance, makeBase, readBase, tzOffset } from './gps.js'
import { POLISH, COLORS, positionView, baseView, saveView, deleteView, backButton, batteryLine, readParam } from './screens.js'

const AFTER_S = 30 // after GPS stops: the screen stays on this long to read it (10 s on a low battery)
const BASE_KEY = 'trail.base'

let view = 'pos' // 'pos', 'base', 'save' or 'del'
let param = null // what the face passed (readParam), or null
let gps = null
let timer = null
let state = null
let lang = 'en'
let fixClock = null // { hour, minute } of the last confirmed reading, from the watch clock (local time)
let base = null
let result = null // 'save' and 'del' views: null, 'ask', 'saved', 'deleted', 'kept' or 'failed'
let low = false // battery below LOW_BATTERY when GPS started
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

/** Tells the face whether there is a base (a system property; see sharedBase() in src/watchface). */
function tellFace() {
  try {
    hmFS.SysProSetChars(BASE_KEY, base ? JSON.stringify(base) : '{}')
  } catch (e) {
    console.log(`[pozycja] cannot tell the face: ${e}`)
  }
}

/** Empties every store ('{}' is not a base); true when none of them gives a base back. */
function deleteBase() {
  for (const store of STORES) {
    try {
      store.set('{}')
    } catch (e) {
      console.log(`[pozycja] cannot delete the base (${store.name}): ${e}`)
    }
  }
  return loadBase() === null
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

// --- drawing ---------------------------------------------------------------------------------------------------------
const STYLE = text_style.ELLIPSIS !== undefined ? text_style.ELLIPSIS : text_style.NONE // cut, never scroll
let drawn = { places: '', widgets: [], items: [] }

/** Shows an error on the screen instead of a black page, so a photo tells what went wrong. */
function fail(where, e) {
  console.log(`[pozycja] ${where}: ${e}`)
  try {
    createWidget(widget.TEXT, {
      x: 40, y: 150, w: 374, h: 160, text: `${where}: ${e}`, text_size: 22, color: 0xff9800,
      align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: text_style.WRAP
    })
    create(backButton(lang, night())) // the way out also from here
  } catch { /* nothing more to do */ }
}

const night = () => param !== null && param.night

/** The widget of one item (COFNIJ: two, a picture and a tap zone larger than it, for gloves). */
function create(i) {
  if (i.kind === 'rect') return createWidget(widget.FILL_RECT, { x: i.x, y: i.y, w: i.w, h: i.h, radius: i.radius, color: i.color })
  if (i.src) {
    return [
      createWidget(widget.IMG, { x: i.x, y: i.y, src: i.src }),
      createWidget(widget.BUTTON, {
        x: i.x - 30, y: i.y - 5, w: i.w + 60, h: 454 - i.y + 5, text: '', normal_src: 'empty.png', press_src: 'empty.png', click_func: () => press(i.id)
      })
    ]
  }
  if (i.kind === 'button') {
    const c = COLORS[night() ? 'night' : 'day']
    return createWidget(widget.BUTTON, {
      x: i.x, y: i.y, w: i.w, h: i.h, radius: Math.floor(i.h / 2), text: i.text, text_size: i.size, color: 0x000000,
      normal_color: c.title, press_color: c.press, click_func: () => press(i.id)
    })
  }
  return createWidget(widget.TEXT, {
    x: i.x, y: i.y, w: i.w, h: i.h, text: i.text, text_size: i.size, color: i.color,
    align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: STYLE
  })
}

/**
 * Draws a view. The same places as before (every second of a search): only changed texts are updated. Other places:
 * the old widgets go and new ones are created, with the tap over the whole screen above the texts, below the buttons.
 */
function render({ items, tap }) {
  const places = JSON.stringify([tap, items.map((i) => [i.kind, i.x, i.y, i.w, i.h, i.size, i.id])])
  if (places !== drawn.places) {
    drawn.widgets.forEach((w) => deleteWidget(w))
    drawn = { places, items, widgets: [] }
    const add = (list) => drawn.widgets.push(...list.flatMap(create))
    const texts = items.filter((i) => i.kind !== 'button')
    add(texts)
    if (tap) {
      drawn.widgets.push(createWidget(widget.BUTTON, {
        x: 0, y: 0, w: 454, h: 454, text: '', normal_src: 'empty.png', press_src: 'empty.png', click_func: () => press(tap)
      }))
    }
    add(items.filter((i) => i.kind === 'button'))
    drawn.items = texts
    return
  }
  items.filter((i) => i.kind !== 'button').forEach((i, n) => {
    const old = drawn.items[n]
    if (i.kind !== 'text' || (i.text === old.text && i.color === old.color)) return
    drawn.widgets[n].setProperty(prop.MORE, { x: i.x, y: i.y, w: i.w, h: i.h, text: i.text, text_size: i.size, color: i.color })
    drawn.items[n] = i
  })
}

function draw() {
  const o = {
    s: state, now: seconds(), clock: fixClock, lang, base, result, note: storeNote, battery: batteryPct(),
    night: night(), trip: param ? param.trip : null, fallback: param === null,
    utc: clock.getTime(), tz: zone()
  }
  const { items, tap } = { pos: positionView, base: baseView, save: saveView, del: deleteView }[view](o)
  render({ items: [...items, backButton(o.lang, o.night)], tap })
}

// --- taps and GPS ----------------------------------------------------------------------------------------------------
function press(id) {
  try {
    pressed(id)
  } catch (e) {
    fail('press', e)
  }
}

/** To the watch face, not to the app list or the previous page. GPS stops in onDestroy; here too, in case that comes late. */
function leave() {
  stopGps()
  home()
}

/** A swipe to the right does the same as COFNIJ. Without it the system's own "back" still works. */
function swipe() {
  try {
    onGesture({
      callback: (event) => {
        if (event !== GESTURE_RIGHT) return false
        press('back')
        return true
      }
    })
  } catch (e) {
    console.log(`[pozycja] no gestures: ${e}`)
  }
}

function pressed(id) {
  if (id === 'back') {
    leave()
    return
  }
  if (id === 'replace') saveHere()
  else if (id === 'del') {
    const gone = deleteBase()
    if (gone) base = null
    result = gone ? 'deleted' : 'failed'
  } else if (id === 'keep') result = 'kept'
  else if (id === 'base') view = 'base'
  else if (id === 'save' || id === 'again') {
    if (id === 'save') view = 'save'
    result = null
    stopGps()
    startGps()
    return
  }
  draw()
}

function saveHere() {
  const b = makeBase(state.fix, now())
  const kept = saveBase(b)
  if (kept) base = b
  result = kept ? 'saved' : 'failed'
}

/** The 'save' view has a confirmed position: save it, but never replace a base somewhere else without asking. */
function fixToSave() {
  stopGps()
  if (base !== null && distance(state.fix, base) >= HERE_M) result = 'ask'
  else saveHere()
}

function tick() {
  try {
    read()
  } catch (e) {
    stopGps()
    fail('gps', e)
  }
}

function read() {
  if (gps === null) return
  const at = seconds()
  const status = gps.getStatus()
  const ok = status === 'A'
  const dd = { format: 'DD' }
  const keep = low ? 0 : KEEP_S // low battery: GPS off right after the fix
  state = step(state, at, status, ok ? degrees(gps.getLatitude(dd)) : null, ok ? degrees(gps.getLongitude(dd)) : null, keep)
  if (state.fixAt === at) fixClock = { hour: clock.getHours(), minute: clock.getMinutes() }
  if (view === 'save' && state.fix !== null && result === null) fixToSave()
  draw()
  if (state.phase === 'held' || state.phase === 'none') stopGps()
}

function startGps() {
  low = lowBattery()
  state = start(seconds())
  fixClock = null
  draw()
  if (view === 'del' || (view === 'base' && base === null)) return // no GPS needed: only a question, or no base to go to
  gps = new Geolocation()
  gps.start()
  timer = setInterval(tick, 1000)
  setPageBrightTime({ brightTime: (SEARCH_S + (low ? 0 : KEEP_S)) * 1000 }) // the screen stays on while it searches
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

/** The face's words: given to the page or, on some firmware, only to the app (app.js keeps them). */
function passed(raw) {
  const p = readParam(raw)
  if (p !== null) return p
  try {
    return readParam(getApp()._options.globalData.param)
  } catch {
    return null
  }
}

/** Registers a page that shows `first`; the view named by the face wins, in case the firmware opened another page. */
export function trailPage(first) {
  Page({
    onInit(raw) {
      param = passed(raw)
      view = param ? param.view : first
    },
    build() {
      try {
        lang = getLanguage() === POLISH ? 'pl' : 'en'
      } catch {
        lang = 'en'
      }
      swipe()
      try {
        base = loadBase()
        tellFace()
        startGps()
        if (view === 'del' && param && param.sure && base !== null) pressed('del')
      } catch (e) {
        fail('build', e)
      }
    },
    onDestroy() {
      stopGps() // leaving the app always turns GPS off
      try { offGesture() } catch { /* nothing registered */ }
    }
  })
}
