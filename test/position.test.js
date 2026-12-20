// Trail Pozycja (apps/pozycja): the mini app that shows the GPS position. Its logic is plain JS (page/gps.js).
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  NEED, SEARCH_S, KEEP_S, HERE_M, valid, degrees, metres, start, step, decimal, dms, screen, STR,
  mgrs, distance, bearing, point8, far, baseScreen, buttonText, makeBase, readBase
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
    assert.equal(v.info, 'podaj ratownikom')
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
    // base view rows (414 px) and the buttons: 30 px in 240 alone, 26 px in 160 side by side
    for (const lang of ['pl', 'en']) {
      const t = STR[lang]
      for (const [line, size] of [['124 km', 64], [`${t.azimuth} 359° (NW)`, 36], [t.noBase, 36], [t.here, 36],
        [t.saveHint, 22], [t.how, 22], [t.notSaved, 22], [`${t.baseFrom} 20.12 09:12`, 22]]) {
        assert.ok(line.length * size * 0.57 <= 414, `${line} fits`)
      }
      for (const id of ['again']) assert.ok(buttonText(id, lang).length * 30 * 0.57 <= 220, id)
      for (const id of ['refresh', 'base', 'position', 'save', 'delete', 'sure']) {
        assert.ok(buttonText(id, lang).length * 26 * 0.57 <= 150, `${lang} ${buttonText(id, lang)} fits`)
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
      how: 'z kompasem albo cieniem (NIEBO)', buttons: ['position', 'delete'] })
    assert.deepEqual(baseScreen(here, car, 'pl', true).buttons, ['position', 'sure'], 'USUŃ BAZĘ asks NA PEWNO? first')
    const near = baseScreen(here, makeBase({ lat: here.lat + 0.0001, lon: here.lon }, car), 'pl', false)
    assert.equal(near.az, 'jesteś przy bazie', `closer than ${HERE_M} m: no direction`)
    assert.equal(baseScreen(here, car, 'pl', false, true).info, 'nie zapisano, tylko do wyjścia', 'a failed save is said')
    const none = baseScreen(here, null, 'en', false)
    assert.deepEqual([none.title, none.az, none.buttons], ['BASE', 'no base saved', ['position', 'save']])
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
      '@zos/sensor:Geolocation, Time',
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
