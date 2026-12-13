// THE FEET'S RINGS COME WITH EACH PILLAR'S RISE (the lead's order D1008 of Dec 13, 2026; kit/spec/MOTION.md 9.4, Now to This
// week: "their pillars rise out of the sea beneath them as rigid wholes"; 7.4: small rings at each pillar's foot). The feet's
// read took every pillar the moment the mover staged it, so all seven feet rang and stood in their dark in one frame, round
// pillars still wholly under the sea. Now a foot of a part that rises (FEET.rises) carries the share of its height that
// stands over the water (`up`): none, no stamp; else its dark is that deep and its packets reach that share of their way.
// Walked through the real stage and mover, as tests/stage-crowns.test.ts walks them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import showcase from '../config/showcase.json';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { feetOf, footSpentS, footSquare, footStamps, footStampsMost, riseSquare, type Foot } from '../src/world/water/feet';
import { MOTION } from '../src/world/shared/motion';
import { RING_STRIDE } from '../src/world/water/rings';
import { FEET, RINGS } from '../src/world/water/settings';

const config = loadConfig();
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const START_BARS = 3, FRAMES_A_BEAT = 30, FRAMES = motion.MOVES['screen-to-screen'].lengthBeats * FRAMES_A_BEAT;
const loopS = MOTION.loopBars * MOTION.beatsPerBar * showcase.motion.liveBeatSeconds;
const address = (path: string): Address => parseAddress(`${path}?mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
const staged = (state: motion.Shown, motionBars: number) => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const objectsAt = (from: string, to: string, layout: Layout, frame: number): WorldObject[] => {
  const bars = START_BARS + motion.barsOfBeats(frame / FRAMES_A_BEAT);
  return motion.moverStaged(motion.moverOfMove(shown(from, layout), shown(to, layout), START_BARS), bars, (state) => staged(state, bars)).objects;
};
const RAIN_HALF_M = 0.15; // half the width of Now's rain box (0.30 m across, read off the stage's rain object)
const pillars = (objects: readonly WorldObject[]): WorldObject[] => objects.filter((one) => one.part === 'pillars');
const topShare = (one: WorldObject): number => (one.at.position[1] + (one.box[1] * one.at.scale[1]) / 2) / (one.box[1] * one.at.scale[1]);
const stamps = (feet: readonly Foot[], loop: number, layout: Layout): number[][] => {
  const out = new Float32Array(footStampsMost() * RING_STRIDE), n = footStamps(feet, loop, loopS, MOTION.S, out, FEET.reachM[layout]);
  return Array.from({ length: n }, (_, i) => Array.from(out.slice(i * RING_STRIDE, (i + 1) * RING_STRIDE)));
};

describe('the feet\'s rings come with each pillar\'s rise', () => {
  it('names the pillars as the part that rises out of the sea, and gives every other foot the whole of itself', () => {
    expect(FEET.rises).toEqual(['pillars']);
    const at = (y: number) => ({ position: [0, y, 0] as const, scale: [1, 1, 1] as const });
    const up = (part: string, y: number, values = {}) => feetOf([{ part, at: at(y), box: [0.1, 0.4, 0.1] as const, values }])[0]!.up;
    expect(up('pillars', 0.2)).toBe(1); // at rest: its box's middle half its height over the water
    expect(up('pillars', 0)).toBeCloseTo(0.5, 12);
    expect(up('pillars', -0.2)).toBe(0); expect(up('pillars', -0.5)).toBe(0); // its top on the water, and under it
    expect(up('pillars', 0.9)).toBe(1);
    for (const part of ['instrument-ring', 'drop']) expect(up(part, -0.5)).toBeUndefined(); // nothing said: it stands whole
    expect(up('arch', -0.5, { index: 0, of: 5 })).toBeUndefined();
  });

  it('writes no stamp for a foot wholly under the sea, a shallower dark and nearer rings for one part out, and the same stamps as before for one that stands whole', () => {
    const whole: Foot = { x: 0.2, z: 0, r: 0.04 }, spent = footSpentS(whole.r, FEET.reachM.desktop);
    for (let k = 0; k < 48; k += 1) {
      const loop = k / 48, was = stamps([whole], loop, 'desktop');
      expect(stamps([{ ...whole, up: 1 }], loop, 'desktop')).toEqual(was);
      expect(stamps([{ ...whole, up: 0 }], loop, 'desktop')).toEqual([]);
      const half = stamps([{ ...whole, up: 0.5 }], loop, 'desktop');
      const dark = half.filter((s) => s[3] === 2), rings = half.filter((s) => s[3] === 1);
      expect(dark).toHaveLength(1);
      expect(dark[0]![2]).toBeCloseTo(FEET.lifeS + 0.5 * FEET.dark.fillS, 2); // the hollow's depth is 1 less its age over its fill time: half
      expect(rings.length).toBeLessThanOrEqual(was.filter((s) => s[3] === 1).length);
      // A packet's age is written from where its front stands on the rim; its own age is under half its way.
      const rimS = Math.max(whole.r - RINGS.frontStartM, 0) / RINGS.speedMS;
      for (const ring of rings) expect(ring[2]! - rimS).toBeLessThan(spent * 0.5 + 1e-6);
      for (const ring of rings) expect(was.some((s) => s[3] === 1 && Math.abs(s[2]! - ring[2]!) < 1e-6)).toBe(true); // every ring drawn is one of the whole foot's own
    }
    expect(FEET.dark.fillS).toBeGreaterThan(FEET.lifeS * 100); // so a foot that stands whole keeps its dark at its depth
  });

  it.each(LAYOUTS)('%s, Now to This week through the real stage and mover: no foot rings before its pillar\'s crown is over the water, and at rest every foot is whole', (layout) => {
    let firstStaged = -1, firstOver = -1, last = 0;
    for (let frame = 0; frame <= FRAMES; frame += 1) {
      const here = pillars(objectsAt('/now', '/week', layout, frame)), feet = feetOf(here);
      if (here.length === 0) continue;
      if (firstStaged < 0) firstStaged = frame;
      expect(feet).toHaveLength(here.length);
      const written = stamps(feet, (frame % 240) / 240, layout);
      here.forEach((one, i) => {
        const share = Math.min(Math.max(topShare(one), 0), 1);
        expect(feet[i]!.up).toBeCloseTo(share, 12);
        const own = written.filter((s) => s[0] === Math.fround(feet[i]!.x) && s[1] === Math.fround(feet[i]!.z));
        if (share <= 0) expect(own).toEqual([]);
        else expect(own.filter((s) => s[3] === 2)).toHaveLength(1);
      });
      const most = Math.max(...feet.map((f) => f.up ?? 1));
      if (firstOver < 0 && most > 0) firstOver = frame;
      expect(most).toBeGreaterThanOrEqual(last - 1e-9); // a pillar only comes up
      expect(most - last).toBeLessThan(0.06); // and by no step: the dark and the rings' reach grow with it, a frame at a time
      last = most;
    }
    expect(firstStaged).toBeGreaterThan(0);
    expect(firstOver).toBeGreaterThan(firstStaged); // the frames between: staged, under the sea, and no ring (it rang there before)
    const rest = feetOf(pillars(staged(shown('/week', layout), START_BARS).objects));
    expect(rest).toHaveLength(7);
    expect(rest.every((f) => f.up === 1)).toBe(true);
  });

  it('moves the rings\' square to a foot that rises far from the axis by its share out, the same with a rain and without, and by no step', () => {
    const reach = FEET.reachM.ipad, half = (side: number) => (side * FEET.squareEdge) / 2;
    const foot = (z: number, up: number): Foot => ({ x: 0.3, z, r: 0.05, up });
    for (const rain of [true, false]) {
      const [x0, z0, side0] = riseSquare([foot(2.2, 0)], reach, rain);
      expect([x0, z0]).toEqual([0, 0]); // under the sea: no claim, the square about the axis as the rain's stood
      expect(side0).toBeCloseTo(RINGS.squareM, 9);
      let last = [x0, z0, side0];
      for (let k = 1; k <= 200; k += 1) {
        const up = k / 200, now = riseSquare([foot(2.2, up)], reach, rain);
        for (let i = 0; i < 3; i += 1) expect(Math.abs(now[i] - last[i])).toBeLessThan(0.12); // a share of 0.005 out: no step in the middle or the side
        if (up >= FEET.opens) expect(Math.max(Math.abs(0.3 - now[0]), Math.abs(2.2 - now[1])) + reach).toBeLessThanOrEqual(half(now[2]) + 1e-9); // whole: its reach inside the soft edge
        last = now;
      }
    }
    expect(riseSquare([foot(2.2, 1)], reach, false)).toEqual(footSquare([foot(2.2, 1)], reach)); // whole and no rain: the feet's own square, as it stood
    expect(FEET.opens).toBeGreaterThan(0);
    expect(FEET.opens).toBeLessThan(0.5);
  });

  it.each(LAYOUTS)('holds every pillar\'s reach inside the rings\' square through the move, and the same square on the frame the rain leaves the list (%s)', (layout) => {
    const reach = FEET.reachM[layout], inside = (f: Foot, [x, z, side]: [number, number, number]) =>
      Math.max(Math.abs(f.x - x), Math.abs(f.z - z)) + reach <= (side * FEET.squareEdge) / 2 + 1e-9;
    let both = 0, last: [number, number, number] | null = null, leftAt = -1, rained = false;
    for (let frame = 0; frame <= FRAMES; frame += 1) {
      const objects = objectsAt('/', '/week', layout, frame), feet = feetOf(objects), rain = objects.some((one) => one.part === 'rain');
      if (!feet.some((f) => f.up !== undefined)) { last = null; rained = rain; continue; }
      const square = riseSquare(feet, reach, rain), risen = feet.filter((f) => f.up !== undefined && f.up >= FEET.opens);
      if (rain && risen.length > 0) both += 1;
      if (rain) expect(Math.max(Math.abs(square[0]), Math.abs(square[1])) + RAIN_HALF_M + RINGS.reachM[2]).toBeLessThanOrEqual((square[2] * FEET.squareEdge) / 2 + 1e-9); // the rain's own rings about the axis stay inside to their widest reach
      for (const f of risen) expect(inside(f, square)).toBe(true); // with the rain and without it: the rings never wait for the rain to leave
      if (last !== null) for (let i = 0; i < 3; i += 1) expect(Math.abs(square[i] - last[i])).toBeLessThan(0.4); // the square moves and opens over frames, not in one
      if (rained && !rain) { leftAt = frame; expect(riseSquare(feet, reach, true)).toEqual(square); } // the frame the rain leaves: the square does not know it
      last = square; rained = rain;
    }
    expect(leftAt).toBeGreaterThan(0); // Now's rain leaves the list inside the move
    expect(both).toBeGreaterThan(0); // and pillars stand out of the sea while it is still there: the frames this law is for
    const week = feetOf(staged(shown('/week', layout), START_BARS).objects);
    expect(riseSquare(week, reach, false)).toEqual(footSquare(week, reach)); // This Week at rest: the feet's own square, as it stood
    expect(feetOf(staged(shown('/', layout), START_BARS).objects).every((f) => f.up === undefined)).toBe(true); // Now at rest: no rising part, so the rain's square as it stood
  });

  it('keeps the rain\'s field and its far rings about the rain\'s own place while the rings\' square goes to the rising feet', () => {
    const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
    const field = read('../src/world/water/field.ts'), strays = read('../src/world/water/strays.ts'), pipeline = read('../src/world/pipeline.ts');
    expect(field).toContain('vec2 fq = p.xz - uRingAt.xy;');
    expect(strays).toContain('vec2 gq = p.xz - uRingAt.xy - uStrayRings[i].xy;');
    expect(field + strays).not.toContain('p.xz - uRingRect.xy'); // the square's middle is not the rain's place once a pillar rises
    expect(read('../src/world/water/shaders.ts')).toContain('uniform vec3 uRingRect, uRingAt;');
    expect(pipeline).toContain('bgMat.uniforms.uRingAt = { value: ringAt };');
    expect(pipeline).toContain('ringAt.copy(ringRect); if (rain) { ringRect.x += feetRings.square.x; ringRect.y += feetRings.square.y; }'); // ringAt is copied before the square's middle is added
  });
});
