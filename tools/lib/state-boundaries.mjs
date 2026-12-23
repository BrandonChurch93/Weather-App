import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

// The source is already on a thousandth-degree grid. Never simplify a ring,
// discard repeated points or round a more precise replacement dataset.
function coordinate(value, limit) {
  const scaled = Math.round(value * 1000)
  if (!Number.isFinite(value) || Math.abs(value) > limit ||
      Object.is(value, -0) || scaled / 1000 !== value) {
    throw new Error('Map boundary coordinate is not lossless on the 0.001 degree grid: ' + value)
  }
  return scaled
}

function delta(value) {
  let n = (value << 1) ^ (value >> 31)
  let text = ''
  do {
    const part = n & 31
    n >>>= 5
    const code = 63 + part + (n ? 32 : 0)
    // Code 33 is outside the alphabet; use it to avoid escaping backslashes.
    text += String.fromCharCode(code === 92 ? 33 : code)
  } while (n)
  return text
}

function packRing(ring) {
  let x = 0, y = 0, text = ''
  for (const point of ring) {
    if (!Array.isArray(point) || point.length !== 2) throw new Error('Expected a Map boundary coordinate pair')
    const lon = coordinate(point[0], 180)
    const lat = coordinate(point[1], 90)
    text += delta(lon - x) + delta(lat - y)
    x = lon
    y = lat
  }
  return text
}

// This self-contained decoder ships only in the lazy Map module.
function unpack(data) {
  for (const rings of Object.values(data.states)) {
    for (let i = 0; i < rings.length; i++) {
      const text = rings[i], points = []
      let cursor = 0, x = 0, y = 0
      function next() {
        let bits = 0, shift = 0, part
        do {
          const code = text.charCodeAt(cursor++)
          part = (code === 33 ? 92 : code) - 63
          bits |= (part & 31) << shift
          shift += 5
        } while (part & 32)
        return (bits >>> 1) ^ -(bits & 1)
      }
      while (cursor < text.length) {
        x += next()
        y += next()
        points.push([x / 1000, y / 1000])
      }
      rings[i] = points
    }
  }
  return data
}

export function boundaryModule(data) {
  const states = Object.fromEntries(Object.entries(data.states).map(([state, rings]) =>
    [state, rings.map(packRing)]))
  return 'export default (' + unpack.toString() + ')(' + JSON.stringify({ ...data, states }) + ');'
}

export function stateBoundaries(root) {
  const name = 'pipeline/showcase/states.json'
  const file = resolve(root, name)
  const packed = '\0weather-boundaries/states.js'
  return {
    name: 'weather-state-boundaries',
    apply: 'build',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === file || source === '/' + name ||
          (importer && source.startsWith('.') && resolve(dirname(importer), source) === file)) {
        return packed
      }
      return null
    },
    async load(id) {
      if (id !== packed) return null
      this.addWatchFile(file)
      return boundaryModule(JSON.parse(await readFile(file, 'utf8')))
    },
  }
}
