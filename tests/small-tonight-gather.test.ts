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
import { createDomeWeatherDrawer, fallTravel, gatherTimes } from '../src/world/small';
import { lumpLight } from '../src/world/small';
import { NIGHT_LINE, TONIGHT_GATHER, TONIGHT_HOURS_PART, TONIGHT_HOURS_SHARE } from '../src/world/small/settings';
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
  it('its light is the ring\'s own forming from the horizon up, and lifted by night in whole steps', () => {
    expect(gatherTimes(7.5)).toBe(1);
    expect(gatherTimes(0)).toBe(1);
    expect(gatherTimes(undefined)).toBe(1);
    expect(gatherTimes(NIGHT_LINE.fullDeg)).toBe(TONIGHT_GATHER.night.times);
    expect(gatherTimes(NIGHT_LINE.fullDeg * 3)).toBe(TONIGHT_GATHER.night.times);
    const half = gatherTimes(NIGHT_LINE.fullDeg / 2);
    expect(half).toBeGreaterThan(1); expect(half).toBeLessThan(TONIGHT_GATHER.night.times);
    expect(Number.isInteger(Math.round(((half - 1) / (TONIGHT_GATHER.night.times - 1)) * TONIGHT_GATHER.night.steps * 1e6) / 1e6)).toBe(true);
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

});
