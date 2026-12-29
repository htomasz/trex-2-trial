// Trail Pozycja (apps/pozycja): the mini app with the GPS position, the way back to the base and saving the base.
// Its maths (page/gps.js) and views (page/screens.js) are plain JS; the whole app runs in tools/sim/position.mjs.
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  NEED, SEARCH_S, KEEP_S, valid, degrees, metres, start, step, decimal, dms,
  mgrs, distance, bearing, point8, far, makeBase, readBase, civilTwilight, walkMinutes, lightCheck, tzOffset
} from '../apps/pozycja/page/gps.js'
import { STR, positionView, baseView, saveView, deleteView, batteryLine, readParam, textWidth } from '../apps/pozycja/page/screens.js'
import { openApp, at, word, CAMP, FAR_CAMP } from '../tools/sim/position.mjs'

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

/** Every state of every view, in both languages: the longest texts too. */
function allViews(lang) {
  const o = { lang, now: 1179, clock: { hour: 23, minute: 58 }, battery: 18, night: false, utc: at(14, 15), tz: 60, note: 'fs:w! sys:w! ls:w!' }
  const search = start(1000)
  const none = { ...search, phase: 'none' }
  const fixAt = (lat, lon, phase = 'held') => ({ ...search, phase, fix: { lat, lon } })
  const far1 = fixAt(-33.85678, -151.21529)
  const krk = fixAt(...KRK)
  const trip = { turn: at(23, 0) / 60000, dusk: at(23, 58) / 60000, dawn: at(31, 0) / 60000 }
  const utcs = [at(3, 1), at(23, 30), at(24, 1)] // before the turnaround, after it, after dusk
  const views = []
  for (const s of [search, none, far1, { ...far1, phase: 'fix' }]) {
    for (const fallback of [false, true]) views.push(positionView({ ...o, s, fallback }))
  }
  for (const s of [search, none, krk, { ...krk, phase: 'fix' }]) {
    for (const base of [null, CAMP, FAR_CAMP, { ...CAMP, lat: KRK[0], lon: KRK[1] }, { ...CAMP, lat: -40, lon: -100 }]) {
      for (const fallback of [false, true]) {
        views.push(baseView({ ...o, s, base, fallback, trip: null }), baseView({ ...o, s, base, fallback, trip: null, utc: at(16, 0) }))
        for (const utc of utcs) views.push(baseView({ ...o, s, base, fallback, trip, utc }))
      }
    }
  }
  for (const base of [null, CAMP]) for (const s of [search, none]) views.push(saveView({ ...o, s, base, result: null }))
  for (const result of ['ask', 'saved', 'kept', 'failed']) views.push(saveView({ ...o, s: krk, base: CAMP, result }))
  for (const base of [null, CAMP]) for (const result of [null, 'deleted', 'kept', 'failed']) views.push(deleteView({ ...o, base, result }))
  return views
}

describe('views', () => {
  test('COFNIJ in every state: the same place as on the face, nothing under it, back to the watch face, GPS off', () => {
    for (const { items } of allViews('pl')) {
      for (const i of items.filter((x) => x.text)) assert.ok((i.kind === 'button' ? i.y + i.h : i.y + i.h / 2 + i.size / 2) <= 384, `"${i.text}" is above COFNIJ`)
    }
    for (const page of ['index', 'base', 'save', 'delete']) {
      for (const [language, n, src] of [[9, 0, 'b_back.png'], [9, 1, 'b_back_n.png'], [2, 0, 'b_back_en.png'], [2, 1, 'b_back_n_en.png']]) {
        const app = openApp({ page, language, param: word({ index: 'pos', delete: 'del' }[page] || page, false, n), base: CAMP, at: at(14, 15) })
        const pic = app.widgets.find((w) => w.type === 'W.IMG')
        assert.deepEqual([pic.opts.src, pic.opts.x, pic.opts.y], [src, 147, 389], page)
        assert.ok(existsSync(join(root, 'apps', 'pozycja', 'assets', 'trex2', src)), src)
        app.tap(227, 413)
        assert.deepEqual([app.left, app.gpsOn], [true, false], page)
      }
    }
  })
  test('a swipe to the right does the same; other swipes stay with the watch', () => {
    const app = openApp({ param: word('pos'), at: at(14, 15) }).wait(1)
    assert.equal(app.swipe('up'), false)
    assert.equal(app.left, false)
    assert.equal(app.swipe('right'), true)
    assert.deepEqual([app.left, app.gpsOn], [true, false])
  })
  test('the same texts in Polish and English', () => {
    assert.deepEqual(Object.keys(STR.pl).sort(), Object.keys(STR.en).sort())
    for (const k of Object.keys(STR.pl)) assert.equal(typeof STR.pl[k], typeof STR.en[k], k)
    assert.equal(STR.en.points.length, 8)
    assert.equal(STR.pl.points.length, 8)
  })
  test('every line of every state fits the round screen in the wide system font', () => {
    for (const lang of ['pl', 'en']) {
      for (const { items } of allViews(lang)) {
        for (const i of items.filter((x) => x.text)) assert.ok(textWidth(i.text, i.size) <= i.w, `${lang}: "${i.text}" (${i.size} px) needs ${textWidth(i.text, i.size)}, has ${i.w}`)
      }
    }
  })
  test('no two texts overlap, whatever the state', () => {
    for (const { items } of allViews('pl')) {
      const t = items.filter((i) => i.text).map((i) => ({ text: i.text, a: i.y + i.h / 2 - i.size * 0.45, b: i.y + i.h / 2 + i.size * 0.45 })).sort((x, y) => x.a - y.a)
      t.slice(1).forEach((i, n) => assert.ok(i.a >= t[n].b - 1, `"${t[n].text}" runs into "${i.text}"`))
    }
  })
  test('position: big digits, no base management', () => {
    const app = openApp({ param: word('pos'), at: at(14, 15) }).wait(4)
    assert.deepEqual(app.texts(), ['POZYCJA GPS', 'N 50.06142°', 'E 19.93721°', '34U DA 2393 4600', '50°03\'41.1"N  19°56\'14.0"E'])
    assert.deepEqual(app.buttons(), [], 'no BAZA button: the house on the face does that')
    app.wait(30)
    assert.ok(app.texts().includes('OSTATNIA POZYCJA') && app.texts().includes('z godz. 14:15') && app.texts().includes('dotknij: odśwież'))
    assert.equal(app.widgets.find((w) => w.opts.text === 'N 50.06142°').opts.text_size, 60)
  })
  test('searching: dashes and the waiting time; "no GPS" after 3 minutes, a tap searches again', () => {
    const app = openApp({ param: word('pos'), at: at(14, 15), fix: null }).wait(42)
    assert.ok(app.texts().includes('SZUKAM GPS…') && app.texts().includes('-- . -----°') && app.texts().includes('0:42'))
    assert.equal(app.gpsOn, true)
    app.wait(150)
    assert.ok(app.texts().includes('BRAK GPS'))
    assert.equal(app.gpsOn, false)
    app.tap()
    assert.equal(app.gpsOn, true)
    assert.ok(app.texts().includes('0:00'))
  })
})

describe('DO BAZY: the way back', () => {
  const open = (o) => openApp({ page: 'base', param: word('base'), base: CAMP, at: at(14, 15), ...o }).wait(4)
  test('bearing, the direction in words, the distance and the time of the turnaround', () => {
    const t = open().texts()
    assert.deepEqual(t, ['DO BAZY', '226°', 'południowy zachód', '2.2 km, zmierzono 14:15', 'wracaj za', '0h30'])
  })
  test('after the turnaround: WRACAJ TERAZ and the time to dusk; after dusk: the time to dawn, also past midnight', () => {
    assert.deepEqual(open({ at: at(15, 4) }).texts().slice(4), ['WRACAJ TERAZ', '1h10', 'do zmierzchu'])
    assert.deepEqual(open({ at: at(23, 13) }).texts().slice(4), ['do świtu', '7h50'])
    assert.deepEqual(open({ at: at(24, 30) }).texts().slice(4), ['do świtu', '6h33'])
    assert.equal(open({ at: at(31, 30) }).texts().length, 4, 'after dawn the old trip says nothing')
  })
  test('too late for dusk by the distance: a warning, with or without a trip', () => {
    for (const trip of [true, false]) {
      const t = open({ at: at(15, 4), base: FAR_CAMP, param: word('base', trip) }).texts()
      assert.ok(t.includes('! NIE ZDĄŻYSZ') && t.includes('do zmierzchu'), t.join(' | '))
      assert.ok(!t.includes('WRACAJ TERAZ'))
    }
  })
  test('no trip: only the way back; next to the base no direction', () => {
    assert.equal(open({ param: word('base', false) }).texts().length, 4)
    const near = open({ base: { ...CAMP, lat: KRK[0] + 0.0001, lon: KRK[1] }, param: word('base', false) }).texts()
    assert.ok(near.includes('jesteś przy bazie') && !near.some((x) => /\d°$/.test(x)), near.join(' | '))
  })
  test('no base: says how to save one and does not turn GPS on', () => {
    const app = open({ base: null })
    assert.ok(app.texts().includes('brak zapisanej bazy') && app.texts().includes('domek, ZAPISZ BAZĘ TU'))
    assert.equal(app.gpsOn, false)
  })
  test('searching and no GPS keep the countdown', () => {
    assert.ok(open({ fix: null }).texts().includes('wracaj za'))
    const none = open({ fix: null }).wait(190).texts()
    assert.ok(none.includes('BRAK GPS') && none.includes('dotknij: szukaj') && none.includes('wracaj za'), none.join(' | '))
  })
  test('at night everything is amber: no blue light', () => {
    for (const page of ['index', 'base', 'save', 'delete']) {
      const v = { index: 'pos', base: 'base', save: 'save', delete: 'del' }[page]
      for (const fix of [undefined, null]) {
        const app = openApp({ page, param: word(v, true, 1), base: CAMP, at: at(23, 13), battery: 15, ...(fix === null ? { fix } : {}) }).wait(4)
        for (const { opts } of app.widgets) for (const k of ['color', 'normal_color', 'press_color']) if (k in opts) assert.equal(opts[k] & 0xff, 0, `${page} ${k}`)
      }
    }
  })
  test('English watch: English texts', () => {
    const t = open({ language: 2 }).texts()
    assert.deepEqual(t, ['TO BASE', '226°', 'south-west', '2.2 km, measured 14:15', 'go back in', '0h30'])
  })
})

describe('ZAPISZ BAZĘ TU', () => {
  const open = (o) => openApp({ page: 'save', param: word('save', false), at: at(13, 17), ...o })
  const saved = (app) => app.files.has('trail_base.json') ? JSON.parse(app.files.get('trail_base.json')) : null
  test('saves only a confirmed position, with the date, and turns GPS off', () => {
    const app = open()
    app.wait(NEED - 1)
    assert.equal(saved(app), null, 'not confirmed yet')
    app.wait(1)
    assert.deepEqual(saved(app), { lat: KRK[0], lon: KRK[1], day: 5, month: 12, hour: 13, minute: 17 })
    assert.ok(app.texts().includes('BAZA ZAPISANA'))
    assert.equal(app.gpsOn, false)
    const back = openApp({ page: 'base', param: word('base'), base: saved(app), at: at(14, 0) }).wait(4)
    assert.ok(back.texts().includes('jesteś przy bazie'), 'the way back reads the same file')
  })
  test('another base already saved: asks first; ZASTĄP replaces, ZOSTAW keeps it', () => {
    const ask = () => open({ base: CAMP }).wait(4)
    const keep = ask()
    assert.ok(keep.texts().includes('MASZ JUŻ BAZĘ') && keep.texts().includes('2.2 km stąd, z 03.12'), keep.texts().join(' | '))
    assert.deepEqual(keep.buttons(), ['ZASTĄP', 'ZOSTAW'])
    keep.wait(20)
    assert.deepEqual(saved(keep), CAMP, 'nothing changes while it asks')
    keep.tap(227, 332)
    assert.deepEqual(saved(keep), CAMP)
    assert.ok(keep.texts().includes('stara baza zostaje'))
    const replace = ask()
    replace.tap(227, 250)
    assert.equal(saved(replace).lat, KRK[0])
    assert.ok(replace.texts().includes('BAZA ZAPISANA'))
  })
  test('the same place again: no question', () => {
    const app = open({ base: { ...CAMP, lat: KRK[0], lon: KRK[1] } }).wait(4)
    assert.equal(saved(app).day, 5)
    assert.ok(app.texts().includes('BAZA ZAPISANA'))
  })
  test('no GPS: says that nothing was saved and the old base stays; a tap searches again', () => {
    const app = open({ base: CAMP, fix: null }).wait(190)
    assert.ok(app.texts().includes('baza nie zapisana') && app.texts().includes('stara baza zostaje'))
    assert.deepEqual(saved(app), CAMP)
    app.fix = { lat: KRK[0], lon: KRK[1] }
    app.tap()
    app.wait(4)
    assert.ok(app.texts().includes('MASZ JUŻ BAZĘ'))
  })
  test('the watch does not keep it: NIE ZAPISANO, never a false "saved"', () => {
    const app = open({ disk: false }).wait(4)
    assert.ok(app.texts().includes('NIE ZAPISANO') && app.texts().some((t) => t.startsWith('fs:w!')), app.texts().join(' | '))
    app.tap()
    assert.equal(app.gpsOn, true, 'a tap tries again')
  })
})

describe('USUŃ BAZĘ', () => {
  test('confirmed on the face: deletes at once, no second question', () => {
    const app = openApp({ page: 'delete', param: '{"v":"del","y":1}', at: at(13, 17), base: CAMP })
    assert.ok(app.texts().includes('BAZA USUNIĘTA'), app.texts().join(' | '))
    assert.equal(readBase(app.files.get('trail_base.json')), null)
    const none = openApp({ page: 'delete', param: '{"v":"del","y":1}', at: at(13, 17), base: null })
    assert.deepEqual(none.texts(), ['brak zapisanej bazy'])
  })
  test('tells the face through a system property whether there is a base, where the watch has one', () => {
    const left = (o) => { const props = new Map(); openApp({ at: at(13, 17), props, ...o }).wait(4); return readBase(props.get('trail.base')) }
    assert.deepEqual(left({ base: CAMP }), CAMP)
    assert.equal(left({ base: null }), null)
    assert.equal(left({ page: 'delete', param: '{"v":"del","y":1}', base: CAMP }), null)
    assert.equal(left({ page: 'save', param: word('save', false) }).lat, KRK[0])
  })
  const open = (o) => openApp({ page: 'delete', param: word('del', false), at: at(13, 17), base: CAMP, ...o })
  test('asks first, without GPS; ZOSTAW keeps the base, USUŃ deletes it for good', () => {
    const app = open()
    assert.deepEqual(app.texts(), ['USUNĄĆ BAZĘ?', 'zapisana 03.12 09:12'])
    assert.deepEqual(app.buttons(), ['USUŃ', 'ZOSTAW'])
    assert.equal(app.gpsOn, false)
    app.tap(227, 60)
    assert.deepEqual(JSON.parse(app.files.get('trail_base.json')), CAMP, 'a tap beside the buttons does nothing')
    app.tap(227, 322)
    assert.deepEqual(JSON.parse(app.files.get('trail_base.json')), CAMP)
    assert.ok(app.texts().includes('baza dalej zapisana'))
    const gone = open()
    gone.tap(227, 240)
    assert.ok(gone.texts().includes('BAZA USUNIĘTA'))
    assert.equal(readBase(gone.files.get('trail_base.json')), null)
    const next = openApp({ page: 'base', param: word('base', false), at: at(13, 20), base: JSON.parse(gone.files.get('trail_base.json')) })
    assert.ok(next.texts().includes('brak zapisanej bazy'), 'the way back knows it is gone')
  })
  test('no base: says so; a failed delete is never called deleted', () => {
    const none = open({ base: null })
    assert.deepEqual([none.texts(), none.buttons()], [['brak zapisanej bazy'], []])
    const app = open()
    app.files.set = () => app.files // the file cannot be changed
    app.tap(227, 240)
    assert.ok(app.texts().includes('NIE USUNIĘTO') && app.texts().includes('baza dalej zapisana'), app.texts().join(' | '))
  })
})

describe('opened by the face', () => {
  test('the words of the face arrive through the page or through the app', () => {
    for (const paramTo of ['page', 'app']) {
      const app = openApp({ page: 'index', param: word('base'), paramTo, base: CAMP, at: at(14, 15) }).wait(4)
      assert.ok(app.texts().includes('DO BAZY') && app.texts().includes('wracaj za'), `${paramTo}: also when the firmware opens the first page`)
    }
  })
  test('nothing arrives: the right page still works, and the base can be reached from the position', () => {
    const base = openApp({ page: 'base', param: word('base'), paramTo: 'none', base: CAMP, at: at(14, 15) }).wait(4)
    assert.ok(base.texts().includes('226°') && !base.texts().includes('wracaj za'))
    const pos = openApp({ at: at(14, 15), base: CAMP }).wait(4)
    assert.deepEqual(pos.buttons(), ['BAZA'])
    pos.tap(227, 356)
    assert.ok(pos.texts().includes('226°'))
    assert.deepEqual(pos.buttons(), ['ZAPISZ TU'])
    pos.tap(227, 356)
    pos.wait(4)
    assert.deepEqual(pos.buttons(), ['ZASTĄP', 'ZOSTAW'])
  })
  test('readParam: broken words are ignored, impossible trip times too', () => {
    for (const bad of [undefined, null, '', 'x', '{}', '{"v":"other"}', 7, []]) assert.equal(readParam(bad), null, String(bad))
    assert.deepEqual(readParam(word('base')).trip, { turn: at(14, 45) / 60000, dusk: at(16, 14) / 60000, dawn: at(31, 3) / 60000 })
    assert.equal(readParam('{"v":"base","t":5,"s":3,"d":9}').trip, null)
    assert.equal(readParam('{"v":"pos","n":1}').night, true)
  })
  test('GPS: off after the fix has been held, off right after it on a low battery, off when the app closes', () => {
    const app = openApp({ param: word('pos'), at: at(14, 15) }).wait(4)
    assert.equal(app.gpsOn, true)
    app.wait(KEEP_S + 1)
    assert.equal(app.gpsOn, false)
    assert.equal(app.bright.at(-1), 30, 'the screen stays on 30 s to read it')
    assert.equal(openApp({ param: word('pos'), at: at(14, 15), battery: 15 }).wait(NEED).gpsOn, false)
    const closed = openApp({ param: word('pos'), at: at(14, 15), fix: null }).wait(4)
    closed.close()
    assert.equal(closed.gpsOn, false)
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
    assert.deepEqual([0, 44, 46, 226, 350].map(point8), [0, 1, 1, 5, 0])
    assert.deepEqual([24, 850, 2182, 15430, 123456].map(far), ['20 m', '850 m', '2.2 km', '15.4 km', '123 km'])
  })
  test('back before dark?', () => {
    const on20 = (h, m) => Date.UTC(2026, 11, 20, h - 1, m) // Poland (UTC+1), civil dusk 16:18
    const hut = makeBase({ lat: 50.1310, lon: 19.8320 }, car)
    assert.equal(lightCheck(here, car, on20(13, 0), 60).status, 'ok')
    assert.equal(lightCheck(here, hut, on20(14, 30), 60).status, 'late')
    assert.equal(lightCheck(here, car, on20(17, 30), 60).status, 'dark')
    assert.equal(lightCheck(here, car, on20(5, 0), 60).status, 'dark', 'before civil dawn it is dark too')
    assert.equal(lightCheck({ lat: 78, lon: 15 }, car, Date.UTC(2026, 5, 21, 12), 120).status, '', 'polar day: no dusk')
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
    assert.equal(Math.round(walkMinutes(2200)), 43, '2.2 km × 1.3 at 4 km/h')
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
    assert.deepEqual(app.targets.trex2.module.page.pages, ['page/index', 'page/base', 'page/save', 'page/delete'])
    for (const p of app.targets.trex2.module.page.pages) {
      assert.match(read(`apps/pozycja/${p}.js`), /^trailPage\('(pos|base|save|del)'\)$/m)
      assert.ok(read('src/watchface/index.js').includes(`'${p}'`), `the face opens ${p}`)
    }
  })
  test('the page uses only APIs from level 2.1 or older and always stops GPS', () => {
    const src = read('apps/pozycja/page/ui.js')
    const imports = [...src.matchAll(/import \{([^}]+)\} from '(@zos\/[a-z]+)'/g)].map((m) => `${m[2]}:${m[1].trim()}`)
    assert.deepEqual(imports, [
      '@zos/ui:createWidget, deleteWidget, widget, align, prop, text_style',
      '@zos/sensor:Geolocation, Time, Battery',
      '@zos/settings:getLanguage',
      '@zos/display:setPageBrightTime',
      '@zos/router:home',
      '@zos/interaction:onGesture, offGesture, GESTURE_RIGHT',
      '@zos/storage:localStorage',
      '@zos/fs:openSync, readSync, writeSync, closeSync, statSync, O_RDONLY, O_WRONLY, O_CREAT, O_TRUNC'
    ])
    assert.match(src, /onDestroy\(\) \{\s*stopGps\(\)/, 'leaving the app turns GPS off')
    assert.ok(src.includes('hmFS.SysProSetChars(BASE_KEY') && src.includes('localStorage.setItem(BASE_KEY') && src.includes('writeSync({ fd'), 'the base is kept in a file and two stores')
    assert.ok(!/fetch|messaging|@zos\/ble/.test(src), 'nothing is sent anywhere')
  })
})
