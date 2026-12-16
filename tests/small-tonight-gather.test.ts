// LAB (the lead's order of Dec 14, 2026, 6:11 PM MT, key d14-small-dusk-dress-s29; lands nowhere): THE GATHERING HOUR OF TONIGHT.
// In Now into Tonight the stage hands the first hour (the one the showcase becomes) arrival way 'cloud': vapour 0 to 1 with glass 0, then its glass clearing.
// It wore the stepped clouded dress, lit by light() alone, and stood navy on navy at dusk. Now it is drawn by the glass's own forming, unstepped, as the ring's
// hours are in a move; its falling things take the forming plain; by night its vapour's light is lifted. Any other way is drawn as before.
// The numbers are read from the settings and the staged frames, never typed.
// SINCE D1884 AND D1885 (LAB; Dec 14, 2026): its vapour is lit by the large body's own numbers (lumpLight), with no lift by night, and its falling things take the cloud's own cover and share.
import { Vector2, type BufferGeometry, type Matrix4, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { KIND_VALUE, SHOWCASE_KIND } from '../src/scenes/settings';
import { VAPOUR, kindSet } from '../src/world/vapour/settings';
import { cameraOf, type PartDrawer, type PartPass } from '../src/world';
import { GLASS_OVER_PASS, publishGlass } from '../src/world/glass/dress';
import { createDomeWeatherDrawer, fallTravel, piecesOf, sinceOf } from '../src/world/small';
import { lumpLight } from '../src/world/small';
import { dropSince, lanePeriods, tearAt } from '../src/world/small/motion';
import { dropAt } from '../src/world/family/motion';
import { DROPS } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { TEAR, TONIGHT_GATHER, TONIGHT_HOURS_PART, TONIGHT_HOURS_SHARE, UNDER } from '../src/world/small/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
type Layout = 'ipad' | 'iphone';
type Level = 'final' | 'high' | 'medium' | 'low';
const PASSES = ['mirror', 'glass-back', 'glass', GLASS_OVER_PASS] as const;
const flat = (value: unknown): unknown => (typeof value === 'number' ? Math.round(value * 1e9) / 1e9 : Array.isArray(value) ? value.map(flat) : value && typeof value === 'object' && typeof (value as { toArray?: unknown }).toArray === 'function' ? (value as { toArray(): number[] }).toArray().map(flat) : typeof value === 'boolean' || typeof value === 'string' ? value : null);
/** A card that draws nothing and writes down each draw: the pass, where the mesh stands, its triangles, and every number its dress is told. */
function card() {
  const draws: string[] = []; let pass = '';
  const renderer = { autoClear: true, render(scene: { children: { geometry: BufferGeometry; matrix: Matrix4; material: { uniforms?: Record<string, { value: unknown }> } }[] }) {
    const mesh = scene.children[0]!, geometry = mesh.geometry, uniforms = mesh.material.uniforms ?? {};
    draws.push(JSON.stringify([pass, flat(mesh.matrix.elements), (geometry.index ? geometry.index.count : geometry.getAttribute('position').count) / 3, Object.keys(uniforms).sort().map((name) => [name, flat(uniforms[name]!.value)])]));
  } };
  publishGlass(renderer as unknown as WebGLRenderer, { uRT: { value: new Vector2(800, 600) } });
  return { renderer: renderer as unknown as WebGLRenderer, draws, name: (now: string) => { pass = now; } };
}
function stagedTonight(layout: Layout, tier: Level, codes: readonly string[]): WorldFrame {
  const size = config.sizes[layout];
  const values = { get: (name: string) => { const hour = /^hour\[(\d+)\]\.icon$/.exec(name); return hour ? { raw: codes[Number(hour[1]) % codes.length]! } : name === KIND_VALUE ? { raw: SHOWCASE_KIND } : undefined; }, count: () => 0, ids: () => [] };
  return stageFrame({ address: parseAddress('/tonight', config), format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier, capture: tier === 'final', diagnostic: null }, motionBars: 0.37, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: values as never, config });
}
function drawn(drawer: PartDrawer, at: ReturnType<typeof card>, frame: WorldFrame, objects: WorldObject[]): void {
  for (const name of PASSES) if (drawer.passes?.includes(name)) { at.name(name); drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: { sunDirection: [0.6, 0.2, -0.77], sunAltitudeDeg: 7.5 }, near: null }, frame, objects, camera: cameraOf(frame) } as unknown as PartPass); }
}

const tonightOf = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === TONIGHT_HOURS_PART);
const arriving = (hour: WorldObject, way: 'cloud' | 'form', vapour: number, glass: number): WorldObject => ({ ...hour, arrival: { way, share: 0.5, vapour, glass, opacity: 1, weatherBorn: true } });
const drawsOf = (frame: WorldFrame, objects: WorldObject[]): string[] => {
  const at = card(), drawer = createDomeWeatherDrawer({ renderer: at.renderer, config, seed: 1 }, TONIGHT_HOURS_PART, true, TONIGHT_HOURS_SHARE);
  drawn(drawer, at, frame, objects); drawer.dispose();
  return at.draws;
};
const CODES = ['I12', 'I03', 'clear-night', 'I01'];

describe('LAB: an hour of Tonight that gathers under vapour', () => {
  for (const layout of ['iphone', 'ipad'] as const) it(`${layout}: it stands for as long as any vapour does, and by the stage's numbers as they are`, () => {
    const frame = stagedTonight(layout, 'final', CODES), hours = tonightOf(frame);
    expect(hours.length).toBeGreaterThan(2);
    expect(TONIGHT_GATHER.ways).toContain('cloud');
    for (const hour of hours.slice(0, CODES.length)) {
      const code = String(hour.values.code);
      // Under a sixteenth of the vapour the stepped dress drew nothing (no eighth of it stands); the gathering hour is drawn.
      expect(drawsOf(frame, [arriving(hour, 'form', 0.03, 0)]).length, `${code} forming, stepped`).toBe(0);
      expect(drawsOf(frame, [arriving(hour, 'cloud', 0.03, 0)]).length, `${code} gathering`).toBeGreaterThan(0);
      expect(drawsOf(frame, [arriving(hour, 'cloud', 0, 0)]).length, `${code} with no vapour`).toBe(0);
      // Two shares inside one eighth: one picture by the stepped dress, two by the gathering hour's.
      expect(drawsOf(frame, [arriving(hour, 'form', 0.5, 0)]), `${code} forming, stepped`).toEqual(drawsOf(frame, [arriving(hour, 'form', 0.53, 0)]));
      expect(drawsOf(frame, [arriving(hour, 'cloud', 0.5, 0)]), `${code} gathering`).not.toEqual(drawsOf(frame, [arriving(hour, 'cloud', 0.53, 0)]));
      expect(drawsOf(frame, [arriving(hour, 'cloud', 1, 0.5)]), `${code} clearing`).not.toEqual(drawsOf(frame, [arriving(hour, 'cloud', 1, 0.53)]));
      // Whole, it is the hour at rest: a clouding arrival with nothing left of it draws what no arrival draws.
      expect(drawsOf(frame, [arriving(hour, 'cloud', 1, 1)]), `${code} whole`).toEqual(drawsOf(frame, [hour]));
    }
  });
  it('its vapour is lit by the large body\'s own numbers on light() (D1884), the phase by the march\'s rule in whole steps', () => {
    const row = kindSet('rainbow'), plain = lumpLight('rainbow'), sky = row.skyGain * VAPOUR.skyBody * row.bright;
    expect(plain.fill).toEqual([row.zenithShare * sky, row.horizonShare * sky, row.seaShare * sky]);
    expect(plain.sun).toBeCloseTo((row.sunGain + row.sunFloor) * row.bright, 9);
    const eye = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; // an eye that looks down -z
    const toward = lumpLight('rainbow', [0, 0, -1], eye), away = lumpLight('rainbow', [0, 0, 1], eye);
    const steps = TONIGHT_GATHER.night.steps;
    expect(toward.sun).toBeCloseTo(((row.sunGain * Math.round(VAPOUR.phaseTop * steps)) / steps + row.sunFloor) * row.bright, 9); // the sun before the eye: the forward lobe's top, to the nearest step
    expect(away.sun).toBeLessThan(toward.sun); expect(away.sun).toBeGreaterThan(0);
    expect(Number.isInteger(Math.round(((away.sun / row.bright - row.sunFloor) / row.sunGain) * TONIGHT_GATHER.night.steps * 1e6) / 1e6)).toBe(true);
    expect(lumpLight('cloudy').fill).not.toEqual(plain.fill); // a kind's own row
  });

  it('its light is one law of level by the sky\'s light with two named ends, and the world seat\'s two terms, each a share (D1895, D1898, D1906 (2), D1943 (3))', () => {
    const L = TONIGHT_GATHER.light;
    for (const share of [L.dark, L.bright, L.sunFloor, L.shade]) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    expect(L.bright).toBeLessThan(L.dark); // less of the light under a bright sky
    expect(L.from).toBeGreaterThan(0); expect(L.from).toBeLessThan(L.to); // the zenith's mean, in the light's own units
    expect(Object.keys(L).sort()).toEqual(['bright', 'dark', 'from', 'shade', 'sunFloor', 'to']); // one law: no row by kind, no level of its own
  });

  it('its falling things leave the cloud\'s base one after another, grow from the named least to whole as they travel, and are in place and whole, to the bit, as the vapour comes whole (D1894, D1943 (1))', () => {
    const F = TONIGHT_GATHER.falls, seat = (n: number) => ({ x: n * 0.1, y: -0.2 - n * 0.05, z: 0, turn: 0, size: 1 }), seats = [seat(0), seat(1), seat(2), null], from = 0.3;
    expect(F.from).toBeGreaterThan(0); expect(F.over).toBeGreaterThan(0); expect(F.from + F.over).toBeLessThanOrEqual(1);
    expect(fallTravel(seats, from, 1)).toEqual(seats); // whole: the poses handed in
    expect(fallTravel(seats, from, F.from)).toEqual([null, null, null, null]); // none before the first leaves
    expect(fallTravel(seats, from, 0)).toEqual([null, null, null, null]);
    expect(F.least).toBeGreaterThanOrEqual(0); expect(F.least).toBeLessThan(1);
    let before = [from, from, from], grown: number[] = [F.least, F.least, F.least], left = [false, false, false];
    for (let step = 0; step <= 100; step++) {
      const now = fallTravel(seats, from, step / 100);
      expect(now[3]).toBeNull();
      for (let n = 0; n < 3; n++) {
        const pose = now[n];
        if (!pose) { expect(left[n]).toBe(false); continue; } // once it has left it never goes back
        left[n] = true;
        expect(pose.x).toBe(seats[n]!.x); expect(pose.size).toBeGreaterThanOrEqual(grown[n]! - 1e-12); expect(pose.size).toBeLessThanOrEqual(1); grown[n] = pose.size; // it only grows, from `least` to its whole size (vapour, while the glass share is 0)
        expect(pose.y).toBeLessThanOrEqual(before[n]! + 1e-12); expect(pose.y).toBeGreaterThanOrEqual(seats[n]!.y - 1e-12); // it only falls, from the cloud to its place
        before[n] = pose.y;
      }
      if (now[1]) expect(now[0]).not.toBeNull(); if (now[2]) expect(now[1]).not.toBeNull(); // in order
    }
    expect(left).toEqual([true, true, true]);
    const one = fallTravel([seat(0)], from, F.from + F.over / 2)[0]!;
    expect(one.y).toBeCloseTo(from + (seat(0).y - from) / 2, 12); // one thing (a bolt): half way at the middle of its travel
    expect(one.size).toBeCloseTo(F.least + (1 - F.least) / 2, 12); // and half grown there
  });

  it('LAB, look-only (D1995 (1)): its drops wait whole until its glass begins to clear, the first lets go first, and after the named beats the lanes are the loop\'s own to the bit (MOTION 9.1)', () => {
    const over = TEAR.born.over, beats = MOTION.loopBars * MOTION.beatsPerBar, lanes = [0, 1, 2];
    expect(over).toBeGreaterThan(0);
    for (let k = 0; k < 40; k++) {
      const loop = k / 40 + 0.0123;
      for (const lane of lanes) {
        // Before the glass clears, and on the frame it begins: whole, and the same whatever the loop says.
        for (const since of [-3, -0.01, 0]) { const at = tearAt(lane, loop, false, TEAR, since); expect(at.size).toBe(1); expect(at).toEqual(tearAt(lane, 0.777, false, TEAR, since)); }
        // From the named beats on: the loop's own, to the bit; unset: the loop's own.
        for (const since of [over, over + 0.5, 40]) expect(tearAt(lane, loop, false, TEAR, since)).toEqual(tearAt(lane, loop, false, TEAR));
        expect(tearAt(lane, loop, false, TEAR, undefined)).toEqual(tearAt(lane, loop));
        // No jump where the lanes' clock meets the loop's.
        const near = tearAt(lane, loop, false, TEAR, over - 1e-9), own = tearAt(lane, loop, false, TEAR);
        expect(near.fall).toBeCloseTo(own.fall, 5); expect(near.size).toBeCloseTo(own.size, 5);
      }
      // Along the hour's own clock: no drop is ever smaller than whole before its own turn, and the first lets go before the second, the second before the third.
      const left = [Infinity, Infinity, Infinity], rest = lanes.map((lane) => tearAt(lane, loop, false, TEAR, 0).fall);
      for (let step = 0; step <= 400; step++) {
        const since = (over * step) / 400, now = lanes.map((lane) => tearAt(lane, loop + since / beats, false, TEAR, since));
        lanes.forEach((lane) => { if (left[lane] === Infinity && (now[lane]!.fall > rest[lane]! + 1e-9 || now[lane]!.size < 1)) left[lane] = since; if (left[lane] === Infinity) expect(now[lane]!.size).toBe(1); });
      }
      expect(left[0]).toBeLessThanOrEqual(left[1]!); expect(left[1]).toBeLessThanOrEqual(left[2]!);
    }
  });

  it('LAB, look-only (D2027 (3)): at the medium scale the drops hang whole until the hour\'s glass begins to clear, let go in the lanes\' order, their clock never runs back or stops, and after the named beats it is the loop\'s own to the bit', () => {
    const over = TEAR.born.over, beats = MOTION.loopBars * MOTION.beatsPerBar, lanes = [0, 1, 2], own = (lane: number, loop: number, reduced = false) => dropAt(lane, loop * (lanePeriods(reduced) / DROPS.cycles));
    for (let k = 0; k < 40; k++) {
      const loop = k / 40 + 0.0123;
      for (const lane of lanes) {
        for (const since of [-3, -0.01, 0]) expect(dropSince(lane, loop, false, since)).toEqual({ fall: 0, size: 1 });
        for (const reduced of [false, true]) {
          for (const since of [over, over + 0.5, 40]) expect(dropSince(lane, loop, reduced, since)).toEqual(own(lane, loop, reduced));
          expect(dropSince(lane, loop, reduced)).toEqual(own(lane, loop, reduced));
          const near = dropSince(lane, loop + (over - 1e-9) / beats, reduced, over - 1e-9), there = own(lane, loop + over / beats, reduced);
          expect(near.fall).toBeCloseTo(there.fall, 5); expect(near.size).toBeCloseTo(there.size, 5);
        }
      }
      // Along the hour's own clock: whole until its own turn, the lanes in their order, and no drop is ever seen to go back (a fall never shrinks but at the cycle's turn, a whole drop never swells again before it has fallen).
      // How far round its cycle a drop is seen to be: swelling, whole under the cloud, falling, sinking; it never goes back but at the cycle's turn.
      const round = (at: { fall: number; size: number }): number => (at.fall >= 1 ? 3 + (1 - at.size) : at.fall > 0 ? 2 + at.fall : at.size < 1 ? at.size : 1);
      const left = [Infinity, Infinity, Infinity], was = [1, 1, 1];
      for (let step = 0; step <= 800; step++) {
        const since = (over * step) / 800, now = lanes.map((lane) => dropSince(lane, loop + since / beats, false, since));
        lanes.forEach((lane) => {
          const at = now[lane]!, seen = round(at);
          if (left[lane] === Infinity && seen !== 1) left[lane] = since;
          if (seen < was[lane]! - 1e-9) expect(was[lane]! - seen).toBeGreaterThan(2); // the turn alone: from the sinking to the next swelling
          was[lane] = seen;
        });
      }
      expect(left[0]).toBeLessThanOrEqual(left[1]!); expect(left[1]).toBeLessThanOrEqual(left[2]!);
    }
  });

  it('LAB, look-only (D1995 (2)): the pieces that wait for the cloud (`falls.grows`) are not falling things, come by the falls\' own shares and grow at their own place', () => {
    const F = TONIGHT_GATHER.falls, pose = { x: 0.21, y: 0.17, z: 0.02, turn: 0.3, size: 0.8 }, grown = (share: number) => fallTravel([pose], pose.y, share)[0] ?? null;
    expect(F.grows).toContain('sun');
    for (const key of F.grows) expect(F.keys).not.toContain(key);
    expect(grown(0)).toBeNull(); expect(grown(F.from)).toBeNull(); // not before the falls' own first
    expect(grown(1)).toEqual(pose); // whole: the pose handed in
    let size = 0;
    for (let step = 0; step <= 100; step++) {
      const now = grown(step / 100);
      if (!now) { expect(size).toBe(0); continue; }
      expect(now.x).toBe(pose.x); expect(now.y).toBeCloseTo(pose.y, 12); expect(now.z).toBe(pose.z); expect(now.turn).toBe(pose.turn); // at its own place
      expect(now.size).toBeGreaterThanOrEqual(size - 1e-12); expect(now.size).toBeLessThanOrEqual(pose.size + 1e-12); size = now.size; // it only grows, to its own size
    }
    expect(size).toBeCloseTo(pose.size, 12);
  });

  it('LAB, look-only (D2058 (1)): the hour\'s clock is the stage\'s while it is named; after it the bar it began at is kept until the named beats have gone, then forgotten; an hour never named has none', () => {
    const over = TEAR.born.over, perBar = MOTION.beatsPerBar, named = (id: string, clearBeats: number) => ({ id, arrival: { way: 'cloud' as const, share: 0.5, vapour: 1, glass: 0.5, opacity: 1, weatherBorn: true, clearBeats } }), bare = (id: string) => ({ id });
    // Never named: no clock, whatever the bar.
    for (const bars of [0, 3.5, 7.9]) expect(sinceOf(bare('kept.none'), bars)).toBeUndefined();
    // Named: the stage's own figure to the bit, before the glass begins (under 0) and after.
    for (const beats of [-0.164, 0, 0.302]) expect(sinceOf(named('kept.a', beats), 3.4 + beats / perBar)).toBe(beats);
    // No longer named: the beats run on from the bar it began at, one beat a beat.
    const began = 3.4, last = 0.302;
    expect(sinceOf(named('kept.a', last), began + last / perBar)).toBe(last);
    for (const beats of [0.336, 0.5, 1, over - 0.01]) expect(sinceOf(bare('kept.a'), began + beats / perBar)).toBeCloseTo(beats, 9);
    // Another hour keeps its own bar.
    expect(sinceOf(named('kept.b', 0.1), 5 + 0.1 / perBar)).toBe(0.1);
    expect(sinceOf(bare('kept.b'), 5 + 0.6 / perBar)).toBeCloseTo(0.6, 9);
    expect(sinceOf(bare('kept.a'), began + 1.2 / perBar)).toBeCloseTo(1.2, 9);
    // The named beats gone: none, and forgotten (an earlier bar asked after it has none either).
    expect(sinceOf(bare('kept.a'), began + over / perBar + 1e-6)).toBeUndefined();
    expect(sinceOf(bare('kept.a'), began + 1 / perBar)).toBeUndefined();
    // The clock run back before the bar it began at: none, and forgotten.
    expect(sinceOf(bare('kept.b'), 4.9)).toBeUndefined();
    expect(sinceOf(bare('kept.b'), 5 + 0.6 / perBar)).toBeUndefined();
  });

  it('LAB, look-only (D2058 (1)): the showers hour\'s own drops (settings: UNDER) are on the hour\'s clock: they stand as the cut has them until its glass begins to clear, and after the named beats, or with no clock, they are the loop\'s to the bit; a row with a beat of its own stays the loop\'s', () => {
    const over = TEAR.born.over, px = 60, span = 1;
    const lanesOf = (code: string, scale: 'small' | 'medium') => { const piece = piecesOf(code, span, scale, px, 'ring')!.find((one) => one.key === 'under')!; return (loop: number, since?: number) => piece.lanes!({ loop, px, windMph: null, ...(since === undefined ? {} : { since }) }); };
    for (const scale of ['small', 'medium'] as const) {
      const lanes = lanesOf('I14', scale), at = UNDER.I14.at;
      let moved = 0;
      for (let k = 0; k < 40; k++) {
        const loop = k / 40 + 0.0123, own = lanes(loop);
        // Before the glass clears and on the frame it begins: every drop whole where the cut has it, whatever the loop says.
        for (const since of [-3, -0.01, 0]) {
          const now = lanes(loop, since);
          expect(now).toEqual(lanes(0.777, since));
          now.forEach((pose, n) => { expect(pose).not.toBeNull(); expect(pose!.y).toBeCloseTo(at[n]![1], 9); });
        }
        // From the named beats on, and with no clock: the loop's own, to the bit.
        for (const since of [over, over + 0.5, 40]) expect(lanes(loop, since)).toEqual(own);
        // No jump where the hour's clock meets the loop's.
        lanes(loop, over - 1e-9).forEach((pose, n) => { expect(pose === null).toBe(own[n] === null); if (pose && own[n]) { expect(pose.y).toBeCloseTo(own[n]!.y, 5); expect(pose.size).toBeCloseTo(own[n]!.size, 5); } });
        // The clock reaches these lanes: just after the glass begins they still stand, where the loop alone has them elsewhere.
        if (own.some((pose, n) => pose === null || Math.abs(pose.y - at[n]![1]) > 1e-3)) moved += 1;
      }
      expect(moved).toBeGreaterThan(0);
    }
    // A row with a beat of its own is left on the loop.
    const beaten = (Object.entries(UNDER) as [string, { drop?: { beat?: number } }][]).filter(([, row]) => row.drop?.beat !== undefined).map(([code]) => code);
    for (const code of beaten) { const lanes = lanesOf(code, 'small'); for (const loop of [0.11, 0.52]) for (const since of [-1, 0, 0.4, over]) expect(lanes(loop, since)).toEqual(lanes(loop)); }
  });

});
