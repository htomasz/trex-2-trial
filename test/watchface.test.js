import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pressureDay, SENSORS, simulate } from '../tools/sim/simulate.mjs'
import { problem } from '../tools/verify-signatures.mjs'

const root = join(import.meta.dirname, '..')
const VARIANTS = ['color', 'mono']

const imagesOf = (widgets) => {
  const found = new Set()
  const walk = (v) => {
    if (typeof v === 'string' && v.endsWith('.png')) found.add(v)
    else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') Object.values(v).forEach(walk)
  }
  widgets.forEach((w) => walk(w.opts))
  return found
}

for (const variant of VARIANTS) {
  test(`${variant}: every referenced image exists`, () => {
    const sim = simulate(variant, 'day')
    const dir = join(root, 'faces', variant, 'assets', 'trex2')
    const night = simulate(variant, 'night')
    night.widgets.find((w) => w.type === 'W.BUTTON' && w.visible).opts.click_func() // builds the amber face
    const images = new Set([...imagesOf(sim.widgets), ...imagesOf(night.widgets)])
    assert.ok([...images].some((n) => n.startsWith('night/')), 'amber images are checked too')
    for (let s = 0; s < 60; s++) images.add(`sec_${s}.png`)
    for (const name of images) assert.ok(existsSync(join(dir, name)), `missing ${name}`)
    assert.ok(existsSync(join(dir, 'icon.png')), 'missing icon.png')
  })

  test(`${variant}: tap zones open the right apps`, () => {
    const sim = simulate(variant, 'day')
    sim.tapAll()
    assert.deepEqual(sim.launched, [
      'AlarmInfoScreen', 'CountdownAppScreen', 'BaroAltimeterScreen', 'WeatherScreen',
      'Settings_batteryManagerScreen', 'WeatherScreen', 'TideScreen', 'ScheduleCalScreen',
      'activityAppScreen', 'CompassScreen', 'heart_app_Screen', 'BaroAltimeterScreen'
    ])
  })

  test(`${variant}: daytime shows the full face and runs the seconds tick`, () => {
    const sim = simulate(variant, 'day')
    const visibleSrc = sim.widgets.filter((w) => w.visible && w.opts.src).map((w) => w.opts.src)
    assert.ok(visibleSrc.includes('bg.png'))
    assert.ok(!visibleSrc.includes('bg_night.png'))
    assert.ok(visibleSrc.includes('sec_38.png'), 'tick of second 38 highlighted')
    assert.equal(sim.timers.filter((t) => !t.stopped).length, 1)
    assert.equal(sim.timers[0].period, 1000)
  })

  test(`${variant}: night mode shows only time and date until tapped`, () => {
    const sim = simulate(variant, 'night')
    const visible = sim.widgets.filter((w) => w.visible)
    const types = visible.map((w) => w.type)
    assert.ok(visible.some((w) => w.opts.src === 'bg_night.png'))
    assert.equal(types.filter((t) => t === 'W.IMG_TIME').length, 1)
    const dateTexts = visible.filter((w) => w.type === 'W.TEXT_IMG' && 'text' in w.opts).map((w) => w.opts.text)
    assert.deepEqual(dateTexts, ['05.12.', '26'], 'date DD/MM/YY ("." is drawn as a slash)')
    for (const w of visible.filter((w) => w.type === 'W.TEXT_IMG' && 'text' in w.opts)) assert.equal(w.opts.dot_image, 'dtn_slash.png', 'night date')
    assert.ok(visible.some((w) => w.opts.src === 'wdn_5.png'), 'weekday SO (Saturday, week 6) before the date')
    assert.equal(types.filter((t) => t === 'W.BUTTON').length, 2, 'the reveal button and DO BAZY')
    assert.ok(visible.some((w) => w.opts.src === 'n_base.png'))
    assert.equal(sim.timers.filter((t) => !t.stopped).length, 0, 'no seconds timer at night')

    sim.widgets.find((w) => w.type === 'W.BUTTON' && w.visible).opts.click_func()
    const shown = sim.widgets.filter((w) => w.visible)
    assert.ok(shown.some((w) => w.opts.src === 'night/bg.png'), 'after a tap at night the full face is amber')
    assert.ok(!shown.some((w) => w.opts.src === 'bg.png' || w.opts.src === 'bg_night.png'))
    const images = imagesOf(shown).values().filter((n) => n !== 'empty.png')
    for (const name of images) assert.ok(name.startsWith('night/'), `not a night image: ${name}`)
    assert.equal(shown.filter((w) => w.type === 'W.BUTTON').length, 15)
    assert.equal(sim.timers.filter((t) => !t.stopped).length, 1)
  })

  test(`${variant}: night images have no blue light`, async (t) => {
    const { execFileSync } = await import('node:child_process')
    let raw
    try {
      raw = execFileSync('python3', ['-c', `
import sys, glob
from PIL import Image
d = sys.argv[1]
files = glob.glob(d + '/night/*.png') + glob.glob(d + '/n[hm]_*.png') + glob.glob(d + '/dtn_*.png') + [d + '/bg_night.png']
bad = [f for f in files if any(b for r, g, b, a in Image.open(f).convert('RGBA').getdata() if a)]
print(len(files), len(bad), *bad[:3])`, join(root, 'faces', variant, 'assets', 'trex2')], { stdio: 'pipe' })
    } catch {
      t.skip('needs python3 with Pillow (runs in the assets job)')
      return
    }
    const out = raw.toString().trim().split(' ')
    assert.ok(Number(out[0]) > 200, 'night images generated')
    assert.equal(out[1], '0', `images with blue: ${out.slice(2).join(', ')}`)
  })

  test(`${variant}: storm warning differs from a normal fall by shape, not only colour`, async (t) => {
    const { execFileSync } = await import('node:child_process')
    let raw
    try {
      raw = execFileSync('python3', ['-c', `
import sys
from PIL import Image
mask = lambda f: [a > 0 for *_, a in Image.open(f).convert('RGBA').getdata()]
a, b = mask(sys.argv[1] + '/trend_down.png'), mask(sys.argv[1] + '/trend_fast.png')
print(sum(x != y for x, y in zip(a, b)))`, join(root, 'faces', variant, 'assets', 'trex2')], { stdio: 'pipe' })
    } catch {
      t.skip('needs python3 with Pillow (runs in the assets job)')
      return
    }
    assert.ok(Number(raw.toString()) > 40, 'trend_fast must have a different outline than trend_down')
  })

  test(`${variant}: next alarm is split into an hour line and a minute line`, () => {
    const sim = simulate(variant, 'day')
    const lines = sim.widgets.filter((w) => w.opts.type === 'D.ALARM_CLOCK' && !w.opts.font_array[0].startsWith('night/'))
    assert.equal(lines.length, 2)
    const [hour, minute] = lines
    assert.equal(hour.opts.align_h, 'A.LEFT')
    assert.equal(minute.opts.align_h, 'A.RIGHT')
    assert.ok(minute.opts.y > hour.opts.y, 'minutes below the hour')
    for (const w of lines) assert.equal(w.opts.dot_image, 'a_gap.png')
    // the hidden half of "7:30" must land outside the 454 px screen
    assert.ok(hour.opts.x + 2 * 13 + 480 > 454)
    assert.ok(minute.opts.x + minute.opts.w - 2 * 13 - 480 < 0)
  })

  test(`${variant}: the seconds ring runs 10 s after a wake, then hides; extras keep updating every minute`, () => {
    const sim = simulate(variant, 'day')
    const running = () => sim.timers.filter((t) => !t.stopped)
    const mark = sim.widgets.find((w) => /^sec_\d+\.png$/.test(w.opts.src ?? ''))
    assert.equal(running().length, 1)
    for (let i = 0; i < 9; i++) running()[0].cb()
    assert.ok(mark.visible, 'still ticking after 10 s')
    running()[0].cb()
    assert.ok(!mark.visible, 'hidden after 10 s')
    assert.deepEqual(running().map((t) => t.period), [60000], 'a minute timer replaces the seconds timer')
    sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts.pause_call()
    assert.equal(running().length, 0, 'screen off: no timers')
    sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts.resume_call()
    assert.ok(mark.visible, 'back on the next wake')
    assert.deepEqual(running().map((t) => t.period), [1000])
  })

  test(`${variant}: a fast pressure fall shows the storm arrow but no vibration (the Barometer app's alert does that)`, () => {
    const sim = simulate(variant, 'day')
    assert.deepEqual(sim.vibrations, [], 'STORM_VIBRATE is off since 1.9.12: false alarms from the altitude')
    assert.ok(sim.widgets.some((w) => w.visible && w.opts.src === 'trend_fast.png'), 'the two-headed arrow stays')
    const delegate = sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts
    delegate.pause_call()
    delegate.resume_call()
    assert.deepEqual(sim.vibrations, [])
    assert.ok(JSON.parse(sim.store.get('trail.history')).storm > 0)
    const calm = simulate(variant, 'day', { sensors: { pressure: 1013, pressure3hAgo: 1013, battery: 87, sunset: { hour: 15, minute: 32 } } })
    assert.deepEqual(calm.vibrations, [], 'steady pressure: no vibration')
    assert.ok(!JSON.parse(calm.store.get('trail.history')).storm, 'no warning stored')
    const nowMin = Math.floor(Date.UTC(2026, 11, 5, 13, 17) / 60000)
    const rearm = simulate(variant, 'day', {
      sensors: { pressure: 1013, battery: 87 },
      history: { p: [[nowMin - 180, 1013]], b: [], storm: nowMin - 60 }
    })
    assert.equal(JSON.parse(rearm.store.get('trail.history')).storm, 0, 'a calm reading re-arms the warning')
  })

  test(`${variant}: pressure trend, time to dusk and battery days`, () => {
    const sim = simulate(variant, 'day')
    const visible = sim.widgets.filter((w) => w.visible)
    assert.ok(visible.some((w) => w.opts.src === 'trend_fast.png'), 'fast fall shown in orange')
    const texts = visible.filter((w) => w.type === 'W.TEXT_IMG' && 'text' in w.opts)
    assert.ok(visible.some((w) => w.opts.src === 'civil.png'), 'civil dusk icon')
    assert.ok(texts.some((w) => w.opts.text === '2.57' && w.opts.dot_image === 'k_h.png'), '13:17 -> civil dusk 16:14 (sunset 15:32 + 42 min) = 2h57')
    assert.ok(texts.some((w) => w.opts.text === '9.' && w.opts.dot_image === 'bd_unit.png'), '~9 dni')
    assert.ok(texts.some((w) => w.opts.text === '05.12.') && texts.some((w) => w.opts.text === '26'))
  })

  test(`${variant}: after civil dusk the row shows time to civil dawn`, () => {
    const dusk = simulate(variant, { hour: 16, minute: 0 })
    const before = dusk.widgets.filter((w) => w.visible && w.type === 'W.TEXT_IMG' && w.opts.dot_image === 'k_h.png')
    assert.deepEqual(before.map((w) => w.opts.text), ['0.14'], 'after sunset 15:32 it still counts to civil dusk 16:14')
    const sim = simulate(variant, { hour: 17, minute: 0 })
    // after civil dusk the whole face is amber (night/ pictures) since 1.10.0
    const visible = sim.widgets.filter((w) => w.visible).map((w) => ({ ...w, opts: { ...w.opts, src: (w.opts.src || '').replace('night/', ''), dot_image: (w.opts.dot_image || '').replace('night/', '') } }))
    assert.ok(sim.widgets.some((w) => w.visible && (w.opts.src || '').startsWith('night/')), 'amber face')
    assert.ok(visible.some((w) => w.opts.src === 'dawn.png'), 'dawn icon instead of the dusk icon')
    assert.ok(!visible.some((w) => w.opts.src === 'civil.png'))
    const texts = visible.filter((w) => w.type === 'W.TEXT_IMG' && w.opts.dot_image === 'k_h.png')
    assert.deepEqual(texts.map((w) => w.opts.text), ['14.02'], '17:00 -> civil dawn 7:02 (sunrise 7:44 - 42 min) = 14h02')
  })

  test(`${variant}: extras stay hidden without enough data`, () => {
    const sim = simulate(variant, 'day', {
      history: { p: [], b: [] },
      sensors: { pressure: 1013, battery: 87, sunset: null }
    })
    const visible = sim.widgets.filter((w) => w.visible)
    assert.ok(visible.some((w) => w.opts.src === 'baro.png'), 'gauge icon until 3 h of readings')
    assert.ok(!visible.some((w) => w.opts.dot_image === 'k_h.png'), 'no sun countdown without weather data')
    assert.ok(!visible.some((w) => w.opts.dot_image === 'bd_unit.png'), 'no battery days yet')
    const saved = JSON.parse(sim.store.get('trail.history'))
    assert.equal(saved.p.length, 1)
    assert.equal(saved.b.length, 1)
  })

  test(`${variant}: battery history restarts after charging`, () => {
    const sim = simulate(variant, 'day', {
      history: { p: [], b: [[0, 40]] },
      sensors: { pressure: 1013, battery: 95, sunset: { hour: 15, minute: 32 } }
    })
    const saved = JSON.parse(sim.store.get('trail.history'))
    assert.equal(saved.b.length, 1)
    assert.equal(saved.b[0][1], 95)
  })

  test(`${variant}: works without barometer, weather and storage`, () => {
    const sim = simulate(variant, 'day', { sensors: {}, history: null })
    assert.ok(sim.widgets.some((w) => w.visible && w.opts.src === 'baro.png'))
  })

  test(`${variant}: still builds when the firmware lacks optional data types`, () => {
    const sim = simulate(variant, 'day', { dataTypes: ['BATTERY', 'STEP', 'WEATHER_CURRENT'] })
    assert.ok(sim.widgets.length > 20)
  })

  test(`${variant}: app.json targets the T-Rex 2`, () => {
    const app = JSON.parse(readFileSync(join(root, 'faces', variant, 'app.json'), 'utf8'))
    assert.equal(app.app.appType, 'watchface')
    const target = app.targets.trex2
    assert.equal(target.designWidth, 454)
    assert.deepEqual(target.platforms.map((p) => p.deviceSource).sort(), [418, 419])
    assert.equal(app.app.version.name, JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version)
  })

  test(`${variant}: generated code matches src/`, () => {
    const src = readFileSync(join(root, 'src', 'watchface', 'index.js'), 'utf8')
    const built = readFileSync(join(root, 'faces', variant, 'watchface', 'index.js'), 'utf8')
    assert.ok(built.endsWith(src), 'run `npm run sync` after editing src/')
  })
}

test('variants have different app ids', () => {
  const ids = VARIANTS.map((v) => JSON.parse(readFileSync(join(root, 'faces', v, 'app.json'), 'utf8')).app.appId)
  assert.equal(new Set(ids).size, VARIANTS.length)
})

test('zeus-cli: one pinned version, installed only from its lockfile (installers and workflows)', () => {
  const read = (f) => readFileSync(join(root, f), 'utf8')
  const version = JSON.parse(read('install/zeus/package.json')).dependencies['@zeppos/zeus-cli']
  assert.match(version, /^\d+\.\d+\.\d+$/, 'an exact version')
  assert.equal(JSON.parse(read('install/zeus/package-lock.json')).packages['node_modules/@zeppos/zeus-cli'].version, version)
  assert.ok(read('docs/technical.md').includes(`\`@zeppos/zeus-cli\` ${version}`), 'docs/technical.md names this version')
  const files = ['install/install.sh', 'install/install.ps1', '.github/workflows/ci.yml', '.github/workflows/release.yml']
  for (const f of files) {
    assert.match(read(f), /\bci --prefix [^\n]*--ignore-scripts/, `${f}: npm ci, no install scripts`)
    assert.doesNotMatch(read(f), /\b(npm|npm\.cmd'\)) (install|i|update)\b/, `${f}: "npm install" ignores the checksums`)
  }
})

test('Python packages are pinned with checksums, and CI requires them', () => {
  const reqs = readFileSync(join(root, 'tools', 'requirements.txt'), 'utf8').replace(/^\s*#.*$/gm, '')
  const packages = reqs.split(/^(?=\S)/m).filter((p) => p.trim())
  assert.ok(packages.length >= 2)
  for (const p of packages) assert.match(p, /^\S+==[\d.]+[\s\S]*--hash=sha256:[0-9a-f]{64}/, p.split('\n')[0])
  const ci = readFileSync(join(root, '.github', 'workflows', 'ci.yml'), 'utf8')
  for (const [line] of ci.matchAll(/pip install.*/g)) assert.match(line, /--require-hashes/, line)
})

test('ignored vulnerabilities: with a reason and an end date, and really not used here', () => {
  const entries = readFileSync(join(root, 'tools', 'osv-scanner.toml'), 'utf8').split('[[IgnoredVulns]]').slice(1)
  for (const e of entries) {
    assert.match(e, /^id = "\S+"$/m)
    assert.match(e, /^ignoreUntil = \d{4}-\d\d-\d\dT/m, 'an end date')
    assert.match(e, /^reason = ".{20,}"$/m, 'a reason')
  }
  if (entries.some((e) => e.includes('GHSA-rr9w-vmjp-9cg9'))) {
    for (const f of readdirSync(join(root, 'tools')).filter((n) => n.endsWith('.py'))) {
      assert.doesNotMatch(readFileSync(join(root, 'tools', f), 'utf8'), /ImageMath/, `${f}: the vulnerable part of Pillow`)
    }
  }
})

test('npm signatures: a right one passes, a changed package, a missing or an unknown signature does not', () => {
  const id = 'semver@5.7.3'
  const sum = 'sha512-kM18BPOqTi0+TB68703/GJRpAML5Me+IDQsR1J26YB3EFKKNEyHIVZuWDX7+WKQB3tHwDwgk24BfhdpWUbytvQ=='
  const sig = {
    keyid: 'SHA256:DhQ8wR5APBvFHLF/+Tc+AYvPOdTpcIDqOhxsBHRwC7U',
    sig: 'MEQCIApbItvWa9q6iLGpb13D5ZciHrGT9gogU1rqtkDttI72AiASUFrzyP4yxqF6c9d3bvk61+1GqMmWyVs57iFvapqP4A=='
  }
  assert.equal(problem(id, sum, [sig]), null)
  assert.match(problem(id, sum.replace('kM18', 'kM19'), [sig]), /WRONG/)
  assert.match(problem('semver@5.7.4', sum, [sig]), /WRONG/)
  assert.equal(problem(id, sum), 'not signed')
  assert.equal(problem(id, sum, [{ ...sig, keyid: 'other' }]), 'signed with an unknown key')
})

test('GitHub Actions are pinned to commit SHAs', () => {
  const files = readdirSync(join(root, '.github', 'workflows')).filter((f) => f.endsWith('.yml'))
  assert.ok(files.includes('pages.yml'))
  for (const f of files) {
    const text = readFileSync(join(root, '.github', 'workflows', f), 'utf8')
    for (const [, ref] of text.matchAll(/uses:\s*\S+@(\S+)/g)) assert.match(ref, /^[0-9a-f]{40}$/, `${f}: ${ref}`)
  }
})

test('workflows: least privilege, no untrusted triggers, signing kept apart from npm', () => {
  const dir = join(root, '.github', 'workflows')
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.yml'))) {
    const text = readFileSync(join(dir, f), 'utf8')
    assert.match(text, /^permissions:( read-all|\n {2}contents: read$)/m, `${f}: read-only token by default`)
    assert.doesNotMatch(text, /pull_request_target|workflow_run/, `${f}: no triggers that run fork code with secrets`)
    // values an outsider can set (PR titles, branch names, issue text) must never be pasted into a script
    assert.doesNotMatch(text, /\$\{\{\s*github\.(event\.|head_ref)/, `${f}: event data used in an expression`)
    for (const m of text.matchAll(/actions\/checkout@\S+[^\n]*\n((?: {8}.*\n)*)/g)) {
      assert.match(m[1], /persist-credentials: false/, `${f}: checkout keeps the token on disk`)
    }
  }
  const release = readFileSync(join(dir, 'release.yml'), 'utf8')
  const publish = release.slice(release.indexOf('\n  publish:'))
  const build = release.slice(release.indexOf('\n  build:'), release.indexOf('\n  publish:'))
  assert.ok(publish.length > 20 && build.length > 20, 'release has separate build and publish jobs')
  assert.doesNotMatch(build, /write/, 'the build job has a read-only token')
  assert.doesNotMatch(publish, /npm|pip |checkout|cache:/, 'the publish job (which can sign and release) runs no packages')
  assert.doesNotMatch(release, /cache: npm/, 'no shared cache in a release')
  assert.match(publish, /gh release create [^\n]*dist\/\*\.intoto\.jsonl/, 'the signed provenance is a release file')
})

test('dependencies: lockfile from the npm registry only, no install scripts, Dependabot cooldown', () => {
  for (const file of ['package-lock.json', 'install/zeus/package-lock.json']) {
    const lock = JSON.parse(readFileSync(join(root, file), 'utf8'))
    for (const [name, p] of Object.entries(lock.packages)) {
      if (!name) continue
      assert.match(p.resolved ?? '', /^https:\/\/registry\.npmjs\.org\//, `${file}, ${name}: not from registry.npmjs.org`)
      assert.match(p.integrity ?? '', /^sha512-/, `${file}, ${name}: no sha512 integrity`)
    }
  }
  assert.match(readFileSync(join(root, '.npmrc'), 'utf8'), /^ignore-scripts=true$/m)
  const dependabot = readFileSync(join(root, '.github', 'dependabot.yml'), 'utf8')
  assert.equal(dependabot.match(/package-ecosystem:/g).length, dependabot.match(/default-days: [1-9]/g).length,
    'every ecosystem waits a few days before a new version')
})

test('installers use a system Node.js only when npm is next to it', () => {
  const sh = readFileSync(join(root, 'install', 'install.sh'), 'utf8')
  assert.match(sh, /node_ok "\$\(command -v node\)" &&\s*command -v npm/, 'install.sh')
  const ps = readFileSync(join(root, 'install', 'install.ps1'), 'utf8')
  assert.match(ps, /\(Test-Node \$systemNode\) -and \(Test-Path \$systemNpm\)/, 'install.ps1')
})

test('docs explain how to calibrate the altitude (PL/EN)', () => {
  assert.match(readFileSync(join(root, 'docs', 'manual.md'), 'utf8'), /Wysokość jest zła albo ujemna[\s\S]*wpisz znaną wysokość/)
  assert.match(readFileSync(join(root, 'docs', 'manual.en.md'), 'utf8'), /altitude is wrong or below zero[\s\S]*enter a known altitude/)
})

test('relative links and images in the documentation resolve', () => {
  const docs = ['README.md', 'README.en.md', 'CONTRIBUTING.md', 'SECURITY.md', 'CHANGELOG.md',
    ...readdirSync(join(root, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`)]
  const missing = []
  for (const doc of docs) {
    const text = readFileSync(join(root, doc), 'utf8').replace(/```[\s\S]*?```/g, '')
    const targets = [...text.matchAll(/\]\(([^)\s]+)\)/g), ...text.matchAll(/src="([^"]+)"/g)].map((m) => m[1])
    for (const target of targets) {
      if (/^(https?:|mailto:|#)/.test(target)) continue
      const file = decodeURIComponent(target.split('#')[0])
      if (!existsSync(join(root, dirname(doc), file))) missing.push(`${doc} -> ${target}`)
    }
  }
  assert.deepEqual(missing, [])
})

test('store packer extracts device.zip from a .zab', async (t) => {
  const { execFileSync } = await import('node:child_process')
  const { mkdtempSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const dir = mkdtempSync(join(tmpdir(), 'trail-pack-'))
  const make = `
import io, sys, zipfile, pathlib
d = pathlib.Path(sys.argv[1])
for v in ('color', 'mono'):
    zpk = io.BytesIO()
    with zipfile.ZipFile(zpk, 'w') as z:
        z.writestr('device.zip', 'DEVICE-' + v)
        z.writestr('app-side.zip', 'SIDE')
    (d / 'faces' / v / 'dist').mkdir(parents=True)
    with zipfile.ZipFile(d / 'faces' / v / 'dist' / 'x.zab', 'w') as z:
        z.writestr('trail.zpk', zpk.getvalue())
        z.writestr('manifest.json', '{}')`
  try {
    execFileSync('python3', ['-c', make, dir], { stdio: 'pipe' })
  } catch {
    t.skip('needs python3')
    return
  }
  execFileSync('python3', ['tools/pack_store.py', '--skip-build', '--faces', join(dir, 'faces'), '--out', join(dir, 'out')],
    { cwd: root, stdio: 'pipe' })
  const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version
  for (const v of ['color', 'mono']) {
    assert.equal(readFileSync(join(dir, 'out', `Trail-${v}-${version}-device.zip`), 'utf8'), `DEVICE-${v}`)
    assert.ok(existsSync(join(dir, 'out', `Trail-${v}-${version}.zab`)))
    assert.ok(existsSync(join(dir, 'out', `Trail-${v}-preview-day.png`)))
  }
  for (const f of ['description.en.md', 'description.pl.md', 'tags.txt']) assert.ok(existsSync(join(dir, 'out', f)), f)
  assert.match(readFileSync(join(dir, 'out', 'CHANGES.md'), 'utf8'), new RegExp(`^## \\[${version.replaceAll('.', '\\.')}\\]`))
})

for (const variant of VARIANTS) {
  test(`${variant}: tap zones are large and do not overlap`, () => {
    const sim = simulate(variant, 'day')
    const zones = sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w < 454).map((w) => w.opts)
    assert.equal(zones.length, 15)
    const inside = (x, y) => (x - 227) ** 2 + (y - 227) ** 2 <= 227 ** 2
    for (const z of zones) {
      assert.ok(z.h >= 44, `zone at ${z.x},${z.y} is only ${z.h} px tall`)
    }
    // the two thin text rows (UV/humidity | sun countdown, weekday + date) were hard to hit: >= 48 px
    const rows = zones.filter((z) => z.y === 128 || z.y === 262)
    assert.equal(rows.length, 3)
    for (const z of rows) {
      assert.ok(z.h >= 48, `row zone at ${z.x},${z.y} is ${z.h} px tall`)
      for (const [x, y] of [[z.x, z.y], [z.x + z.w, z.y], [z.x, z.y + z.h], [z.x + z.w, z.y + z.h]]) {
        assert.ok(inside(x, y), `row zone corner ${x},${y} is off the screen`)
      }
    }
    for (const [i, a] of zones.entries()) {
      for (const b of zones.slice(i + 1)) {
        const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
        assert.ok(!overlap, `zones ${a.x},${a.y} and ${b.x},${b.y} overlap`)
      }
    }
  })
}

test('docs: the tap-zone tables list the real size of every zone', () => {
  const sim = simulate('color', 'day')
  const sizes = sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w < 454).map((w) => `${w.opts.w} × ${w.opts.h}`)
  for (const doc of ['README.md', 'README.en.md', 'docs/manual.md', 'docs/manual.en.md']) {
    const text = readFileSync(join(root, doc), 'utf8')
    const listed = [...text.matchAll(/\| (\d+ × \d+) \|$/gm)].map((m) => m[1])
    assert.deepEqual(listed.toSorted(), sizes.toSorted(), `${doc} tap-zone table is out of date`)
  }
})

for (const variant of VARIANTS) {
  test(`${variant}: the version mark shows for 10 s after a wake, together with the seconds ring`, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
    const layout = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8'))
    assert.equal(layout.images.version.text, `v${pkg.version}`, 'version.png is out of date: run npm run build:faces')

    const sim = simulate(variant, 'day')
    const marks = sim.widgets.filter((w) => /(^|\/)version\.png$/.test(w.opts.src ?? ''))
    assert.equal(marks.length, 1, 'only the normal face exists by day')
    const mark = marks[0]
    const tick = () => sim.timers.find((t) => !t.stopped).cb()
    assert.ok(mark.visible, 'shown on wake')
    for (let i = 0; i < 9; i++) tick()
    assert.ok(mark.visible, 'still shown after 9 s')
    tick()
    assert.ok(!mark.visible, 'hidden after 10 s')
    const delegate = sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts
    delegate.pause_call()
    delegate.resume_call()
    assert.ok(mark.visible, 'shown again on the next wake')
  })

  test(`${variant}: at night the version mark shows after a tap, not on the minimal screen`, () => {
    const sim = simulate(variant, 'night')
    const visibleMarks = () => sim.widgets.filter((w) => w.visible && /version\.png$/.test(w.opts.src ?? ''))
    assert.equal(visibleMarks().length, 0)
    sim.widgets.find((w) => w.type === 'W.BUTTON' && w.visible).opts.click_func()
    assert.deepEqual(visibleMarks().map((w) => w.opts.src), ['night/version.png'])
  })
}

test('amber night face: small text is bolder than on the day face, in the same cell size', async (t) => {
  const { execFileSync } = await import('node:child_process')
  let out
  try {
    out = execFileSync('python3', ['-c', `
import sys
from PIL import Image
d = sys.argv[1]
for name in ("d_8.png", "s_8.png", "p_8.png"):
    day = Image.open(f"{d}/{name}").convert("RGBA")
    night = Image.open(f"{d}/night/{name}").convert("RGBA")
    ink = lambda im: sum(1 for px in im.getdata() if px[3] > 128)
    print(name, day.size == night.size, ink(night) > ink(day) * 1.1)
`, join(root, 'faces', 'color', 'assets', 'trex2')], { encoding: 'utf8' })
  } catch {
    t.skip('python3 with Pillow not available')
    return
  }
  for (const line of out.trim().split('\n')) assert.match(line, / True True$/, line)
})

for (const variant of VARIANTS) {
  test(`${variant}: battery: saved readings go to flash only when they change, not every minute`, () => {
    const sim = simulate(variant, 'day')
    const minute = () => sim.timers.find((t) => !t.stopped && t.period === 60000)
    for (let i = 0; i < 10; i++) sim.timers.find((t) => !t.stopped).cb() // seconds ring ends
    const before = sim.calls.storageWrites
    for (let i = 0; i < 9; i++) minute().cb() // same clock: nothing new to store
    assert.equal(sim.calls.storageWrites, before, 'no flash writes while nothing changed')
  })

  test(`${variant}: battery: a wake in the same mode does not redo every visibility update`, () => {
    const sim = simulate(variant, 'day')
    const delegate = sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts
    delegate.pause_call()
    const before = sim.calls.setProperty
    delegate.resume_call()
    const perWake = sim.calls.setProperty - before
    assert.ok(perWake < 30, `${perWake} property updates on a wake`)
    assert.ok(sim.widgets.some((w) => w.visible && w.opts.src === 'bg.png'), 'face still shown')
  })
}

for (const variant of VARIANTS) {
  test(`${variant}: battery: the amber face is built only on the first night tap`, () => {
    const day = simulate(variant, 'day')
    assert.ok(!day.widgets.some((w) => (w.opts.src ?? '').startsWith('night/')), 'no amber widgets by day')

    const sim = simulate(variant, 'night')
    const before = sim.widgets.length
    assert.ok(!sim.widgets.some((w) => (w.opts.src ?? '').startsWith('night/')), 'no amber widgets before a tap')
    sim.widgets.find((w) => w.type === 'W.BUTTON' && w.visible).opts.click_func()
    const built = sim.widgets.length
    assert.ok(built > before + 30, 'amber face built on the tap')

    // its tap zones are created after (on top of) its images and open the apps
    const lastImage = sim.widgets.findLastIndex((w) => (w.opts.src ?? '').startsWith('night/'))
    const buttons = sim.widgets.map((w, i) => [w, i]).filter(([w]) => w.type === 'W.BUTTON' && w.visible)
    assert.equal(buttons.length, 15)
    for (const [, i] of buttons) assert.ok(i > lastImage, 'tap zone above the amber images')
    assert.ok(sim.widgets.some((w) => w.visible && /^night\/dt_\d\.png$/.test((w.opts.font_array ?? [])[0] ?? '') && w.opts.text),
      'date filled in on the new face')

    // the next wake goes back to the minimal screen and a second tap does not build it again
    const delegate = sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts
    delegate.pause_call()
    delegate.resume_call()
    assert.ok(!sim.widgets.some((w) => w.visible && (w.opts.src ?? '').startsWith('night/')), 'amber hidden again')
    sim.widgets.find((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w === 454).opts.click_func()
    assert.equal(sim.widgets.length, built, 'built only once')
    assert.ok(sim.widgets.some((w) => w.visible && w.opts.src === 'night/bg.png'))
  })
}

test('photos of the real watch: small, without any EXIF/XMP metadata, all shown in README', async (t) => {
  const dir = join(root, 'docs', 'images', 'photos')
  const photos = readdirSync(dir).filter((n) => /\.(jpe?g|png)$/i.test(n))
  if (photos.length === 0) {
    t.skip('no photos yet')
    return
  }
  const readme = readFileSync(join(root, 'README.md'), 'utf8')
  for (const name of photos) {
    assert.ok(readme.includes(`docs/images/photos/${name}`), `${name} is not shown in README.md`)
  }
  const { execFileSync } = await import('node:child_process')
  let out
  try {
    out = execFileSync('python3', ['-c', `
import sys, os
from PIL import Image
for path in sys.argv[1:]:
    im = Image.open(path)
    exif = len(im.getexif()) > 0 or 'exif' in im.info
    xmp = 'xmp' in im.info or b'http://ns.adobe.com/xap/' in open(path, 'rb').read()
    print(os.path.basename(path), max(im.size), os.path.getsize(path), exif or xmp)
`, ...photos.map((n) => join(dir, n))], { encoding: 'utf8' })
  } catch {
    t.skip('python3 with Pillow not available')
    return
  }
  for (const line of out.trim().split('\n')) {
    const [name, side, bytes, meta] = line.split(' ')
    assert.ok(Number(side) <= 1600, `${name}: ${side} px, at most 1600`)
    assert.ok(Number(bytes) <= 600 * 1024, `${name}: ${bytes} bytes, at most 600 KB`)
    assert.equal(meta, 'False', `${name} has EXIF/XMP metadata (location, phone model, time): strip it`)
  }
})

for (const variant of VARIANTS) {
  test(`${variant}: tapping the moon phase opens TEREN; its buttons open the flashlight and diagnostics`, () => {
    const sim = simulate(variant, 'day', { history: { p: pressureDay(Math.floor(Date.UTC(2026, 11, 5, 13, 17) / 60000)), b: [] } })
    const at = (x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
      w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1)
    const texts = () => sim.widgets.filter((w) => w.type === 'W.TEXT' && w.visible && w.opts.text).map((w) => w.opts.text)
    assert.equal(texts().length, 0, 'nothing built before the tap')
    at(20, 200).opts.click_func()
    const lines = texts()
    assert.equal(lines[0], 'ciśnienie 24 h', 'the hours of the change in the title')
    assert.equal(lines[1], 'spada 3.4 hPa', 'only the change, in words: the absolute value may come from the altitude')
    assert.ok(lines[2].startsWith('w górę ') && lines[3].startsWith('dziś najwyżej '), 'the climb of the day moved here from NIEBO')
    assert.ok(lines.includes('jasno do 16:14'), 'civil dusk = sunset 15:32 + 42 min')
    assert.ok(lines.includes('zmierzch za 2h57'), 'no trip started: time to civil dusk')
    assert.ok(!lines.some((t) => /flag|zawracaj/.test(t)), 'no flag since 1.16.0: the countdown is on the BAZA page')
    assert.deepEqual(lines.filter((t) => ['sb', 'nd', 'pn'].includes(t)), ['sb', 'nd', 'pn'], 'today is Saturday: 3 days')
    assert.ok(lines.includes('1°/-4°') && lines.includes('2°/-6°') && lines.includes('4°/-1°'), 'high/low for 3 days')
    const icons = sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w === 56)
    assert.deepEqual(icons.map((w) => w.opts.normal_src.replace('night/', '')), ['b_pos.png', 'b_torch.png'])
    assert.ok(sim.widgets.some((w) => w.visible && w.opts.src === 'b_diag.png'), 'the "i" left of COFNIJ')
    assert.ok(icons.every((w) => w.opts.text === ''), 'icon buttons have no text, so nothing can scroll')
    assert.ok(!lines.some((t) => /SpO2|stres/.test(t)), 'no SpO2 (since 1.12.0) and no stress (since 1.10.0)')
    const system = sim.widgets.filter((w) => w.type === 'W.TEXT_IMG' && w.visible && ['D.SPO2', 'D.STRESS'].includes(w.opts.type))
    assert.equal(system.length, 0)
    const bars = sim.widgets.filter((w) => w.type === 'W.FILL_RECT' && w.visible && w.opts.w < 454 && !w.opts.radius)
    assert.equal(bars.length, 0, 'no 24 h chart since 1.12.0')
    // 1.13.0: one warning pill (tonight -4° in the sample forecast); the humidity shows only without a warning
    assert.ok(lines.includes('! w nocy mróz -4°'), 'frost tonight')
    const warnPill = sim.widgets.find((w) => w.type === 'W.FILL_RECT' && w.visible && w.opts.radius === 16)
    assert.ok(warnPill && Math.abs(warnPill.opts.x + warnPill.opts.w / 2 - 227) <= 1, 'the pill is centred')
    assert.ok(!lines.includes('wilgotność'), 'humidity hidden while a warning shows')
    assert.deepEqual(sim.launched, [], 'opens no app')
    assert.equal(sim.screen.keepOn, 60, 'TEREN keeps the screen on for up to 60 s')
    at(406, 196).opts.click_func() // flashlight: the face's own white screen, no app
    assert.deepEqual(sim.launched, [])
    assert.deepEqual(texts(), [], 'TEREN closed, no words on the light: COFNIJ says how to leave')
    const pill = (src) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.normal_src === src).at(-1)
    assert.ok(pill('b_dim.png') && !pill('b_white.png'), 'by day white first; the NOC button switches to dim amber')
    const white = sim.widgets.filter((w) => w.type === 'W.FILL_RECT' && w.visible && w.opts.w === 454)
    assert.equal(white.at(-1).opts.color, 0xffffff)
    assert.deepEqual({ ...sim.screen }, { brightness: 100, auto: false, keepOn: 120 }, 'full brightness, screen kept on 2 min')
    pill('b_dim.png').opts.click_func()
    assert.equal(white.at(-1).opts.color, 0xff9800, 'dim amber light')
    assert.equal(sim.screen.brightness, 20)
    assert.ok(pill('b_white.png') && !pill('b_dim.png'))
    pill('b_white.png').opts.click_func()
    assert.equal(white.at(-1).opts.color, 0xffffff)
    assert.equal(sim.screen.brightness, 100)
    at(227, 227).opts.click_func() // a tap turns it off and restores the user's brightness
    assert.equal(texts().length, 0)
    assert.deepEqual({ ...sim.screen }, { brightness: 40, auto: true, keepOn: 0 })
    at(20, 200).opts.click_func()
    at(406, 196).opts.click_func()
    sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts.pause_call() // screen off also turns it off
    assert.deepEqual({ ...sim.screen }, { brightness: 40, auto: true, keepOn: 0 })
    assert.equal(texts().length, 0)
    at(20, 200).opts.click_func()
    at(48, 196).opts.click_func() // the pin: opens the Trail Pozycja mini app and closes TEREN
    assert.deepEqual(sim.launched, ['1085519/page/index'], 'the position app, by its app id')
    assert.equal(texts().length, 0, 'TEREN closed')
    sim.launched.length = 0
    at(20, 200).opts.click_func()
    at(115, 402).opts.click_func()
    const diag = texts()
    assert.equal(diag[0], `DIAGNOSTYKA v${JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version}`)
    assert.ok(diag.includes('czujnik 1009.4 · wys. 412 m'), diag.join(' | '))
    assert.ok(diag.includes('wsch. 07:44  zach. 15:32'))
    at(227, 227).opts.click_func() // anywhere closes it
    assert.equal(texts().length, 0)
    at(20, 200).opts.click_func()
    at(227, 100).opts.click_func() // anywhere outside the buttons closes TEREN
    assert.equal(texts().length, 0)
    assert.equal(sim.screen.keepOn, 0, 'closing TEREN gives back the system screen timeout')
    at(20, 200).opts.click_func()
    const delegate = sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts
    delegate.pause_call()
    delegate.resume_call()
    assert.equal(texts().length, 0, 'the next wake shows the face, not TEREN')
  })

  test(`${variant}: TEREN, NIEBO and diagnostics stay on top after the amber face is built`, () => {
    const sim = simulate(variant, 'night')
    sim.widgets.find((w) => w.type === 'W.BUTTON' && w.visible).opts.click_func() // amber face
    const amberEnd = sim.widgets.length
    const moon = sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.x === 14 && w.opts.y === 178).at(-1)
    moon.opts.click_func()
    const firstText = sim.widgets.findIndex((w) => w.type === 'W.TEXT' && w.visible)
    assert.ok(firstText >= amberEnd, 'TEREN drawn above the amber face')
    assert.ok(sim.widgets.some((w) => w.type === 'W.TEXT' && w.visible && w.opts.text.startsWith('jasno od')), 'at night: light from civil dawn')
    const page = sim.widgets.slice(amberEnd).filter((w) => w.visible && 'color' in w.opts).map((w) => w.opts.color)
    for (const c of page) assert.equal(c & 0xff, 0, 'amber TEREN (texts, bars, axis, buttons): no blue')
    const icon = (src) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.normal_src === src).at(-1)
    assert.ok(icon('night/b_torch.png') && icon('night/b_back.png'), 'amber icons at night')
    sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w === 454).at(-1).opts.click_func() // closes TEREN
    sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.x === 14 && w.opts.y === 222).at(-1).opts.click_func() // NIEBO
    assert.ok(sim.widgets.some((w) => w.type === 'W.TEXT' && w.visible && w.opts.text === 'słońce i księżyc'), 'NIEBO, amber too')
    const sky = sim.widgets.slice(amberEnd).filter((w) => w.visible && 'color' in w.opts).map((w) => w.opts.color)
    for (const c of sky) assert.equal(c & 0xff, 0, 'amber NIEBO: no blue')
    sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w === 454).at(-1).opts.click_func() // closes NIEBO
    moon.opts.click_func()
    sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.x === 85).at(-1).opts.click_func() // the "i"
    assert.match(sim.widgets.filter((w) => w.type === 'W.TEXT' && w.visible)[0].opts.text, /^DIAGNOSTYKA v/)
    const colors = sim.widgets.slice(amberEnd).filter((w) => w.visible && 'color' in w.opts).map((w) => w.opts.color)
    for (const c of colors) assert.equal(c & 0xff, 0, 'amber diagnostics: no blue')
  })
}

test('sky: place and civil twilight from sunrise and sunset', () => {
  const { context: c } = simulate('color', 'day')
  c.toMin = (t) => t.hour * 60 + t.minute
  // Szczecin 53.43 N 14.55 E, 2026-12-06 (CET, UTC+1): sunrise 08:02, sunset 15:44; civil dawn 07:18, civil dusk 16:27
  const d = c.j2000(Date.UTC(2026, 11, 6, 12))
  const place = c.placeFromSun(8 * 60 + 2, 15 * 60 + 44, d, 60)
  assert.ok(Math.abs(place.lat - 53.43) < 0.5, `lat ${place.lat}`)
  assert.ok(Math.abs(place.lon - 14.55) < 0.5, `lon ${place.lon}`)
  const civil = c.civilTimes({ sunrise: { hour: 8, minute: 2 }, sunset: { hour: 15, minute: 44 } }, place.lat, d)
  assert.ok(Math.abs(c.toMin(civil.sunrise) - (7 * 60 + 18)) <= 2, `civil dawn ${JSON.stringify(civil.sunrise)}`)
  assert.ok(Math.abs(c.toMin(civil.sunset) - (16 * 60 + 27)) <= 2, `civil dusk ${JSON.stringify(civil.sunset)}`)
  assert.equal(c.placeFromSun(6 * 60, 18 * 60, c.j2000(Date.UTC(2026, 2, 20, 12)), 0).lat, null,
    'equinox: day length says nothing about latitude')
})

test('TEREN pressure bars: one per hour, empty hours stay empty', () => {
  const { context: c } = simulate('color', 'day')
  const now = 1000000
  const bars = c.pressureBars([[now - 1440, 1015], [now - 600, 1012], [now, 1009]], now)
  assert.equal(bars.length, 25)
  assert.equal(bars[0], 1015)
  assert.equal(bars[14], 1012)
  assert.equal(bars[24], 1009)
  assert.equal(bars.filter((b) => b === null).length, 22)
})

test('diagnostics text without any sensor data', () => {
  const { context } = simulate('color', 'day')
  const lines = context.diagLines({ raw: undefined, hpa: null, old: null, sun: null, pct: undefined, days: null, readings: 0, hours: 0, version: 'v0' })
  assert.deepEqual(JSON.parse(JSON.stringify(lines.slice(1, 9))), ['Ciśnienie: brak danych', 'czujnik brak · wys. brak', '3 h temu: za mało danych',
    'Słońce z pogody', 'brak danych pogody', 'jutro: brak danych', 'Bateria: brak danych', '0 odczytów z 0 h'])
})

test('install guides: name the real installer files and the same Zepp steps as the installers', () => {
  const installers = ['Zainstaluj-Windows.bat', 'Zainstaluj-macOS.command', 'zainstaluj-linux.sh']
  for (const f of installers) assert.ok(existsSync(join(root, f)), `${f} missing`)
  const sh = readFileSync(join(root, 'install', 'install.sh'), 'utf8')
  assert.match(sh, /O aplikacji → stuknij 7 razy/, 'installer still explains developer mode the same way')
  for (const doc of ['docs/install.md', 'docs/install.en.md', 'README.md', 'README.en.md']) {
    const text = readFileSync(join(root, doc), 'utf8')
    for (const f of installers) assert.ok(text.includes(f), `${doc} does not mention ${f}`)
    assert.ok(text.includes('releases/latest'), `${doc} does not link the latest release`)
    assert.match(text, /7 (razy|times)/, `${doc} does not explain developer mode`)
  }
  const release = readFileSync(join(root, '.github', 'workflows', 'release.yml'), 'utf8')
  assert.match(release, /cp docs\/install\.md docs\/install\.en\.md/, 'the release package ships the install guides')
})

test('1.15.0: every value except the time is 35 px (battery 30, alarm 25, date 38) and stays in its place', () => {
  const sim = simulate('color', 'day')
  const L = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8'))
  const size = L.layout
  const one = ['pressure', 'temp', 'uv', 'dusk', 'steps', 'heart', 'altitude'] // no humidity on the face since 1.13.0
  for (const k of one) assert.equal(size[k].size, 35, `${k} is not 35 px`)
  assert.equal(size.date.size, 38, 'weekday + date')
  assert.equal(size.battery.size, 30)
  assert.equal(size.alarm_time.size, 25)
  const byType = (t) => sim.widgets.find((w) => w.type === 'W.TEXT_IMG' && String(w.opts.type) === t)
  const pressure = byType('D.ALTIMETER')
  const heart = byType('D.HEART')
  assert.equal(heart.opts.font_array[0], 'hb_0.png')
  // the longest values fit their widget and stay left of the pill divider (x = 227)
  const img = L.images
  const w = (set, digits, unitW) => digits * img[set].tab_w + unitW
  assert.ok(pressure.opts.x + pressure.opts.w <= 227, 'pressure widget crosses the divider')
  assert.ok(heart.opts.x + heart.opts.w <= 227, 'heart-rate widget crosses the divider')
  assert.ok(w('p', 4, 0) <= pressure.opts.w, '"1038" does not fit')
  assert.ok(!pressure.opts.unit_en, 'no "hPa" since 1.13.0 (the only tiny label)')
  assert.ok(w('hb', 3, 0) <= heart.opts.w, '"188" does not fit')
  assert.ok(!heart.opts.unit_en, 'heart rate has no unit (the heart icon says it)')
  const altitude = byType('D.ALTITUDE')
  assert.ok(w('d', 4, 0) <= altitude.opts.w, '"2499" does not fit')
  assert.ok(!altitude.opts.unit_en, 'altitude has no unit (the mountain icon says it)')
  assert.ok(altitude.opts.x + altitude.opts.w <= 350, 'altitude widget leaves the pill')
  // battery row: "100%" and "~25 dni" stay inside the rim ticks (inner radius 210 around 227,227)
  const bt = size.battery
  const top = bt.baseline - img.b.ascent + 2 // top of the digits (the cell has 2 px of padding above)
  const half = Math.sqrt(210 ** 2 - (227 - top) ** 2)
  const iconHalf = Math.sqrt(210 ** 2 - (227 - bt.icon[1]) ** 2) // the icon is lower than the digits' top
  assert.ok(bt.icon[0] >= 227 - iconHalf, 'battery icon reaches the rim ticks')
  const daysEnd = bt.days_x + img.bd.tilde_w + 2 * img.bd.tab_w +
    readFileSync(join(root, 'faces', 'color', 'assets', 'trex2', 'bd_unit.png')).readUInt32BE(16) // " dni"
  assert.ok(daysEnd <= 227 + half, '"~25 dni" reaches the rim ticks')
  assert.ok(bt.baseline <= 72, 'battery row runs into the pressure pill')
})

test('v1.7.6: compass shortcut in the steps pill, battery percent as bright as the rest in mono', () => {
  const sim = simulate('mono', 'day')
  const zones = sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w < 454).map((w) => w.opts)
  const compass = zones.find((z) => z.x === 222 && z.y === 310)
  assert.ok(compass, 'compass zone in the middle of the steps pill')
  compass.click_func()
  assert.deepEqual(sim.launched.slice(-1), ['CompassScreen'])
  const gen = readFileSync(join(root, 'tools', 'generate_assets.py'), 'utf8')
  const mono = gen.match(/"mono": dict\(([^)]*)\)/)[1]
  assert.match(mono, /SAND="(#[0-9a-f]+)"[\s\S]*BATT="\1"/, 'mono battery percent uses the same colour as the other values')
  assert.match(gen, /digit_set\("b", bs, BATT\)/)
})

test('TEREN previews are generated and shown on GitHub: README (PL/EN) and the manuals', () => {
  for (const name of ['terrain.png', 'terrain-mono.png', 'terrain-night.png', 'sky.png', 'sky-mono.png', 'sky-night.png']) {
    assert.ok(existsSync(join(root, 'docs', 'images', name)), `missing docs/images/${name}`)
    for (const readme of ['README.md', 'README.en.md']) {
      assert.ok(readFileSync(join(root, readme), 'utf8').includes(`docs/images/${name}`), `${name} is not shown in ${readme}`)
    }
  }
  for (const manual of ['manual.md', 'manual.en.md']) {
    const text = readFileSync(join(root, 'docs', manual), 'utf8')
    assert.ok(text.includes('images/terrain.png') && text.includes('images/terrain-night.png'), manual)
  }
})

test('BAZA is explained: pictures and every word of the page in the README and both manuals, no flag left', () => {
  for (const name of ['base.png', 'base-trip.png', 'position-base.png', 'position-save.png', 'base-delete.png', 'position-delete.png', 'color-night.png']) {
    assert.ok(existsSync(join(root, 'docs', 'images', name)), `missing docs/images/${name}`)
    for (const doc of ['README.md', 'README.en.md', 'docs/manual.md', 'docs/manual.en.md']) {
      assert.ok(readFileSync(join(root, doc), 'utf8').includes(`images/${name}`), `${name} is not shown in ${doc}`)
    }
  }
  const { context: c } = simulate('color', 'day')
  for (const [manual, lang, words] of [['manual.md', 'pl', ['DO BAZY', 'WYCHODZĘ', 'JUŻ W BAZIE', 'ZAPISZ BAZĘ TU', 'USUŃ BAZĘ', 'ZASTĄP', 'ZOSTAW', '! NIE ZDĄŻYSZ', 'WRACAJ TERAZ']],
    ['manual.en.md', 'en', ['TO BASE', "I'M LEAVING", 'BACK AT BASE', 'SAVE BASE HERE', 'DELETE BASE', 'REPLACE', 'KEEP OLD', '! TOO LATE', 'GO BACK NOW']]]) {
    const text = readFileSync(join(root, 'docs', manual), 'utf8')
    const s = c.langTexts(lang)
    for (const w of [...words, s.goBack, s.dayOnly, s.baseError, s.darkIn('').trim(), s.backIn('').trim(), s.dawnIn('').trim()]) assert.ok(text.includes(w), `${manual} does not explain "${w}"`)
  }
  for (const doc of ['README.md', 'README.en.md', 'docs/manual.md', 'docs/manual.en.md', 'docs/index.md', 'docs/en.md', 'store/description.pl.md', 'store/description.en.md']) {
    assert.ok(!/flag-o|dotknij flagi|tap the flag|start flag|flaga startu/i.test(readFileSync(join(root, doc), 'utf8')), `${doc} still describes the start flag`)
  }
})

test('pressure: read from text, from getAirPressure() and shown raw in diagnostics', () => {
  const { context: c } = simulate('color', 'day')
  assert.equal(c.readPressure({ airPressure: '1013.2' }), 1013.2, 'numeric text')
  assert.equal(c.readPressure({ airPressure: 0, getAirPressure: () => 101320 }), 1013.2, 'zero property, value from the getter (Pa)')
  assert.equal(c.readPressure({ airPressure: undefined }), null)
  assert.equal(c.readPressure(null), null)
  const lines = c.diagLines({ raw: '1013.2', hpa: 1013.2, old: null, sun: null, pct: 50, days: null, readings: 0, hours: 0, version: 'v0' })
  assert.equal(lines[2], 'czujnik "1013.2" · wys. brak', 'text from the sensor is shown in quotes')
})

test('TEREN: pressure in words, climb, and a warning when the forecast has not changed for a day', () => {
  const { context: c } = simulate('color', 'day')
  const bars = (first, last) => [first, ...Array(23).fill(null), last]
  const t = (hpa, b, extra = {}) => c.terrainTexts({ hpa, bars: b, now: 700, civil: null, start: null, ...extra })
  assert.equal(t(1009, bars(1012.4, 1009)).pressure, 'spada 3.4 hPa')
  assert.equal(t(1009, bars(1012.4, 1009)).title, 'ciśnienie 24 h')
  assert.equal(t(1014, [1012, ...Array(4).fill(null), 1014]).title, 'ciśnienie 5 h', 'fewer hours of readings')
  assert.equal(t(1014, bars(1012, 1014)).pressure, 'rośnie 2.0 hPa')
  assert.equal(t(1012.4, bars(1012, 1012.4)).pressure, 'stałe 0.4 hPa', 'under 1 hPa = steady')
  assert.equal(t(null, []).pressure, 'brak odczytu')
  assert.equal(t(null, []).title, 'ciśnienie')
  const climb = { day: 'a', up: 412, down: 380, max: 1245 }
  assert.equal(t(null, [], { climb }).climbLine, 'w górę 412, w dół 380 m')
  assert.equal(t(null, [], { climb }).maxLine, 'dziś najwyżej 1245 m')
  assert.equal(t(null, []).climbLine, 'przewyższenie: brak')
  assert.equal(t(null, [], { staleHours: 23 }).stale, '', 'a day without a change can be normal')
  assert.equal(t(null, [], { staleHours: 30 }).stale, 'stara prognoza (30 h)')
  assert.equal(t(null, [], { staleHours: 75 }).stale, 'stara prognoza (3 dni)')
  // the fingerprint: new on change, the age counts from the first time this forecast was seen
  const f = [{ high: 1, low: -4 }, { high: 2, low: -6 }]
  const sig = c.forecastSig(f, { sunrise: { hour: 7, minute: 44 } })
  let a = c.forecastAge(null, sig, 1000)
  assert.ok(a.changed && a.hours === 0)
  a = c.forecastAge(a.w, sig, 1000 + 30 * 60)
  assert.ok(!a.changed && a.hours === 30)
  assert.ok(c.forecastAge(a.w, c.forecastSig([{ high: 1, low: -5 }], null), 5000).changed)
  assert.equal(c.forecastAge(a.w, c.forecastSig(null, null), 5000).hours, null, 'no forecast: no warning')
  // the longest lines fit in the watch's system font (~0.57 em per character), at the 1.15.0 sizes:
  // value 37 px in 360, climb 28 in 400, highest 28 in 340, no-data lines, old forecast 28 in 390
  for (const lang of ['pl', 'en']) {
    const s = c.langTexts(lang)
    for (const line of [s.steady('0.9'), s.rising('10.4'), s.falling('10.4')]) assert.ok(line.length * 37 * 0.57 <= 360, line)
    for (const line of [s.noReading, s.collecting]) assert.ok(line.length * 37 * 0.57 <= 360, line)
    assert.ok(s.max(2499).length * 28 * 0.57 <= 340, s.max(2499))
    assert.ok(s.lightNone.length * 40 * 0.57 <= 310 && s.needSun.length * 28 * 0.57 <= 436, s.needSun)
    assert.ok(s.climb(1250, 980).length * 28 * 0.57 <= 400, s.climb(1250, 980))
    assert.ok(s.stale('47 h').length * 28 * 0.57 <= 390, s.stale('47 h'))
  }
})

test('NIEBO: full darkness from nautical twilight', () => {
  const { context: c } = simulate('color', 'day')
  const sun = { sunrise: { hour: 7, minute: 44 }, sunset: { hour: 15, minute: 32 }, nextSunrise: { hour: 7, minute: 45 } }
  const d = c.j2000(Date.UTC(2026, 11, 20, 12))
  const civil = c.civilTimes(sun, 50, d)
  const naut = c.nauticalTimes(sun, 50, d)
  const toMin = (t) => t.hour * 60 + t.minute
  const hhmm = (t) => `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`
  assert.ok(toMin(naut.sunset) > toMin(civil.sunset) && toMin(naut.sunrise) < toMin(civil.sunrise), 'nautical is darker than civil')
  // 50° N, 20 December: nautical dusk about 1h20 after sunset (Kraków: sunset 15:41, nautical dusk 17:00)
  assert.ok(Math.abs(toMin(naut.sunset) - (16 * 60 + 52)) <= 4, JSON.stringify(naut.sunset))
  assert.equal(c.darkLine(naut, civil, 12 * 60), `całkiem ciemno o ${hhmm(naut.sunset)}`)
  assert.equal(c.darkLine(naut, civil, 20 * 60), `szarówka od ${hhmm(naut.nextSunrise)}`)
  assert.equal(c.darkLine(naut, civil, 3 * 60), `szarówka od ${hhmm(naut.sunrise)}`)
  // June at 56° N: the sun never gets 12° down
  const june = { sunrise: { hour: 4, minute: 30 }, sunset: { hour: 22, minute: 0 } }
  const dj = c.j2000(Date.UTC(2026, 5, 21, 12))
  assert.equal(c.nauticalTimes(june, 56, dj), null)
  assert.equal(c.darkLine(null, c.civilTimes(june, 56, dj), 600), 'bez pełnej ciemności')
  assert.equal(c.darkLine(null, null, 600), '')
})

test('pressure from the barometric altitude when the watch gives no air pressure (T-Rex 2)', () => {
  const { context: c } = simulate('color', 'day')
  assert.ok(Math.abs(c.readPressure({ airPressure: undefined, altitude: 0 }) - 1013.25) < 0.01)
  assert.ok(Math.abs(c.readPressure({ altitude: -85 }) - 1023.5) < 0.2, 'the user\'s watch: -85 m')
  assert.ok(Math.abs(c.readPressure({ altitude: 1000 }) - 898.7) < 0.2, 'standard atmosphere, 1000 m')
  assert.equal(c.readPressure({ altitude: undefined }), null)
  const lines = c.diagLines({ raw: undefined, alt: -85, hpa: 1023.5, old: null, sun: null, pct: 84, days: null, readings: 5, hours: 0, version: 'v0' })
  assert.equal(lines[1], 'Ciśnienie 1023.5 hPa (z wys.)')
  const sim = simulate('color', 'day', { sensors: { pressure: undefined, altitude: -85, battery: 84, sunset: { hour: 15, minute: 32 } } })
  assert.ok(sim.widgets.some((w) => w.visible && w.opts.src === 'baro.png'), 'reading saved, trend waits for 3 h of data')
  assert.equal(JSON.parse(sim.store.get('trail.history')).p.length, 1)
})

test('a pressure jump within 20 minutes (altitude recalibrated) starts the readings again, no storm', () => {
  const nowMin = Math.floor(Date.UTC(2026, 11, 5, 13, 17) / 60000)
  const sim = simulate('color', 'day', {
    sensors: { pressure: 1009.4, battery: 87, sunset: { hour: 15, minute: 32 } },
    history: { p: [[nowMin - 180, 1020], [nowMin - 15, 1020]], b: [] }
  })
  const saved = JSON.parse(sim.store.get('trail.history'))
  assert.deepEqual(saved.p, [[nowMin, 1009.4]])
  assert.equal(sim.vibrations.length, 0, 'no storm buzz')
})

test('altitude change while the screen was off (seen on the watch: -82 m -> -20 m, 1021 hPa steady) is not a storm', () => {
  const nowMin = Math.floor(Date.UTC(2026, 11, 5, 13, 17) / 60000)
  const { context: c } = simulate('color', 'day')
  assert.equal(c.notWeather([nowMin - 60, 1023.5], nowMin, 1016.2), true, '7 hPa in an hour: the altitude moved')
  assert.equal(c.notWeather([nowMin - 240, 1023.5], nowMin, 1016.2), true, '7 hPa in 4 h is still too fast')
  assert.equal(c.notWeather([nowMin - 10, 1013], nowMin, 1012.2), false, 'small step: weather or noise')
  assert.equal(c.notWeather([nowMin - 180, 1013], nowMin, 1009.4), false, 'a real fast fall, 3.6 hPa in 3 h, stays')
  assert.equal(c.notWeather(undefined, nowMin, 1009), false)
  const sim = simulate('color', 'day', {
    sensors: { pressure: 1016.2, battery: 87, sunset: { hour: 15, minute: 32 } },
    history: { p: [[nowMin - 180, 1023.6], [nowMin - 70, 1023.5]], b: [] }
  })
  assert.deepEqual(JSON.parse(sim.store.get('trail.history')).p, [[nowMin, 1016.2]], 'readings start again')
  assert.ok(!sim.widgets.some((w) => w.visible && w.opts.src === 'trend_fast.png'), 'no storm arrow')
})

test('TEREN, diagnostics and flashlight texts never scroll (cut with "…" instead of the system marquee)', () => {
  const sim = simulate('color', 'day')
  const tap = (x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts.click_func()
  tap(20, 200)
  tap(115, 402) // diag.
  tap(227, 227)
  tap(20, 200)
  tap(406, 196) // latarka
  const texts = sim.widgets.filter((w) => w.type === 'W.TEXT')
  assert.ok(texts.length > 20)
  for (const w of texts) assert.equal(w.opts.text_style, 'TS.ELLIPSIS', `${w.opts.text} would scroll`)
  const moon = texts.find((w) => /^wsch\. /.test(w.opts.text))
  // the watch's system font is wider than Coda: at most ~0.57 em per character (it scrolled at 24 chars of 30 px in 320 px)
  assert.ok(moon.opts.text.length * moon.opts.text_size * 0.57 <= moon.opts.w, `${moon.opts.text} fits in ${moon.opts.w} px`)
})

test('BAZA: the house opens it; WYCHODZĘ starts the countdown, JUŻ W BAZIE ends it, the other two open Trail Pozycja', () => {
  const sim = simulate('color', 'day')
  const tap = (x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts.click_func()
  const texts = () => sim.widgets.filter((w) => w.type === 'W.TEXT' && w.visible && w.opts.text).map((w) => w.opts.text)
  const buttons = () => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w === 300).map((w) => w.opts.normal_src)
  tap(340, 336) // the house at 13:17; civil dusk 16:14
  assert.deepEqual(texts(), ['BAZA', 'ciemno za 2h57'])
  assert.deepEqual(buttons(), ['b_go.png', 'b_out.png', 'b_save.png'])
  assert.deepEqual(sim.launched, [], 'the page is the face itself')
  assert.equal(sim.screen.keepOn, 60)
  tap(227, 212) // WYCHODZĘ
  assert.deepEqual(texts(), ['BAZA', 'wracaj za 1h28'])
  assert.deepEqual(buttons(), ['b_go.png', 'b_in.png', 'b_save.png'])
  assert.equal(JSON.parse(sim.store.get('trail.history')).start, Math.floor(Date.UTC(2026, 11, 5, 13, 17) / 60000), 'saved')
  assert.deepEqual(sim.launched, [], 'no app and no GPS needed')
  tap(227, 143) // DO BAZY
  assert.deepEqual(sim.launched, ['1085519/page/base'])
  const min = (h, m) => Date.UTC(2026, 11, 5, h, m) / 60000
  assert.deepEqual(JSON.parse(sim.params[0]), { v: 'base', t: min(14, 45), s: min(16, 14), d: min(24 + 7, 2) }, 'turnaround, dusk and dawn for the app')
  assert.ok(texts().includes('Trail Pozycja…'), 'if the app is not installed, this stays on the screen')
  tap(227, 281) // ZAPISZ BAZĘ TU
  assert.deepEqual(sim.launched.slice(1), ['1085519/page/save'])
  tap(227, 348) // USUŃ BAZĘ: a question first
  assert.deepEqual(texts(), ['USUNĄĆ BAZĘ?', 'zegarek ją zapomni'])
  assert.deepEqual(buttons(), ['b_yes.png', 'b_keep.png'])
  tap(227, 287) // ZOSTAW
  assert.deepEqual(buttons(), ['b_go.png', 'b_in.png', 'b_save.png'])
  assert.ok(!sim.launched.includes('1085519/page/delete'), 'nothing deleted')
  assert.equal(sim.files.get('base_saved.txt'), '1')
  tap(227, 348)
  tap(227, 213) // USUŃ
  assert.equal(sim.launched.at(-1), '1085519/page/delete')
  assert.deepEqual([JSON.parse(sim.params.at(-1)).v, JSON.parse(sim.params.at(-1)).y], ['del', 1], 'confirmed: no second question')
  assert.equal(sim.files.get('base_saved.txt'), '0')
  tap(227, 60) // outside the buttons: closes
  assert.equal(texts().length, 0)
  assert.equal(sim.screen.keepOn, 0)
  tap(340, 336)
  assert.ok(texts().includes('wracaj za 1h28'), 'reopened: the countdown still runs')
  tap(227, 212) // JUŻ W BAZIE
  assert.deepEqual(texts(), ['BAZA', 'ciemno za 2h57'])
  assert.equal(JSON.parse(sim.store.get('trail.history')).start, 0)
  tap(227, 143)
  assert.deepEqual(JSON.parse(sim.params.at(-1)), { v: 'base' }, 'no trip: no times')
  const delegate = sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts
  delegate.pause_call()
  delegate.resume_call()
  assert.equal(texts().length, 0, 'the next wake (also coming back from the app) shows the face')
  // the app cannot be opened: it says so instead of doing nothing
  sim.context.hmApp.startApp = () => { throw new Error('no such app') }
  tap(340, 336)
  tap(227, 143)
  assert.ok(texts().includes('brak Trail Pozycja'))
})

test('BAZA at night: the clock-only screen opens the way back at once, all pages are amber', () => {
  const sim = simulate('color', 'night')
  const tap = (x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts.click_func()
  tap(227, 400)
  assert.deepEqual(sim.launched, ['1085519/page/base'])
  assert.deepEqual(JSON.parse(sim.params[0]), { v: 'base', n: 1 }, 'in the night colours')
  assert.ok(!sim.widgets.some((w) => w.visible && w.opts.src === 'night/bg.png'), 'the full face stays off')
  tap(227, 200) // above the button: the full amber face
  assert.ok(!sim.widgets.some((w) => w.visible && w.opts.src === 'n_base.png'))
  const from = sim.widgets.length
  tap(340, 336)
  const page = sim.widgets.slice(from).filter((w) => w.visible)
  assert.ok(page.some((w) => w.opts.text === 'świt za 7h51'), 'after dusk: the time to dawn')
  for (const w of page) {
    if ('color' in w.opts) assert.equal(w.opts.color & 0xff, 0)
    if (w.opts.w === 300 && w.type === 'W.BUTTON') assert.ok(w.opts.normal_src.startsWith('night/'), w.opts.normal_src)
  }
})

test('the night DO BAZY button shows only when a base is saved', () => {
  const pick = (sim, x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1)
  const tap = (sim, x, y) => pick(sim, x, y).opts.click_func()
  const wake = (sim) => { // twice: the first wake after Trail Pozycja shows the full face
    for (let i = 0; i < 2; i++) sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts.resume_call()
  }
  const shown = (sim) => sim.widgets.some((w) => w.visible && w.opts.src === 'n_base.png')
  const night = (o) => simulate('color', 'night', o)
  const camp = JSON.stringify({ lat: 50, lon: 20, day: 3, month: 12, hour: 9, minute: 12 })
  assert.equal(shown(night({ base: true })), true)
  for (const base of [false, null]) {
    const sim = night({ base })
    assert.equal(shown(sim), false)
    tap(sim, 227, 400)
    assert.deepEqual(sim.launched, [], 'its place is part of the screen again: a tap shows the full face')
    assert.ok(sim.widgets.some((w) => w.visible && w.opts.src === 'night/bg.png'))
    tap(sim, 340, 336) // house
    tap(sim, 227, 281) // ZAPISZ BAZĘ TU
    wake(sim)
    assert.equal(shown(sim), true, 'saved: the button is there on the next wake')
    tap(sim, 227, 200)
    tap(sim, 340, 336)
    tap(sim, 227, 348)
    tap(sim, 227, 287) // ZOSTAW
    wake(sim)
    assert.equal(shown(sim), true, 'kept')
    tap(sim, 227, 200)
    tap(sim, 340, 336)
    tap(sim, 227, 348)
    tap(sim, 227, 213) // USUŃ
    wake(sim)
    assert.equal(shown(sim), false, 'deleted')
  }
  // a base saved before 1.17.1 or in the app itself: DO BAZY on the BAZA page teaches the face, but not after a deletion
  for (const [base, after] of [[null, true], [false, false]]) {
    const sim = night({ base })
    tap(sim, 227, 200)
    tap(sim, 340, 336)
    tap(sim, 227, 143)
    wake(sim)
    assert.equal(shown(sim), after)
  }
  // when the watch shares system properties between apps, what Trail Pozycja says wins over the face's own note
  assert.equal(shown(night({ base: false, sharedBase: camp })), true)
  assert.equal(shown(night({ base: true, sharedBase: '{}' })), false)
  assert.equal(night({ base: true, sharedBase: '{}' }).files.get('base_saved.txt'), '0', 'and is remembered')
  for (const junk of ['', 'x']) assert.equal(shown(night({ base: true, sharedBase: junk })), true)
  // the app cannot be opened: nothing was saved
  const broken = night({ base: null })
  broken.context.hmApp.startApp = () => { throw new Error('no such app') }
  tap(broken, 227, 200)
  tap(broken, 340, 336)
  tap(broken, 227, 281)
  wake(broken)
  assert.equal(shown(broken), false)
  // no file system: the face still starts, without the button
  const plain = night({ base: null })
  assert.equal(plain.calls.storageWrites, 0, 'nothing written on a start')
})

test('BAZA: turnaround halfway to civil dusk; words for every time of the day', () => {
  const { context: c } = simulate('color', 'day')
  const civil = { sunrise: { hour: 7, minute: 0 }, sunset: { hour: 16, minute: 0 } }
  assert.equal(c.turnaround(600, 960), 780, '10:00 -> dusk 16:00: turn at 13:00')
  assert.equal(c.turnaround(970, 960), null, 'started after dusk')
  const line = (now, start, sun = civil) => c.baseLine({ now, civil: sun, start })
  assert.deepEqual({ ...line(700, 600) }, { text: 'wracaj za 1h20', accent: true })
  assert.deepEqual({ ...line(800, 600) }, { text: 'wracaj teraz', accent: true })
  assert.deepEqual({ ...line(1077, 1077) }, { text: 'liczę tylko za dnia', accent: false }, 'WYCHODZĘ after dusk says why it does not count')
  assert.equal(line(300, null).text, 'świt za 2h00')
  assert.equal(line(1077, null).text, 'świt za 13h03')
  assert.equal(line(700, null, null).text, 'światło: brak')
  const long = { sunrise: { hour: 10, minute: 0 }, sunset: { hour: 22, minute: 59 } }
  for (const lang of ['pl', 'en']) {
    const s = c.langTexts(lang)
    for (const t of [s.darkIn('16h59'), s.backIn('16h59'), s.dawnIn('16h59'), s.goBack, s.dayOnly, s.delLine, s.lightNone, s.baseOpening, s.baseError]) {
      assert.ok(t.length * 32 * 0.57 <= 380, `${t} fits`)
    }
  }
  assert.equal(line(601, null, long).text, 'ciemno za 12h58')
})

test('steps: thousands with a K, one centred group left of the divider; the system number if the sensor is silent', () => {
  const L = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8'))
  const { context: c } = simulate('color', 'day')
  const shown = (n) => { const t = c.stepsText(n); return t.text + (t.k ? 'K' : '') }
  assert.deepEqual([0, 64, 99, 100, 199, 1000, 1099, 8342, 8999, 12000, 12345, 123456].map(shown),
    ['0', '64', '99', '0.1K', '0.1K', '1K', '1K', '8.3K', '8.9K', '12K', '12.3K', '123K'])
  const day = (steps) => simulate('color', 'day', { sensors: { ...SENSORS, steps } })
  for (const steps of [0, 64, 100, 1000, 8342, 28888, 123456]) {
    const vis = day(steps).widgets.filter((w) => w.visible)
    const icon = vis.find((w) => w.opts.src === 'steps.png').opts
    const k = vis.find((w) => w.opts.src === 'st_k.png')
    const text = vis.find((w) => w.opts.dot_image === 'st_dot.png').opts
    assert.equal(text.text + (k ? 'K' : ''), shown(steps))
    const digits = text.text.replace('.', '').length * L.images.st.tab_w + (text.text.includes('.') ? L.images.st.dot_w : 0)
    assert.ok(digits <= text.w)
    const from = text.x + (text.w - digits) / 2
    const end = k ? k.opts.x + L.images.st.k_w : from + digits
    assert.ok(icon.x + L.layout.steps.icon_w <= from, `${steps}: the feet do not touch the digits`)
    if (k) assert.ok(Math.abs(k.opts.x - from - digits) <= 1, `${steps}: the K follows the digits`)
    assert.ok(icon.x >= 88 && end <= 222, `${steps}: ${icon.x}..${end} stays in its part of the pill`)
  }
  for (const steps of [undefined, null, NaN]) {
    const sim = day(steps)
    assert.ok(sim.widgets.some((w) => w.visible && w.opts.type === 'D.STEP'), 'the system draws the full number')
    assert.ok(!sim.widgets.some((w) => w.opts.src === 'st_k.png'))
  }
  assert.ok(!day(8342).widgets.some((w) => w.opts.type === 'D.STEP'), 'never two step counters')
})

test('NIEBO: Polaris at night, only on the northern hemisphere', () => {
  const { context: c } = simulate('color', 'day')
  const night = c.skyTexts({ sun: { az: 260, alt: -12 }, riseSet: { rise: 128, set: 232 }, afterSunset: true, noon: 698, lat: 52, moonFrac: 0.05, dark: { kind: 'dark' }, full: '' })
  assert.equal(night.pointLine, 'wsch. 128°')
  assert.equal(night.height, 'Gwiazda Polarna 52° nad N', 'at night: how high above the north Polaris is (= latitude)')
  assert.equal(night.polaris, true)
  const south = c.skyTexts({ sun: { az: 200, alt: -20 }, riseSet: null, afterSunset: true, noon: 700, lat: -34, moonFrac: 0, dark: null, full: '' })
  assert.equal(south.height, '', 'no Polaris in the southern hemisphere')
  assert.equal(south.polaris, false)
  assert.equal(night.shadowLine, 'słońce pod horyzontem', 'after sunset the page says the sun is below the horizon')
  assert.equal(night.noonLine, 'południe 11:38')
})

test('NIEBO: sun direction, solar noon, moon light and darkness; climb of the day (shown on TEREN)', () => {
  const { context: c } = simulate('color', 'day')
  // Warsaw 52.23 N 21.01 E, 2026-12-06 12:00 UTC (13:00 CET): sun at about 202°, 12.5° high; solar noon 11:27 CET
  const pos = c.sunAzimuth(Date.UTC(2026, 11, 6, 12), 52.23, 21.01)
  assert.ok(Math.abs(pos.az - 202) < 1.5 && Math.abs(pos.alt - 12.5) < 1, JSON.stringify(pos))
  const d = c.j2000(Date.UTC(2026, 11, 6, 12))
  const rs = c.sunRiseSetAzimuth(52.23, d)
  assert.ok(Math.abs(rs.rise - 127) < 2 && Math.abs(rs.set - 233) < 2, JSON.stringify(rs))
  assert.equal(c.solarNoon(21.01, d, 60), 687)
  assert.equal(c.sunRiseSetAzimuth(80, d), null, 'polar night')
  const full = c.moonIllumination(Date.UTC(2026, 10, 24, 15)) // full moon 2026-11-24
  const fresh = c.moonIllumination(Date.UTC(2026, 11, 9, 0)) // new moon 2026-12-09
  assert.ok(full.fraction > 0.97 && fresh.fraction < 0.03, `${full.fraction} ${fresh.fraction}`)
  assert.deepEqual(JSON.parse(JSON.stringify(c.nightDarkness(0, 3600000, 52, 21, 0.1))), { kind: 'dark' }, 'a thin moon does not light the night')
  // climb: noise under 5 m is ignored, a new day starts again
  let s = c.climbStep(null, 400, 'a').c
  for (const alt of [402, 398, 410, 430, 425, 412]) s = c.climbStep(s, alt, 'a').c
  assert.deepEqual(JSON.parse(JSON.stringify(s)), { day: 'a', up: 30, down: 18, max: 430, ref: 412 })
  assert.equal(c.climbStep(s, 500, 'b').c.up, 0)
  const t = c.skyTexts({ sun: { az: 214, alt: 12.4 }, riseSet: { rise: 128, set: 231 }, afterSunset: false, noon: 712, lat: 52, moonFrac: 0.38,
    dark: { kind: 'darkUntil', at: { hour: 2, minute: 10 } }, full: 'całkiem ciemno o 16:58' })
  assert.deepEqual(JSON.parse(JSON.stringify(t)), {
    sunLine: 'słońce 214°', pointLine: 'zach. 231°', shadowLine: 'cień na 34° (NE)', noonLine: 'południe 11:52', moonLine: '38% · ciemno do 02:10',
    height: 'wysokość 12° · 1 pięść', polaris: false, fullDark: 'całkiem ciemno o 16:58'
  })
  const low = (alt) => c.skyTexts({ sun: { az: 230, alt }, riseSet: null, afterSunset: false, noon: 712, lat: 52, moonFrac: 0, dark: null, full: '' }).height
  assert.equal(low(3), 'wysokość 3° · < 1 pięść')
  assert.equal(low(31), 'wysokość 31° · 3 pięści')
  // the longest lines fit the 24 px row (400 px wide since 1.10.2) in the watch's wider system font (~0.57 em per character)
  for (const line of [low(45), 'height 45° · < 1 fist', 'Gwiazda Polarna 71° nad N']) assert.ok(line.length * 30 * 0.57 <= 440, line)
})

test('flashlight SOS: flashes · · · — — — · · · with Morse timing, a tap stops it and restores brightness', () => {
  const sim = simulate('color', 'day')
  const tap = (x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts.click_func()
  tap(20, 200)
  tap(406, 196) // flashlight
  tap(227, 320) // SOS
  assert.ok(sim.widgets.some((w) => w.visible && w.opts.text === 'SOS · dotknij, aby przerwać'))
  const light = sim.widgets.filter((w) => w.type === 'W.FILL_RECT' && w.visible && w.opts.w === 454).at(-1)
  const timer = sim.timers.at(-1)
  assert.equal(timer.period, 250)
  const seq = []
  for (let i = 0; i < 35; i++) { timer.cb(); seq.push(light.opts.color === 0xffffff ? 1 : 0) }
  assert.equal(seq.join(''), '10101' + '000' + '11101110111' + '000' + '10101' + '0000000' + '1', 'S O S (dot 1, dash 3, gaps 1 and 3), 7 units dark, again')
  tap(227, 100)
  assert.ok(timer.stopped, 'stopped')
  assert.deepEqual({ ...sim.screen }, { brightness: 40, auto: true, keepOn: 0 })
})

test('NIEBO: the sun and the sunset point differ by shape (mono, night), with a legend next to the numbers', () => {
  const sim = simulate('mono', 'day')
  const tap = (x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts.click_func()
  tap(40, 250) // the sun under the moon
  const imgs = sim.widgets.filter((w) => w.type === 'W.IMG' && w.visible).map((w) => w.opts.src)
  assert.equal(imgs.filter((x) => x === 'n_sun.png').length, 2, 'sun on the dial and in the legend')
  assert.equal(imgs.filter((x) => x === 'n_set.png').length, 2, 'sunset ring on the dial and in the legend')
  assert.ok(!sim.widgets.some((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w === 56), 'NIEBO has no buttons but COFNIJ')
  tap(227, 150) // a tap anywhere closes it
  assert.equal(sim.widgets.filter((w) => w.type === 'W.TEXT' && w.visible).length, 0, 'back to the face')
  tap(40, 250) // NIEBO again: the dots are drawn again, not added twice
  const again = sim.widgets.filter((w) => w.type === 'W.IMG' && w.visible).map((w) => w.opts.src)
  assert.equal(again.filter((x) => x === 'n_sun.png').length, 2)
})

test('CI: dependency review is skipped with a warning (not "Forbidden") when the dependency graph is not available', () => {
  const ci = readFileSync(join(root, '.github', 'workflows', 'ci.yml'), 'utf8')
  const job = ci.slice(ci.indexOf('  dependency-review:'), ci.indexOf('  installer:'))
  assert.match(job, /dependency-graph\/compare/, 'checks the API first')
  assert.match(job, /::warning::Dependency review skipped/)
  assert.match(job, /- if: steps\.graph\.outputs\.ok == 'true'\n\s+uses: actions\/dependency-review-action@[0-9a-f]{40}/)
})

test('trip on the main face: flag + time to the turnaround, then "WRACAJ TERAZ" and one buzz per trip', () => {
  const nowMin = Math.floor(Date.UTC(2026, 11, 5, 13, 17) / 60000) // the day scene, civil dusk 16:14
  const run = (start) => simulate('mono', 'day', { history: { p: [], b: [], start } })
  const back = (sim) => sim.widgets.filter((w) => w.type === 'W.IMG' && w.opts.src === 'back.png')
  const dusk = (sim) => sim.widgets.find((w) => w.type === 'W.IMG' && /^(civil|dusk|dawn|turn)\.png$/.test(w.opts.src))
  const duskText = (sim) => sim.widgets.find((w) => w.type === 'W.TEXT_IMG' && w.opts.dot_image === 'k_h.png')

  const none = run(0)
  assert.equal(dusk(none).opts.src, 'civil.png', 'no trip: time to civil dusk as before')
  assert.equal(duskText(none).opts.text, '2.57')
  assert.equal(back(none).length, 1)
  assert.equal(back(none)[0].visible, false, 'no trip: the pressure pill stays')
  assert.deepEqual(none.vibrations, [])

  const before = run(nowMin - 117) // 11:20 -> turn back at 13:47
  assert.equal(dusk(before).opts.src, 'turn.png', 'trip on: the flag')
  assert.equal(duskText(before).opts.text, '0.30', '30 min to the turnaround')
  assert.equal(back(before)[0].visible, false)
  assert.deepEqual(before.vibrations, [])

  const after = run(nowMin - 240) // 09:17 -> turn back at 12:45
  assert.equal(back(after)[0].visible, true, '"WRACAJ TERAZ" over the pressure pill')
  assert.equal(dusk(after).opts.src, 'civil.png', 'on the way back: time to dusk again')
  assert.deepEqual(after.vibrations, [9], 'one buzz')
  after.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts.resume_call()
  assert.deepEqual(after.vibrations, [9], 'only once per trip, not on every wake')
  assert.equal(JSON.parse(after.store.get('trail.history')).turnBuzz, nowMin - 240, 'saved, so a restart does not buzz again')

  const tap = (sim, x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts.click_func()
  tap(after, 340, 336) // the house: BAZA
  tap(after, 227, 212) // JUŻ W BAZIE ends the trip
  assert.equal(back(after)[0].visible, false, 'trip ended: the pressure pill is back at once')
  for (const name of ['back.png', 'turn.png']) {
    for (const dir of ['', 'night/']) assert.ok(existsSync(join(root, 'faces', 'mono', 'assets', 'trex2', dir, name)), `${dir}${name}`)
  }
  for (const name of ['trip.png', 'trip-back.png', 'trip-back-mono.png', 'trip-back-night.png']) {
    for (const doc of ['README.md', 'README.en.md']) {
      assert.ok(readFileSync(join(root, doc), 'utf8').includes(`docs/images/${name}`), `${name} is not shown in ${doc}`)
    }
  }
})

test('store descriptions are current: zone count, TEREN, NIEBO, flashlight', () => {
  const src = readFileSync(join(root, 'src', 'watchface', 'index.js'), 'utf8')
  const zones = src.slice(src.indexOf('const ZONES = ['), src.indexOf(']\n', src.indexOf('const ZONES = ['))).split('\n').filter((l) => /^\s+\[\d/.test(l)).length
  for (const [file, words] of [['description.pl.md', ['TEREN', 'NIEBO', 'Latarka', 'SOS', `${zones} stref`]],
    ['description.en.md', ['TEREN', 'NIEBO', 'Flashlight', 'SOS', `${zones} tap zones`]]]) {
    const text = readFileSync(join(root, 'store', file), 'utf8')
    for (const w of words) assert.ok(text.includes(w), `store/${file} does not mention "${w}"`)
  }
})

test('language: Polish watch -> Polish texts, any other language -> English texts and pictures', () => {
  const nowMin = Math.floor(Date.UTC(2026, 11, 5, 13, 17) / 60000)
  const run = (language) => simulate('mono', 'day', { language, history: { p: [], b: [], start: nowMin - 240 } })
  const pl = run(9)
  const en = run(2) // en-US
  const de = run(7) // de-DE: no German texts, so English
  const src = (sim, re) => sim.widgets.filter((w) => w.visible && re.test(w.opts.src || w.opts.dot_image || '')).map((w) => w.opts.src || w.opts.dot_image)
  assert.deepEqual(src(pl, /^back/), ['back.png'])
  assert.deepEqual(src(en, /^back/), ['back_en.png'], 'GO BACK NOW')
  assert.deepEqual(src(de, /^back/), ['back_en.png'])
  const tap = (sim, x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts.click_func()
  const texts = (sim) => sim.widgets.filter((w) => w.type === 'W.TEXT' && w.visible).map((w) => w.opts.text)
  tap(pl, 20, 200)
  tap(en, 20, 200)
  assert.ok(texts(pl).includes('ciśnienie'))
  assert.ok(texts(en).includes('pressure'), texts(en).join(' | '))
  assert.ok(texts(en).includes('dusk at 16:14'))
  assert.ok(!texts(en).some((t) => /[ąćęłńóśźż]/i.test(t)), 'no Polish letters in English')
  tap(en, 227, 100) // closes TEREN
  tap(en, 40, 250) // NIEBO: the sun under the moon
  assert.ok(texts(en).includes('sun and moon'), texts(en).join(' | '))
  assert.ok(!texts(en).some((t) => /[ąćęłńóśźż]|wsch\.|zach\./i.test(t)), texts(en).join(' | '))
  for (const sim of [pl, en]) { tap(sim, 227, 100); tap(sim, 340, 336) } // the house: BAZA
  assert.ok(texts(pl).includes('wracaj teraz') && texts(en).includes('go back now') && texts(en).includes('BASE'), texts(en).join(' | '))
  assert.deepEqual(src(en, /^n_base/), [], 'day: no night button')
  const enButtons = en.widgets.filter((w) => w.visible && w.type === 'W.BUTTON' && w.opts.w === 300).map((w) => w.opts.normal_src)
  assert.deepEqual(enButtons, ['b_go_en.png', 'b_in_en.png', 'b_save_en.png'])
  // every Polish text has an English one, with the same kind (text or function)
  const { context: c } = en
  for (const [k, v] of Object.entries(c.langTexts('pl'))) assert.equal(typeof c.langTexts('en')[k], typeof v, `STR.en.${k}`)
  for (const name of ['en-trip-back.png', 'en-base.png', 'en-terrain.png', 'en-sky.png', 'en-diagnostics.png']) {
    for (const doc of ['README.md', 'README.en.md', 'docs/manual.en.md']) {
      assert.ok(readFileSync(join(root, doc), 'utf8').includes(`images/${name}`), `${name} is not shown in ${doc}`)
    }
  }
  for (const name of ['back_en.png', 'bd_unit_en.png']) {
    for (const dir of ['', 'night/']) {
      for (const v of ['color', 'mono']) assert.ok(existsSync(join(root, 'faces', v, 'assets', 'trex2', dir, name)), `${v}/${dir}${name}`)
    }
  }
})

test('the moon phase icon is explained with a picture: real phase, empty circle around new moon', () => {
  assert.ok(existsSync(join(root, 'docs', 'images', 'moon-phases.png')))
  for (const [doc, words] of [['docs/manual.md', 'puste kółko'], ['docs/manual.en.md', 'empty circle']]) {
    const text = readFileSync(join(root, doc), 'utf8')
    assert.ok(text.includes('images/moon-phases.png') && text.includes(words), doc)
  }
})

test('1.10.0: amber from civil dusk, clock only from 22:00 until civil dawn, fixed hours without weather', () => {
  const { context: c } = simulate('mono', 'day')
  const civil = { sunrise: { hour: 7, minute: 2 }, sunset: { hour: 16, minute: 14 } }
  assert.equal(c.screenFor(13, 13 * 60, civil), 'day')
  assert.equal(c.screenFor(16, 16 * 60 + 30, civil), 'nightFull', 'December 16:30: already amber, the whole face')
  assert.equal(c.screenFor(21, 21 * 60 + 59, civil), 'nightFull')
  assert.equal(c.screenFor(22, 22 * 60, civil), 'night', 'from 22:00 the clock only')
  assert.equal(c.screenFor(6, 6 * 60 + 30, civil), 'night', 'before civil dawn: still night')
  assert.equal(c.screenFor(7, 7 * 60 + 5, civil), 'day')
  assert.equal(c.screenFor(16, 16 * 60 + 30, null), 'day', 'no sun times: 22-6 as before')
  assert.equal(c.screenFor(23, 23 * 60, null), 'night')
  const sim = simulate('mono', { hour: 17, minute: 0 })
  assert.ok(sim.widgets.some((w) => w.visible && w.opts.src === 'night/bg.png'), 'a wake at 17:00 shows the amber face at once')
})

test('1.10.0: tonight\'s low instead of UV after dusk, snowflake at 0° or less', () => {
  const { context: c } = simulate('mono', 'day')
  const civil = { sunrise: { hour: 7, minute: 2 }, sunset: { hour: 16, minute: 14 } }
  const fc = [{ high: 1, low: -4 }, { high: 2, low: -6 }]
  assert.equal(c.nightLow(fc, 17 * 60, civil), -6, 'evening: tomorrow\'s low (the coldest hour is before dawn)')
  assert.equal(c.nightLow(fc, 3 * 60, civil), -4, 'after midnight: today\'s low')
  assert.equal(c.nightLow(null, 17 * 60, civil), null)
  const sim = simulate('mono', { hour: 17, minute: 0 })
  const vis = (re) => sim.widgets.filter((w) => w.visible && re.test(w.opts.src || ''))
  assert.equal(vis(/nl_frost\.png$/).length, 1, 'frost: snowflake')
  const text = sim.widgets.find((w) => w.visible && w.type === 'W.TEXT_IMG' && /t_unit\.png$/.test(w.opts.dot_image || ''))
  assert.equal(text.opts.text, '6.', '"6°" with the "." drawn as "°"')
  assert.equal(vis(/t_minus\.png$/).filter((w) => w.type === 'W.IMG').length, 1, 'minus sign')
  assert.ok(!sim.widgets.some((w) => w.visible && w.opts.type === 'D.UVI'), 'no UV at night')
  const day = simulate('mono', 'day')
  assert.ok(day.widgets.some((w) => w.visible && w.opts.type === 'D.UVI'), 'UV by day')
  assert.ok(!day.widgets.some((w) => w.visible && /nl_(moon|frost)/.test(w.opts.src || '')))
})

test('1.10.1: trip on -> the date moves left and a stopwatch + time since the start follows; "?" when the altitude is below -30 m', () => {
  const L = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8')).layout
  const nowMin = Math.floor(Date.UTC(2026, 11, 5, 13, 17) / 60000)
  const sim = simulate('mono', 'day', { history: { p: [], b: [], start: nowMin - 135 } })
  const vis = sim.widgets.filter((w) => w.visible)
  assert.ok(vis.some((w) => w.opts.src === 'trip_watch.png'), 'stopwatch, not a second flag')
  assert.ok(!vis.some((w) => w.opts.src === 'trip_flag.png'))
  assert.ok(vis.some((w) => w.opts.type === 'D.HEART'), 'heart rate stays during a trip')
  assert.ok(vis.some((w) => w.opts.dot_image === 'tr_h.png' && w.opts.text === '2.15'), '2h15 since the start')
  const weekdays = vis.filter((w) => /^wd_\d/.test(w.opts.src || ''))
  assert.deepEqual(weekdays.map((w) => w.opts.x), [L.date.trip_weekday_x], 'only the moved row is shown')
  assert.ok(L.date.trip_weekday_x < L.date.weekday_x)
  assert.equal(vis.filter((w) => w.opts.dot_image === 'dt_slash.png').length, 2, 'one date')
  assert.ok(L.trip.right <= 424, `"9h59" ends at ${L.trip.right}, inside the rim ticks`)
  // since 1.15.0 the bigger row starts under the sun icon (its last drawn line is 25 px below its top), not right of it
  const cap = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8')).images.dt.ascent
  assert.ok(L.date.baseline - cap >= L.sky_icon.y + 25, 'the row stays below the sun icon')
  // after a wake in the same mode the moved row stays (no needless redraws, but nothing comes back by mistake)
  const delegate = sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts
  delegate.pause_call()
  delegate.resume_call()
  assert.deepEqual(sim.widgets.filter((w) => w.visible && /^wd_\d/.test(w.opts.src || '')).map((w) => w.opts.x), [L.date.trip_weekday_x])
  const calm = simulate('mono', 'day')
  assert.ok(calm.widgets.some((w) => w.visible && w.opts.type === 'D.HEART'), 'no trip: heart rate')
  assert.ok(!calm.widgets.some((w) => w.visible && w.opts.src === 'trip_watch.png'), 'no trip: no stopwatch')
  assert.deepEqual(calm.widgets.filter((w) => w.visible && /^wd_\d/.test(w.opts.src || '')).map((w) => w.opts.x), [L.date.weekday_x])
  assert.ok(!calm.widgets.some((w) => w.visible && w.opts.src === 'alt_q.png'), '412 m: no "?"')
  const low = simulate('mono', 'day', { sensors: { pressure: 1009.4, pressure3hAgo: 1013, battery: 87, altitude: -82, sunset: { hour: 15, minute: 32 } } })
  assert.ok(low.widgets.some((w) => w.visible && w.opts.src === 'alt_q.png'), '-82 m: calibrate')
})

test('1.10.0: walking up or down shows the gauge, not a trend arrow', () => {
  const nowMin = Math.floor(Date.UTC(2026, 11, 5, 13, 17) / 60000)
  // 3 h ago 1013, 30 min ago 1012.4 (a climb since then: -1.6 hPa = about 13 m, below the 2.5 hPa step reset)
  const sim = simulate('mono', 'day', {
    sensors: { pressure: 1010.8, battery: 87, sunset: { hour: 15, minute: 32 } },
    history: { p: [[nowMin - 180, 1013], [nowMin - 30, 1012.4]], b: [] }
  })
  const icon = sim.widgets.find((w) => /^(baro|trend_\w+)\.png$/.test(w.opts.src || ''))
  assert.equal(icon.opts.src, 'baro.png')
  const still = simulate('mono', 'day', {
    sensors: { pressure: 1010.8, battery: 87, sunset: { hour: 15, minute: 32 } },
    history: { p: [[nowMin - 180, 1013], [nowMin - 30, 1011]], b: [] }
  })
  assert.equal(still.widgets.find((w) => /^(baro|trend_\w+)\.png$/.test(w.opts.src || '')).opts.src, 'trend_down.png', 'steady fall: arrow')
})

test('1.10.0: weekday + date instead of sunrise and sunset, the countdown opens the Sun app', () => {
  const L = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8'))
  const d = L.layout.date
  assert.ok(!('sunrise' in L.layout) && !('sunset' in L.layout), 'no sunrise / sunset times on the face')
  for (const variant of ['color', 'mono']) {
    for (const lang of ['pl', 'en']) {
      const sim = simulate(variant, 'day', { language: lang === 'pl' ? 9 : 2 })
      const shown = sim.widgets.filter((w) => w.visible)
      const wd = shown.find((w) => w.type === 'W.IMG' && /^wd_\d/.test(w.opts.src))
      assert.equal(wd.opts.src, lang === 'pl' ? 'wd_5.png' : 'wd_5_en.png', 'Saturday (week 6): SO / SA')
      assert.equal(wd.opts.x, d.weekday_x)
      const dates = shown.filter((w) => w.type === 'W.TEXT_IMG' && w.opts.dot_image === 'dt_slash.png')
      assert.deepEqual(dates.map((w) => w.opts.text), ['05.12.', '26'])
      const slash = readFileSync(join(root, 'faces', variant, 'assets', 'trex2', 'dt_slash.png')).readUInt32BE(16)
      const dateLeft = d.split_x - (4 * L.images.dt.tab_w + 2 * slash + 5 * d.h_space) // "05.12." right-aligned at split_x
      assert.ok(d.weekday_x + d.weekday_w <= dateLeft, 'the weekday ends before the date starts')
    }
    const png = (f) => readFileSync(join(root, 'faces', variant, 'assets', 'trex2', f))
    for (let i = 0; i < 7; i++) {
      for (const f of [`wd_${i}.png`, `wd_${i}_en.png`, `wdn_${i}.png`, `night/wd_${i}.png`]) {
        assert.equal(png(f).readUInt32BE(16), d.weekday_w, `${variant} ${f}: every weekday is equally wide`)
      }
    }
  }
  // the row stays inside the screen: left and right ends at the top and bottom of the 40 px digits
  const right = d.split_x + 2 * L.images.dt.tab_w + 1
  for (const [x, y] of [[d.weekday_x, d.baseline - 30], [right, d.baseline - 30], [d.weekday_x, d.baseline], [right, d.baseline]]) {
    assert.ok((x - 227) ** 2 + (y - 227) ** 2 < 210 ** 2, `date row point ${x},${y} reaches the rim ticks`)
  }
  assert.ok(d.baseline - 30 > L.layout.time.baseline + 4, 'the date stays below the time')
  const c = simulate('mono', 'day').context
  assert.deepEqual([1, 7, 0, undefined, 8].map(c.weekdayIndex), [0, 6, 0, 0, 0])
  const sim = simulate('color', 'day')
  sim.tapAll()
  assert.equal(sim.launched.filter((a) => a === 'TideScreen').length, 1, 'one Sun zone: the countdown')
})

test('the project site shows the same version as package.json', () => {
  const config = readFileSync(join(root, 'docs', '_config.yml'), 'utf8')
  const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  assert.equal(config.match(/^version: (\S+)$/m)?.[1], version)
})

test('1.15.0: "noc -12°" and "14h51" do not touch in a frosty winter night', () => {
  const { layout, images } = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8'))
  const width = (f) => readFileSync(join(root, 'faces', 'color', 'assets', 'trex2', 'night', f)).readUInt32BE(16)
  const icon = layout.dusk.icon[0] - 11
  assert.ok(layout.night_low.pl.x + 2 * images.t.tab_w + width('t_unit.png') <= icon + 3, '"-12°" reaches the sun icon')
  const end = layout.dusk.x + 4 * images.k.tab_w + width('k_h.png')
  assert.ok((end - 227) ** 2 + (layout.dusk.baseline - images.k.ascent - 227) ** 2 < 210 ** 2, '"14h51" reaches the rim ticks')
})

test('COFNIJ: on every page, in one place, back to the full face; amber at night, "BACK" in English', () => {
  const top = (sim, x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts
  const pages = {
    TEREN: [[20, 200]], NIEBO: [[40, 250]], BAZA: [[340, 336]], question: [[340, 336], [227, 348]],
    diagnostics: [[20, 200], [115, 402]], world: [[40, 250], [365, 114]], flashlight: [[20, 200], [406, 196]]
  }
  for (const [scene, language] of [['day', 9], ['day', 2], ['night', 9]]) {
    for (const [name, taps] of Object.entries(pages)) {
      const sim = simulate('color', scene, { language })
      if (scene === 'night') top(sim, 227, 200).click_func() // the full amber face
      const face = JSON.stringify(sim.widgets.filter((w) => w.visible).map((w) => [w.type, w.opts.src, w.opts.x, w.opts.y]))
      for (const [x, y] of taps) top(sim, x, y).click_func()
      const back = top(sim, 227, 413)
      const src = `${scene === 'night' && name !== 'flashlight' ? 'night/' : ''}b_back${name === 'flashlight' ? '_t' : ''}${language === 2 ? '_en' : ''}.png`
      assert.deepEqual([back.normal_src, back.x, back.y, back.w, back.h], [src, 147, 389, 160, 48], `${name}, ${scene}`)
      assert.ok(existsSync(join(root, 'faces', 'color', 'assets', 'trex2', src)), src)
      for (const w of sim.widgets.filter((v) => v.visible && v.type === 'W.TEXT' && v.opts.text)) {
        assert.ok(w.opts.y + w.opts.h / 2 + w.opts.text_size / 2 <= 389, `${name}: "${w.opts.text}" stays above COFNIJ`)
      }
      back.click_func()
      assert.equal(JSON.stringify(sim.widgets.filter((w) => w.visible).map((w) => [w.type, w.opts.src, w.opts.x, w.opts.y])), face, `${name}, ${scene}: the full face again`)
    }
  }
})

test('back from Trail Pozycja at night: the full amber face, once and only for 5 minutes; else the clock only', () => {
  const top = (sim, x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
    w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts
  const wake = (sim) => sim.widgets.find((w) => w.type === 'W.WIDGET_DELEGATE').opts.resume_call()
  const mode = (sim) => sim.face._trail.mode()
  const sim = simulate('color', 'night')
  assert.equal(mode(sim), 'night')
  top(sim, 227, 400).click_func() // DO BAZY
  wake(sim)
  assert.equal(mode(sim), 'nightFull')
  wake(sim)
  assert.equal(mode(sim), 'night', 'the next wake: the clock only, as always')
  const now = Date.UTC(2026, 11, 5, 23, 12) / 60000
  const restarted = (open) => mode(simulate('color', 'night', { history: { p: [], b: [], open } })) // the watch may start the face anew
  assert.deepEqual([now, now - 5, now - 6, now + 9, undefined].map(restarted), ['nightFull', 'nightFull', 'night', 'night', 'night'])
  const day = simulate('color', 'day')
  top(day, 340, 336).click_func()
  top(day, 227, 143).click_func()
  wake(day)
  assert.equal(mode(day), 'day')
  assert.equal(JSON.parse(day.store.get('trail.history')).open, undefined)
})

test('clock-only night screen: the battery percentage with its picture above the time, in the amber of the date', () => {
  for (const variant of ['color', 'mono']) {
    const sim = simulate(variant, 'night')
    const shown = () => sim.widgets.filter((w) => w.visible && w.opts.type === 'D.BATTERY')
    assert.deepEqual(shown().map((w) => w.type), ['W.IMG_LEVEL', 'W.TEXT_IMG'])
    const [icon, pct] = shown().map((w) => w.opts)
    const clock = sim.widgets.find((w) => w.visible && w.type === 'W.IMG_TIME').opts
    assert.ok(pct.y + pct.h <= clock.hour_startY, 'above the time')
    const png = (f) => readFileSync(join(root, 'faces', variant, 'assets', 'trex2', f)).readUInt32BE(20)
    const layout = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8')) // capitals: baseline - ascent .. baseline
    const top = (b, set) => b.baseline - layout.images[set].ascent
    const [battery, time, date] = [layout.layout.night_battery, layout.layout.time, layout.layout.night_date]
    assert.ok(Math.abs((top(time, 'nh') - battery.baseline) - (top(date, 'dtn') - time.baseline)) <= 6, 'the time is in the middle')
    for (const w of sim.widgets.filter((v) => v.visible && /^(wdn_|dtn_slash)/.test(v.opts.src || v.opts.dot_image || ''))) {
      assert.ok(w.opts.y >= time.baseline && w.opts.y + png(w.opts.src || 'dtn_0.png') < 370, 'the date is between the time and DO BAZY')
    }
    assert.ok(icon.x + 41 <= pct.x && pct.font_array[0] === 'dtn_0.png', 'the digits of the date')
    for (const f of [...icon.image_array, pct.unit_en]) assert.ok(existsSync(join(root, 'faces', variant, 'assets', 'trex2', f)), f)
    sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible && w.opts.w === 454).at(-1).opts.click_func()
    assert.ok(shown().every((w) => !/^(n_bat|dtn)/.test((w.opts.image_array || w.opts.font_array)[0])), 'the full face has its own battery row')
  }
})

const hit = (sim, x, y) => sim.widgets.filter((w) => w.type === 'W.BUTTON' && w.visible &&
  w.opts.x <= x && x < w.opts.x + w.opts.w && w.opts.y <= y && y < w.opts.y + w.opts.h).at(-1).opts
const shownTexts = (sim) => sim.widgets.filter((w) => w.type === 'W.TEXT' && w.visible && w.opts.text).map((w) => w.opts.text)
const shownSrc = (sim, re) => sim.widgets.filter((w) => w.visible && re.test(w.opts.src ?? '')).map((w) => w.opts.src)
const openMap = (sim) => { hit(sim, 40, 250).click_func(); hit(sim, 365, 114).click_func() } // the sun, then the globe on NIEBO

test('world time: summer time of every city agrees with the IANA database for ten years, to the hour', () => {
  const { context: c } = simulate('mono', 'day')
  const { zones } = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8')).world
  const facts = JSON.parse(readFileSync(join(root, 'test', 'data', 'world-offsets.json'), 'utf8')).zones
  assert.deepEqual(zones.map((z) => z.id), Object.keys(facts), 'run tools/world_map.py')
  for (const z of zones) {
    const want = facts[z.id].filter(([t]) => !z.next || t < z.next[0]) // Greenland: changes again in 2027, newer than 2026f
    for (const [i, [t, off]] of want.entries()) {
      assert.equal(c.zoneOffset(z, t), off, `${z.id} ${new Date(t).toISOString()}`)
      if (i > 0) assert.equal(c.zoneOffset(z, t - 1), want[i - 1][1], `${z.id} just before ${new Date(t).toISOString()}`)
      const next = want[i + 1]?.[0]
      if (next) assert.equal(c.zoneOffset(z, (t + next) / 2), off, `${z.id} between the changes`)
    }
  }
  const nuuk = zones.find((z) => z.id === 'nuuk')
  assert.deepEqual([Date.UTC(2027, 9, 31, 0, 59), Date.UTC(2027, 9, 31, 1), Date.UTC(2028, 5, 1)].map((t) => c.zoneOffset(nuuk, t)), [-60, -180, -120])
})

test('world time: day, difference and both languages; halves and quarters; the same time', () => {
  const { context: c } = simulate('mono', 'day')
  const { zones } = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8')).world
  const at = (id, home, utc) => { const t = c.worldTexts(zones.find((z) => z.id === id), utc, home); return [t.city, t.time, t.diff, t.zone, t.home] }
  const utc = Date.UTC(2027, 0, 1, 22, 18, 30)
  assert.deepEqual(at('tokyo', 60, utc), ['Tokio', '7:18', 'jutro, +8 h', 'czas japoński', 'u ciebie 23:18'])
  assert.deepEqual(at('newyork', 60, utc), ['Nowy Jork', '17:18', 'dziś, -6 h', 'czas wschodni (USA)', 'u ciebie 23:18'])
  assert.deepEqual(at('kathmandu', 60, utc).slice(1, 3), ['4:03', 'jutro, +4:45 h'])
  assert.equal(at('warsaw', 60, utc)[2], 'ten sam czas')
  assert.equal(at('pagopago', 780, Date.UTC(2027, 0, 1, 10))[2], 'wczoraj, -24 h')
  for (const [y, mo, d, h, mi, off] of [[2027, 1, 2, 12, 18, 840], [2027, 1, 1, 11, 18, -660], [2027, 1, 1, 23, 18, 60]]) {
    assert.equal(c.homeOffset({ year: y, month: mo, day: d, hour: h, minute: mi, utc }), off, 'also beyond 12 hours')
  }
  for (const z of zones) {
    for (const k of ['pl', 'en', 'zonePl', 'zoneEn']) assert.ok(z[k], `${z.id}.${k}`)
    assert.ok(!/[ąćęłńóśźż]/i.test(z.en + z.zoneEn), `${z.id}: Polish letters in English`)
    // the watch's system font: at most ~0.57 em per character
    for (const k of ['pl', 'en']) assert.ok(z[k].length * 34 * 0.57 <= 270, `${z[k]} fits`)
    for (const k of ['zonePl', 'zoneEn']) assert.ok(z[k].length * 23 * 0.57 <= 326, `${z[k]} fits`)
  }
})

test('world time: every city is one tap or some arrow taps away; the arrows visit every time once, in order', () => {
  const { context: c } = simulate('mono', 'day')
  const { zones, taps } = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8')).world
  for (const utc of [Date.UTC(2027, 0, 1), Date.UTC(2027, 6, 1)]) {
    const seen = []
    let i = zones.findIndex((z) => z.id === 'london')
    do { seen.push(i); i = c.nextZone(i, 1, utc) } while (i !== seen[0] && seen.length < 99)
    const offsets = seen.map((k) => c.zoneOffset(zones[k], utc))
    assert.equal(new Set(offsets).size, new Set(zones.map((z) => c.zoneOffset(z, utc))).size, 'every time')
    assert.equal(offsets.length, new Set(offsets).size, 'once')
    assert.equal(offsets.filter((o, k) => o < offsets.at(k - 1)).length, 1, 'to the east, around the world once')
    assert.equal(c.nextZone(c.nextZone(seen[0], 1, utc), -1, utc), seen[0], 'the left arrow goes back')
    const reachable = new Set([...seen, ...taps.map((t) => t[4])])
    assert.deepEqual(zones.filter((_, k) => !reachable.has(k)).map((z) => z.id), [])
  }
  assert.equal(taps.reduce((a, [, , w, h]) => a + w * h, 0), 454 * 169, 'the tap zones cover the map without gaps or overlaps')
})

for (const variant of VARIANTS) {
  test(`${variant}: world time page: tap the map, step with the arrows, the city is kept and shown next to the date`, () => {
    const sim = simulate(variant, 'day', { tz: 60 })
    const row = () => sim.widgets.filter((w) => w.visible && w.opts.dot_image === 'k_colon.png').map((w) => w.opts.text)
    const years = () => sim.widgets.filter((w) => w.visible && w.opts.dot_image === 'dt_slash.png').map((w) => w.opts.text)
    assert.deepEqual([row(), years()], [[], ['05.12.', '26']], 'no city chosen: the date as always')
    openMap(sim)
    assert.ok(shownTexts(sim).includes('Londyn') && shownTexts(sim).includes('u ciebie 13:17'), shownTexts(sim).join(' | '))
    assert.equal(shownSrc(sim, /^m_home/).length, 1, 'home on the map')
    for (const w of sim.widgets.filter((v) => v.type === 'W.TEXT')) assert.equal(w.opts.text_style, 'TS.ELLIPSIS')
    hit(sim, 133, 110).click_func()
    assert.ok(['Nowy Jork', '7:17', 'dziś, -6 h', 'czas wschodni (USA)'].every((t) => shownTexts(sim).includes(t)), shownTexts(sim).join(' | '))
    const zones = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8')).world.zones
    const land = (id) => `map_${zones.find((z) => z.id === id).map}.png`
    assert.deepEqual(shownSrc(sim, /^map_/).toSorted(), [land('newyork'), land('lima')].toSorted(), 'lit: everywhere with this time')
    hit(sim, 396, 298).click_func()
    assert.ok(shownTexts(sim).includes('Halifax'), 'one zone to the east')
    hit(sim, 58, 298).click_func()
    hit(sim, 403, 115).click_func()
    assert.ok(shownTexts(sim).includes('Tokio'))
    for (const src of imagesOf(sim.widgets)) assert.ok(existsSync(join(root, 'faces', variant, 'assets', 'trex2', src)), src)
    assert.equal(sim.screen.keepOn, 60)
    hit(sim, 227, 413).click_func() // COFNIJ
    assert.deepEqual([shownTexts(sim), sim.screen.keepOn], [[], 0])
    assert.deepEqual([row(), years()], [['21.17'], ['05.12']], 'next to the date, which has no year then')
    assert.equal(JSON.parse(sim.store.get('trail.history')).city, 'tokyo')
    hit(sim, 340, 285).click_func() // that time opens the map again
    assert.ok(shownTexts(sim).includes('Tokio'))
    hit(sim, 227, 413).click_func()
    sim.launched.length = 0
    hit(sim, 150, 285).click_func() // the date is still the calendar
    assert.deepEqual(sim.launched, ['ScheduleCalScreen'])
    // the minute goes on while the page is open
    hit(sim, 340, 285).click_func()
    const before = sim.calls.setProperty
    sim.timers.filter((t) => !t.stopped).at(-1).cb()
    assert.ok(sim.calls.setProperty > before)
  })
}

test('world time next to the date: not with the same time as home, not during a trip; amber at night', () => {
  const clock = (sim) => sim.widgets.filter((w) => w.visible && /k_colon\.png$/.test(w.opts.dot_image ?? '')).map((w) => w.opts.text)
  const history = (o) => ({ p: [], b: [], ...o })
  assert.deepEqual(clock(simulate('mono', 'day', { tz: 60, history: history({ city: 'warsaw' }) })), [], 'the way to switch it off')
  assert.deepEqual(clock(simulate('mono', 'day', { tz: 60, history: history({ city: 'atlantis' }) })), [], 'an unknown city')
  const start = Math.floor(Date.UTC(2026, 11, 5, 12, 17) / 60000) - 60
  const trip = simulate('mono', 'day', { tz: 60, history: history({ city: 'tokyo', start }) })
  assert.deepEqual(clock(trip), [], 'the stopwatch has this place')
  assert.ok(shownSrc(trip, /^trip_watch/).length === 1)
  const night = simulate('color', 'night', { tz: 60, history: history({ city: 'tokyo' }) })
  assert.deepEqual(clock(night), [], 'not on the clock-only screen')
  const amberFrom = night.widgets.length
  hit(night, 227, 200).click_func()
  assert.deepEqual(clock(night), ['7.12'])
  hit(night, 340, 285).click_func()
  assert.ok(shownTexts(night).includes('jutro, +8 h'))
  for (const w of night.widgets.slice(amberFrom).filter((v) => v.visible && 'color' in v.opts)) assert.equal(w.opts.color & 0xff, 0, 'no blue')
  for (const src of shownSrc(night, /(map|m_|b_)/)) assert.match(src, /^night\//)
  const w = JSON.parse(readFileSync(join(root, 'tools', 'layout.json'), 'utf8')).layout.world_row
  for (const [x, y] of [[w.weekday_x, 301], [w.right, 301]]) assert.ok((x - 227) ** 2 + (y - 227) ** 2 < 210 ** 2, 'inside the rim ticks')
})

test('world time is explained: pictures and words in the README, both manuals and the notices', () => {
  for (const doc of ['README.md', 'README.en.md', 'docs/manual.md', 'docs/manual.en.md']) {
    const text = readFileSync(join(root, doc), 'utf8')
    for (const name of [doc === 'docs/manual.en.md' ? 'en-world.png' : 'world-mono.png', 'city-mono.png']) assert.ok(text.includes(`images/${name}`), `${name} is not shown in ${doc}`)
  }
  assert.ok(readFileSync(join(root, 'docs', 'manual.md'), 'utf8').includes('## Czas na świecie'))
  assert.ok(readFileSync(join(root, 'NOTICE.md'), 'utf8').includes('Natural Earth'))
})
