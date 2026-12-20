// Trail Pozycja: the pure logic (no Zepp imports), so it runs in node --test too.
//
// The watch only says "valid" (status 'A') or "not valid" ('V'). It gives no accuracy figure, so a position is shown
// as confirmed only after NEED valid readings in a row that agree with each other (within AGREE_M). One bad reading
// starts the count again. GPS is stopped after SEARCH_S without a fix, and KEEP_S after the fix or when the fix is
// lost (the last confirmed position stays on the screen with its time), so the app never keeps GPS on for long.
// Since 1.13.0 KEEP_S is 15 s, and 0 below LOW_BATTERY % (GPS stops right after the fix).

export const NEED = 3 // valid readings in a row, about 1 s apart
export const AGREE_M = 50 // they must be this close to each other
export const SEARCH_S = 180 // give up after 3 min without a fix
export const KEEP_S = 15 // after the fix: keep it live 15 s, then stop GPS and keep the last position
export const LOW_BATTERY = 20 // below this %: GPS stops right after the fix, and the screen says so

/** A reading is usable: status 'A', real numbers in range, not the empty 0,0 some receivers report. */
export function valid(status, lat, lon) {
  if (status !== 'A') return false
  if (typeof lat !== 'number' || typeof lon !== 'number' || !isFinite(lat) || !isFinite(lon)) return false
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return false
  return !(Math.abs(lat) < 1e-6 && Math.abs(lon) < 1e-6)
}

/** Decimal degrees from what getLatitude() / getLongitude() return: a number, or a DMS object on some firmware. */
export function degrees(v) {
  if (typeof v === 'number') return v
  if (v === null || typeof v !== 'object' || typeof v.degrees !== 'number') return null
  const d = Math.abs(v.degrees) + (Number(v.minutes) || 0) / 60 + (Number(v.seconds) || 0) / 3600
  return v.direction === 'S' || v.direction === 'W' || v.degrees < 0 ? -d : d
}

/** Distance in metres (equirectangular: plenty for readings a few metres apart). */
export function metres(a, b) {
  const rad = Math.PI / 180
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad)
  const y = (b.lat - a.lat) * rad
  return Math.sqrt(x * x + y * y) * 6371000
}

/** The start: searching, nothing counted. `now` in seconds. */
export function start(now) {
  return { phase: 'search', since: now, count: 0, last: null, fix: null, fixAt: null, firstFixAt: null }
}

/**
 * One reading (once a second). Phases: 'search' (no fix yet) -> 'fix' (confirmed, live) -> 'held' (GPS stopped,
 * last position kept) or 'none' (gave up without a fix). Returns the new state; the old one is not changed.
 */
export function step(s, now, status, lat, lon, keep = KEEP_S) {
  if (s.phase === 'held' || s.phase === 'none') return s
  const ok = valid(status, lat, lon)
  const here = ok ? { lat, lon } : null
  let count = 0
  if (ok) count = s.last !== null && metres(s.last, here) <= AGREE_M ? s.count + 1 : 1
  const n = { ...s, count, last: here }
  if (s.phase === 'search') {
    if (count >= NEED) return { ...n, phase: keep <= 0 ? 'held' : 'fix', fix: here, fixAt: now, firstFixAt: now }
    if (now - s.since >= SEARCH_S) return { ...n, phase: 'none' }
    return n
  }
  // 'fix': follow the position while it stays valid. A lost fix stops: the last confirmed position stays, with its time
  if (!ok) return { ...s, phase: 'held' }
  const live = { ...n, fix: here, fixAt: now }
  return now - s.firstFixAt >= keep ? { ...live, phase: 'held' } : live
}

/** "N 50.06142°" — 5 decimals is about 1 m. */
export function decimal(v, pos, neg) {
  return `${v < 0 ? neg : pos} ${Math.abs(v).toFixed(5)}°`
}

/** "50°03'41.1\"N" — the form many rescue services and paper maps use. */
export function dms(v, pos, neg) {
  let a = Math.abs(v)
  let d = Math.floor(a)
  let m = Math.floor((a - d) * 60)
  let sec = Math.round(((a - d) * 60 - m) * 600) / 10
  if (sec >= 60) { sec = 0; m += 1 }
  if (m >= 60) { m = 0; d += 1 }
  return `${d}°${String(m).padStart(2, '0')}'${sec.toFixed(1).padStart(4, '0')}"${v < 0 ? neg : pos}`
}

/** Great-circle distance in metres (haversine: right also for a base many kilometres away). */
export function distance(a, b) {
  const rad = Math.PI / 180
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Initial bearing from a to b, degrees from geographic (true) north, 0..359. */
export function bearing(a, b) {
  const rad = Math.PI / 180
  const dl = (b.lon - a.lon) * rad
  const y = Math.sin(dl) * Math.cos(b.lat * rad)
  const x = Math.cos(a.lat * rad) * Math.sin(b.lat * rad) - Math.sin(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos(dl)
  return ((Math.round(Math.atan2(y, x) / rad) % 360) + 360) % 360
}

const POINTS8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
/** "N", "NE", ... for a bearing. */
export function point8(deg) {
  return POINTS8[Math.round(deg / 45) % 8]
}

/** "850 m", "2.2 km", "124 km". */
export function far(m) {
  if (m < 1000) return `${Math.round(m / 10) * 10} m`
  return m < 99950 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m / 1000)} km`
}

/** Closer than this the GPS error (a few metres to tens of metres) makes the direction meaningless. */
export const HERE_M = 30

/**
 * MGRS grid reference (WGS84), 10 m precision: "34U DA 2393 4600". The military grid; Polish topographic maps and
 * mountain rescue use the same UTM grid. '' near the poles (beyond 84°N / 80°S, where MGRS uses another system).
 */
export function mgrs(lat, lon) {
  if (typeof lat !== 'number' || typeof lon !== 'number' || lat > 84 || lat < -80) return ''
  let zone = Math.floor((lon + 180) / 6) + 1
  if (zone > 60) zone = 60
  if (lat >= 56 && lat < 64 && lon >= 3 && lon < 12) zone = 32 // Norway
  if (lat >= 72) { // Svalbard
    if (lon >= 0 && lon < 9) zone = 31
    else if (lon >= 9 && lon < 21) zone = 33
    else if (lon >= 21 && lon < 33) zone = 35
    else if (lon >= 33 && lon < 42) zone = 37
  }
  const rad = Math.PI / 180
  const a = 6378137
  const f = 1 / 298.257223563
  const e2 = f * (2 - f)
  const ep2 = e2 / (1 - e2)
  const k0 = 0.9996
  const phi = lat * rad
  const lam0 = ((zone - 1) * 6 - 180 + 3) * rad
  const n = a / Math.sqrt(1 - e2 * Math.sin(phi) ** 2)
  const t = Math.tan(phi) ** 2
  const c = ep2 * Math.cos(phi) ** 2
  const A = Math.cos(phi) * (lon * rad - lam0)
  const m = a * ((1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256) * phi -
    ((3 * e2) / 8 + (3 * e2 ** 2) / 32 + (45 * e2 ** 3) / 1024) * Math.sin(2 * phi) +
    ((15 * e2 ** 2) / 256 + (45 * e2 ** 3) / 1024) * Math.sin(4 * phi) - ((35 * e2 ** 3) / 3072) * Math.sin(6 * phi))
  const east = k0 * n * (A + ((1 - t + c) * A ** 3) / 6 + ((5 - 18 * t + t ** 2 + 72 * c - 58 * ep2) * A ** 5) / 120) + 500000
  let north = k0 * (m + n * Math.tan(phi) * (A ** 2 / 2 + ((5 - t + 9 * c + 4 * c ** 2) * A ** 4) / 24 +
    ((61 - 58 * t + t ** 2 + 600 * c - 330 * ep2) * A ** 6) / 720))
  if (lat < 0) north += 10000000
  const band = 'CDEFGHJKLMNPQRSTUVWXX'[Math.floor((lat + 80) / 8)]
  const set = (zone - 1) % 6 // the 100 km square letters repeat every 6 zones
  const col = ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'][set % 3][Math.floor(east / 100000) - 1]
  const rows = 'ABCDEFGHJKLMNPQRSTUV'
  const row = rows[(Math.floor(north / 100000) + (set % 2 === 1 ? 5 : 0)) % 20]
  const e = String(Math.floor((east % 100000) / 10)).padStart(4, '0')
  const no = String(Math.floor((north % 100000) / 10)).padStart(4, '0')
  return `${zone}${band} ${col}${row} ${e} ${no}`
}

export const POLISH = 9 // getLanguage() code, as on the face

export const STR = {
  pl: {
    search: 'SZUKAM GPS…', fix: 'POZYCJA GPS', held: 'OSTATNIA POZYCJA', none: 'BRAK GPS',
    sky: 'wyjdź na otwarte niebo', at: 'z godz.',
    noneHint: 'nie złapałem pozycji', again: 'SZUKAJ', refresh: 'ODŚWIEŻ',
    base: 'BAZA', toBase: 'DO BAZY', position: 'POZYCJA', saveHere: 'ZAPISZ TU', deleteBase: 'USUŃ BAZĘ', sure: 'NA PEWNO?',
    noBase: 'brak zapisanej bazy', saveHint: 'zapisz, dokąd chcesz wrócić', baseFrom: 'baza z',
    azimuth: 'azymut', here: 'jesteś przy bazie',
    notSaved: 'nie zapisano, tylko do wyjścia',
    inTime: 'zdążysz przed zmrokiem', late: '! NIE ZDĄŻYSZ PRZED ZMROKIEM', dark: '! JUŻ CIEMNO',
    walk: (t) => `dojście ok. ${t}`, darkAt: (t) => `ciemno o ${t}`, battery: (p) => `! bateria ${p}%`, dec: ','
  },
  en: {
    search: 'SEARCHING GPS…', fix: 'GPS POSITION', held: 'LAST POSITION', none: 'NO GPS',
    sky: 'go under open sky', at: 'at',
    noneHint: 'no position found', again: 'SEARCH', refresh: 'REFRESH',
    base: 'BASE', toBase: 'TO BASE', position: 'POSITION', saveHere: 'SAVE HERE', deleteBase: 'DELETE', sure: 'SURE?',
    noBase: 'no base saved', saveHint: 'save the place to come back to', baseFrom: 'base from',
    azimuth: 'bearing', here: 'you are at the base',
    notSaved: 'not saved: only until you leave',
    inTime: 'back before dark', late: '! DARK BEFORE YOU ARRIVE', dark: '! ALREADY DARK',
    walk: (t) => `walk about ${t}`, darkAt: (t) => `dark at ${t}`, battery: (p) => `! battery ${p}%`, dec: '.'
  }
}

const pad2 = (n) => String(n).padStart(2, '0')

/**
 * Everything the position view shows for a state: texts and the buttons, by id ('refresh', 'again', 'base').
 * `clock` = { hour, minute } of the fix.
 */
export function screen(s, now, lang, clock) {
  const t = STR[lang] || STR.en
  const dash = '-- . -----°'
  const pos = s.fix
  const base = {
    title: t[s.phase],
    lat: pos ? decimal(pos.lat, 'N', 'S') : dash,
    lon: pos ? decimal(pos.lon, 'E', 'W') : dash,
    dms: pos ? `${dms(pos.lat, 'N', 'S')}  ${dms(pos.lon, 'E', 'W')}` : '',
    grid: pos ? mgrs(pos.lat, pos.lon) : '',
    ready: pos !== null,
    buttons: [],
    info: ''
  }
  if (s.phase === 'search') {
    const w = Math.max(0, now - s.since)
    return { ...base, info: `${t.sky} · ${Math.floor(w / 60)}:${pad2(w % 60)}` }
  }
  // 1.13.0: no "podaj ratownikom" (the user: no advice on the screen); a held position still tells its time
  if (s.phase === 'fix') return { ...base, buttons: ['base'] }
  if (s.phase === 'held') return { ...base, info: clock ? `${t.at} ${pad2(clock.hour)}:${pad2(clock.minute)}` : '', buttons: ['refresh', 'base'] }
  return { ...base, info: t.noneHint, buttons: ['again'] }
}

/** Button texts by id. */
export function buttonText(id, lang) {
  const t = STR[lang] || STR.en
  return { again: t.again, refresh: t.refresh, base: t.base, position: t.position, save: t.saveHere, delete: t.deleteBase, sure: t.sure }[id]
}

/** A base to keep: the confirmed position and when it was saved ({ day, month, hour, minute } from the watch clock). */
export function makeBase(fix, when) {
  return { lat: fix.lat, lon: fix.lon, day: when.day, month: when.month, hour: when.hour, minute: when.minute }
}

/** A saved base read back from storage, or null if it is missing or broken. */
export function readBase(v) {
  let b = v
  if (typeof b === 'string') {
    try { b = JSON.parse(b) } catch { return null }
  }
  if (!b || typeof b !== 'object' || !valid('A', b.lat, b.lon)) return null
  return b
}

/** "! bateria 18%" below LOW_BATTERY %, else '' (0 or unknown = no reading). */
export function batteryLine(pct, lang) {
  const t = STR[lang] || STR.en
  return typeof pct === 'number' && pct > 0 && pct < LOW_BATTERY ? t.battery(Math.round(pct)) : ''
}

/** Time zone in minutes east of UTC, from the watch's local clock and its UTC time (ms), as on the face. */
export function tzOffset(localMinutes, utcMs) {
  const utc = Math.floor(utcMs / 60000) % 1440
  return ((localMinutes - utc + 2160) % 1440) - 720
}

const RAD = Math.PI / 180

/**
 * Civil dawn and dusk (the sun 6° below the horizon: the end of usable daylight) at the GPS position, for the local
 * calendar day of `utcMs` (`tz` minutes east of UTC). UTC ms; { always: 'light' | 'dark' } in polar day / night.
 * Low-precision almanac formulas (as on the face), well within a minute.
 */
export function civilTwilight(lat, lon, utcMs, tz) {
  const day = Math.floor((utcMs + tz * 60000) / 86400000) // local calendar day, as days since 1970
  const d = day - 10957 // days since 2000-01-01 12:00 UTC, at the day's noon
  const L = (280.46 + 0.9856474 * d) % 360
  const g = (357.528 + 0.9856003 * d) * RAD
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD
  const eps = (23.439 - 0.0000004 * d) * RAD
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam))
  let eot = L - Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) / RAD
  eot = ((eot % 360) + 540) % 360 - 180
  const noon = day * 86400000 + (720 - 4 * lon - 4 * eot) * 60000 // solar noon, UTC ms
  const c = (Math.sin(-6 * RAD) - Math.sin(lat * RAD) * Math.sin(dec)) / (Math.cos(lat * RAD) * Math.cos(dec))
  if (c > 1) return { always: 'dark' }
  if (c < -1) return { always: 'light' }
  const half = (Math.acos(c) / RAD) * 4 * 60000
  return { dawn: noon - half, dusk: noon + half }
}

/** Walking time back (minutes): the straight line × WINDING (paths wind), at WALK_KMH. */
export const WINDING = 1.3
export const WALK_KMH = 4
export function walkMinutes(m) {
  return (m * WINDING) / ((WALK_KMH * 1000) / 60)
}

/** "45 min", "1 h", "1,5 h" (half hours above an hour; at least 5 min). */
export function walkText(min, lang) {
  const t = STR[lang] || STR.en
  if (min < 55) return `${Math.max(5, Math.round(min / 5) * 5)} min`
  const h = Math.round(min / 30) / 2
  return `${String(h).replace('.', t.dec)} h`
}

/**
 * Will the walk back end before dark? `now` UTC ms, `tz` minutes east of UTC. Returns { status, why }: status
 * 'ok' (green line "zdążysz przed zmrokiem"), 'late' or 'dark' (a "!" pill), '' when there is no dusk today
 * (polar day: only the walking time).
 */
export function lightCheck(fix, base, now, tz, lang) {
  const t = STR[lang] || STR.en
  const walk = walkMinutes(distance(fix, base))
  const walkLine = t.walk(walkText(walk, lang))
  const tw = civilTwilight(fix.lat, fix.lon, now, tz)
  if (tw.always === 'light') return { status: '', why: walkLine }
  if (tw.always === 'dark' || now < tw.dawn || now >= tw.dusk) return { status: 'dark', why: walkLine }
  const at = new Date(tw.dusk + tz * 60000)
  const why = `${walkLine}, ${t.darkAt(`${pad2(at.getUTCHours())}:${pad2(at.getUTCMinutes())}`)}`
  return { status: now + walk * 60000 <= tw.dusk ? 'ok' : 'late', why }
}

/**
 * The base view: distance and true bearing from the confirmed position `fix` to the saved `base`, or how to save one.
 * One base only (the user's wish): save it, check the way back, or delete it and save a new one. `armed` = USUŃ BAZĘ
 * was tapped once: the second tap (NA PEWNO?) deletes it, so one stray tap cannot lose it.
 * `notSaved` = the watch did not keep it: shown instead of the save time, so nobody walks off trusting it.
 */
export function baseScreen(fix, base, lang, armed, notSaved = false, now = null, tz = 0) {
  const t = STR[lang] || STR.en
  if (!base) return { title: t.base, dist: '', az: t.noBase, info: t.saveHint, status: '', light: '', why: '', buttons: ['position', 'save'] }
  const d = distance(fix, base)
  const when = notSaved ? t.notSaved : `${t.baseFrom} ${pad2(base.day)}.${pad2(base.month)} ${pad2(base.hour)}:${pad2(base.minute)}`
  const buttons = ['position', armed ? 'sure' : 'delete']
  if (d < HERE_M) return { title: t.toBase, dist: far(d), az: t.here, info: when, status: '', light: '', why: '', buttons }
  const deg = bearing(fix, base)
  // 1.13.0: will you be back before dark? One plain line (green) or a "!" pill, and below it why
  const check = typeof now === 'number' ? lightCheck(fix, base, now, tz, lang) : { status: '', why: '' }
  const light = { ok: t.inTime, late: t.late, dark: t.dark }[check.status] || ''
  return { title: t.toBase, dist: far(d), az: `${t.azimuth} ${deg}° (${point8(deg)})`, info: when, status: check.status, light, why: check.why, buttons }
}
