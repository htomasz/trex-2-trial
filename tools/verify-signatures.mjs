// Checks that npm signed every package of a lockfile: node tools/verify-signatures.mjs install/zeus/package-lock.json
// The signature covers name, version and the sha512 sum written in our lockfile, so the sums themselves are proven too.
// Why not "npm audit signatures": it also needs a second file per package (attestations) from npm's cache servers, and
// stops with EMISSINGSIGNATUREKEY when that file cannot be matched, although the package and its signature are fine.
import { readFileSync } from 'node:fs'
import { verify } from 'node:crypto'

// npm's public keys (registry.npmjs.org/-/npm/v1/keys, the same in github.com/sigstore/root-signing). Pinned here, so a
// changed answer from the server cannot replace them. A new npm key will show up as "unknown key": compare and add it.
const KEYS = {
  'SHA256:jl3bwswu80PjjokCgh0o2w5c2U4LhQAE57gj9cz1kzA':
    'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE1Olb3zMAFFxXKHiIkQO5cJ3Yhl5i6UPp+IhuteBJbuHcA5UogKo0EWtlWwW6KSaKoTNEYL7JlCQiVnkhBktUgg==',
  'SHA256:DhQ8wR5APBvFHLF/+Tc+AYvPOdTpcIDqOhxsBHRwC7U':
    'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEY6Ya7W++7aUPzvMTrezH6Ycx3c+HOKYCcNGybJZSCJq/fd7Qa8uuAKtdIkUQtQiEKERhAmE5lMMJhP8OkDOa2g=='
}

/** null when at least one signature is npm's and all known ones are right, else what is wrong. */
export function problem(id, integrity, signatures = []) {
  const known = signatures.filter((s) => Object.hasOwn(KEYS, s.keyid))
  if (!known.length) return signatures.length ? 'signed with an unknown key' : 'not signed'
  const good = known.every((s) => verify('sha256', Buffer.from(`${id}:${integrity}`),
    { key: Buffer.from(KEYS[s.keyid], 'base64'), format: 'der', type: 'spki' }, Buffer.from(s.sig, 'base64')))
  return good ? null : 'WRONG SIGNATURE: not the package npm published'
}

async function getJson(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
      if (res.ok) return await res.json()
      throw new Error(`HTTP ${res.status}`)
    } catch (e) {
      if (attempt === 4) throw new Error(`${url}: ${e.message}`, { cause: e })
      await new Promise((r) => setTimeout(r, attempt * 1000))
    }
  }
}

if (import.meta.main ?? process.argv[1]?.endsWith('verify-signatures.mjs')) {
  const packages = new Map()
  for (const [path, p] of Object.entries(JSON.parse(readFileSync(process.argv[2], 'utf8')).packages)) {
    if (path) packages.set(`${p.name ?? path.split('node_modules/').pop()}@${p.version} ${p.integrity}`, p)
  }
  const queue = [...packages.keys()]
  const bad = []
  await Promise.all(Array.from({ length: 16 }, async () => {
    for (let entry; (entry = queue.pop());) {
      const [id, integrity] = entry.split(' ')
      const at = id.lastIndexOf('@')
      const { dist } = await getJson(`https://registry.npmjs.org/${encodeURIComponent(id.slice(0, at))}/${encodeURIComponent(id.slice(at + 1))}`)
      const wrong = problem(id, integrity, dist.signatures)
      if (wrong) bad.push(`${id}: ${wrong}`)
    }
  }))
  if (bad.length) {
    console.error(bad.join('\n'))
    process.exit(1)
  }
  console.log(`${packages.size} packages: all signed by npm, the sums match`)
}
