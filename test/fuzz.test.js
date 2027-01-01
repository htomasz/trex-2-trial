// Property-based tests (fast-check): hundreds of random inputs per rule instead of a few hand-picked ones.
// They look for what nobody thought of: crashes, impossible results, broken saved data.
// A failure prints the smallest input that breaks the rule and a seed to repeat it.
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import * as fc from 'fast-check'
import { simulate } from '../tools/sim/simulate.mjs'
import {
  NEED, valid, degrees, start, step, dms, mgrs, distance, bearing, point8, readBase
} from '../apps/pozycja/page/gps.js'
import { readParam } from '../apps/pozycja/page/screens.js'

const f = simulate('color', 'day').context
const check = (...args) => fc.assert(fc.property(...args), { numRuns: 500 })
const num = (min, max) => fc.double({ min, max, noNaN: true })
const lat = num(-90, 90)
const lon = num(-180, 180)
const point = fc.record({ lat, lon })
const clock = fc.record({ hour: fc.integer({ min: 0, max: 23 }), minute: fc.integer({ min: 0, max: 59 }) })
/** Saved readings [minute, value], oldest first. */
const readings = (value) => fc.array(fc.tuple(fc.integer({ min: 0, max: 10000 }), value), { maxLength: 80 })
  .map((list) => list.sort((a, b) => a[0] - b[0]))

describe('Trail Pozycja, random input', () => {
  test('garbage from the GPS or the saved file never crashes the app', () => {
    check(fc.anything(), fc.anything(), fc.anything(), (status, a, b) => {
      assert.equal(typeof valid(status, a, b), 'boolean')
      const d = degrees(a)
      assert.ok(d === null || typeof d === 'number')
    })
    check(fc.oneof(fc.string(), fc.json(), fc.anything()), (saved) => {
      const base = readBase(saved)
      if (base) assert.ok(valid('A', base.lat, base.lon), 'a base is always a real position')
    })
  })
  test('MGRS: a complete grid reference everywhere between 80°S and 84°N, nothing beyond', () => {
    check(num(-80, 84), lon, (a, b) => {
      assert.match(mgrs(a, b), /^([1-9]|[1-5]\d|60)[C-HJ-NP-X] [A-HJ-NP-Z][A-HJ-NP-V] \d{4} \d{4}$/)
    })
    check(num(84.0001, 90), lon, (a, b) => assert.equal(mgrs(a, b), ''))
  })
  test('degrees, minutes, seconds give back the same position (0.1" = 3 m)', () => {
    check(lat, (v) => {
      const [, d, m, s, side] = dms(v, 'N', 'S').match(/^(\d+)°(\d\d)'(\d\d\.\d)"([NS])$/)
      assert.ok(Number(m) < 60 && Number(s) < 60, 'never 60 minutes or 60 seconds')
      const back = (Number(d) + Number(m) / 60 + Number(s) / 3600) * (side === 'S' ? -1 : 1)
      assert.ok(Math.abs(back - v) <= 0.051 / 3600, `${v} -> ${back}`)
    })
  })
  test('distance and direction to the base are always possible values', () => {
    check(point, point, (a, b) => {
      const m = distance(a, b)
      assert.ok(m >= 0 && m <= Math.PI * 6371000 + 1, String(m))
      assert.ok(Math.abs(m - distance(b, a)) < 0.01, 'the same both ways')
      const deg = bearing(a, b)
      assert.ok(Number.isInteger(deg) && deg >= 0 && deg <= 359, String(deg))
      assert.ok(Number.isInteger(point8(deg)) && point8(deg) >= 0 && point8(deg) <= 7)
    })
  })
  test(`a position is shown only after ${NEED} good readings in a row, whatever the GPS sends`, () => {
    const reading = fc.record({ status: fc.constantFrom('A', 'A', 'A', 'V'), lat: num(50, 50.0002), lon: num(19.9, 19.9002) })
    check(fc.array(reading, { maxLength: 40 }), (list) => {
      let s = start(0)
      let good = 0
      list.forEach((r, i) => {
        const before = s
        const copy = JSON.stringify(before)
        s = step(s, i + 1, r.status, r.lat, r.lon)
        assert.equal(JSON.stringify(before), copy, 'the old state is not changed')
        good = r.status === 'A' ? good + 1 : 0
        if (before.phase === 'search' && s.fix) assert.ok(good >= NEED, `fix after ${good}`)
      })
    })
  })
})

describe('watch face, random input', () => {
  test('steps in thousands: never more than walked, at most 4 characters, one K from 100 steps', () => {
    check(fc.integer({ min: 0, max: 199999 }), (n) => {
      const { text, k } = f.stepsText(n)
      const shown = k ? Math.round(Number(text) * 1000) : Number(text)
      assert.ok(shown <= n && n - shown < (n >= 100000 ? 1000 : k ? 100 : 1), `${n} -> ${text}`)
      assert.ok(text.length <= 4 && k === n >= 100, `${n} -> ${text}`)
    })
    check(fc.anything().filter((v) => typeof v !== 'number' || v <= 1e6), (junk) => assert.match(f.stepsText(f.readSteps({ current: junk })).text, /^\d+(\.\d)?$/))
  })
  test('the words for Trail Pozycja are always understood by it', () => {
    check(fc.constantFrom('pos', 'base', 'save', 'del'), fc.boolean(), clock, clock, clock, fc.option(fc.integer({ min: 0, max: 1439 })), (view, night, sunrise, sunset, t, start) => {
      const local = t.hour * 60 + t.minute
      const p = readParam(f.positionParam(view, night, { now: 29000000 + local, local, civil: { sunrise, sunset }, start }))
      assert.ok(p !== null && p.view === view && p.night === night)
    })
  })
  test('saved readings stay inside their time window', () => {
    check(readings(num(300, 1100)), fc.integer({ min: 10000, max: 12000 }), fc.integer({ min: 10, max: 3000 }), (list, now, keep) => {
      f.addReading(list, now, 1000, keep)
      assert.ok(list.every(([t]) => now - t <= keep))
    })
  })
  test('pressure trend and battery days: a known answer or none', () => {
    check(readings(num(300, 1100)), num(300, 1100), (list, hpa) => {
      assert.ok(['up', 'down', 'fast', 'steady', null].includes(f.pressureTrend(list, 10000, hpa)))
    })
    check(readings(fc.integer({ min: 0, max: 100 })), fc.integer({ min: 0, max: 100 }), (list, pct) => {
      const days = f.batteryDays(list, 10000, pct)
      assert.ok(days === null || (Number.isInteger(days) && days >= 1 && days <= 99), String(days))
    })
  })
  test('time to dusk or dawn is never negative and never over two days', () => {
    check(clock, clock, clock, (sunrise, sunset, now) => {
      const next = f.sunCountdown({ sunrise, sunset }, now.hour, now.minute)
      if (next) assert.ok(next.minutes >= 0 && next.minutes < 2880 && ['dusk', 'dawn'].includes(next.kind), JSON.stringify(next))
    })
  })
  test('moon: always between new and full', () => {
    check(fc.integer({ min: Date.UTC(2020, 0, 1), max: Date.UTC(2060, 0, 1) }), (ms) => {
      const { fraction } = f.moonIllumination(ms)
      assert.ok(fraction >= 0 && fraction <= 1, String(fraction))
    })
  })
})
