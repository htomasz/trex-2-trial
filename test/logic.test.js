// Unit tests for the watch-face logic (pure functions), run inside the simulator's global scope.
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import vm from 'node:vm'
import { simulate, SENSORS } from '../tools/sim/simulate.mjs'

const root = join(import.meta.dirname, '..')
const sim = simulate('color', 'day')
const f = sim.context
const hm = (hour, minute) => ({ hour, minute })
// values made inside the simulator come from another realm: compare them as plain JSON
const plain = (v) => JSON.parse(JSON.stringify(v))
const pad2 = vm.runInContext('pad2', f) // a top-level const, not a property of the global object

describe('pad2', () => {
  test('pads single digits only', () => {
    assert.equal(pad2(0), '00')
    assert.equal(pad2(7), '07')
    assert.equal(pad2(10), '10')
    assert.equal(pad2(59), '59')
  })
})

describe('isNight (22:00–06:00)', () => {
  for (const [hour, night] of [[21, false], [22, true], [23, true], [0, true], [5, true], [6, false], [12, false]]) {
    test(`${hour}:00 is ${night ? 'night' : 'day'}`, () => assert.equal(f.isNight(hour), night))
  }
})

describe('addReading', () => {
  test('adds at most one reading per 10 minutes', () => {
    const list = []
    f.addReading(list, 100, 1000, 300)
    f.addReading(list, 105, 1001, 300)
    f.addReading(list, 110, 1002, 300)
    assert.deepEqual(plain(list), [[100, 1000], [110, 1002]])
  })
  test('drops readings older than the window', () => {
    const list = [[0, 1], [100, 2], [200, 3]]
    f.addReading(list, 400, 4, 250)
    assert.deepEqual(plain(list), [[200, 3], [400, 4]])
  })
})

describe('pressureTrend (3 h window ± 1 h)', () => {
  const now = 10000
  const ago = (min, hpa) => [now - min, hpa]
  test('null without a reading from about 3 hours ago', () => {
    assert.equal(f.pressureTrend([], now, 1010), null)
    assert.equal(f.pressureTrend([ago(60, 1010)], now, 1010), null, '1 h is too recent')
    assert.equal(f.pressureTrend([ago(300, 1010)], now, 1010), null, '5 h is too old')
  })
  test('thresholds: steady below 1 hPa, down from 1, fast from 3, up from 1', () => {
    const h = [ago(180, 1010)]
    assert.equal(f.pressureTrend(h, now, 1010.9), 'steady')
    assert.equal(f.pressureTrend(h, now, 1009.1), 'steady')
    assert.equal(f.pressureTrend(h, now, 1009), 'down')
    assert.equal(f.pressureTrend(h, now, 1007.1), 'down')
    assert.equal(f.pressureTrend(h, now, 1007), 'fast')
    assert.equal(f.pressureTrend(h, now, 990), 'fast')
    assert.equal(f.pressureTrend(h, now, 1011), 'up')
  })
  test('uses the reading closest to exactly 3 hours ago', () => {
    const h = [ago(235, 1020), ago(185, 1010), ago(130, 1000)]
    assert.equal(f.pressureTrend(h, now, 1010), 'steady')
  })
  test('window edges are inclusive (2 h and 4 h)', () => {
    assert.equal(f.pressureTrend([ago(120, 1015)], now, 1010), 'fast')
    assert.equal(f.pressureTrend([ago(240, 1005)], now, 1010), 'up')
  })
})

describe('batteryDays', () => {
  const now = 5000
  test('null with less than 6 hours of data', () => {
    assert.equal(f.batteryDays([], now, 80), null)
    assert.equal(f.batteryDays([[now - 359, 90]], now, 80), null)
  })
  test('null while the drop is under 2 %', () => {
    assert.equal(f.batteryDays([[now - 600, 81]], now, 80), null)
  })
  test('extrapolates the drain rate to 0 %', () => {
    assert.equal(f.batteryDays([[now - 1440, 97]], now, 87), 9, '10 % per day from 87 %')
    assert.equal(f.batteryDays([[now - 720, 90]], now, 80), 4, '20 % per day from 80 %')
  })
  test('clamps to 1–99 days', () => {
    assert.equal(f.batteryDays([[now - 360, 100]], now, 2), 1)
    assert.equal(f.batteryDays([[now - 14400, 100]], now, 98), 99)
  })
})

describe('sunCountdown', () => {
  const sun = { sunrise: hm(7, 44), sunset: hm(15, 32), nextSunrise: hm(7, 46) }
  const at = (h, m, s = sun) => f.sunCountdown(s, h, m)
  test('during the day: minutes until sunset', () => {
    assert.deepEqual(plain(at(13, 17)), { kind: 'dusk', minutes: 135 })
    assert.deepEqual(plain(at(7, 44)), { kind: 'dusk', minutes: 468 }, 'at sunrise the countdown switches to dusk')
    assert.deepEqual(plain(at(15, 31)), { kind: 'dusk', minutes: 1 })
  })
  test('after sunset: minutes until tomorrow\'s sunrise', () => {
    assert.deepEqual(plain(at(15, 32)), { kind: 'dawn', minutes: 24 * 60 - 15 * 60 - 32 + 7 * 60 + 46 })
    assert.deepEqual(plain(at(23, 12)), { kind: 'dawn', minutes: 514 })
    assert.deepEqual(plain(at(23, 59)), { kind: 'dawn', minutes: 467 })
  })
  test('after midnight, before sunrise: minutes until today\'s sunrise', () => {
    assert.deepEqual(plain(at(0, 0)), { kind: 'dawn', minutes: 464 })
    assert.deepEqual(plain(at(7, 43)), { kind: 'dawn', minutes: 1 })
  })
  test('without tomorrow in the forecast, uses today\'s sunrise', () => {
    assert.deepEqual(plain(at(20, 0, { ...sun, nextSunrise: null })), { kind: 'dawn', minutes: 704 })
  })
  test('null without data, in polar day / night or with bad data', () => {
    assert.equal(at(12, 0, null), null)
    assert.equal(at(12, 0, { sunrise: null, sunset: hm(15, 0) }), null)
    assert.equal(at(12, 0, { sunrise: hm(9, 0), sunset: hm(9, 0) }), null)
    assert.equal(at(12, 0, { sunrise: hm(16, 0), sunset: hm(9, 0) }), null)
  })
})

describe('sensor readers', () => {
  test('readPressure: hPa, Pa and the getter fallback', () => {
    assert.equal(f.readPressure({ airPressure: 1009.4 }), 1009.4)
    assert.equal(f.readPressure({ airPressure: 100940 }), 1009.4)
    assert.equal(f.readPressure({ getAirPressure: () => 950 }), 950)
    assert.equal(f.readPressure({ airPressure: 0 }), null)
    assert.equal(f.readPressure({ airPressure: 'n/a' }), null)
    assert.equal(f.readPressure(null), null)
  })
  test('readSun: today, tomorrow and broken data', () => {
    const w = (data) => ({ getForecastWeather: () => ({ tideData: { data } }) })
    assert.deepEqual(plain(f.readSun(w([{ sunrise: hm(7, 0), sunset: hm(16, 0) }, { sunrise: hm(7, 2) }]))),
      { sunrise: hm(7, 0), sunset: hm(16, 0), nextSunrise: hm(7, 2) })
    assert.equal(f.readSun(w([{ sunrise: hm(7, 0), sunset: hm(16, 0) }])).nextSunrise, null)
    assert.equal(f.readSun(w([])), null)
    assert.equal(f.readSun(w([{ sunset: hm(16, 0) }])), null)
    assert.equal(f.readSun({ getForecastWeather: () => { throw new Error('no weather') } }), null)
  })
})

describe('saved history', () => {
  test('corrupted or foreign data starts a fresh history', () => {
    for (const raw of ['{not json', '[]', '{"p":1}', '']) {
      const s = simulate('color', 'day', { history: {} })
      s.store.set('trail.history', raw)
      assert.deepEqual(plain(s.context.loadHistory()), { p: [], b: [] })
    }
  })
  test('round-trips through storage', () => {
    const s = simulate('color', 'day')
    s.context.saveHistory({ p: [[1, 1000]], b: [[1, 50]] })
    assert.deepEqual(JSON.parse(s.store.get('trail.history')), { p: [[1, 1000]], b: [[1, 50]] })
  })
})

describe('layout: worst-case values fit their fields', () => {
  // digits, plus which extra image is drawn: e.g. "-27°", "1032" (no "hPa" since 1.13.0), "188", "2499", "23456"
  // (no humidity on the face since 1.13.0: it is on the TEREN page)
  const WORST = {
    'D.BATTERY': [3], 'D.ALTIMETER': [4], 'D.WEATHER_CURRENT': [2, 'negative_image'], 'D.UVI': [2],
    'D.STEP': [5],
    'D.HEART': [3], 'D.ALTITUDE': [4]
  }
  const width = (variant, file) => readFileSync(join(root, 'faces', variant, 'assets', 'trex2', file)).readUInt32BE(16)
  for (const variant of ['color', 'mono']) {
    test(`${variant}: no value is cut off and no field runs into the next one`, () => {
      const fields = simulate(variant, 'day').widgets
        .filter((w) => w.type === 'W.TEXT_IMG' && WORST[w.opts.type] && !w.opts.font_array[0].startsWith('night/'))
      assert.equal(fields.length, Object.keys(WORST).length)
      for (const { opts: o } of fields) {
        const [n, extra] = WORST[o.type]
        const need = n * width(variant, o.font_array[0]) + (n - 1) * (o.h_space || 0) +
          (o.unit_en ? width(variant, o.unit_en) : 0) + (extra && o[extra] ? width(variant, o[extra]) : 0)
        assert.ok(need <= o.w, `${o.type}: needs ${need} px, field is ${o.w} px`)
        assert.ok(o.x >= 0 && o.x + need <= 454, `${o.type} leaves the screen`)
      }
      const right = (type) => { const o = fields.find((w) => w.opts.type === type).opts; return o.x + o.w }
      assert.ok(right('D.ALTIMETER') <= 227 + 1, 'pressure stays left of the divider')
      assert.ok(right('D.STEP') <= 288, 'steps stay left of the compass divider (x = 288)')
      assert.ok(right('D.HEART') <= 227, 'heart rate stays left of the divider')
    })
  }
})

describe('installers', () => {
  const sh = readFileSync(join(root, 'install', 'install.sh'), 'utf8')
  const ps = readFileSync(join(root, 'install', 'install.ps1'), 'utf8')
  test('pin the same Node.js version with a SHA-256 per platform', () => {
    const v1 = sh.match(/NODE_VERSION=(v[\d.]+)/)?.[1]
    const v2 = ps.match(/\$NodeVersion = '(v[\d.]+)'/)?.[1]
    assert.ok(v1 && v1 === v2, `install.sh ${v1}, install.ps1 ${v2}`)
    for (const p of ['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64']) {
      assert.match(sh, new RegExp(`${p}\\) echo [0-9a-f]{64} ;;`), p)
    }
    for (const p of ['win-arm64', 'win-x64']) assert.match(ps, new RegExp(`'${p}' = '[0-9a-f]{64}'`), p)
  })
  test('verify the download before unpacking it', () => {
    assert.ok(sh.indexOf('sha256_of "$tmp/node.tar.gz"') < sh.indexOf('tar -xzf'))
    assert.ok(ps.indexOf('Get-FileHash') < ps.indexOf('Expand-Archive'))
    assert.match(sh, /curl --proto '=https' --tlsv1\.2/)
    assert.doesNotMatch(sh + ps, /index\.json/, 'no "latest" lookups: the version is pinned')
  })
  test('never use sudo, eval or pipe a download into a shell', () => {
    assert.doesNotMatch(sh, /\bsudo\b|\beval\b|curl[^\n|]*\|\s*(ba)?sh/)
    assert.doesNotMatch(ps, /Invoke-Expression|\biex\b/i)
  })
})

describe('TEREN warnings (1.13.0): short, one at a time, from the daily forecast', () => {
  const civil = { sunrise: hm(7, 40), sunset: hm(16, 14) }
  const day = (index, high, low) => ({ index, high, low })
  test('rain on a cold day = cold and wet, before frost and heat', () => {
    assert.deepEqual(plain(f.terrainWarning([day(5, 6, -2), day(3, 4, -6)], 13 * 60, civil)), { kind: 'wet', text: '! zimno i mokro' })
    assert.equal(f.terrainWarning([day(5, 14, 8), day(3, 15, 6)], 13 * 60, civil), null, 'rain at 14°: no warning')
    assert.equal(f.terrainWarning([day(8, -3, -9), day(3, 1, 2)], 13 * 60, civil).kind, 'frost', 'dry snow below 0°: not wet (frost instead)')
    assert.equal(f.terrainWarning([day(6, 1, -1), day(3, 4, 2)], 13 * 60, civil).kind, 'wet', 'wet snow near 0°')
  })
  test('frost tonight: the night low (today before dusk, tomorrow after it)', () => {
    assert.equal(f.terrainWarning([day(3, 5, -4), day(3, 6, 2)], 13 * 60, civil).text, '! w nocy mróz -4°')
    assert.equal(f.terrainWarning([day(3, 5, -4), day(3, 6, 2)], 18 * 60, civil), null, 'after dusk: tomorrow morning, +2°')
    assert.equal(f.terrainWarning([day(3, 5, 0), day(3, 6, 2)], 13 * 60, civil).text, '! w nocy mróz 0°')
  })
  test('heat from 30°, only until dusk; nothing without a forecast', () => {
    assert.equal(f.terrainWarning([day(3, 31, 18), day(3, 30, 17)], 13 * 60, civil).text, '! upał')
    assert.equal(f.terrainWarning([day(3, 31, 18), day(3, 30, 17)], 20 * 60, civil), null)
    assert.equal(f.terrainWarning([day(3, 29, 18)], 13 * 60, civil), null)
    assert.equal(f.terrainWarning(null, 13 * 60, civil), null)
    assert.equal(f.terrainWarning([], 13 * 60, civil), null)
  })
  test('English texts', () => {
    const en = f.langTexts('en')
    assert.equal(en.warnWet, '! cold and wet')
    assert.equal(en.warnFrost('-4°'), '! frost tonight -4°')
    assert.equal(en.warnHeat, '! heat')
  })
})

describe('battery saver below 20 % (1.13.0)', () => {
  test('lowBattery', () => {
    for (const [pct, low] of [[19, true], [1, true], [20, false], [87, false], [0, false], [undefined, false]]) {
      assert.equal(f.lowBattery(pct), low, String(pct))
    }
  })
  test('no seconds ring and no screen kept on for TEREN', () => {
    const low = simulate('color', 'day', { sensors: { ...SENSORS, battery: 15 } })
    assert.ok(!low.timers.some((t) => !t.stopped && t.period === 1000), 'no 1 s timer')
    assert.ok(low.timers.some((t) => !t.stopped && t.period === 60000), 'the minute updates go on')
    const mark = low.widgets.find((w) => /(^|\/)sec_\d+\.png$/.test(w.opts.src ?? ''))
    assert.ok(!mark.visible, 'no seconds tick shown')
    low.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.x <= 20 && 20 < w.opts.x + w.opts.w &&
      w.opts.y <= 200 && 200 < w.opts.y + w.opts.h).at(-1).opts.click_func()
    assert.equal(low.screen.keepOn, 0, 'TEREN goes dark like the face')
  })
})
