import { describe, expect, it } from 'vitest'
import { finishMesh, glassMesh, lathe, merge, pieced, revolve } from '../src/world/family/geometry'
import { turned } from '../src/world/stage/geometry'
import { taperTube, tube } from '../src/world/small/geometry'

const glassKeys = ['positions', 'normals', 'indices', 'radius']
const familyKeys = [...glassKeys, 'along']

// The GPU reads channels by vertex, not by triangle. Two different counts
// catch accidental use of index count or packed xyz length as a stride.
function panel(x: number, fit: number | number[]) {
  return finishMesh(
    [x, 0, 0, x + 1, 0, 0, x + 1, 1, 0, x, 1, 0],
    [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    [0, 1, 2, 2, 3, 0], fit,
  )
}

describe('glass mesh channel contracts', () => {
  it('keeps prepared normals, including signed zero, without downcasting indices', () => {
    const normals = new Float32Array([1, -0, 0])
    const mesh = glassMesh([1 / 3, 0, 0], normals, [65537], 0.125)
    expect(Object.keys(mesh)).toEqual(glassKeys)
    expect(mesh.positions).toStrictEqual(new Float32Array([1 / 3, 0, 0]))
    expect(mesh.normals).toBe(normals)
    expect(mesh.normals[1]).toBe(-0)
    expect(mesh.indices).toStrictEqual(new Uint32Array([65537]))
    expect(mesh.radius).toBe(0.125)
  })

  it('expands scalar fits, copies varying fits and owns a fresh zeroed along channel', () => {
    const fits = [0, 0.25, 0.5, 1 / 3]
    const a = panel(0, 0.125)
    const b = panel(2, fits)
    expect(Object.keys(a)).toEqual(familyKeys)
    expect(a.normals).toBeInstanceOf(Float32Array)
    expect(a.radius).toStrictEqual(new Float32Array(4).fill(0.125))
    fits[0] = 9
    expect(b.radius).toStrictEqual(new Float32Array([0, 0.25, 0.5, 1 / 3]))
    expect(a.along).toStrictEqual(new Float32Array(4))
    a.along[0] = 1
    expect(b.along).toStrictEqual(new Float32Array(4))
    expect(a.radius[0]).toBe(0.125)
  })

  it('rebases faces by accumulated vertices and preserves the per-piece attributes', () => {
    const a = panel(-3, 0.25)
    const b = finishMesh([3, 0, 0, 4, 0, 0, 3, 1, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1],
      [0, 1, 2], [0.5, 0.75, 1])
    b.along.set([0, 0.5, 1])
    const pieces = [a, b, a]
    const joined = merge(pieces)
    expect(Object.keys(joined)).toEqual(familyKeys)
    for (const key of ['positions', 'normals', 'radius', 'along'] as const) {
      expect(joined[key]).toStrictEqual(new Float32Array([...a[key], ...b[key], ...a[key]]))
    }
    expect(joined.indices).toStrictEqual(new Uint32Array([
      0, 1, 2, 2, 3, 0, 4, 5, 6, 7, 8, 9, 9, 10, 7,
    ]))
    const labelled = pieced(pieces)
    expect(Object.keys(labelled)).toEqual([...familyKeys, 'piece'])
    expect(labelled.piece).toStrictEqual(new Float32Array([0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2]))
    expect(labelled.indices).toStrictEqual(joined.indices)
    joined.positions[0] = 17
    expect(a.positions[0]).toBe(-3)
    expect(labelled.positions[0]).toBe(-3)
    expect(b.indices).toStrictEqual(new Uint32Array([0, 1, 2]))
  })
})

describe('revolved glass profiles', () => {
  it('closes each pole once and winds both fans outwards across the seam', () => {
    const fits: number[] = []
    const profile = [[0, -2, 0.25], [2, 0, 0.5], [0, 2, 0.75]] as const
    const { P, N, I } = revolve(profile, 4, fits)
    expect(P).toHaveLength(6 * 3)
    expect(P.slice(0, 6)).toStrictEqual([0, -2, 0, 2, 0, 0])
    expect(P.slice(-3)).toStrictEqual([0, 2, 0])
    expect(N.slice(0, 6)).toStrictEqual([0, -1, 0, 1, -0, 0])
    expect(N.slice(-3)).toStrictEqual([0, 1, 0])
    expect(fits).toStrictEqual([0.25, 0.5, 0.5, 0.5, 0.5, 0.75])
    expect(I).toStrictEqual([
      0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1,
      1, 5, 2, 2, 5, 3, 3, 5, 4, 4, 5, 1,
    ])
  })

  it('shares the two-ring strip but not family-only vertex attributes with the stage', () => {
    const family = lathe([[0, -2, 1], [2, -1, 2], [1, 1, 3], [0, 2, 4]], 3)
    const stage = turned([[0, -2], [2, -1], [1, 1], [0, 2]], 3, 0.125)
    expect(Object.keys(family)).toStrictEqual(familyKeys)
    expect(Object.keys(stage)).toStrictEqual(glassKeys)
    expect(stage.radius).toBe(0.125)
    expect(family.radius).toStrictEqual(new Float32Array([1, 2, 2, 2, 3, 3, 3, 4]))
    expect(family.along).toStrictEqual(new Float32Array(8))
    expect(stage.positions).toStrictEqual(family.positions)
    expect(stage.normals).toStrictEqual(family.normals)
    expect(stage.indices).toStrictEqual(family.indices)
    expect(stage.indices).toHaveLength(12 * 3)
    expect(stage.indices.slice(9, 27)).toStrictEqual(new Uint32Array([
      2, 4, 5, 1, 4, 2, 3, 5, 6, 2, 5, 3, 1, 6, 4, 3, 6, 1,
    ]))
  })
})

describe('swept icon tubes', () => {
  it('closes both ends, including the wrap from the last side to the first', () => {
    const mesh = tube([[1, 2], [5, 2]], 0.5, 4)
    expect(Object.keys(mesh)).toStrictEqual(familyKeys)
    expect(mesh.positions.slice(0, 6)).toStrictEqual(new Float32Array([0.5, 2, 0, 1, 2.5, 0]))
    expect(mesh.positions.slice(-3)).toStrictEqual(new Float32Array([5.5, 2, 0]))
    expect(mesh.radius).toStrictEqual(new Float32Array(10).fill(0.5))
    expect(mesh.along).toStrictEqual(new Float32Array(10))
    expect(mesh.indices).toStrictEqual(new Uint32Array([
      0, 2, 1, 1, 2, 5, 2, 6, 5, 9, 5, 6,
      0, 3, 2, 2, 3, 6, 3, 7, 6, 9, 6, 7,
      0, 4, 3, 3, 4, 7, 4, 8, 7, 9, 7, 8,
      0, 1, 4, 4, 1, 8, 1, 5, 8, 9, 8, 5,
    ]))
  })

  it('samples caps before rings and flattens the fit and cross section, not the cap reach', () => {
    const calls: number[] = []
    const mesh = taperTube([[0, 2], [4, 2], [8, 2]], t => {
      calls.push(t)
      return 1 + t
    }, 8, 0.5)
    expect(calls).toStrictEqual([0, 1, 0, 0.5, 1])
    expect(mesh.positions.slice(0, 6)).toStrictEqual(new Float32Array([-1, 2, 0, 0, 3, 0]))
    expect(mesh.positions.slice(-3)).toStrictEqual(new Float32Array([10, 2, 0]))
    expect(mesh.positions[3 * 11 + 2]).toBe(0.75)
    expect(mesh.normals[7]).toBeCloseTo(1 / Math.sqrt(5), 6)
    expect(mesh.normals[8]).toBeCloseTo(2 / Math.sqrt(5), 6)
    expect(mesh.radius).toStrictEqual(new Float32Array(26).fill(0.5).fill(0.75, 9, 17).fill(1, 17))
    expect(mesh.along).toStrictEqual(new Float32Array(26))
    expect(mesh.indices).toHaveLength(8 * 6 * 3)
  })

  it('uses the adjacent chord through bends and keeps repeated path points finite', () => {
    const bend = tube([[0, 0], [3, 0], [3, 4]], 0.5, 4)
    expect(bend.positions.slice(15, 18)).toStrictEqual(new Float32Array([2.6, 0.3, 0]))
    expect(bend.normals.slice(15, 18)).toStrictEqual(new Float32Array([-0.8, 0.6, 0]))
    expect(bend.positions.slice(-3)).toStrictEqual(new Float32Array([3, 4.5, 0]))
    const repeated = taperTube([[1, 1], [1, 1], [4, 2]], () => 0.25, 4, 0.5)
    expect(repeated.positions.every(Number.isFinite)).toBe(true)
    expect(repeated.normals.every(Number.isFinite)).toBe(true)
  })
})
