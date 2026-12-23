import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { rolldown } from 'rolldown'
import { boundaryModule, stateBoundaries } from '../tools/lib/state-boundaries.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const file = join(root, 'pipeline/showcase/states.json')
const raw = JSON.parse(await readFile(file, 'utf8'))
const load = async code => (await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))).default
const gzip = code => gzipSync(code, { level: 9 }).length

test('the minified Map chunk preserves all source data and stays off the entry path', async t => {
  const entry = join(root, 'src/data/shipped.ts')
  const bundle = await rolldown({
    input: entry,
    plugins: [stateBoundaries(root), {
      name: 'forecast-entry-fixture',
      load(id) {
        if (id === entry) return "export const map = () => import('../../pipeline/showcase/states.json').then(m => m.default)"
      },
    }],
  })
  t.after(() => bundle.close())
  const { output } = await bundle.generate({ format: 'es', minify: true })
  const start = output.find(chunk => chunk.isEntry)
  const map = output.find(chunk => chunk.isDynamicEntry)
  assert.ok(map)
  assert.deepEqual(start.imports, [])
  assert.deepEqual(start.dynamicImports, [map.fileName])
  assert.ok(start.code.length < 512)
  assert.deepEqual(map.imports, [])
  const decoded = await load(map.code)
  assert.deepEqual(decoded, raw)
  assert.equal(JSON.stringify(decoded), JSON.stringify(raw))
  const rings = Object.values(decoded.states).flat()
  const points = rings.flat()
  const unique = new Set(points.map(point => point.join(',')))
  const adjacent = rings.reduce((count, ring) => count + ring.filter(([x, y], i) =>
    i > 0 && x === ring[i - 1][0] && y === ring[i - 1][1]).length, 0)
  t.diagnostic(JSON.stringify({ states: Object.keys(decoded.states).length, rings: rings.length,
    points: points.length, repeats: points.length - unique.size, adjacent }))
  assert.ok(adjacent > 0)
  assert.ok(unique.size < points.length)
  const plain = 'export default ' + JSON.stringify(raw) + ';'
  t.diagnostic(JSON.stringify({ raw: Buffer.byteLength(plain), packed: Buffer.byteLength(map.code),
    gzip9: gzip(plain), packedGzip9: gzip(map.code), saved: gzip(plain) - gzip(map.code) }))
  assert.ok(gzip(map.code) < gzip(plain) / 2, 'include the complete decoder in the gzip measurement')
})

test('signed deltas, escaped code 92, repeated endpoints and ring resets round-trip exactly', async () => {
  const source = { credit: 'test', states: {
    ZZ: [[[-0.015, 0], [-0.015, 0], [180, -90], [-180, 90], [-0.015, 0]], [[0, 0]], []],
    AA: [[[0.001, -0.001], [0, 0]]],
  }, note: 'after the rings' }
  const original = structuredClone(source)
  const code = boundaryModule(source)
  assert.ok(code.includes('!'))
  assert.deepEqual(source, original)
  assert.deepEqual(await load(code), original)
  assert.equal(JSON.stringify(await load(code)), JSON.stringify(original))
})

test('rejects geometry that would be rounded, truncated or otherwise changed', () => {
  for (const point of [[0.0001, 4], [-0, 0], [181, 0], [0, 91], [0, null], ['1', 0], [1], [1, 2, 3]]) {
    assert.throws(() => boundaryModule({ states: { AA: [[point]] } }), /coordinate/)
  }
})

test('only the exact geometry file is packed; asset queries and other state files are untouched', () => {
  const plugin = stateBoundaries(root)
  const from = join(root, 'src/data/shipped.ts')
  const packed = plugin.resolveId(file, from)
  assert.ok(packed)
  assert.equal(plugin.resolveId('../../pipeline/showcase/states.json', from), packed)
  assert.equal(plugin.resolveId('/pipeline/showcase/states.json', from), packed)
  for (const id of [file + '?raw', file + '?url', './states.json', './states.ts', '../other/states.json']) {
    assert.equal(plugin.resolveId(id, from), null)
  }
})
