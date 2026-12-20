// Trail Pozycja: the pure logic (no Zepp imports), so it runs in node --test too.
//
// The watch only says "valid" (status 'A') or "not valid" ('V'). It gives no accuracy figure, so a position is shown
// as confirmed only after NEED valid readings in a row that agree with each other (within AGREE_M). One bad reading
// starts the count again. GPS is stopped after SEARCH_S without a fix, and KEEP_S after the fix or when the fix is
// lost (the last confirmed position stays on the screen with its time), so the app never keeps GPS on for long.

export const NEED = 3 // valid readings in a row, about 1 s apart
export const AGREE_M = 50 // they must be this close to each other
export const SEARCH_S = 180 // give up after 3 min without a fix
export const KEEP_S = 60 // after the fix: keep it live 1 min, then stop GPS and keep the last position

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
export function step(s, now, status, lat, lon) {
  if (s.phase === 'held' || s.phase === 'none') return s
  const ok = valid(status, lat, lon)
  const here = ok ? { lat, lon } : null
  let count = 0
  if (ok) count = s.last !== null && metres(s.last, here) <= AGREE_M ? s.count + 1 : 1
  const n = { ...s, count, last: here }
  if (s.phase === 'search') {
    if (count >= NEED) return { ...n, phase: 'fix', fix: here, fixAt: now, firstFixAt: now }
    if (now - s.since >= SEARCH_S) return { ...n, phase: 'none' }
    return n
  }
  // 'fix': follow the position while it stays valid. A lost fix stops: the last confirmed position stays, with its time
  if (!ok) return { ...s, phase: 'held' }
  const live = { ...n, fix: here, fixAt: now }
  return now - s.firstFixAt >= KEEP_S ? { ...live, phase: 'held' } : live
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

export const POLISH = 9 // getLanguage() code, as on the face

export const STR = {
  pl: {
    search: 'SZUKAM GPS…', fix: 'POZYCJA GPS', held: 'OSTATNIA POZYCJA', none: 'BRAK GPS',
    sky: 'wyjdź na otwarte niebo', at: 'z godz.', tell: 'podaj ratownikom · 112',
    noneHint: 'nie złapałem pozycji', again: 'SZUKAJ', refresh: 'ODŚWIEŻ'
  },
  en: {
    search: 'SEARCHING GPS…', fix: 'GPS POSITION', held: 'LAST POSITION', none: 'NO GPS',
    sky: 'go under open sky', at: 'at', tell: 'tell the rescuers · 112',
    noneHint: 'no position found', again: 'SEARCH', refresh: 'REFRESH'
  }
}

const pad2 = (n) => String(n).padStart(2, '0')

/** Everything the screen shows for a state: texts and whether the button is shown. `clock` = { hour, minute } of the fix. */
export function screen(s, now, lang, clock) {
  const t = STR[lang] || STR.en
  const dash = '-- . -----°'
  const pos = s.fix
  const base = {
    title: t[s.phase],
    lat: pos ? decimal(pos.lat, 'N', 'S') : dash,
    lon: pos ? decimal(pos.lon, 'E', 'W') : dash,
    dms: pos ? `${dms(pos.lat, 'N', 'S')}  ${dms(pos.lon, 'E', 'W')}` : '',
    ready: pos !== null,
    button: null,
    info: ''
  }
  if (s.phase === 'search') {
    const w = Math.max(0, now - s.since)
    return { ...base, info: `${t.sky} · ${Math.floor(w / 60)}:${pad2(w % 60)}` }
  }
  if (s.phase === 'fix') return { ...base, info: t.tell }
  if (s.phase === 'held') return { ...base, info: clock ? `${t.at} ${pad2(clock.hour)}:${pad2(clock.minute)} · 112` : t.tell, button: t.refresh }
  return { ...base, info: t.noneHint, button: t.again }
}
