// The surf where the storm's slab ends at the country's coast (src/world/water/shore.ts).
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { SHORE, SHORE_GLSL, shoreComes, shoreEnds, shoreNone, shoreNow, shoreParts, shoreRuns, shoreStands, shoreTurns } from '../src/world/water/shore';

/** A coast of `n` short parts along x = 0.5 from z = -0.4 to 0.4, with a bay `bay` deep in its middle, handed in a mixed order and with some parts turned round. */
function coast(n: number, bay = 0): number[] {
  const at = (i: number): [number, number] => { const k = i / n, z = -0.4 + 0.8 * k; return [0.5 - bay * Math.exp(-((k - 0.5) ** 2) / 0.01), z]; };
  const parts: number[][] = [];
  for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1); parts.push(i % 3 === 0 ? [...b, ...a] : [...a, ...b]); }
  const mixed = parts.map((part, i) => ({ part, key: (i * 37) % n })).sort((a, b) => a.key - b.key).map((one) => one.part);
  return mixed.flat();
}
const slab = (values?: Record<string, unknown>, rotation: [number, number, number] = [0, 0, 0], arrival?: { opacity: number; glass: number }) => [{ part: 'storm-slab', at: { position: [0.1, 0.02, -0.3] as [number, number, number], rotation }, box: [1.2, 0.04, 0.9] as [number, number, number], values, arrival }];

describe('the surf at the coast the storm\'s slab ends at', () => {
  beforeEach(() => shoreNone());

  it('joins the land\'s short parts into one run, whatever their order and direction', () => {
    const runs = shoreRuns(coast(60));
    expect(runs.length).toBe(1);
    expect(runs[0]!.length).toBe(61 * 2);
    const z = [runs[0]![1]!, runs[0]![runs[0]!.length - 1]!].sort((a, b) => a - b);
    expect(z[0]).toBeCloseTo(-0.4, 6); expect(z[1]).toBeCloseTo(0.4, 6);
  });

  it('keeps a straight coast as one part and a coast with a bay in no more than the most, the bay still in it', () => {
    const straight = shoreParts(coast(60));
    expect(straight.length).toBe(4);
    const bay = shoreParts(coast(120, 0.1));
    expect(bay.length / 4).toBeGreaterThan(2);
    expect(bay.length / 4).toBeLessThanOrEqual(SHORE.most);
    let least = 1; for (let i = 0; i < bay.length; i += 2) least = Math.min(least, bay[i]!);
    expect(least).toBeLessThan(0.43); // the bay is 0.1 deep in from 0.5
  });

  it('gives nothing with no slab, with no coast, or before a body stands', () => {
    expect(shoreNow(slab(), 0.3, 32).by).toEqual([0, 0, 0]);
    shoreStands([], 0);
    expect(shoreNow(slab(), 0.3, 32).by).toEqual([0, 0, 0]);
    shoreStands(coast(60), 0);
    expect(shoreNow([], 0.3, 32).by).toEqual([0, 0, 0]);
    expect(shoreNow(slab(), 0.3, 32).by).toEqual([1, 0, 1]);
  });

  it('places the coast as the land places the body: at the slab\'s middle, turned by the slab\'s turn less the piece\'s, grown and moved by the carry', () => {
    shoreStands(coast(60), 10);
    const still = shoreNow(slab(undefined, [0, 10, 0]), 0, 32);
    const xs = [still.parts[0]!, still.parts[2]!], zs = [still.parts[1]!, still.parts[3]!].sort((a, b) => a - b);
    expect(xs[0]).toBeCloseTo(0.6, 6); expect(xs[1]).toBeCloseTo(0.6, 6);
    expect(zs[0]).toBeCloseTo(-0.7, 6); expect(zs[1]).toBeCloseTo(0.1, 6);
    expect(still.at.slice(0, 3)).toEqual([0.1, -0.3, 1]);
    // A quarter turn (three's turn about the upright: x to c x + s z, z to -s x + c z).
    const turned = shoreNow(slab(undefined, [0, 100, 0]), 0, 32);
    const tz = [turned.parts[1]!, turned.parts[3]!];
    expect(tz[0]).toBeCloseTo(-0.8, 6); expect(tz[1]).toBeCloseTo(-0.8, 6);
    // A carry: every point grown about the point named and moved.
    const carried = shoreNow(slab({ carryGrow: 0.5, carryX: 2, carryZ: 1, carryFromX: 0.1, carryFromZ: -0.3 }, [0, 10, 0]), 0, 32);
    expect(carried.at[0]).toBeCloseTo(2, 9); expect(carried.at[1]).toBeCloseTo(1, 9); expect(carried.at[2]).toBe(0.5);
    expect(carried.parts[0]).toBeCloseTo(2.25, 6);
  });

  it('never changes a body\'s surf for the next one\'s in one frame: the one before goes as the new one comes', () => {
    shoreStands(coast(60), 0);
    shoreStands(coast(60, 0.1), 0, true);
    const first = shoreNow(slab(), 0, 32);
    expect(first.by).toEqual([0, 1, 1]);
    expect(first.parts.slice(SHORE.most * 4, SHORE.most * 4 + 4).some((v) => v !== 0)).toBe(true);
    shoreComes(0.25);
    expect(shoreNow(slab(), 0, 32).by).toEqual([0.25, 0.75, 1]);
    shoreComes(1);
    const whole = shoreNow(slab(), 0, 32);
    expect(whole.by).toEqual([1, 0, 1]);
    expect(whole.parts.slice(SHORE.most * 4).every((v) => v === 0)).toBe(true);
  });

  it('comes and goes with the slab\'s glass', () => {
    shoreStands(coast(60), 0);
    expect(shoreNow(slab(undefined, [0, 0, 0], { opacity: 1, glass: 0.4 }), 0, 32).by[0]).toBeCloseTo(0.4, 6);
  });

  it('dies away toward the ends of the coast\'s line: no cap of foam round its last point', () => {
    const ends = shoreEnds(coast(60));
    expect(ends.length).toBe(4);
    expect([ends[1]!, ends[3]!].sort((a, b) => a - b).map((z) => Math.round(z * 1e6) / 1e6)).toEqual([-0.4, 0.4]);
    shoreStands(coast(60), 0);
    const now = shoreNow(slab(), 0, 32);
    expect(now.ends.length).toBe(SHORE.ends * 4);
    expect([now.ends[1]!, now.ends[3]!].sort((a, b) => a - b).map((z) => Math.round(z * 1e6) / 1e6)).toEqual([-0.7, 0.1]);
    expect(now.ends.slice(4).every((v) => v > 1e5)).toBe(true); // the ends that are not there lie far from any sea drawn
    expect(shoreNow([], 0, 32).ends.every((v) => v > 1e5)).toBe(true);
    expect(SHORE_GLSL).toContain('seaSide *= smoothstep(0.0, ' + SHORE.endM.toFixed(4) + ', endAt / uShoreAt.z);');
    expect(readFileSync('src/world/pipeline.ts', 'utf8')).toContain('bgMat.uniforms.uShoreEnds = { value: shoreOwn.ends };');
  });

  it('keeps the wash and half the running lines under reduced motion', () => {
    shoreStands(coast(60), 0);
    expect(shoreNow(slab(), 0, 32, true).by).toEqual([1, 0, SHORE.reduced]);
    expect(SHORE.reduced).toBe(0.5);
    expect(SHORE_GLSL).toContain('uShoreBy.z * line');
  });

  it('draws the wash as a web of foam, not a band of one tone: holed over its whole width, least at the wall', () => {
    expect(SHORE_GLSL).toContain('float shoreFine = 1.0 - textureLod(uNoise, vec3(shoreP / ' + (SHORE.patchM * SHORE.lace.patch).toFixed(4) + ', 0.13 + uShoreBy.w), 0.0).g;');
    expect(SHORE_GLSL).toContain('wash *= smoothstep(' + SHORE.lace.edge[0].toFixed(4) + ', ' + SHORE.lace.edge[1].toFixed(4) + ', shoreFine + ' + SHORE.lace.wall.toFixed(4) + ' * (1.0 - clamp(off / ');
    expect(SHORE.lace.edge[0]).toBeLessThan(SHORE.lace.edge[1]);
    // The web's level runs 0 to 1 and the wall adds SHORE.lace.wall to it: holes are left at the wall too (the cut lies above what the wall adds), and the outer edge is holed more.
    expect(SHORE.lace.wall).toBeGreaterThan(0);
    expect(SHORE.lace.wall).toBeLessThan(SHORE.lace.edge[0]);
    // Thin web lets the sea through; only its thick parts are whole foam.
    expect(SHORE.lace.thin).toBeGreaterThan(0);
    expect(SHORE.lace.thin).toBeLessThan(1);
    expect(SHORE_GLSL).toContain('wash *= mix(' + SHORE.lace.thin.toFixed(4) + ', 1.0, smoothstep(' + SHORE.lace.edge[1].toFixed(4) + ', ' + (SHORE.lace.edge[1] + SHORE.lace.thickBy).toFixed(4) + ', shoreFine + ');
  });

  it('churns the web in place by whole turns a loop, so the loop closes, and holds it still under reduced motion', () => {
    expect(Number.isInteger(SHORE.lace.turns)).toBe(true);
    expect(SHORE.lace.turns).toBeGreaterThanOrEqual(1);
    shoreStands(coast(60), 0);
    expect(shoreNow(slab(), 0, 32).churn).toBe(0);
    expect(shoreNow(slab(), 0.25, 32).churn).toBeCloseTo(0.25 * SHORE.lace.turns, 9);
    expect(shoreNow(slab(), 1, 32).churn % 1).toBe(0); // a whole turn on: the noise tiles, the same web as at the loop's start
    expect(shoreNow(slab(), 0.25, 32, true).churn).toBe(0);
    expect(shoreNow(slab(), 0.7, 32, true).churn).toBe(0);
    shoreNone();
    expect(shoreNow(slab(), 0.25, 32).churn).toBe(0);
    expect(readFileSync('src/world/water/shore.ts', 'utf8')).toContain('uniform vec4 uShoreBy;');
    expect(readFileSync('src/world/shared/noise.ts', 'utf8')).toContain('tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping;');
  });

  it('closes its loop: the lines make a whole number of turns', () => {
    expect(Number.isInteger(shoreTurns(32))).toBe(true);
    expect(shoreTurns(0.1)).toBe(1);
    shoreStands(coast(60), 0);
    expect(shoreNow(slab(), 0, 32).at[3]).toBeCloseTo(shoreNow(slab(), 1, 32).at[3], 9);
  });

  it('is read by the sea\'s text only where a coast is given, and is handed by the land and written by the pipeline', () => {
    expect(SHORE_GLSL).toContain('if(uShoreBy.x + uShoreBy.y > 0.0){');
    expect(SHORE_GLSL.includes(String.fromCharCode(96))).toBe(false);
    const sea = readFileSync('src/world/water/shaders.ts', 'utf8');
    expect(sea).toContain('${SHORE_UNIFORMS_GLSL}');
    expect(sea.indexOf('${SHORE_GLSL}')).toBeGreaterThan(sea.indexOf('${STORM_COLOUR_GLSL}'));
    const land = readFileSync('src/world/land/storm.ts', 'utf8');
    expect(land).toContain('shoreStands(body.piece.shoreLines, body.box.turnDeg, gone !== null);');
    expect(land).toContain('shoreComes(share);');
    expect(readFileSync('src/world/pipeline.ts', 'utf8')).toContain('shoreOwn.set(frame.objects, envU.uLoop.value, loopSec, frame.reducedMotion === true);');
  });
});
