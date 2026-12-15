// LAB (the lead's D1871 of Dec 14, 2026; lands nowhere): AN HOUR OF TONIGHT THAT STILL STANDS AS THE RING'S HOUR IS DRAWN AS THE RING DRAWS IT.
// In Now into Tonight the stage's lab cell hands three ring hours to Tonight's part at frame 1 (src/motion/travellers.ts, CARRIED_BY_VALUE). The two
// drawers did not draw the same hour alike (place, width in px, the sun's rays and the joined form, the events' rate and the hover), so that frame was a
// one frame change. With `values.ring` at 1 Tonight's drawer hands the card the ring's own draws: the same place, mesh and lights. With none it draws as before.
// The numbers are read from the settings and the staged frames, never typed.
import { Vector2, type BufferGeometry, type Matrix4, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { KIND_VALUE, SHOWCASE_KIND } from '../src/scenes/settings';
import { cameraOf, type PartDrawer, type PartPass } from '../src/world';
import { GLASS_OVER_PASS, publishGlass } from '../src/world/glass/dress';
import { createDomeWeatherDrawer, createHourRingDrawer } from '../src/world/small';
import { RING_HAND, RING_PART_NAME, TONIGHT_HOURS_PART, TONIGHT_HOURS_SHARE } from '../src/world/small/settings';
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
function staged(layout: Layout, tier: Level, codes: readonly string[]): WorldFrame {
  const size = config.sizes[layout];
  const values = { get: (name: string) => { const hour = /^hour\[(\d+)\]\.icon$/.exec(name); return hour ? { raw: codes[Number(hour[1]) % codes.length]! } : name === KIND_VALUE ? { raw: SHOWCASE_KIND } : undefined; }, count: () => 0, ids: () => [] };
  return stageFrame({ address: parseAddress('/', config), format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier, capture: tier === 'final', diagnostic: null }, motionBars: 0.37, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: values as never, config });
}
function drawn(drawer: PartDrawer, at: ReturnType<typeof card>, frame: WorldFrame, objects: WorldObject[]): void {
  for (const name of PASSES) if (drawer.passes?.includes(name)) { at.name(name); drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: { sunDirection: [0.6, 0.2, -0.77], sunAltitudeDeg: 7.5 }, near: null }, frame, objects, camera: cameraOf(frame) } as unknown as PartPass); }
}
/** The ring's hour as the stage's travel hands it to Tonight's part: Tonight's values, its box the ring's over Tonight's share (CARRIED_BY_VALUE, `spanOne`), and how much of the ring's hour it still is. */
const handed = (hour: WorldObject, ring: number | null): WorldObject => ({ ...hour, part: TONIGHT_HOURS_PART, box: hour.box.map((side) => side / TONIGHT_HOURS_SHARE) as unknown as WorldObject['box'], values: { index: 1, of: 6, phase: 1 / 6, k: hour.values.k as number, code: hour.values.code as string, ...(ring === null ? {} : { ring }) } });
const DAY = ['I01', 'I03', 'I06', 'I07', 'I09', 'I12', 'I17', 'clear-night', 'I25', 'I02', 'I27', 'I14'];

describe('LAB D1871: an hour of Tonight that still stands as the ring\'s hour', () => {
  for (const layout of ['iphone', 'ipad'] as const) for (const tier of ['final', 'high', 'medium', 'low'] as const) it(`${layout} at ${tier}: with the whole share every draw is one of the ring's own draws, with none it is not`, () => {
    const frame = staged(layout, tier, DAY), hours = frame.objects.filter((object) => object.part === RING_PART_NAME && typeof object.values.hour === 'number');
    expect(hours.length).toBeGreaterThan(2);
    const ringCard = card(), ring = createHourRingDrawer({ renderer: ringCard.renderer, config, seed: 1 });
    drawn(ring, ringCard, frame, frame.objects.filter((object) => object.part === RING_PART_NAME));
    const own = new Set(ringCard.draws);
    let asMain = 0;
    for (const hour of hours) {
      const mine = card(), tonight = createDomeWeatherDrawer({ renderer: mine.renderer, config, seed: 1 }, TONIGHT_HOURS_PART, true, TONIGHT_HOURS_SHARE);
      drawn(tonight, mine, frame, [handed(hour, 1)]);
      expect(mine.draws.length, String(hour.values.code)).toBeGreaterThan(0);
      expect(mine.draws.filter((draw) => !own.has(draw)).length, `${String(hour.values.code)} hour ${String(hour.values.hour)}`).toBe(0);
      tonight.dispose();
      const bare = card(), before = createDomeWeatherDrawer({ renderer: bare.renderer, config, seed: 1 }, TONIGHT_HOURS_PART, true, TONIGHT_HOURS_SHARE);
      drawn(before, bare, frame, [handed(hour, null)]);
      asMain += bare.draws.filter((draw) => !own.has(draw)).length;
      // A share of nothing is no share: the same draws as with none handed. The card reads the dress's numbers (a draw with none read would prove nothing).
      const zero = card(), ended = createDomeWeatherDrawer({ renderer: zero.renderer, config, seed: 1 }, TONIGHT_HOURS_PART, true, TONIGHT_HOURS_SHARE);
      drawn(ended, zero, frame, [handed(hour, 0)]);
      expect(zero.draws, `${String(hour.values.code)} at no share`).toEqual(bare.draws);
      expect((JSON.parse(bare.draws[0]!) as [string, number[], number, unknown[]])[3].length).toBeGreaterThan(8);
      ended.dispose();
      // Under the share at which the hour changes hands (settings: RING_HAND.changeAt) it is in Tonight's passes, the mirror among them; at it and over, in the ring's alone.
      const under = card(), late = createDomeWeatherDrawer({ renderer: under.renderer, config, seed: 1 }, TONIGHT_HOURS_PART, true, TONIGHT_HOURS_SHARE);
      drawn(late, under, frame, [handed(hour, RING_HAND.changeAt - 0.01)]);
      expect(new Set(under.draws.map((draw) => (JSON.parse(draw) as [string])[0])), 'passes under the change').toEqual(new Set(bare.draws.map((draw) => (JSON.parse(draw) as [string])[0])));
      expect(new Set(mine.draws.map((draw) => (JSON.parse(draw) as [string])[0])).has('mirror'), 'no mirror as the ring\'s hour').toBe(false);
      late.dispose();
      before.dispose();
    }
    expect(asMain, 'the two drawers differ where no share is handed').toBeGreaterThan(0);
    ring.dispose();
  });
});
