// The boxed rain (the lead's ruling of Dec 6, 2026, 6:37 AM MT, fault 113): "a rain object that states its box is
// kept in it (born at the box's top, across its width and depth, landing on its floor)". "The shaft hangs from the
// base's box: its width at the top is the base's, and it reaches the slab." "A rain with no box draws as now."
// The rule is pinned and not the sizes: the ids and the slab's top are read from the stage's exports.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { SCULPTURE_BOXES, SLAB_TOP_M } from '../src/scenes/storm/settings';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import { BIRTHS_WHOLE, slotBorn } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';
import { rainHeld, rainUniforms, updateRainUniforms, updateRainWeather } from '../src/world/weather/setup';
import { RAIN_VERT, SLOT } from '../src/world/weather/shaders';
import { buildSlots } from '../src/world/weather/slots';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const frameOf = (address: string, layout: Layout): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
  });
};
const own = () => rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
const at = { bars: 0, loopSeconds: 8 };
const air = { visibilityM: 9000, windFromDeg: 270, windMph: 9, headingDeg: 0 };
const under = (o: WorldObject) => o.at.position[1] - o.box[1] / 2;
const STORMS: [string, Layout][] = [...LAYOUTS.map((l): [string, Layout] => ['/storm', l]), ...LAYOUTS.map((l): [string, Layout] => ['/warning', l])];

describe('the boxed rain', () => {
  it('hangs from the lowest box of the storm\'s sculpture and reaches the slab, on every size of Storm and Warning', () => {
    for (const [address, layout] of STORMS) {
      const ids = SCULPTURE_BOXES[layout].map((one) => `storm.sculpture.${one.name}`); // the layout's own make: the rule, not the sizes
      const frame = frameOf(address, layout), held = rainHeld(frame.objects);
      expect(held, `${address} ${layout}`).not.toBeNull();
      const boxes = frame.objects.filter((o) => ids.includes(o.id));
      expect(boxes.length).toBe(ids.length);
      const lowest = boxes.reduce((a, b) => (under(b) < under(a) ? b : a));
      expect(held!.over?.id).toBe(lowest.id);
      const u = own(); updateRainUniforms(u, { ...air, objects: frame.objects });
      const births = updateRainWeather(u, frame.objects.find((o) => o.part === 'rain'), at);
      const [fall, floor, on, half] = u.uBox.value.toArray(), [shareX, shareZ, x, z] = u.uBoxFoot.value.toArray();
      expect(on).toBe(1);
      expect(floor + fall).toBeCloseTo(under(lowest), 6); // born at the under face of the base
      expect(floor).toBeCloseTo(SLAB_TOP_M, 6); // landing on the slab
      // Its width at the top is the base's and never more: the oval the drops are born across stands inside the base.
      const bornWide = shareX * RAIN.areaM[0], bornDeep = shareZ * RAIN.areaM[1];
      expect(bornWide).toBeLessThanOrEqual(lowest.box[0]); expect(bornWide).toBeGreaterThan(0.5 * lowest.box[0]);
      expect(bornDeep).toBeLessThanOrEqual(lowest.box[2]); expect(bornDeep).toBeGreaterThan(0.5 * lowest.box[2]);
      expect(bornWide).toBeCloseTo(RAIN.box.under * lowest.box[0], 6);
      // Kept in its box, and standing where the box stands.
      expect(half).toBeCloseTo(held!.rain.box[0] / 2, 6);
      expect([x, z]).toEqual([held!.rain.at.position[0], held!.rain.at.position[2]].map(Math.fround));
      expect(u.uVeil.value.x).toBe(0);
      expect(births.atSea).toBe(false);
    }
  });

  it('enters no landing at the sea: the rings\' list is empty for a boxed rain', () => {
    const frame = frameOf('/storm', 'desktop'), u = own(); updateRainUniforms(u, { ...air, objects: frame.objects });
    const births = updateRainWeather(u, frame.objects.find((o) => o.part === 'rain'), at);
    const lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
    const slots = buildSlots(7, 400, lobes, GLASS.smoothK, RAIN, 9.81, 0.5).list;
    for (const loop of [0, 0.31, 0.77]) expect(slots.filter((slot) => slotBorn(slot, loop, at.loopSeconds, births)).length).toBe(0);
  });

  it('is told by the stage\'s own word and by two faces, with no id and no size of a scene in the rain\'s code', () => {
    const base = { id: 'a.thing', part: 'x', unit: 'u', at: { position: [0.2, 0.5, -0.1], rotation: [0, 0, 0], scale: 1 }, box: [0.1, 0.2, 0.06], values: {} } as unknown as WorldObject;
    const mk = (values: Record<string, number>, y = 0.3): WorldObject => ({ id: 'a.rain', part: 'rain', unit: 'u', at: { position: [0.2, y, -0.1], rotation: [0, 0, 0], scale: 1 }, box: [0.14, 0.2, 0.08], values }) as unknown as WorldObject;
    expect(rainHeld([base, mk({ rateMmH: 1.5, born: 1 })])).toBeNull(); // a rain that does not state its box
    const held = rainHeld([mk({ rateMmH: 1.5, born: 1 }), base, mk({ [RAIN.box.states]: 0.2 })]);
    expect(held?.rain.values[RAIN.box.states]).toBe(0.2);
    expect(held?.over).toBe(base);
    expect(rainHeld([base, mk({ [RAIN.box.states]: 0.2 }, 0.25)])?.over).toBeNull(); // nothing stands on its top: its own width
    for (const file of ['setup.ts', 'shaders.ts', 'births.ts', 'settings.ts']) {
      const code = readFileSync(`src/world/weather/${file}`, 'utf8');
      expect(code).not.toMatch(/storm\.|scenes\//);
    }
  });

  it('a rain with no box draws as it did: nothing of the box is read', () => {
    // The Map is not in this list since Dec 6, 2026, 8:10 PM MT (the lead's ruling): its rain states a box of its own under Denver's cloud (tests/stage-boxes-seen.test.ts).
    // Every row is a frame where an unboxed rain does fall (the lead's ruling of Dec 6, 9:38 PM MT: Week, where none falls, was a weak row).
    for (const [address, layout] of [['/', 'desktop'], ['/', 'iphone'], ['/?kind=rain', 'ipad'], ['/?kind=thunderstorm', 'desktop']] as [string, Layout][]) {
      const frame = frameOf(address, layout);
      expect(rainHeld(frame.objects), address).toBeNull();
      const a = own(), b = own(); updateRainUniforms(a, { ...air, objects: frame.objects }); updateRainUniforms(b, air);
      const rain = frame.objects.find((o) => o.part === 'rain');
      expect(rain, address).toBeDefined(); expect(Number(rain?.values.rateMmH), address).toBeGreaterThan(0);
      const with_ = updateRainWeather(a, rain, at), without = updateRainWeather(b, rain, at);
      expect(with_).toEqual(without);
      expect(a.uBox.value.toArray()).toEqual([0, 0, 0, 0]); expect(a.uBoxFoot.value.toArray()).toEqual([1, 1, 0, 0]);
      for (const name of Object.keys(a) as (keyof typeof a)[]) expect(JSON.stringify(a[name].value), name).toBe(JSON.stringify(b[name].value));
    }
    const none = own(); updateRainUniforms(none, { ...air, objects: [] });
    expect(updateRainWeather(none, undefined, at)).toBe(BIRTHS_WHOLE);
    // The box is this frame's and never an earlier one's: the frame after a boxed one, with no box, is plain again.
    const next = own(), storm = frameOf('/storm', 'desktop'), plain = frameOf('/', 'desktop');
    updateRainUniforms(next, { ...air, objects: storm.objects }); expect(updateRainWeather(next, undefined, at).atSea).toBe(false);
    updateRainUniforms(next, { ...air, objects: plain.objects }); expect(updateRainWeather(next, undefined, at).atSea).toBeUndefined();
    expect(next.uBox.value.toArray()).toEqual([0, 0, 0, 0]);
    // The pipeline hands the frame's objects on the one line given leave, beside the air (the other lines are pinned).
    expect(readFileSync('src/world/pipeline.ts', 'utf8')).toContain('headingDeg: frame.camera.headingDeg, objects: frame.objects });');
    // The shader: every line of the box stands behind the one test of uBox, and the plain path keeps its own values.
    expect(RAIN_VERT).toContain('bool boxed = uBox.z > 0.5; vec2 born = aSlot.yz; vec2 shadeMid = uAreaMid; vec2 shadeBy = uShade.xy;');
    const lines = RAIN_VERT.split('\n').filter((line) => /uBox/.test(line) && !/^\s*\/\//.test(line) && !/^uniform /.test(line));
    for (const line of lines) expect(line).toMatch(/boxed/);
    expect(SLOT).toContain('float slotLean(){ return slotLeanAt(aSlot2.x); }'); // the lean's law is one function, read over the fall
    expect(RAIN_VERT).toContain('lean = slotLeanAt(uBox.x)');
  });
});
