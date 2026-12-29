import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { nearUniforms, setNear, type NearLight } from '../src/world/light/bodies';
import { NEAR_ORDER, nearBook, ringLightsAsked } from '../src/world/light/near';
import { NEAR } from '../src/world/light/settings';
import { enterNear } from '../src/world/small/index';

// Q45 (kit/REQUESTS.md): on iPhone the week row's four suns held all four places of light()'s small lights when the
// hour ring's drawer came, so the NOW mark's light and the runner's were never entered. The order of entry is stated
// now (src/world/light/near.ts): the ring's named lights first, as many as it asks for, then the week's suns in the
// frame's order; what has no place is counted, and a named light with no place fails here.

const sun = (n: number): NearLight => ({ centreM: [n, 0.1, 0.2], radiusM: 0.02, colour: [7.085, 2.143, 0] });
const SUNS = [sun(1), sun(2), sun(3), sun(4)]; // FRI, SAT, SUN, WED: the week row's suns
const MARK: NearLight = { centreM: [0, 0.5, 0.1], radiusM: 0.01, colour: [3, 3, 3] };
const RUNNER: NearLight = { centreM: [0.2, 0.6, 0.1], radiusM: 0.005, colour: [1.5, 1.5, 1.5] };
const places = (u: { uGlowAt: { value: number[] } }) => Array.from({ length: NEAR.count }, (_, i) => u.uGlowAt.value.slice(i * 4, i * 4 + 4));
const at = (light: NearLight) => [...light.centreM, light.radiusM];
const DARK = [0, 0, 0, 0];
/** The places as they should stand: these lights in this order, as many as there are places, the rest dark. */
const filled = (lights: NearLight[]) => Array.from({ length: NEAR.count }, (_, i) => (lights[i] ? at(lights[i]) : DARK));
const RING_ASKS = 2; // the NOW mark and the runner
const NO_FLASH = { name: 'lightning', named: true, places: 0, dropped: 0 }; // the weather's own lights while no flash gives light: no place
const HEART: NearLight = { centreM: [0, 0.4, 0], radiusM: 0.05, colour: [2.1, 1.75, 2.8] }; // a flash's light inside the cloud
const FOOT: NearLight = { centreM: [0, 0.02, 0], radiusM: 0.02, colour: [1.26, 1.05, 1.68] }; // a strike's, at the water
const SUNS_PLACED = Math.min(SUNS.length, NEAR.count - RING_ASKS), SUNS_DROPPED = SUNS.length - SUNS_PLACED; // 2 and 2 while light() has four places; 4 and 0 from six

describe('the small lights enter in a stated order', () => {
  it('the order names the weather\'s own lights first, then the ring, and the week\'s suns last; every part stands in one group', () => {
    expect(NEAR_ORDER.map((group) => [group.name, group.named])).toEqual([['lightning', true], ['ring', true], ['jars', true], ['suns', false]]);
    const parts = NEAR_ORDER.flatMap((group) => [...group.parts]);
    expect(new Set(parts).size).toBe(parts.length);
    expect(parts).toEqual(['light', 'hour-ring', 'dome-weather', 'platforms', 'small-icons']);
  });

  it('with no ring (Desktop) the suns hold every place, as they did: nothing is dropped', () => {
    const real = nearUniforms(), plain = nearUniforms(), book = nearBook(real);
    book.open({ ring: 0 });
    setNear(book.deskOf('platforms'), SUNS); setNear(book.deskOf('small-icons'), SUNS);
    setNear(plain, SUNS);
    expect(real).toEqual(plain);
    expect(book.count()).toEqual({ places: NEAR.count, groups: [NO_FLASH, { name: 'ring', named: true, places: 0, dropped: 0 }, { name: 'jars', named: true, places: 0, dropped: 0 }, { name: 'suns', named: false, places: NEAR.count, dropped: 0 }], namedDropped: 0 });
  });

  it('with the ring (iPhone, iPad) the mark and the runner are entered whoever draws first; the suns take the rest, and each sun with no place is counted', () => {
    for (const ringFirst of [false, true]) {
      const real = nearUniforms(), book = nearBook(real), held = new Map<number, string>();
      book.open({ ring: 2 });
      const ring = () => enterNear(book.deskOf('hour-ring'), [MARK, RUNNER], held);
      const row = () => { setNear(book.deskOf('platforms'), SUNS); setNear(book.deskOf('small-icons'), SUNS); };
      for (let pass = 0; pass < 3; pass += 1) { if (ringFirst) { ring(); row(); } else { row(); ring(); } } // a frame's passes: each drawer writes again
      const entered = [MARK, RUNNER, ...SUNS.slice(0, SUNS_PLACED)];
      expect(places(real)).toEqual(filled(entered));
      expect(real.uGlowCol.value.slice(0, entered.length * 3)).toEqual(entered.flatMap((light) => [...light.colour]));
      const count = book.count();
      expect(count.namedDropped).toBe(0); // a named light is never dropped: this line fails when the mark or the runner has no place
      expect(count.groups).toEqual([NO_FLASH, { name: 'ring', named: true, places: RING_ASKS, dropped: 0 }, { name: 'jars', named: true, places: 0, dropped: 0 }, { name: 'suns', named: false, places: NEAR.count - RING_ASKS, dropped: SUNS_DROPPED }]);
    }
  });

  it('a flash takes the first places while it gives light (the pipeline enters it before any draw); the ring keeps its own and the suns take the rest', () => {
    for (const flash of [[HEART], [HEART, FOOT]]) {
      const real = nearUniforms(), book = nearBook(real), held = new Map<number, string>();
      book.open({ lightning: flash.length, ring: RING_ASKS });
      setNear(book.deskOf('light'), flash); setNear(book.deskOf('platforms'), SUNS); // the frame's start: the flash, and the suns by the family's own formula
      enterNear(book.deskOf('hour-ring'), [MARK, RUNNER], held); setNear(book.deskOf('platforms'), SUNS); setNear(book.deskOf('small-icons'), SUNS);
      const left = Math.max(0, NEAR.count - flash.length - RING_ASKS), placed = Math.min(SUNS.length, left);
      expect(places(real)).toEqual(filled([...flash, MARK, RUNNER, ...SUNS.slice(0, placed)]));
      const count = book.count();
      expect(count.namedDropped).toBe(0);
      expect(count.groups).toEqual([{ name: 'lightning', named: true, places: flash.length, dropped: 0 }, { name: 'ring', named: true, places: RING_ASKS, dropped: 0 }, { name: 'jars', named: true, places: 0, dropped: 0 }, { name: 'suns', named: false, places: left, dropped: SUNS.length - placed }]);
      // The flash is over: its places go back, and nothing of it stays lit.
      book.open({ lightning: 0, ring: RING_ASKS });
      enterNear(book.deskOf('hour-ring'), [MARK, RUNNER], held); setNear(book.deskOf('platforms'), SUNS);
      expect(places(real)).toEqual(filled([MARK, RUNNER, ...SUNS.slice(0, SUNS_PLACED)]));
      expect(real.uGlowCol.value.slice(0, 3)).toEqual([...MARK.colour]);
    }
  });

  it('a named light with no place is counted, so the line above can fail: three lights of the ring where two were asked', () => {
    const real = nearUniforms(), book = nearBook(real);
    book.open({ ring: 2 });
    enterNear(book.deskOf('hour-ring'), [MARK, RUNNER, { ...RUNNER, radiusM: 0.007 }], new Map());
    expect(book.count().namedDropped).toBe(1);
    expect(places(real)).toEqual(filled([MARK, RUNNER])); // and it took no place of another group
  });

  it('the count is the frame\'s alone, and another split of the places leaves nothing of the old one lit', () => {
    const real = nearUniforms(), book = nearBook(real), held = new Map<number, string>();
    book.open({ ring: 2 }); setNear(book.deskOf('platforms'), SUNS); enterNear(book.deskOf('hour-ring'), [MARK, RUNNER], held);
    book.open({ ring: 2 }); setNear(book.deskOf('platforms'), SUNS.slice(0, 2)); enterNear(book.deskOf('hour-ring'), [MARK, RUNNER], held);
    expect(book.count().groups[3].dropped).toBe(0);
    book.open({ ring: 0 });
    expect(real).toEqual(nearUniforms());
    setNear(book.deskOf('platforms'), SUNS);
    expect(places(real)).toEqual(filled(SUNS));
  });

  it('a frame starts with the ring\'s places dark and the suns\' as they stood: nothing drawn before the ring\'s drawer reads the last frame\'s runner', () => {
    const real = nearUniforms(), book = nearBook(real), held = new Map<number, string>();
    book.open({ ring: RING_ASKS }); setNear(book.deskOf('platforms'), SUNS); enterNear(book.deskOf('hour-ring'), [MARK, RUNNER], held);
    book.open({ ring: RING_ASKS }); // the next frame, before any drawer
    expect(places(real)).toEqual(filled([{ ...MARK, centreM: [0, 0, 0], radiusM: 0 }, { ...MARK, centreM: [0, 0, 0], radiusM: 0 }, ...SUNS.slice(0, SUNS_PLACED)]));
    expect(real.uGlowCol.value.slice(0, RING_ASKS * 3)).toEqual(new Array(RING_ASKS * 3).fill(0));
    const moved = { ...RUNNER, centreM: [0.3, 0.5, 0.1] as [number, number, number] };
    enterNear(book.deskOf('hour-ring'), [MARK, moved], held);
    expect(places(real)).toEqual(filled([MARK, moved, ...SUNS.slice(0, SUNS_PLACED)]));
  });

  it('a part of no group is handed the real lights to read and stops by its name on a write; the ring asks for a place a mark and one for its runner while it stands', () => {
    const real = nearUniforms(), book = nearBook(real);
    book.open({}); setNear(book.deskOf('platforms'), SUNS);
    const face = book.deskOf('panels');
    expect([...face.uGlowAt.value]).toEqual(real.uGlowAt.value); expect([...face.uGlowCol.value]).toEqual(real.uGlowCol.value); // the read: the real places, as they stand
    expect(face.uGlowAt.value.some((value) => value !== 0)).toBe(true);
    const before = places(real);
    expect(() => setNear(face, [])).toThrow('near: the part panels has no group in NEAR_ORDER and writes no light'); // the stop, by the part's name
    expect(() => { book.deskOf(null).uGlowCol.value[0] = 1; }).toThrow('near: the part null has no group in NEAR_ORDER and writes no light');
    expect(places(real)).toEqual(before); // and nothing was written
    const object = (values: WorldObject['values']) => ({ values }) as WorldObject;
    expect(ringLightsAsked([])).toBe(0);
    expect(ringLightsAsked([object({ hour: 1 }), object({ mark: true })])).toBe(0); // one hour: no ring stands
    expect(ringLightsAsked([object({ hour: 1 }), object({ hour: 2 }), object({ mark: true })])).toBe(2);
    expect(ringLightsAsked([object({ hour: 1 }), object({ hour: 2 }), object({ mark: true }), object({ mark: true })])).toBe(3);
  });

  it('the pipeline opens the book before the first pass, hands each drawer its desk, and reads the count out', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('const nearDesks = nearBook(nearU);');
    expect(pipeline.indexOf('nearDesks.open({ ring: ringLightsAsked(')).toBeLessThan(pipeline.indexOf('ringsNow(rainHere); call(\'stamp\', rtRings, true);'));
    expect(pipeline).toContain('shared: { ...shared, near: nearDesks.deskOf(d.part) }');
    expect(pipeline).toContain('near: nearDesks.count(),');
    // The flash is entered at the frame's start while it gives light; the week's suns at every frame's start, by the family's own formula of the frame: the glass reads light() in the mirror pass.
    expect(pipeline).toContain("    if (bolts.length > 0) setNear(nearDesks.deskOf('light'), bolts);\n    setNear(nearDesks.deskOf('platforms'), sunLights(frame, byAlt(fireShare)));\n");
    expect(pipeline.indexOf("setNear(nearDesks.deskOf('light'), bolts)")).toBeLessThan(pipeline.indexOf('ringsNow(rainHere); call(\'stamp\', rtRings, true);'));
  });
});
