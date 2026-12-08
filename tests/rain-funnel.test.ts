// The fall under a funnel (the lead's ruling of Dec 8, 2026, 3:57 AM MT, on the approved picture Showcase Tornado;
// kit/spec/MOTION.md line 600): an open rain kept across the box the stage states, its foot in toward the funnel at
// the size the wind's speed gives, drawn as fine dim threads with no bead heads. Every other rain is as it was.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { WorldObject } from '../src/core/frame';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import { BIRTHS_WHOLE, slotBorn } from '../src/world/weather/births';
import { rainLean } from '../src/world/weather/lean';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms, updateRainUniforms, updateRainWeather } from '../src/world/weather/setup';
import { CROWN_VERT } from '../src/world/water/shaders';
import { RAIN_VERT, SLOT } from '../src/world/weather/shaders';
import { buildSlots } from '../src/world/weather/slots';

const LOOP_S = 8, at = { bars: 3, loopSeconds: LOOP_S };
const object = (part: string, position: readonly [number, number, number], box: readonly [number, number, number], values: Record<string, unknown> = {}): WorldObject =>
  ({ id: `world.${part}`, part, unit: 'm', at: { position, rotation: [0, 0, 0], scale: 1 }, box, values }) as unknown as WorldObject;
// Tornado as the stage stands it on Desktop: the fall under the cloud's right edge, the funnel on the axis.
const BOX = [0.084, 0.23, 0.066] as const;
const fall = (values: Record<string, unknown> = { [RAIN.box.spans]: 1, [RAIN.box.share]: 0 }, x = 0.258, z = 0) => object('rain', [x, 0.115, z], BOX, values);
const funnel = (x = 0, z = 0) => object(RAIN.funnel.part, [x, 0.12, z], [0.09, 0.24, 0.09]);
const air = { visibilityM: 9000, windFromDeg: 270, windMph: 9, headingDeg: 0 };
const own = () => rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
const lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
const slots = buildSlots(7, 4000, lobes, GLASS.smoothK, RAIN, 9.81, 0.5).list;

describe('the fall under a funnel', () => {
  it('names its words: the span an open rain says, the part it leans in toward, and the threads alone', () => {
    expect(RAIN.box.spans).toBe('spanned');
    expect(RAIN.funnel.part).toBe('tornado-funnel');
    expect(RAIN.funnel.beads).toBeLessThan(0); // no drop falls as a bead: the picture's threads have no bead heads
    expect(RAIN.funnel.speck).toEqual([0, 0]); // the small drops show nothing
    expect(RAIN.funnel.foot).toEqual([1, 1]); // no wedge at a thread's foot
    expect(RAIN.funnel.light).toBeGreaterThan(0); expect(RAIN.funnel.light).toBeLessThan(0.7); // dim: under the first look's 0.7
  });

  it('leans its foot in toward the funnel on either side of it, at the size the wind\'s speed gives, whatever the wind\'s side and the heading', () => {
    for (const windFromDeg of [270, 90, 0, 200]) for (const headingDeg of [0, 40, 180, 333]) {
      const here = { ...air, windFromDeg, headingDeg }, size = rainLean(here)[1];
      expect(size).toBeGreaterThan(0);
      for (const [x, side] of [[0.258, -1], [-0.258, 1]] as const) {
        const u = own();
        updateRainUniforms(u, { ...here, objects: [fall(undefined, x), funnel()] });
        expect(u.uLeanK.value.x).toBe(side); // the funnel is straight across: the whole of the wind leans the fall toward it
        expect(u.uLeanK.value.y).toBe(size); // the law's own size, no fitted number
      }
    }
    // A funnel off to one side and behind: the across-screen share of the way to it.
    const u = own();
    updateRainUniforms(u, { ...air, objects: [fall(undefined, 0.3, 0), funnel(0, -0.4)] });
    expect(u.uLeanK.value.x).toBeCloseTo(-0.6, 12);
    // At the rain's own place nothing says a side: no lean. In a calm nothing leans.
    updateRainUniforms(u, { ...air, objects: [fall(undefined, 0, 0), funnel()] });
    expect(u.uLeanK.value.x).toBe(0);
    updateRainUniforms(u, { ...air, windMph: 0, objects: [fall(), funnel()] });
    expect(u.uLeanK.value.toArray()).toEqual([-1, 0]);
    // The lean's law stands: the same lines of the shared slot text, the size by the wind as before.
    expect(SLOT).toContain('uniform vec2 uLeanK;');
  });

  it('draws the threads alone under a funnel and gives every mark back where no funnel stands', () => {
    const made = JSON.stringify(own()), u = own();
    updateRainUniforms(u, { ...air, objects: [fall(), funnel()] });
    expect(u.uBeadOwn.value).toBe(RAIN.funnel.beads);
    expect([u.uSpeck.value.z, u.uSpeck.value.w]).toEqual(RAIN.funnel.speck);
    expect([u.uFoot.value.y, u.uFoot.value.z]).toEqual(RAIN.funnel.foot);
    expect(u.uLand.value).toBe(RAIN.funnel.light);
    // The next frame holds no funnel: the uniforms are a frame's with no funnel ever seen, number for number.
    const plain = own();
    for (const objects of [[fall({})], undefined]) {
      updateRainUniforms(u, { ...air, objects }); updateRainUniforms(plain, { ...air, objects });
      expect(JSON.stringify(u)).toBe(JSON.stringify(plain));
      expect(u.uBeadOwn.value).toBe(RAIN.bead.apart); expect(u.uLand.value).toBe(1);
      expect([u.uSpeck.value.z, u.uSpeck.value.w]).toEqual(RAIN.streak.speckLight); expect([u.uFoot.value.y, u.uFoot.value.z]).toEqual(RAIN.lead.foot.wide);
      expect(u.uLeanK.value.toArray()).toEqual(rainLean(air));
    }
    // And the air alone moves nothing but what it always moved: the lean and the veil.
    const still = own();
    updateRainUniforms(still, { visibilityM: null, windFromDeg: null, windMph: null, headingDeg: null });
    expect(JSON.stringify(still)).toBe(made);
    // The marks are read where they were: the bead's share, the speck's light and the foot's wedge, each a uniform that stood.
    expect(RAIN_VERT).toContain('uBeadOwn);');
  });

  // Under the hour ring (iPad and iPhone; the lead's ruling of Dec 8, 2026, 1:28 PM MT, way B): the fall's foot stands under the
  // ring's band, so nothing lands at the sea there (no ring on the water, no crown) and the threads are lit by the ring's own share.
  it('under the hour ring lands nothing at the sea and lights its threads by the ring\'s share; with no ring, and under a ring with no funnel, it is the rain it was', () => {
    const ring = object(RAIN.funnel.ringed.part, [0.2, 0.1, 0.3], [0.3, 0.3, 0.01]);
    expect(RAIN.funnel.ringed.part).toBe('hour-ring');
    expect(RAIN.funnel.ringed.light).toBeGreaterThan(RAIN.funnel.light); expect(RAIN.funnel.ringed.light).toBeLessThan(0.7); // brighter than the open fall's, still under the first look's
    const u = own(), bare = own();
    updateRainUniforms(u, { ...air, objects: [fall(), funnel(), ring] }); updateRainUniforms(bare, { ...air, objects: [fall(), funnel()] });
    expect(u.uLand.value).toBe(RAIN.funnel.ringed.light); expect(bare.uLand.value).toBe(RAIN.funnel.light);
    const under = updateRainWeather(u, fall(), at), open = updateRainWeather(bare, fall(), at);
    expect(under.atSea).toBe(false); expect(open.atSea).toBeUndefined();
    expect({ ...under, atSea: undefined }).toEqual({ ...open, atSea: undefined }); // the births are the same births: the span, the rate, the count
    u.uLand.value = bare.uLand.value;
    expect(JSON.stringify(u)).toBe(JSON.stringify(bare)); // and no other uniform hears the ring
    // A ring with no funnel (every other kind on iPad and iPhone): the rain it always was, number for number.
    const plain = own(), ringed = own();
    updateRainUniforms(plain, { ...air, objects: [fall({})] }); updateRainUniforms(ringed, { ...air, objects: [fall({}), ring] });
    expect(JSON.stringify(ringed)).toBe(JSON.stringify(plain));
    expect(updateRainWeather(ringed, fall({}), at)).toEqual(BIRTHS_WHOLE);
    // The frame after the ring has gone holds nothing of it.
    updateRainUniforms(u, { ...air, objects: [fall(), funnel()] });
    expect(u.uLand.value).toBe(RAIN.funnel.light); expect(updateRainWeather(u, fall(), at).atSea).toBeUndefined();
  });

  it('keeps an open rain across the box the stage states, by the word it says, and every other rain whole', () => {
    const u = own();
    updateRainUniforms(u, { ...air, objects: [fall(), funnel()] });
    expect(u.uKept.value.toArray()).toEqual([2 / BOX[0], 2 / BOX[2]]); // one over half the box's width and depth
    expect(u.uBox.value.toArray()).toEqual([0, 0, 0, 0]); // it is an open rain: nothing of the boxed rain is said
    updateRainUniforms(u, { ...air, objects: [fall({ [RAIN.box.spans]: 0.5 }), funnel()] });
    expect(u.uKept.value.toArray()).toEqual([1 / BOX[0], 1 / BOX[2]]); // through a move the span comes in by its share
    for (const objects of [[fall({ [RAIN.box.spans]: 0 }), funnel()], [fall({})], [], undefined]) {
      updateRainUniforms(u, { ...air, objects });
      expect(u.uKept.value.toArray()).toEqual([0, 0]);
      expect(updateRainWeather(u, objects?.[0], at)).toEqual(BIRTHS_WHOLE); // the births as they always were
    }
    // The one test, where the crowns and the rings hear it: the shared slot text, keyed by the span (0 keeps every drop).
    expect(SLOT).toContain('uniform vec2 uKept;');
    expect(SLOT).toContain('* step(abs(aSlot.y) * uKept.x, 1.0) * step(abs(aSlot.z) * uKept.y, 1.0);');
    expect(SLOT.split('uKept').length - 1).toBe(3);
    const shared = SLOT.replace('uniform float uLoop;\n', ''); // the rain's text holds the slot text after the light's, which states the loop
    expect(RAIN_VERT).toContain(shared); expect(CROWN_VERT).toContain(SLOT);
    expect(RAIN_VERT.replace(shared, '')).not.toContain('uKept'); // no test in the rain's own vertex text
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('uCrownLife: { value: CROWN.lifeS }, uKept: rainOwn.uKept, uClose:'); // the crowns read the rain's own object (the world's yes of Dec 8, 2026, 5:27 AM MT)
    expect(pipeline.split('uKept').length - 1).toBe(2);
  });

  it('lands no drop outside the span: the rings\' list follows the births, the same lines as the slot text', () => {
    const u = own();
    updateRainUniforms(u, { ...air, objects: [fall(), funnel()] });
    const births = updateRainWeather(u, fall(), at);
    expect(births.kept).toBe(u.uKept.value);
    const inside = (slot: (typeof slots)[number]) => Math.abs(slot.x) * (2 / BOX[0]) <= 1 && Math.abs(slot.z) * (2 / BOX[2]) <= 1;
    const kept = slots.filter(inside);
    expect(kept.length).toBeGreaterThan(0); expect(kept.length).toBeLessThan(slots.length * 0.25); // a sparse fall: well under a quarter of the row's drops
    for (const loop of [0, 0.3, 0.77]) for (const slot of slots) expect(slotBorn(slot, loop, LOOP_S, births)).toBe(inside(slot) && slotBorn(slot, loop, LOOP_S, BIRTHS_WHOLE));
    // The row's density is not moved: inside the span every drop that was born is born.
    expect(kept.every((slot) => slotBorn(slot, 0.3, LOOP_S, births))).toBe(kept.every((slot) => slotBorn(slot, 0.3, LOOP_S, BIRTHS_WHOLE)));
  });
});
