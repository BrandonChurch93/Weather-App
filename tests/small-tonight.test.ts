// TONIGHT'S HOUR SCULPTURES (kit/spec/MOTION.md 7.3: "The hour sculptures, as icons at medium size"; kit/spec/SCREENS.md, screen 2;
// the lead's order of Dec 11, 2026, 12:49 PM MT: a part a visitor still sees as a flat box is built first). The part the `tonight`
// scene stages an hour by is drawn by this folder, as an hour of the ring: the icon of its code, on a card that only writes down
// what it is asked to draw. The part's name and the hours are read from the staged frame, never typed.
import { Vector2, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { cameraOf, type PartDrawer, type PartFactory, type PartPass } from '../src/world';
import { GLASS_OVER_PASS, publishGlass } from '../src/world/glass/dress';
import { draws, registerSmallParts } from '../src/world/small';
import { TONIGHT_HOURS_PART, TONIGHT_HOURS_SHARE } from '../src/world/small/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
type Layout = 'desktop' | 'ipad' | 'iphone';
/** The showcase night's kinds of hour, as the approved pictures 02 show them: rain, a cloud by the moon, the moon, stars, the sun. */
const NIGHT = ['I12', 'I09', 'I06', 'I07', 'I01'] as const;
function card() {
  let drawn = 0;
  const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { if (scene.children[0]) drawn += 1; }, getRenderTarget: () => null };
  publishGlass(renderer as unknown as WebGLRenderer, { uRT: { value: new Vector2(800, 600) } });
  return { renderer: renderer as unknown as WebGLRenderer, count: () => drawn };
}
function staged(layout: Layout): WorldFrame {
  const size = config.sizes[layout];
  const values = { get: (name: string) => { const hour = /^hour\[(\d+)\]\.icon$/.exec(name); return hour ? { raw: NIGHT[Number(hour[1]) % NIGHT.length]! } : undefined; }, count: () => 0, ids: () => [] };
  return stageFrame({ address: parseAddress('/tonight', config), format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: values as never, config } as never);
}
const hoursOf = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.id.startsWith('tonight.hour.'));
const DUSK = { sunDirection: [0.6, 0.2, -0.77], sunAltitudeDeg: 7.5 } as const;
function drawFrame(drawer: PartDrawer, frame: WorldFrame, objects: readonly WorldObject[]): void {
  const camera = cameraOf(frame);
  for (const name of ['mirror', 'glass-back', 'glass', GLASS_OVER_PASS] as const) if (drawer.passes?.includes(name)) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: DUSK, near: null }, frame, objects, camera } as unknown as PartPass);
}
function factory(): PartFactory {
  const made = new Map<string, PartFactory>();
  registerSmallParts((name, one) => { made.set(name, one); });
  return made.get(TONIGHT_HOURS_PART)!;
}
type Read = { icons: { id: string; code: string; drawn: boolean; draws: number }[] };

describe('Tonight\'s hour sculptures', () => {
  it('the scene\'s hours are of the part this folder draws, on the three layouts', () => {
    expect(factory()).toBeTypeOf('function');
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const hours = hoursOf(staged(layout));
      expect(hours.length).toBeGreaterThan(0);
      for (const hour of hours) expect(hour.part).toBe(TONIGHT_HOURS_PART);
    }
  });
  it('the icon is a share of the stage\'s box, never wider than it', () => {
    expect(TONIGHT_HOURS_SHARE).toBeGreaterThan(0);
    expect(TONIGHT_HOURS_SHARE).toBeLessThanOrEqual(1);
  });
  for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
    it(`${layout}: an hour that carries a made code is drawn as its icon; an hour with none draws nothing`, () => {
      const { renderer, count } = card(), drawer = factory()({ renderer, config, seed: 1 } as never);
      const frame = staged(layout), hours = hoursOf(frame);
      // The stage hands a code or null (its line; this test stands with either): the codes of the night are laid on here.
      const coded = hours.map((hour, n): WorldObject => ({ ...hour, values: { ...hour.values, code: NIGHT[n % NIGHT.length]! } }));
      for (const hour of coded) expect(draws(String(hour.values.code))).toBe(true);
      drawFrame(drawer, frame, coded);
      const read = drawer.info!() as unknown as Read;
      expect(read.icons.map((icon) => icon.id)).toEqual(coded.map((hour) => hour.id));
      for (const icon of read.icons) { expect(icon.drawn).toBe(true); expect(icon.draws).toBeGreaterThan(0); }
      expect(count()).toBeGreaterThan(0);
      // No code: nothing is drawn and nothing is thrown.
      const before = count();
      drawFrame(drawer, frame, hours.map((hour): WorldObject => ({ ...hour, values: { ...hour.values, code: null } })));
      expect(count()).toBe(before);
      for (const icon of (drawer.info!() as unknown as Read).icons) expect(icon.drawn).toBe(false);
      // An hour of which nothing stands yet (its arrival at nought) is not drawn at all.
      drawFrame(drawer, frame, coded.map((hour): WorldObject => ({ ...hour, arrival: { vapour: 0, opacity: 0, glass: 0 } } as never)));
      expect((drawer.info!() as unknown as Read).icons).toEqual([]);
      drawer.dispose?.();
    });
  }
});

// The hours' image in the water (Dec 11, 2026): on Tonight the hours are the standing bodies of the sea's mirror, and their images are tight.
import { standDepths, standTight } from '../src/world/water/stand';
describe('the small things: Tonight\'s hours in the water', () => {
  const hour = { part: 'hour-sculptures', at: { position: [0.1, 0.05, 0] as const } }, plate = { part: 'platforms', at: { position: [0, 0, 0.2] as const } }, body = { part: 'glass', at: { position: [0, 0.1, 0] as const } };
  it('names the hours as the standing bodies where a frame has neither plate nor sculpture, so the sea no longer puts out the whole mirror', () => {
    const stood = standDepths([hour], [0, 1], [0, -1]);
    expect(stood.farM).toBeCloseTo(1, 6);
    expect(stood.nearM).toBeCloseTo(1, 6);
  });
  it('keeps the hours\' images tight on Tonight alone: with a plate or the sculpture in the frame the sea is as it was', () => {
    expect(standTight([hour])).toBe(1);
    expect(standTight([hour, plate])).toBe(0);
    expect(standTight([hour, body])).toBe(0);
    expect(standTight([plate, body])).toBe(0);
    expect(standTight([])).toBe(0);
  });
});
