// Trail Pozycja: what each view shows (texts, sizes, places), as plain data without Zepp imports, so the tests and the
// previews in the docs use exactly what the watch draws. Four views:
//   'pos'  where am I: the GPS position (the pin on TEREN, or the app opened from the watch's list)
//   'base' the way back: bearing and distance to the base, and the time left during a trip (DO BAZY)
//   'save' saves this place as the base (ZAPISZ BAZĘ TU)
//   'del'  deletes the base after a question (USUŃ BAZĘ), asked on the face or here; no GPS
import { LOW_BATTERY, HERE_M, decimal, dms, mgrs, distance, bearing, point8, far, lightCheck } from './gps.js'

export const POLISH = 9 // getLanguage() code, as on the face

export const STR = {
  pl: {
    search: 'SZUKAM GPS…', fix: 'POZYCJA GPS', held: 'OSTATNIA POZYCJA', none: 'BRAK GPS',
    sky: 'wyjdź na otwarte niebo', at: (t) => `z godz. ${t}`, noFix: 'nie złapałem pozycji',
    refresh: 'dotknij: odśwież', again: 'dotknij: szukaj', retry: 'dotknij: spróbuj',
    toBase: 'DO BAZY', searching: 'szukam GPS', here: 'jesteś przy bazie', noBase: 'brak zapisanej bazy',
    how1: 'zapisz ją w obozie:', how2: 'domek, ZAPISZ BAZĘ TU',
    points: ['północ', 'północny wschód', 'wschód', 'południowy wschód', 'południe', 'południowy zachód', 'zachód', 'północny zachód'],
    measured: (d, t) => (t ? `${d}, zmierzono ${t}` : d),
    backIn: 'wracaj za', goBack: 'WRACAJ TERAZ', late: '! NIE ZDĄŻYSZ', toDusk: 'do zmierzchu', toDawn: 'do świtu',
    saveTitle: 'ZAPIS BAZY', stay: 'zostań tu chwilę', saved: 'BAZA ZAPISANA', saved1: 'zostaje, aż zapiszesz', saved2: 'nową w innym miejscu',
    notSaved: 'baza nie zapisana', oldStays: 'stara baza zostaje', haveBase: 'MASZ JUŻ BAZĘ',
    from: (d, date) => `${d} stąd, z ${date}`, replaceAsk: 'zastąpić ją?', kept: 'BEZ ZMIAN', failed: 'NIE ZAPISANO',
    delAsk: 'USUNĄĆ BAZĘ?', savedOn: (d) => `zapisana ${d}`, deleted: 'BAZA USUNIĘTA', new1: 'nową zapiszesz tak:', notDeleted: 'NIE USUNIĘTO', stillThere: 'baza dalej zapisana',
    del: 'USUŃ', replace: 'ZASTĄP', keep: 'ZOSTAW', base: 'BAZA', saveHere: 'ZAPISZ TU',
    battery: (p) => `! bateria ${p}%`
  },
  en: {
    search: 'SEARCHING GPS…', fix: 'GPS POSITION', held: 'LAST POSITION', none: 'NO GPS',
    sky: 'go under open sky', at: (t) => `at ${t}`, noFix: 'no position found',
    refresh: 'tap: refresh', again: 'tap: search', retry: 'tap: try again',
    toBase: 'TO BASE', searching: 'searching GPS', here: 'at the base', noBase: 'no base saved',
    how1: 'save it at your camp:', how2: 'house, SAVE BASE HERE',
    points: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
    measured: (d, t) => (t ? `${d}, measured ${t}` : d),
    backIn: 'go back in', goBack: 'GO BACK NOW', late: '! TOO LATE', toDusk: 'to dusk', toDawn: 'to dawn',
    saveTitle: 'SAVING BASE', stay: 'stay here a moment', saved: 'BASE SAVED', saved1: 'kept until you save', saved2: 'a new one elsewhere',
    notSaved: 'base not saved', oldStays: 'the old base stays', haveBase: 'YOU HAVE A BASE',
    from: (d, date) => `${d} away, ${date}`, replaceAsk: 'replace it?', kept: 'NO CHANGE', failed: 'NOT SAVED',
    delAsk: 'DELETE BASE?', savedOn: (d) => `saved ${d}`, deleted: 'BASE DELETED', new1: 'to save a new one:', notDeleted: 'NOT DELETED', stillThere: 'the base is still saved',
    del: 'DELETE', replace: 'REPLACE', keep: 'KEEP OLD', base: 'BASE', saveHere: 'SAVE HERE',
    battery: (p) => `! battery ${p}%`
  }
}

const pad2 = (n) => String(n).padStart(2, '0')
const hhmm = (c) => (c ? `${pad2(c.hour)}:${pad2(c.minute)}` : '')
const hmin = (m) => `${Math.floor(m / 60)}h${pad2(m % 60)}`

/** Day: the face's colours. Night: amber like the face (no blue light). A state is never told by colour alone. */
export const COLORS = {
  day: { value: 0xffffff, text: 0xe9dcc0, minor: 0xa8a8a8, dim: 0x4a4a4a, title: 0x78c85a, accent: 0xe8ff6a, warn: 0xff9800, press: 0x4f8a3a },
  night: { value: 0xffb000, text: 0xff9800, minor: 0xff9800, dim: 0x7a4900, title: 0xff9800, accent: 0xffb000, warn: 0xffb000, press: 0xa86400 }
}

/** "! bateria 18%" below LOW_BATTERY %, else '' (0 or unknown = no reading). */
export function batteryLine(pct, lang) {
  const t = STR[lang] || STR.en
  return typeof pct === 'number' && pct > 0 && pct < LOW_BATTERY ? t.battery(Math.round(pct)) : ''
}

/**
 * What the face passed when it opened the app (see positionParam() in src/watchface): { v: view, n: 1 = night colours, y: 1 = deleting was confirmed on the face,
 * t, s, d: UTC minutes of the turnaround, civil dusk and the next dawn }. Null when nothing (readable) came.
 */
export function readParam(raw) {
  let p = raw
  if (typeof p === 'string') {
    try { p = JSON.parse(p) } catch { return null }
  }
  if (!p || typeof p !== 'object' || !['pos', 'base', 'save', 'del'].includes(p.v)) return null
  const ok = [p.t, p.s, p.d].every((v) => typeof v === 'number' && isFinite(v)) && p.t <= p.s && p.s <= p.d
  return { view: p.v, night: p.n === 1, sure: p.y === 1, trip: ok ? { turn: p.t, dusk: p.s, dawn: p.d } : null }
}

/** Width (px) of a text in the watch's system font: about 0.57 em per character (as on the face). */
export const textWidth = (text, size) => Math.ceil(text.length * 0.57 * size)

/** A centred line of text; `y` is its middle, the box as wide as the round screen there. */
function row(y, size, text, color) {
  const edge = Math.abs(y - 227) + size * 0.38
  const half = Math.floor(Math.sqrt(Math.max(0, 227 * 227 - edge * edge)))
  const h = Math.ceil(size * 1.36)
  return { kind: 'text', x: 227 - half, y: Math.round(y - h / 2), w: 2 * half, h, size, text, color }
}

function pill(y, size, text, color) {
  const w = Math.min(410, textWidth(text, size) + 36)
  return [
    { kind: 'rect', x: Math.round(227 - w / 2), y: y - 21, w, h: 42, radius: 21, color },
    row(y, size, text, 0x000000)
  ]
}

const button = (id, y, w, h, size, text) => ({ kind: 'button', id, x: Math.round(227 - w / 2), y: Math.round(y - h / 2), w, h, size, text })
const small = (id, text) => button(id, 356, 180, 46, 26, text)

/** COFNIJ (1.18.0): back to the watch face, in every view, in the same place as on the face's own pages. */
export const backButton = (lang, night) => ({
  kind: 'button', id: 'back', x: 147, y: 389, w: 160, h: 48, src: `b_back${night ? '_n' : ''}${lang === 'pl' ? '' : '_en'}.png`
})
const waited = (s, now) => {
  const w = Math.max(0, now - s.since)
  return `${Math.floor(w / 60)}:${pad2(w % 60)}`
}

/**
 * The position view. `o`: { s: GPS state (gps.js), now: seconds, clock: { hour, minute } of the fix, lang, night,
 * battery: %, fallback }. `fallback` = the app got no word from the face (opened from the watch's list, or this
 * firmware does not pass it): then a BAZA button, so the base can always be reached.
 * Every view returns { items, tap }: what to draw, and what a tap anywhere does ('again' or null).
 */
export function positionView(o) {
  const t = STR[o.lang] || STR.en
  const c = COLORS[o.night ? 'night' : 'day']
  const { s } = o
  const pos = s.fix
  const dash = '-- . -----°'
  const both = pos ? `${dms(pos.lat, 'N', 'S')}  ${dms(pos.lon, 'E', 'W')}` : '' // smaller for a longitude over 99°
  const items = [
    row(22, 20, batteryLine(o.battery, o.lang), c.warn),
    row(63, 30, t[s.phase], s.phase === 'fix' ? c.title : c.minor),
    row(125, 60, pos ? decimal(pos.lat, 'N', 'S') : dash, pos ? c.value : c.dim),
    row(185, 60, pos ? decimal(pos.lon, 'E', 'W') : dash, pos ? c.value : c.dim),
    row(241, 43, pos ? mgrs(pos.lat, pos.lon) : '', c.text),
    row(284, both.length > 25 ? 26 : 28, both, c.minor)
  ]
  const info = { search: t.sky, fix: '', held: o.clock ? t.at(hhmm(o.clock)) : '', none: t.noFix }[s.phase]
  const toBase = o.fallback && pos !== null
  items.push(row(toBase ? 317 : 321, 26, info, c.text))
  if (toBase) items.push(small('base', t.base))
  else items.push(row(356, 24, { search: waited(s, o.now), fix: '', held: t.refresh, none: t.again }[s.phase], c.minor))
  return { items, tap: s.phase === 'held' || s.phase === 'none' ? 'again' : null }
}

/** The lower half of DO BAZY: a warning, the turnaround, dusk or dawn; empty without a trip (unless it is too late). */
function timeItems(t, c, trip, late, nowMin) {
  if (late !== null) return [...pill(259, 30, t.late, c.accent), row(306, 46, hmin(Math.max(0, late - nowMin)), c.value), row(341, 23, t.toDusk, c.text)]
  if (!trip || nowMin >= trip.dawn) return []
  if (nowMin < trip.turn) return [row(256, 30, t.backIn, c.text), row(308, 62, hmin(trip.turn - nowMin), c.accent)]
  if (nowMin < trip.dusk) {
    return [...pill(259, 30, t.goBack, c.accent), row(306, 46, hmin(trip.dusk - nowMin), c.value), row(341, 23, t.toDusk, c.text)]
  }
  return [row(256, 30, t.toDawn, c.text), row(308, 62, hmin(trip.dawn - nowMin), c.accent)]
}

/**
 * The way back. `o` as above, plus base, trip (readParam) or null, utc: ms, tz: minutes east of UTC. The countdown is the
 * face's own, so the two never show different times. Only when the distance says you will be late for dusk (a straight
 * line × 1.3 at 4 km/h) the warning takes its place, also when no trip was started.
 */
export function baseView(o) {
  const t = STR[o.lang] || STR.en
  const c = COLORS[o.night ? 'night' : 'day']
  const { s, base } = o
  const battery = row(22, 20, batteryLine(o.battery, o.lang), c.warn)
  if (!base) {
    const items = [battery, row(110, 31, t.toBase, c.title), row(180, 36, t.noBase, c.value)]
    if (o.fallback) return { items: [...items, small('save', t.saveHere)], tap: null }
    return { items: [...items, row(248, 28, t.how1, c.text), row(290, 28, t.how2, c.text)], tap: null }
  }
  const nowMin = Math.floor(o.utc / 60000)
  const pos = s.fix
  const near = pos !== null && distance(pos, base) < HERE_M
  const check = pos !== null && !near ? lightCheck(pos, base, o.utc, o.tz) : { status: '' }
  const time = timeItems(t, c, o.trip, check.status === 'late' ? Math.floor(check.dusk / 60000) : null, nowMin)
  const off = time.length ? 0 : 40 // nothing below: the bearing moves to the middle
  const items = [battery, row(46 + off, 29, t.toBase, c.title)]
  if (pos === null) {
    const none = s.phase === 'none'
    items.push(row(108 + off, 42, none ? t.none : t.searching, none ? c.accent : c.value))
    items.push(row(160 + off, 27, none ? t.noFix : t.sky, c.text), row(202 + off, 25, none ? '' : waited(s, o.now), c.minor))
  } else {
    const line = t.measured(far(distance(pos, base)), hhmm(o.clock))
    if (near) items.push(row(126 + off, 40, t.here, c.value))
    else {
      const deg = bearing(pos, base)
      items.push(row(108 + off, 98, `${deg}°`, c.value), row(174 + off, 30, t.points[point8(deg)], c.text))
    }
    items.push(row(208 + off, 24, line, c.minor))
  }
  if (time.length) items.push({ kind: 'rect', x: 97, y: 230, w: 260, h: 2, radius: 0, color: c.dim }, ...time)
  const hint = { search: '', fix: '', held: t.refresh, none: t.again }[s.phase]
  if (o.fallback && pos !== null && !time.length) items.push(row(300, 25, hint, c.minor), small('save', t.saveHere))
  else items.push(time.length ? row(369, 21, hint, c.minor) : row(350, 25, hint, c.minor))
  return { items, tap: s.phase === 'held' || s.phase === 'none' ? 'again' : null }
}

/**
 * Saving the base. `o` as above, plus result: null (waiting for GPS), 'ask' (another base exists), 'saved', 'kept' or
 * 'failed' (the watch did not keep it; `note` says which storage failed, for a photo).
 */
export function saveView(o) {
  const t = STR[o.lang] || STR.en
  const c = COLORS[o.night ? 'night' : 'day']
  const { s, base } = o
  const items = [row(22, 20, batteryLine(o.battery, o.lang), c.warn)]
  if (o.result === 'saved') items.push(row(130, 38, t.saved, c.title), row(215, 32, t.saved1, c.text), row(258, 32, t.saved2, c.text))
  else if (o.result === 'kept') items.push(row(150, 38, t.kept, c.title), row(225, 32, t.oldStays, c.text))
  else if (o.result === 'failed') {
    items.push(row(130, 36, t.failed, c.accent), row(200, 32, t.notSaved, c.value), row(262, 22, o.note || '', c.minor), row(340, 26, t.retry, c.minor))
    return { items, tap: 'again' }
  } else if (o.result === 'ask') {
    items.push(row(82, 34, t.haveBase, c.title), row(132, 29, t.from(far(distance(s.fix, base)), `${pad2(base.day)}.${pad2(base.month)}`), c.text),
      row(178, 36, t.replaceAsk, c.value), button('replace', 250, 270, 66, 32, t.replace), button('keep', 332, 270, 66, 32, t.keep))
  } else if (s.phase === 'none') {
    items.push(row(105, 36, t.none, c.accent), row(170, 33, t.notSaved, c.value), row(222, 29, base ? t.oldStays : t.noFix, c.text), row(320, 27, t.again, c.minor))
    return { items, tap: 'again' }
  } else {
    items.push(row(95, 33, t.saveTitle, c.title), row(170, 44, t.searching, c.value), row(228, 32, t.stay, c.text), row(272, 27, t.sky, c.text), row(322, 27, waited(s, o.now), c.minor))
  }
  return { items, tap: null }
}

/** Deleting the base. `o`: lang, night, battery, base, result: null (the question), 'deleted', 'kept' or 'failed'. */
export function deleteView(o) {
  const t = STR[o.lang] || STR.en
  const c = COLORS[o.night ? 'night' : 'day']
  const items = [row(22, 20, batteryLine(o.battery, o.lang), c.warn)]
  if (o.result === 'deleted') items.push(row(130, 38, t.deleted, c.title), row(215, 28, t.new1, c.text), row(257, 28, t.how2, c.text))
  else if (o.result === 'failed') {
    items.push(row(130, 36, t.notDeleted, c.accent), row(200, 32, t.stillThere, c.value), row(300, 26, t.retry, c.minor))
    return { items, tap: 'del' }
  } else if (o.result === 'kept') items.push(row(150, 38, t.kept, c.title), row(225, 32, t.stillThere, c.text))
  else if (!o.base) items.push(row(200, 36, t.noBase, c.value))
  else {
    items.push(row(100, 36, t.delAsk, c.title), row(155, 29, t.savedOn(`${pad2(o.base.day)}.${pad2(o.base.month)} ${hhmm(o.base)}`), c.text),
      button('del', 240, 270, 66, 32, t.del), button('keep', 322, 270, 66, 32, t.keep))
  }
  return { items, tap: null }
}
