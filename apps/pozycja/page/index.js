// Trail Pozycja: shows the current GPS position in big digits, only after a confirmed fix (see gps.js).
// Nothing is sent anywhere. GPS runs only while this screen is open, at most SEARCH_S + KEEP_S seconds.
import { createWidget, widget, align, prop, text_style } from '@zos/ui'
import { Geolocation, Time } from '@zos/sensor'
import { getLanguage } from '@zos/settings'
import { setPageBrightTime } from '@zos/display'
import { SEARCH_S, KEEP_S, POLISH, start, step, screen, degrees } from './gps'

const WHITE = 0xffffff
const GREY = 0x9a9a9a
const DIM = 0x4a4a4a
const GREEN = 0x78c85a // the face's moss green; the state is also told by the title and by the dashes

let gps = null
let timer = null
let state = null
let ui = null
let lang = 'en'
let fixClock = null // { hour, minute } of the last confirmed reading, from the watch clock (local time)
const clock = new Time()
const seconds = () => Math.floor(clock.getTime() / 1000)
const STYLE = text_style.ELLIPSIS !== undefined ? text_style.ELLIPSIS : text_style.NONE // cut, never scroll

function text(y, h, size, color) {
  return createWidget(widget.TEXT, {
    x: 20, y, w: 414, h, text: '', text_size: size, color,
    align_h: align.CENTER_H, align_v: align.CENTER_V, text_style: STYLE
  })
}

function draw() {
  const v = screen(state, seconds(), lang, fixClock)
  ui.title.setProperty(prop.MORE, { text: v.title, color: v.ready ? GREEN : GREY })
  ui.lat.setProperty(prop.MORE, { text: v.lat, color: v.ready ? WHITE : DIM })
  ui.lon.setProperty(prop.MORE, { text: v.lon, color: v.ready ? WHITE : DIM })
  ui.dms.setProperty(prop.TEXT, v.dms)
  ui.info.setProperty(prop.TEXT, v.info)
  ui.button.setProperty(prop.VISIBLE, v.button !== null)
  if (v.button !== null) ui.button.setProperty(prop.TEXT, v.button)
}

function tick() {
  if (gps === null) return
  const now = seconds()
  const status = gps.getStatus()
  const ok = status === 'A'
  const dd = { format: 'DD' }
  state = step(state, now, status, ok ? degrees(gps.getLatitude(dd)) : null, ok ? degrees(gps.getLongitude(dd)) : null)
  if (state.fixAt === now) fixClock = { hour: clock.getHours(), minute: clock.getMinutes() }
  draw()
  if (state.phase === 'held' || state.phase === 'none') stopGps()
}

function startGps() {
  state = start(seconds())
  fixClock = null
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
    lang = getLanguage() === POLISH ? 'pl' : 'en'
    ui = {
      title: text(70, 40, 30, GREY),
      lat: text(122, 62, 48, DIM),
      lon: text(184, 62, 48, DIM),
      dms: text(250, 32, 24, GREY),
      info: text(286, 32, 22, GREY),
      button: createWidget(widget.BUTTON, {
        x: 107, y: 334, w: 240, h: 72, radius: 36, text: '', text_size: 34, color: 0x000000,
        normal_color: GREEN, press_color: 0x4f8a3a, click_func: () => { stopGps(); startGps() }
      })
    }
    startGps()
  },
  onDestroy() {
    stopGps() // leaving the app always turns GPS off
  }
})
