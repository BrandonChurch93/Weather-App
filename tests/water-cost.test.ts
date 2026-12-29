import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { crownFrom, crownsAt, crownsByLevel, seaLight, SEA_COST } from '../src/world/water/cost';
import { ringStampShape } from '../src/world/water/rings';
import { RINGS } from '../src/world/water/settings';
import { flightParts } from '../src/world/weather/flight';
import { RAIN } from '../src/world/weather/settings';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const LEVELS = ['low', 'medium', 'high'] as const;

/** A run of `n` crowns whose two instanced attributes carry the crown's own number in every place. */
function run(n: number, from = 0): THREE.InstancedBufferGeometry {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  for (const name of ['aSlot', 'aSlot2']) g.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => from + Math.floor(i / 4) + (i % 4) / 10), 4));
  g.instanceCount = n;
  return g;
}
const ids = (g: THREE.InstancedBufferGeometry, count: number) => Array.from({ length: count }, (_, i) => Math.floor((g.attributes.aSlot.array as Float32Array)[i * 4]));

describe('the cost of the crowns and the rings on the sea (fault 163: the water\'s share of a cell)', () => {
  it('draws a third of the crowns at low, half at medium, all at high, the lower level\'s among the higher\'s', () => {
    const round = SEA_COST.crownFrom.length, of = (level: number) => Array.from({ length: round * 20 }, (_, n) => n).filter((n) => LEVELS.indexOf(crownFrom(n)) <= level);
    expect(of(0).length / (round * 20)).toBeCloseTo(1 / 3, 9);
    expect(of(1).length / (round * 20)).toBeCloseTo(1 / 2, 9);
    expect(of(2).length).toBe(round * 20);
    for (const n of of(0)) expect(of(1)).toContain(n);
    // No two neighbours of the list are both drawn at low: the third is spread, not a block.
    for (const n of of(0)) expect(of(0)).not.toContain(n + 1);
  });

  it('orders a live run by level in place, with no buffer made, and notes each level\'s count', () => {
    const runs = [run(7), run(5, 7)], held = runs.map((g) => [g.attributes.aSlot.array, g.attributes.aSlot2.array, g.attributes.position.array]);
    const before = runs.map((g) => Array.from(g.attributes.position.array as Float32Array));
    expect(crownsByLevel(runs, false)).toBe(runs);
    runs.forEach((g, r) => {
      expect([g.attributes.aSlot.array, g.attributes.aSlot2.array, g.attributes.position.array]).toEqual(held[r]); // the same arrays
      expect(g.attributes.aSlot.array).toBe(held[r][0]);
      expect(Array.from(g.attributes.position.array as Float32Array)).toEqual(before[r]); // the card's corners stay
      const counts = g.userData.crowns as number[], all = r === 0 ? 7 : 5, first = r === 0 ? 0 : 7;
      expect(counts[2]).toBe(all);
      expect(counts[0]).toBeLessThanOrEqual(counts[1]); expect(counts[1]).toBeLessThanOrEqual(counts[2]);
      // Every crown is still there once, whole (its four numbers together), and the first `counts[level]` are the level's.
      expect(ids(g, all).slice().sort((a, b) => a - b)).toEqual(Array.from({ length: all }, (_, i) => first + i));
      for (let i = 0; i < all; i++) for (let k = 0; k < 4; k++) expect((g.attributes.aSlot2.array as Float32Array)[i * 4 + k]).toBeCloseTo(ids(g, all)[i] + k / 10, 5);
      LEVELS.forEach((_, level) => { for (const n of ids(g, counts[level])) expect(LEVELS.indexOf(crownFrom(n))).toBeLessThanOrEqual(level); });
    });
    // The round runs on through the runs: the counts are the list's, not each run's from 0.
    expect(runs.reduce((n, g) => n + (g.userData.crowns as number[])[0], 0)).toBe(Array.from({ length: 12 }, (_, n) => n).filter((n) => crownFrom(n) === 'low').length);
  });

  it('sets a level\'s count on every run, back and forth, and leaves a capture\'s runs whole', () => {
    const runs = crownsByLevel([run(12), run(6, 12)], false), scene = { children: runs.map((geometry) => ({ geometry })) };
    for (const level of ['low', 'high', 'medium', 'low', 'high'] as const) {
      crownsAt(scene, level);
      runs.forEach((g) => expect(g.instanceCount).toBe((g.userData.crowns as number[])[LEVELS.indexOf(level)]));
    }
    expect(runs[0].instanceCount).toBe(12);
    const whole = run(9), same = Array.from(whole.attributes.aSlot.array as Float32Array);
    expect(crownsByLevel([whole], true)[0].userData.crowns).toBeUndefined();
    expect(Array.from(whole.attributes.aSlot.array as Float32Array)).toEqual(same);
    crownsAt({ children: [{ geometry: whole }, {}] }, 'low');
    expect(whole.instanceCount).toBe(9);
  });

  it('draws at its least on a live iPad and iPhone alone: Desktop and every capture keep the ring of faces, the flat ring and the rain\'s runs', () => {
    expect(seaLight('ipad', false)).toBe(true); expect(seaLight('iphone', false)).toBe(true);
    expect(seaLight('desktop', false)).toBe(false);
    for (const layout of ['desktop', 'ipad', 'iphone']) expect(seaLight(layout, true)).toBe(false);
    expect(ringStampShape().index.length).toBe(RINGS.stampSides * 6); expect(ringStampShape(false).out).toBeGreaterThan(1);
  });

  it('makes the stamp\'s card the square round the front\'s circle: two triangles, every corner an outer one', () => {
    const { position, index, out } = ringStampShape(true);
    expect(index.length).toBe(6); expect(position.length).toBe(12); expect(out).toBe(1);
    for (let i = 0; i < 4; i++) { expect(Math.abs(position[i * 3])).toBe(1); expect(Math.abs(position[i * 3 + 1])).toBe(1); expect(position[i * 3 + 2]).toBe(1); }
    // The two triangles cover the square once: their areas sum to its 4.
    const area = (a: number, b: number, c: number) => Math.abs((position[b * 3] - position[a * 3]) * (position[c * 3 + 1] - position[a * 3 + 1]) - (position[c * 3] - position[a * 3]) * (position[b * 3 + 1] - position[a * 3 + 1])) / 2;
    expect(area(index[0], index[1], index[2]) + area(index[3], index[4], index[5])).toBe(4);
  });

  it('makes the crown\'s card the card CROWN_VERT lays the ring of faces on: x from -1 to 1, y from -0.5 to 0.5, none behind', () => {
    const card = new THREE.PlaneGeometry(1, 1).scale(...SEA_COST.crownCard), at = card.attributes.position.array as Float32Array;
    const ring = new THREE.CylinderGeometry(1, 1, 1, 16, 2, true).attributes.position.array as Float32Array;
    const span = (a: Float32Array, k: number) => { let lo = Infinity, hi = -Infinity; for (let i = k; i < a.length; i += 3) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } return [lo, hi]; };
    expect(span(at, 0)).toEqual([-1, 1]); expect(span(at, 1)).toEqual([-0.5, 0.5]);
    expect(span(at, 0)[0]).toBeCloseTo(span(ring, 0)[0], 6); expect(span(at, 0)[1]).toBeCloseTo(span(ring, 0)[1], 6);
    expect(span(at, 1)).toEqual(span(ring, 1));
    for (let i = 2; i < at.length; i += 3) expect(at[i]).toBeGreaterThanOrEqual(0); // CROWN_FRAG drops what lies behind the card
    expect(card.index!.count).toBe(6);
  });

  it('joins the crowns\' runs into one where it draws at its least; a pool\'s further lists keep a run of their own', () => {
    const births = [...Array.from({ length: 40 }, (_, i) => i / 40), ...Array.from({ length: 30 }, (_, i) => 1 + (i % 2) + i / 30)];
    const joined = flightParts(births, SEA_COST.crownRuns);
    expect(joined.length).toBe(2);
    expect(joined[0]).toMatchObject({ from: 0, to: 40 }); expect(joined[0].tier).toBeUndefined();
    expect(joined[1]).toMatchObject({ from: 40, to: 70, tier: 1 });
    expect(flightParts(births.slice(0, 40), SEA_COST.crownRuns).length).toBe(1);
    expect(RAIN.flight.parts).toBeGreaterThan(SEA_COST.crownRuns);
  });

  it('is wired on the water\'s own lines of the pipeline', () => {
    const once = (text: string) => expect(pipeline.split(text).length - 1).toBe(1);
    once('const seaCards = seaLight(layout, capture);');
    once('const ringShape = ringStampShape(seaCards);');
    once('const crownBase = seaCards ? unit.clone().scale(...SEA_COST.crownCard) : cyl;');
    once('seaCards ? SEA_COST.crownRuns : undefined), capture));');
    once('crownsAt(sCrown, level);');
    // The seam (the lead, Dec 7, 2026, 4:07 AM MT): the rain's own number where a call names none.
    // (Dec 29, 2026: a rule is named, not a function, so a page's worker can make the runs: src/world/weather/picks.ts.)
    once('keep: PickKeep = null, parts: number = RAIN.flight.parts) => {');
    once('const rainGeo = byInUse((inUse) => inst(unit, inUse));');
    once('const rainMirrorGeo = byInUse((inUse) => inst(unit, inUse, keepMirror()));');
  });
  it('meets the open sea\'s tile with the pipeline, so a visitor\'s first frame makes neither its target nor the square\'s buffers', () => {
    // FRAME's count of Dec 11, 2026, 7:21 PM MT (D559), and the water's probe (/tmp/madeprobe.mjs on an unminified build, a live Now at level high): in the first frame the card was asked for one
    // texture, one target and two buffers by the draw of the sea's slope tile (r.setRenderTarget(rtSea); r.render(sSea, c)). kit/03-METHOD.md part 16: everything is made behind the preloader.
    const src = readFileSync('src/world/pipeline.ts', 'utf8');
    const at = src.indexOf('    const kept = renderer.getRenderTarget(), unseen = new THREE.Scene();'), block = src.slice(at, src.indexOf('  let warmAt = 0;'));
    const line = '{ const tile = new THREE.Scene(), m = new THREE.Mesh(quad, copyMat); m.frustumCulled = false; tile.add(m); quad.setDrawRange(0, 0); try { renderer.setRenderTarget(rtSea); renderer.render(tile, cam); } finally { renderer.setRenderTarget(kept); quad.setDrawRange(0, Infinity); } }'; // Dec 28, 2026: given back whatever ends the draw (a visitor's try, src/app/main.tsx)
    expect(block.split(line).length - 1).toBe(1); // no triangle, the copy's program (no program of the sea's is asked for here), the target given back, the square whole again
    expect(block.indexOf(line)).toBeGreaterThan(block.indexOf('for (const m of unseen.children) (m as THREE.Mesh).geometry.setDrawRange(0, Infinity);')); // after the meshes' own block, which it does not change
    expect(src.split('const sSea = single(new THREE.Mesh(quad, seaMat));').length - 1).toBe(1); // the tile's own draw is the square's
  });
});
