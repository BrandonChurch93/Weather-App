// The kind a place shows (the floor round R4 blockout, fault 4): an address that names no kind shows the kind the values
// of the place in view give, so after Denver to Nampa the hero and the world's weather are Nampa's, not Denver's.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { kindShown, stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { FIRST_PLACE_AT, KIND_VALUE, SHOWCASE_KIND } from '../src/scenes/settings';
import { createSource } from '../src/data/source';
import { SHOWCASE, fromDisk } from './dataSet';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
/** What the showcase moment (the rain cloud, its rain and its bow) stages and a sunny place may not: the world's rain, and the glass cloud as the hero. */
const RAIN_ID = 'world.rain';
const HERO_ID = 'now.sculpture';
const RAIN_CLOUD_PART = 'glass';
const showsRainCloud = (frame: WorldFrame): boolean => frame.objects.some((object) => object.id === RAIN_ID) || frame.objects.some((object) => object.id === HERO_ID && object.part === RAIN_CLOUD_PART);

const valuesOf = (held: Readonly<Record<string, string | number>>): SceneValues => ({
  get: (name) => (name in held ? { raw: held[name]! } : undefined),
  count: () => 0,
  ids: () => [],
});
const frameOf = (address: string, values: SceneValues | null, size: 'desktop' | 'ipad' | 'iphone' = 'desktop'): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout: size, width: config.sizes[size].width, height: config.sizes[size].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: WORLD_MS,
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values,
    config,
  });
};

describe('the kind a place shows', () => {
  it('with no kind named and no values, the showcase moment stands, as before', () => {
    const frame = frameOf('/?place=nampa-id', null);
    expect(frame.unit).toBe(SHOWCASE_KIND);
    expect(frame.air.kind).toBe(SHOWCASE_KIND);
  });

  it("a place's own kind is its hero's, its air's and its world's, on every layout", () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const nampa = frameOf('/?place=nampa-id', valuesOf({ [KIND_VALUE]: 'sunny' }), size);
      const asked = frameOf('/?place=nampa-id&kind=sunny', null, size);
      expect(nampa.unit, size).toBe('sunny');
      expect(nampa.stagedBy, size).toBe('sunny');
      expect(nampa.air.kind, size).toBe('sunny');
      // The same staging the kind's own address gives: every object, in order.
      expect(nampa.objects, size).toEqual(asked.objects);
      expect(nampa.camera, size).toEqual(asked.camera);
      expect(showsRainCloud(nampa), size).toBe(false);
    }
  });

  it("the other screens carry the place's own weather too, and Search the screen underneath", () => {
    const values = valuesOf({ [KIND_VALUE]: 'sunny' });
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'places']) {
      const frame = frameOf(`/${route}?place=nampa-id`, values);
      expect(frame.unit, route).toBe(route);
      expect(frame.air.kind, route).toBe('sunny');
      const bare = frameOf(`/${route}?place=nampa-id&kind=sunny`, null).objects;
      if (route === 'places') {
        // RESTATED Dec 12, 2026 (DATA): these values hold no place in their list, and Places with nothing saved stands ONE
        // dome (kit/spec/SCREENS.md 5, `no-places`), the first of the row. OLD: the frame equal to the one with no values
        // at all, a row of five empty jars (22 objects). NEW: 6 objects, each one of that row's.
        expect(frame.objects.length, route).toBe(6);
        expect(bare.length, route).toBe(22);
        for (const object of frame.objects) expect(bare, `${route} ${object.id}`).toContainEqual(object);
        continue;
      }
      expect(frame.objects, route).toEqual(bare);
    }
    expect(frameOf('/search?place=nampa-id', values).unit).toBe('sunny');
  });

  it('a kind the address names wins over the values, and a kind with no scene leaves the showcase moment', () => {
    expect(frameOf('/?place=nampa-id&kind=snow', valuesOf({ [KIND_VALUE]: 'sunny' })).unit).toBe('snow');
    expect(frameOf('/?place=nampa-id', valuesOf({ [KIND_VALUE]: 'no_such_kind' })).unit).toBe(SHOWCASE_KIND);
    expect(frameOf('/?place=nampa-id', valuesOf({ [KIND_VALUE]: 7 })).unit).toBe(SHOWCASE_KIND);
    // A unit that is a screen, not a kind, is never a place's kind.
    expect(frameOf('/?place=nampa-id', valuesOf({ [KIND_VALUE]: 'tonight' })).unit).toBe(SHOWCASE_KIND);
    const parsed = parseAddress('/?place=nampa-id', config);
    expect(kindShown({ address: parsed, values: valuesOf({ [KIND_VALUE]: 'fog' }), config })).toBe('fog');
    expect(kindShown({ address: parsed, values: null, config })).toBeNull();
  });
});

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the kind a place shows, through the source on the showcase day', () => {
  const start = parseAddress('/?mode=capture', config);
  const source = createSource(config, start, {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  const staged = (id: string): { frame: WorldFrame; kind: unknown } => {
    const address = parseAddress(`/?mode=capture&place=${id}`, config);
    const values = source.scene(address, WORLD_MS);
    expect(values, id).not.toBeNull();
    return { frame: frameOf(`/?mode=capture&place=${id}`, values), kind: values!.get(KIND_VALUE)?.raw };
  };
  beforeAll(async () => {
    await source.load(start);
  });

  it('Denver is the showcase moment, object for object; Nampa is sunny with no rain cloud, rain or bow', () => {
    const denver = staged('denver-co');
    expect(denver.kind).toBe(SHOWCASE_KIND);
    expect(denver.frame.unit).toBe(SHOWCASE_KIND);
    // The same objects as before the mend, by id and part (their values are the place's own).
    expect(denver.frame.objects.map((object) => `${object.id}:${object.part}`)).toEqual(frameOf('/?mode=capture&place=denver-co', null).objects.map((object) => `${object.id}:${object.part}`));
    expect(showsRainCloud(denver.frame)).toBe(true);
    const nampa = staged('nampa-id');
    expect(nampa.kind).toBe('sunny');
    expect(nampa.frame.unit).toBe('sunny');
    expect(nampa.frame.air.kind).toBe('sunny');
    expect(showsRainCloud(nampa.frame)).toBe(false);
    expect(nampa.frame.objects.find((object) => object.id === HERO_ID)?.part).toBe(frameOf('/?kind=sunny', null).objects.find((object) => object.id === HERO_ID)?.part);
  });

  it("every saved place's hero is the kind its own values give", () => {
    for (const id of source.scene(start, WORLD_MS)!.ids('place')) {
      const { frame, kind } = staged(id);
      expect(typeof kind, id).toBe('string');
      expect(frame.unit, id).toBe(kind);
      expect(frame.air.kind, id).toBe(kind);
    }
  });
});
