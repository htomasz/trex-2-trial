#!/usr/bin/env node
// Pins the Node.js version the installers download and its SHA-256 sums.
//   node tools/pin-node.mjs v22.23.5
// Reads https://nodejs.org/dist/<version>/SHASUMS256.txt and rewrites install/install.sh and install/install.ps1.
// Review the diff before committing (the sums are what protects users from a tampered download).
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const version = process.argv[2]
if (!/^v\d+\.\d+\.\d+$/.test(version ?? '')) {
  console.error('usage: node tools/pin-node.mjs vMAJOR.MINOR.PATCH')
  process.exit(1)
}

const res = await fetch(`https://nodejs.org/dist/${version}/SHASUMS256.txt`)
if (!res.ok) throw new Error(`cannot download SHASUMS256.txt for ${version}: HTTP ${res.status}`)
const sums = new Map((await res.text()).trim().split('\n').map((l) => l.split(/\s+/).reverse()))
const sha = (file) => {
  const s = sums.get(file)
  if (!/^[0-9a-f]{64}$/.test(s ?? '')) throw new Error(`no checksum for ${file}`)
  return s
}

const replaceAll = (text, pairs) => pairs.reduce((t, [re, to]) => {
  if (!re.test(t)) throw new Error(`pattern not found: ${re}`)
  return t.replace(re, to)
}, text)

const sh = join(root, 'install', 'install.sh')
writeFileSync(sh, replaceAll(readFileSync(sh, 'utf8'), [
  [/NODE_VERSION=v[\d.]+/, `NODE_VERSION=${version}`],
  ...['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64'].map((p) =>
    [new RegExp(`(    ${p}\\) echo )[0-9a-f]{64}`), `$1${sha(`node-${version}-${p}.tar.gz`)}`])
]))

const ps1 = join(root, 'install', 'install.ps1')
const bom = '\uFEFF'
const ps = readFileSync(ps1, 'utf8').replace(/^\uFEFF/, '')
writeFileSync(ps1, bom + replaceAll(ps, [
  [/\$NodeVersion = 'v[\d.]+'/, `$NodeVersion = '${version}'`],
  ...['win-arm64', 'win-x64'].map((p) =>
    [new RegExp(`('${p}' = ')[0-9a-f]{64}`), `$1${sha(`node-${version}-${p}.zip`)}`])
]))
console.log(`pinned Node.js ${version} in install/install.sh and install/install.ps1`)
