// Trail Pozycja (apps/pozycja): the mini app that shows the GPS position. Its logic is plain JS (page/gps.js).
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  NEED, SEARCH_S, KEEP_S, HERE_M, valid, degrees, metres, start, step, decimal, dms, screen, STR,
  mgrs, distance, bearing, point8, far, baseScreen, buttonText, makeBase, readBase,
  civilTwilight, walkMinutes, walkText, tzOffset, batteryLine
} from '../apps/pozycja/page/gps.js'

const root = join(import.meta.dirname, '..')
const read = (p) => readFileSync(join(root, p), 'utf8')
const KRK = [50.06142, 19.93721]

/** Feeds readings once a second from t0; each is [status, lat, lon]. */
function run(readings, t0 = 1000) {
  let s = start(t0)
  readings.forEach((r, i) => { s = step(s, t0 + i + 1, ...r) })
  return s
}

describe('valid', () => {
  test('only status A with real coordinates', () => {
    assert.equal(valid('A', ...KRK), true)
    assert.equal(valid('V', ...KRK), false)
    assert.equal(valid('A', null, null), false)
    assert.equal(valid('A', NaN, 19), false)
    assert.equal(valid('A', 91, 19), false)
    assert.equal(valid('A', 50, 181), false)
    assert.equal(valid('A', 0, 0), false, 'the empty 0,0 is not a position')
    assert.equal(valid('A', -33.86, 151.2), true, 'south and east')
  })
})

describe('degrees', () => {
  test('a number stays, a DMS object is converted', () => {
    assert.equal(degrees(50.5), 50.5)
    assert.ok(Math.abs(degrees({ direction: 'N', degrees: 50, minutes: 3, seconds: 41.1 }) - 50.06142) < 1e-4)
    assert.ok(degrees({ direction: 'W', degrees: 3, minutes: 30, seconds: 0 }) === -3.5)
    assert.equal(degrees(undefined), null)
    assert.equal(degrees({}), null)
  })
})

describe('fix gate: send nothing, show nothing until the fix is confirmed', () => {
  test(`needs ${NEED} valid readings in a row`, () => {
    const s = run([['A', ...KRK], ['A', ...KRK]])
    assert.equal(s.phase, 'search')
    assert.equal(s.fix, null)
    const f = run([['A', ...KRK], ['A', ...KRK], ['A', ...KRK]])
    assert.equal(f.phase, 'fix')
    assert.deepEqual(f.fix, { lat: KRK[0], lon: KRK[1] })
  })
  test('one invalid reading starts the count again', () => {
    const s = run([['A', ...KRK], ['A', ...KRK], ['V', 0, 0], ['A', ...KRK], ['A', ...KRK]])
    assert.equal(s.phase, 'search')
    assert.equal(run([['A', ...KRK], ['A', ...KRK], ['V', 0, 0], ['A', ...KRK], ['A', ...KRK], ['A', ...KRK]]).phase, 'fix')
  })
  test('readings that jump apart do not count as one fix', () => {
    const far = [KRK[0] + 0.01, KRK[1]] // about 1.1 km north
    assert.equal(run([['A', ...KRK], ['A', ...KRK], ['A', ...far]]).phase, 'search')
    assert.ok(metres({ lat: KRK[0], lon: KRK[1] }, { lat: far[0], lon: far[1] }) > 1000)
    assert.ok(metres({ lat: 50, lon: 20 }, { lat: 50.0001, lon: 20 }) < 12, '0.0001° of latitude is about 11 m')
  })
  test(`gives up after ${SEARCH_S} s without a fix`, () => {
    const s = run(Array.from({ length: SEARCH_S }, () => ['V', 0, 0]))
    assert.equal(s.phase, 'none')
    assert.equal(s.fix, null)
  })
  test(`after the fix: live for ${KEEP_S} s, then held (GPS off) with the last position`, () => {
    const moving = Array.from({ length: NEED + KEEP_S }, (_, i) => ['A', KRK[0] + i * 0.00001, KRK[1]])
    const s = run(moving)
    assert.equal(s.phase, 'held')
    assert.ok(Math.abs(s.fix.lat - (KRK[0] + (NEED + KEEP_S - 1) * 0.00001)) < 1e-9, 'the newest confirmed position')
    assert.equal(step(s, 99999, 'A', 1, 1), s, 'held: nothing changes until ODŚWIEŻ')
  })
  test('low battery (keep 0): GPS stops right after the confirmed fix', () => {
    let s = start(0)
    for (let i = 1; i <= NEED; i++) s = step(s, i, 'A', ...KRK, 0)
    assert.equal(s.phase, 'held')
    assert.deepEqual(s.fix, { lat: KRK[0], lon: KRK[1] })
    assert.equal(KEEP_S, 15, 'otherwise 15 s live (was 60 s before 1.13.0)')
  })
  test('a lost fix keeps the last confirmed position (held), never a guess', () => {
    const s = run([['A', ...KRK], ['A', ...KRK], ['A', ...KRK], ['V', 0, 0]])
    assert.equal(s.phase, 'held')
    assert.deepEqual(s.fix, { lat: KRK[0], lon: KRK[1] })
  })
})

describe('formats', () => {
  test('decimal degrees, 5 places, letter first', () => {
    assert.equal(decimal(50.061424, 'N', 'S'), 'N 50.06142°')
    assert.equal(decimal(-3.5, 'E', 'W'), 'W 3.50000°')
  })
  test('degrees, minutes, seconds', () => {
    assert.equal(dms(50.06142, 'N', 'S'), '50°03\'41.1"N')
    assert.equal(dms(19.93721, 'E', 'W'), '19°56\'14.0"E')
    assert.equal(dms(-0.5, 'E', 'W'), '0°30\'00.0"W')
    assert.equal(dms(49.9999999, 'N', 'S'), '50°00\'00.0"N', 'rounding carries over')
  })
})

describe('screen', () => {
  test('searching: dashes, no button, the waiting time', () => {
    const v = screen(start(1000), 1042, 'pl', null)
    assert.equal(v.title, 'SZUKAM GPS…')
    assert.equal(v.ready, false)
    assert.equal(v.lat, '-- . -----°')
    assert.deepEqual(v.buttons, [])
    assert.equal(v.grid, '')
    assert.equal(v.info, 'wyjdź na otwarte niebo · 0:42')
  })
  test('fix, held and none', () => {
    const f = run([['A', ...KRK], ['A', ...KRK], ['A', ...KRK]])
    const v = screen(f, 1004, 'pl', { hour: 16, minute: 5 })
    assert.equal(v.title, 'POZYCJA GPS')
    assert.equal(v.lat, 'N 50.06142°')
    assert.equal(v.lon, 'E 19.93721°')
    assert.equal(v.dms, '50°03\'41.1"N  19°56\'14.0"E')
    assert.equal(v.grid, '34U DA 2393 4600', 'MGRS, 10 m')
    assert.equal(v.info, '', 'no "podaj ratownikom" since 1.13.0: no advice on the screen')
    assert.deepEqual(v.buttons, ['base'])
    const h = screen({ ...f, phase: 'held' }, 1100, 'pl', { hour: 16, minute: 5 })
    assert.equal(h.title, 'OSTATNIA POZYCJA')
    assert.equal(h.info, 'z godz. 16:05', 'no 112 on the screen (1.12.5)')
    assert.deepEqual(h.buttons.map((b) => buttonText(b, 'pl')), ['ODŚWIEŻ', 'BAZA'])
    const n = screen({ ...start(0), phase: 'none' }, 200, 'en', null)
    assert.deepEqual([n.title, n.info, buttonText(n.buttons[0], 'en'), n.ready], ['NO GPS', 'no position found', 'SEARCH', false])
  })
  test('the same texts in Polish and English, short enough for the screen', () => {
    assert.deepEqual(Object.keys(STR.pl).sort(), Object.keys(STR.en).sort())
    const f = run([['A', -33.85678, -151.21529], ['A', -33.85678, -151.21529], ['A', -33.85678, -151.21529]])
    const v = screen(f, 0, 'pl', null)
    // the watch's system font: at most ~0.57 em per character; rows are 414 px wide
    for (const [line, size] of [[v.lat, 48], [v.lon, 48], [v.dms, 22], [v.grid, 36], [`${STR.pl.sky} · 2:59`, 22], [STR.en.search, 30]]) {
      assert.ok(line.length * size * 0.57 <= 414, `${line} fits`)
    }
    // base view rows (414 px) and the buttons: 30 px in 240 alone, 28 px in 170 side by side (1.15.0: 3 px bigger)
    for (const lang of ['pl', 'en']) {
      const t = STR[lang]
      for (const [line, size, width = 414] of [['124 km', 67], [`${t.azimuth} 359° (NW)`, 39], [t.noBase, 39, 440], [t.here, 39, 440],
        [t.saveHint, 23], [t.notSaved, 23], [`${t.baseFrom} 20.12 09:12`, 23], [t.inTime, 31],
        [`${t.walk('3,5 h')}, ${t.darkAt('16:18')}`, 25, 440], [t.battery(18), 25]]) {
        assert.ok(line.length * size * 0.57 <= width, `${line} fits`)
      }
      for (const pill of [t.late, t.dark]) assert.ok(pill.length * 25 * 0.57 + 36 <= 440, `${pill} fits its pill`)
      for (const id of ['again']) assert.ok(buttonText(id, lang).length * 30 * 0.57 <= 220, id)
      for (const id of ['refresh', 'base', 'position', 'save', 'delete', 'sure']) {
        assert.ok(buttonText(id, lang).length * 28 * 0.57 <= 160, `${lang} ${buttonText(id, lang)} fits`)
      }
    }
  })
})

describe('MGRS grid reference', () => {
  test('known places (checked against the mgrs library, WGS84)', () => {
    assert.equal(mgrs(...KRK), '34U DA 2393 4600', 'Kraków')
    assert.equal(mgrs(49.2325, 19.9817), '34U DV 2586 5380', 'Kasprowy Wierch')
    assert.equal(mgrs(-33.9, 18.4), '34H BH 5958 4588', 'southern hemisphere')
    assert.equal(mgrs(60, 5), '32V KM 7697 5815', 'Norway: zone 32')
    assert.equal(mgrs(78, 15), '33X WG 0000 5836', 'Svalbard: zone 33')
    assert.equal(mgrs(85, 10), '', 'beyond 84° N: no MGRS')
    assert.equal(mgrs(null, 10), '')
  })
})

describe('base: the way back to a saved place', () => {
  const here = { lat: KRK[0], lon: KRK[1] }
  const car = makeBase({ lat: 50.0478, lon: 19.9152 }, { day: 20, month: 12, hour: 9, minute: 12 })
  test('distance and true bearing', () => {
    assert.ok(Math.abs(distance(here, car) - 2182) < 5, `${distance(here, car)}`)
    assert.equal(bearing(here, car), 226)
    assert.equal(bearing(car, here), 46, 'back the other way')
    assert.equal(bearing({ lat: 50, lon: 20 }, { lat: 51, lon: 20 }), 0)
    assert.deepEqual([0, 44, 46, 226, 350].map(point8), ['N', 'NE', 'NE', 'SW', 'N'])
    assert.deepEqual([24, 850, 2182, 15430, 123456].map(far), ['20 m', '850 m', '2.2 km', '15.4 km', '123 km'])
  })
  test('one base: saved, near, none, and a second tap to delete it', () => {
    const v = baseScreen(here, car, 'pl', false)
    assert.deepEqual(v, { title: 'DO BAZY', dist: '2.2 km', az: 'azymut 226° (SW)', info: 'baza z 20.12 09:12',
      status: '', light: '', why: '', buttons: ['position', 'delete'] })
    assert.deepEqual(baseScreen(here, car, 'pl', true).buttons, ['position', 'sure'], 'USUŃ BAZĘ asks NA PEWNO? first')
    const near = baseScreen(here, makeBase({ lat: here.lat + 0.0001, lon: here.lon }, car), 'pl', false)
    assert.equal(near.az, 'jesteś przy bazie', `closer than ${HERE_M} m: no direction`)
    assert.equal(baseScreen(here, car, 'pl', false, true).info, 'nie zapisano, tylko do wyjścia', 'a failed save is said')
    const none = baseScreen(here, null, 'en', false)
    assert.deepEqual([none.title, none.az, none.buttons], ['BASE', 'no base saved', ['position', 'save']])
  })
  test('back before dark? (1.13.0): plain words, a "!" pill when not', () => {
    const at = (h, m) => Date.UTC(2026, 11, 20, h - 1, m) // 20 Dec 2026, Poland (UTC+1)
    const ok = baseScreen(here, car, 'pl', false, false, at(13, 0), 60)
    assert.deepEqual([ok.status, ok.light, ok.why], ['ok', 'zdążysz przed zmrokiem', 'dojście ~45 min, ciemno o 16:18'])
    const hut = makeBase({ lat: 50.1310, lon: 19.8320 }, car)
    const late = baseScreen(here, hut, 'pl', false, false, at(14, 30), 60)
    assert.deepEqual([late.status, late.light, late.why], ['late', '! NIE ZDĄŻYSZ PRZED ZMROKIEM', 'dojście ~3,5 h, ciemno o 16:18'])
    const dark = baseScreen(here, car, 'pl', false, false, at(17, 30), 60)
    assert.deepEqual([dark.status, dark.light, dark.why], ['dark', '! JUŻ CIEMNO', 'dojście ~45 min'])
    assert.equal(baseScreen(here, car, 'pl', false, false, at(5, 0), 60).status, 'dark', 'before civil dawn it is dark too')
    const en = baseScreen(here, car, 'en', false, false, at(13, 0), 60)
    assert.deepEqual([en.light, en.why], ['back before dark', 'walk ~45 min, dark at 16:18'])
    assert.equal(baseScreen(here, car, 'pl', false, false, null).status, '', 'no clock: no guess')
  })
  test('civil twilight from the GPS position (checked against the astral library)', () => {
    const hhmm = (ms, tz) => new Date(ms + tz * 60000).toISOString().slice(11, 16)
    const krk = civilTwilight(here.lat, here.lon, Date.UTC(2026, 11, 20, 12), 60)
    assert.deepEqual([hhmm(krk.dawn, 60), hhmm(krk.dusk, 60)], ['06:57', '16:18'], 'astral: 06:56 / 16:18')
    const june = civilTwilight(here.lat, here.lon, Date.UTC(2026, 5, 21, 12), 120)
    assert.deepEqual([hhmm(june.dawn, 120), hhmm(june.dusk, 120)], ['03:45', '21:38'], 'astral: 03:45 / 21:38')
    const syd = civilTwilight(-33.86, 151.21, Date.UTC(2026, 11, 20, 2), 660)
    assert.deepEqual([hhmm(syd.dawn, 660), hhmm(syd.dusk, 660)], ['05:11', '20:34'], 'Sydney, astral: 05:11 / 20:35')
    assert.deepEqual(civilTwilight(78, 15, Date.UTC(2026, 5, 21, 12), 120), { always: 'light' }, 'Svalbard, June')
    assert.deepEqual(civilTwilight(78, 15, Date.UTC(2026, 11, 21, 12), 60), { always: 'dark' }, 'Svalbard, December')
  })
  test('walking time and the time zone', () => {
    assert.equal(walkText(walkMinutes(2200), 'pl'), '45 min', '2.2 km × 1.3 at 4 km/h')
    assert.equal(walkText(60, 'pl'), '1 h')
    assert.equal(walkText(200, 'pl'), '3,5 h')
    assert.equal(walkText(90, 'en'), '1.5 h')
    assert.equal(walkText(1, 'pl'), '5 min')
    assert.equal(tzOffset(13 * 60, Date.UTC(2026, 11, 20, 12)), 60)
    assert.equal(tzOffset(0, Date.UTC(2026, 11, 20, 23)), 60, 'across midnight')
    assert.equal(tzOffset(20 * 60, Date.UTC(2026, 11, 21, 6)), -600, 'west of UTC')
  })
  test('low battery: one short line below 20 %', () => {
    assert.equal(batteryLine(18, 'pl'), '! bateria 18%')
    assert.equal(batteryLine(18.4, 'en'), '! battery 18%')
    for (const pct of [20, 87, 0, undefined, null, NaN]) assert.equal(batteryLine(pct, 'pl'), '', String(pct))
  })
  test('a saved base is read back; broken data is ignored', () => {
    assert.deepEqual(readBase(JSON.stringify(car)), car)
    assert.deepEqual(readBase(car), car)
    for (const bad of ['', 'nonsense', '{"lat":0,"lon":0}', null, undefined, '{"lat":95,"lon":10}']) assert.equal(readBase(bad), null, String(bad))
  })
})

describe('mini app files', () => {
  const app = JSON.parse(read('apps/pozycja/app.json'))
  const pkg = JSON.parse(read('package.json'))
  test('app.json: own id, the version of the face, only the GPS permission, T-Rex 2 only, API 2.1', () => {
    assert.equal(app.app.appType, 'app')
    assert.equal(app.app.appId, 1085519)
    assert.match(read('src/watchface/index.js'), /POSITION_APP_ID = 1085519/, 'the face opens this id')
    assert.equal(app.app.version.name, pkg.version)
    assert.deepEqual(app.permissions, ['device:os.geolocation'])
    assert.equal(app.runtime.apiVersion.minVersion, '2.1.0', 'Geolocation starts at API 2.1 (T-Rex 2 has 2.1)')
    assert.deepEqual(app.targets.trex2.platforms.map((p) => p.deviceSource).sort(), [418, 419])
    assert.deepEqual(app.targets.trex2.module.page.pages, ['page/index'])
  })
  test('the page uses only APIs from level 2.1 or older and always stops GPS', () => {
    const src = read('apps/pozycja/page/index.js')
    const imports = [...src.matchAll(/import \{([^}]+)\} from '(@zos\/[a-z]+)'/g)].map((m) => `${m[2]}:${m[1].trim()}`)
    assert.deepEqual(imports, [
      '@zos/ui:createWidget, widget, align, prop, text_style',
      '@zos/sensor:Geolocation, Time, Battery',
      '@zos/settings:getLanguage',
      '@zos/display:setPageBrightTime',
      '@zos/storage:localStorage',
      '@zos/fs:openSync, readSync, writeSync, closeSync, statSync, O_RDONLY, O_WRONLY, O_CREAT, O_TRUNC'
    ])
    assert.match(src, /onDestroy\(\) \{\s*stopGps\(\)/, 'leaving the app turns GPS off')
    assert.ok(src.includes('hmFS.SysProSetChars(BASE_KEY') && src.includes('localStorage.setItem(BASE_KEY') && src.includes('writeSync({ fd'), 'the base is kept in a file and two stores')
    assert.ok(!/fetch|messaging|@zos\/ble/.test(src), 'nothing is sent anywhere')
  })
})
