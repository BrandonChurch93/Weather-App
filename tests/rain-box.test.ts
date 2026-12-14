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
import { FALL_BOXED, FALL_BOXED_VALUE, FALL_OPEN } from '../src/scenes/map/settings';
import { SCULPTURE_BOXES, SCULPTURE_ID, SLAB_TOP_M } from '../src/scenes/storm/settings';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import { JARS } from '../src/world/land/settings';
import { BIRTHS_WHOLE, slotBorn } from '../src/world/weather/births';
import { flightParts, partInFlight, sayBoxedAir } from '../src/world/weather/flight';
import { RAIN } from '../src/world/weather/settings';
import { rainCoats, rainHeld, rainLandAmount, rainLandCame, rainUniforms, updateRainUniforms, updateRainWeather } from '../src/world/weather/setup';
import { RAIN_FRAG, RAIN_VERT, SLOT } from '../src/world/weather/shaders';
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
      const ids = SCULPTURE_BOXES[layout].map((one) => `${SCULPTURE_ID[layout]}.${one.name}`); // the layout's own make: the rule, not the sizes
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

  // The eased share (the lead's order of Dec 7, 2026, 1:00 AM MT; the stage's word of src/scenes/map/settings.ts): the
  // world's rain says by how much it is boxed, 0 on every screen but the Map, 1 on the Map, and the move's fold eases
  // the number between. The rain reads it under RAIN.box: at 0 it is the open rain to the bit, at 1 the boxed rain
  // to the bit, and between every drop stands at the mix of its two places.
  it('reads the stage\'s share of the box: none at 0, whole at 1 and where a rain states its gap alone, and the share itself between', () => {
    expect(RAIN.box.share).toBe(FALL_BOXED_VALUE);
    const base = { id: 'a.thing', part: 'x', unit: 'u', at: { position: [0.2, 0.5, -0.1], rotation: [0, 0, 0], scale: 1 }, box: [0.1, 0.2, 0.06], values: {} } as unknown as WorldObject;
    const mk = (values: Record<string, number>): WorldObject => ({ id: 'a.rain', part: 'rain', unit: 'u', at: { position: [0.2, 0.3, -0.1], rotation: [0, 0, 0], scale: 1 }, box: [0.14, 0.2, 0.08], values }) as unknown as WorldObject;
    const drawn = (rain: WorldObject) => { const u = own(); updateRainUniforms(u, { ...air, objects: [base, rain] }); const births = updateRainWeather(u, rain, at); return { u, births }; };
    // 0: the open rain, whether or not a gap is said beside it
    for (const values of [{ [RAIN.box.share]: FALL_OPEN }, { [RAIN.box.share]: FALL_OPEN, [RAIN.box.states]: 0.2 }]) {
      expect(rainHeld([base, mk(values)])).toBeNull();
      const { u, births } = drawn(mk(values)), plain = own(); updateRainUniforms(plain, air);
      expect(births).toEqual(updateRainWeather(plain, mk(values), at)); expect(births.atSea).toBeUndefined();
      expect(u.uBox.value.toArray()).toEqual([0, 0, 0, 0]); expect(u.uBoxFoot.value.toArray()).toEqual([1, 1, 0, 0]);
      for (const name of Object.keys(u) as (keyof typeof u)[]) expect(JSON.stringify(u[name].value), name).toBe(JSON.stringify(plain[name].value)); // every uniform the open rain's own
    }
    // 1, said or by the gap alone: the same uniforms
    const whole = drawn(mk({ [RAIN.box.share]: FALL_BOXED, [RAIN.box.states]: 0.2 })), gap = drawn(mk({ [RAIN.box.states]: 0.2 }));
    for (const name of ['uBox', 'uBoxFoot', 'uVeil'] as const) expect(whole.u[name].value.toArray(), name).toEqual(gap.u[name].value.toArray());
    expect(whole.u.uBox.value.z).toBe(1); expect(whole.u.uVeil.value.x).toBe(0); expect(whole.births.atSea).toBe(false);
    // between: the share itself, with the box of the frame, the veil thinned by what is left, and the landings at the sea standing until the rain is boxed whole
    for (const share of [0.25, 0.5, 0.75]) {
      const { u, births } = drawn(mk({ [RAIN.box.share]: share }));
      expect(u.uBox.value.z).toBe(share);
      expect(u.uBox.value.x).toBeCloseTo(0.2, 6); expect(u.uBox.value.w).toBeCloseTo(0.07, 6);
      const open = own(); updateRainUniforms(open, air);
      expect(u.uVeil.value.x).toBeCloseTo(open.uVeil.value.x * (1 - share), 9);
      expect(births.atSea).toBeUndefined();
    }
    // a share past its ends is held to them
    expect(rainHeld([base, mk({ [RAIN.box.share]: -0.2 })])).toBeNull(); expect(rainHeld([base, mk({ [RAIN.box.share]: 1.4 })])?.share).toBe(1);
    // the shader: each value is its open one by what is left of the share and its boxed one by the share, written out, so 1 is the boxed value to the bit
    for (const text of ['y0 = y0 * openBy + uBox.x * boxedBy;', 'born = born * openBy + (uBoxOwn.z > 1.0 ? jarPlace(jarTurn()) : aSlot.yz - uAreaMid) * uBoxFoot.xy * boxedBy;', 'place = place * openBy + vec3(uBoxFoot.z, uBox.y, uBoxFoot.w) * boxedBy;', 'live *= step(abs(c.x) * boxedBy, uBox.w);']) expect(RAIN_VERT, text).toContain(text);
    expect(RAIN_VERT).not.toMatch(/mix\([^;]*boxedBy/); // no mix() by the share: a driver may write it as a + (b - a) * t, which is not b at 1
    // LAB (row 625): a miniature's drops stand apart. The same arithmetic as the shader's jarShare, jarTurn, jarFalls and jarPlace. A
    // miniature whole takes its share of the run by turn: the drops that fall are numbered 0, 1, 2 and on with none left out, and of
    // any ten turns in a row the share's own count falls, give or take one. Of any five that fall one after the other no two stand
    // nearer than 0.14 of the oval's width, a drop and the next over a third of it (each less the stray, `loose`), and every drop stands inside the oval.
    const S = RAIN.box.spread, frac = (v: number) => v - Math.floor(v);
    const stray = (turn: number) => (frac(Math.sin(turn * S.stray[0]) * S.stray[1]) - 0.5) * S.loose;
    const across = (turn: number) => frac(turn * S.by[0] + S.from[0] + stray(turn)) * 2 - 1, deep = (turn: number) => (frac(turn * S.by[1] + S.from[1]) * 2 - 1) * Math.sqrt(Math.max(1 - across(turn) ** 2, 0));
    for (const share of [JARS.rain.born, JARS.rain.born * RAIN.reduced.countK, 1]) {
      const falls = (id: number) => frac((id + 0.5) * share) >= 1 - share, turnOf = (id: number) => Math.floor((id + 0.5) * share);
      const fallen = Array.from({ length: 400 }, (_, id) => id).filter(falls);
      expect(fallen.map(turnOf), `share ${share}`).toEqual(fallen.map((_, n) => n));
      for (let id = 0; id + 10 <= 400; id++) expect(Math.abs(fallen.filter((one) => one >= id && one < id + 10).length - 10 * share), `share ${share} from ${id}`).toBeLessThanOrEqual(1);
    }
    for (let turn = 0; turn < 400; turn++) {
      expect(Math.abs(across(turn) - across(turn + 1)) / 2).toBeGreaterThan(0.33 - S.loose);
      for (let next = 1; next <= 4; next++) expect(Math.abs(across(turn) - across(turn + next)) / 2, `${turn} and ${turn + next}`).toBeGreaterThan(0.14 - S.loose);
      expect(across(turn) ** 2 + deep(turn) ** 2).toBeLessThanOrEqual(1 + 1e-9);
    }
    expect(S.wide).toBeGreaterThan(0); expect(S.wide).toBeLessThanOrEqual(1); expect(S.loose).toBeGreaterThan(0); expect(S.loose).toBeLessThan(0.14); // a stray under the least gap of five turns: none can change places
    expect(RAIN_VERT).toContain(' + stray) * 2.0 - 1.0;');
    expect(RAIN_VERT).toContain('if (boxed && uBoxOwn.z > 1.0) live *= jarFalls();');
    // The run's births go once round the loop: the strokes count their list's runs as the cut itself does (./flight.ts), from the count in use
    // and the card's two triangles, so a drop's turn in the run is its turn in the fall.
    for (const n of [1, 143, 899, 900, 1799, 1800, 5000, 11211, 13250, 57599, 57600, 80000]) {
      const strokes = Math.min(Math.max(Math.floor(n / Math.max(RAIN.flight.runTriangles / RAIN.flight.markTriangles, RAIN.flight.runMarks)), 1), RAIN.flight.parts);
      expect(strokes, String(n)).toBe(flightParts(Array.from({ length: n }, (_, i) => i / n), RAIN.flight.parts, RAIN.flight.markTriangles).length);
    }
    const pipelineText = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipelineText).toContain('const unit = new THREE.PlaneGeometry(1, 1);'); expect(pipelineText).toContain('const rainGeo = byInUse((inUse) => inst(unit, inUse));');
    expect(RAIN_VERT).toContain('float jarRuns(){ return clamp(floor(uCount / 900.0), 1.0, 64.0); }');
    expect(RAIN_VERT).toContain('vec2 jarPlace(float turn){'); expect(RAIN_VERT.match(/jarPlace\(/g)?.length).toBe(2); // made once, read once, by a miniature alone
  });

  // The depth of birth (the lead's rulings of Dec 7, 2026, 3:48 PM and 5:56 PM MT, on the stage's measure of the Map).
  it('is born across its own box\'s depth where a stage gives it one less deep than the share under what it hangs from, else as it was', () => {
    const base = { id: 'a.thing', part: 'x', unit: 'u', at: { position: [0.2, 0.5, -0.1], rotation: [0, 0, 0], scale: 1 }, box: [0.1, 0.2, 0.06], values: {} } as unknown as WorldObject;
    const mk = (deep: number): WorldObject => ({ id: 'a.rain', part: 'rain', unit: 'u', at: { position: [0.2, 0.3, -0.1], rotation: [0, 0, 0], scale: 1 }, box: [0.14, 0.2, deep], values: { [RAIN.box.states]: 0.2 } }) as unknown as WorldObject;
    const bornDeep = (objects: WorldObject[]) => { const u = own(); updateRainUniforms(u, { ...air, objects }); return u.uBoxFoot.value.y * RAIN.areaM[1]; };
    const asItWas = RAIN.box.under * base.box[2];
    expect(bornDeep([base, mk(0.02)])).toBeCloseTo(0.02, 6); // a box given, less deep: its depth is read
    expect(bornDeep([base, mk(0.01)])).toBeCloseTo(0.01, 6);
    for (const deep of [asItWas, 0.06, 0.08, 0.3]) expect(bornDeep([base, mk(deep)]), `${deep}`).toBeCloseTo(asItWas, 6); // as deep or deeper: under what it hangs from, as it was
    expect(bornDeep([mk(0.08)])).toBeCloseTo(RAIN.box.under * 0.08, 6); // nothing over it: the share of its own box, as it was
    // The width is not read from the fall's own box by this: the share under what it hangs from, whatever the depth.
    for (const deep of [0.01, 0.3]) { const u = own(); updateRainUniforms(u, { ...air, objects: [base, mk(deep)] }); expect(u.uBoxFoot.value.x * RAIN.areaM[0]).toBeCloseTo(RAIN.box.under * base.box[0] * RAIN.box.far.wide, 6); } // this fall is 0.2 m high, a high box: its share of that width is `far.wide`
    // Storm's and Warning's curtain is born as deep as it was (deeper than its base's share), on every size.
    for (const [address, layout] of STORMS) {
      const frame = frameOf(address, layout), held = rainHeld(frame.objects);
      expect(held?.over, `${address} ${layout}`).toBeTruthy();
      expect(bornDeep([...frame.objects]), `${address} ${layout}`).toBeCloseTo(RAIN.box.under * held!.over!.box[2], 6);
    }
    // The Map's fall is born across the lesser of the two, whatever depth the stage names for it.
    for (const layout of LAYOUTS) {
      const frame = frameOf('/map?kind=rain', layout), held = rainHeld(frame.objects);
      expect(held?.over, `map ${layout}`).toBeTruthy();
      expect(bornDeep([...frame.objects]), `map ${layout}`).toBeCloseTo(Math.min(held!.rain.box[2], RAIN.box.under * held!.over!.box[2]), 6);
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
    expect(RAIN_VERT).toContain('bool boxed = uBox.z > 0.0; float boxedBy = uBox.z, openBy = 1.0 - uBox.z; vec2 born = aSlot.yz; vec2 shadeMid = uAreaMid; vec2 shadeBy = uShade.xy;');
    const lines = RAIN_VERT.split('\n').filter((line) => /uBox/.test(line) && !/^\s*\/\//.test(line) && !/^uniform /.test(line));
    for (const line of lines) expect(line).toMatch(/boxed/);
    expect(SLOT).toContain('float slotLean(){ return slotLeanAt(aSlot2.x); }'); // the lean's law is one function, read over the fall
    expect(RAIN_VERT).toContain('lean = lean * openBy + slotLeanAt(uBox.x) * boxedBy;'); // and through a move the mix of the two leans, each by the same law
  });

  // The longer runs (the lead's word of Dec 7, 2026, 12:06 PM MT): a high box draws its drops' runs longer by its
  // height past RAIN.box.run[0], and a box no higher draws as it did. The Storm's and the Warning's strokes are held
  // (nothing built on them), so their boxes stand under that height on every size, and the Map's stand over it.
  it('draws longer runs in a box higher than RAIN.box.run says, and none in the Storm\'s', () => {
    const made = (address: string, layout: Layout) => { const u = own(); updateRainUniforms(u, { ...air, objects: frameOf(address, layout).objects }); return u; };
    const fall = (address: string, layout: Layout) => made(address, layout).uBox.value.x;
    const [from, share] = RAIN.box.run;
    for (const [address, layout] of STORMS) { expect(fall(address, layout), `${address} ${layout}`).toBeGreaterThan(0); expect(fall(address, layout), `${address} ${layout}`).toBeLessThan(from); }
    for (const layout of LAYOUTS) expect(fall('/map?kind=rain', layout), layout).toBeGreaterThan(2 * from);
    expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); // a run is never longer than the height it is reckoned from
    // One line, behind the box's own test, after the open rain's streak: at a height under the first number the max keeps the streak as it was.
    const text = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v)); // as the shader writes a number
    // The run is reckoned where the box is read (./setup.ts, uBoxOwn.x, since the jar's row of Dec 9, 2026: a miniature draws none), the same number as the line gave: the height past the first number times the share, and none under it.
    expect(RAIN_VERT).toContain('if (boxed) streak = max(streak, uBoxOwn.x * boxedBy);');
    for (const [address, layout] of STORMS) expect(made(address, layout).uBoxOwn.value.x, `${address} ${layout}`).toBe(0);
    for (const layout of LAYOUTS) expect(made('/map?kind=rain', layout).uBoxOwn.value.x, layout).toBeCloseTo((fall('/map?kind=rain', layout) - from) * share, 12);
    // The same high box is seen from far (RAIN.box.far): its marks are finer by the eased share, behind the same test of
    // the height, and its drops are born across less of the width under what it hangs from; the Storm's are as they were.
    expect(RAIN.box.far.fine).toBeGreaterThan(0); expect(RAIN.box.far.fine).toBeLessThan(1); expect(RAIN.box.far.wide).toBeGreaterThan(0); expect(RAIN.box.far.wide).toBeLessThan(1);
    expect(RAIN_VERT).toContain(`if (boxed && uBoxOwn.x > 0.0) minW *= openBy + ${text(RAIN.box.far.fine)} * boxedBy;`);
    const born = (address: string, layout: Layout) => { const u = own(), objects = frameOf(address, layout).objects; updateRainUniforms(u, { ...air, objects }); const held = rainHeld(objects)!; return u.uBoxFoot.value.x * RAIN.areaM[0] / (RAIN.box.under * (held.over?.box ?? held.rain.box)[0]); };
    for (const layout of LAYOUTS) expect(born('/map?kind=rain', layout), layout).toBeCloseTo(RAIN.box.far.wide, 9);
    for (const [address, layout] of STORMS) expect(born(address, layout), `${address} ${layout}`).toBeCloseTo(1, 9);
    expect(RAIN_VERT.indexOf('if (boxed) streak = max(')).toBeGreaterThan(RAIN_VERT.indexOf('float streak = max('));
    expect(RAIN_VERT.indexOf('if (boxed) streak = max(')).toBeLessThan(RAIN_VERT.indexOf('float hairLen = '));
  });

  // A miniature's own row (the lead's rulings of Dec 9, 2026, 2:22 and 3:33 AM MT; approved 16, the rain in a jar of
  // Places): a boxed rain whose stage says the size of its drops (RAIN.box.drops, mm) is a few even teardrops, every
  // one a bead, with no longer run behind it, falling PLUMB (a jar holds no wind); boxed whole it is ONE draw of
  // strokes at every level (the list's first run alone, its births taken as often as a list may be cut, so the one
  // run's births fill the loop) and none in the mirror. A boxed rain that says no size is as it was, to the number.
  it('draws a miniature\'s row by the stage\'s one value: one size, every drop a bead, plumb, one run and none in the mirror', () => {
    expect(RAIN.box.drops).toBe('drop');
    const objects = frameOf('/map?kind=rain', 'desktop').objects, said = (drop: number | undefined, boxed?: number) => objects.map((o) => (o.part === 'rain' ? { ...o, values: { ...o.values, ...(drop === undefined ? {} : { [RAIN.box.drops]: drop }), ...(boxed === undefined ? {} : { [RAIN.box.share]: boxed }) } } : o));
    const of = (list: readonly WorldObject[]) => { const u = own(); updateRainUniforms(u, { ...air, objects: list }); return u; };
    const plain = of(objects), none = of(said(0)), row = of(said(10)), moving = of(said(10, 0.5));
    // No size said, or 0: the box's longer run, the slots' own sizes, births taken once, the beads' own share and the wind's lean.
    for (const u of [plain, none]) {
      expect(u.uBoxOwn.value.toArray()).toEqual([plain.uBoxOwn.value.x, 0, 1]); expect(u.uBoxOwn.value.x).toBeGreaterThan(0);
      expect(u.uBeadOwn.value).toBe(RAIN.bead.apart); expect(u.uLeanK.value.x).not.toBe(0);
    }
    expect(none.uBoxFoot.value.toArray()).toEqual(plain.uBoxFoot.value.toArray());
    // The size said: no longer run and no finer marks of a far box, born across the whole share under what it hangs from, the miniature's own share of beads (LAB, row 625: none, every drop a streak), plumb.
    expect(row.uBoxOwn.value.toArray()).toEqual([0, 10, RAIN.flight.parts]);
    expect(row.uBeadOwn.value).toBe(1); // no layout said: every drop a bead
    // LAB (row 625): the share of beads is the layout's (the approved jars differ: streaks alone on iPhone, beads on iPad and Desktop), and a miniature's streak is drawn at a share of its length, eased by the box's share.
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) { const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout }); updateRainUniforms(u, { ...air, objects: said(10) }); expect(u.uBeadOwn.value, layout).toBe(RAIN.box.layoutBeads[layout]); expect(u.uBoxForm.value.toArray(), layout).toEqual([RAIN.box.layoutBeads[layout], RAIN.box.layoutStreak[layout], ...RAIN.box.layoutGone[layout]]); }
    expect(RAIN.box.layoutBeads.iphone).toBeLessThan(0); expect(RAIN.box.layoutBeads.ipad).toBeGreaterThan(0); expect(RAIN.box.layoutBeads.ipad).toBeLessThanOrEqual(1); expect(RAIN.box.layoutBeads.desktop).toBe(RAIN.box.layoutBeads.ipad);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) { expect(RAIN.box.layoutStreak[layout], layout).toBeGreaterThan(0); expect(RAIN.box.layoutStreak[layout], layout).toBeLessThanOrEqual(2); }
    // LAB (row 625, the lead's D1774): a miniature's count, size and line go by layout; no layout said, all three are 1 and the stage's size stands to the bit.
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) { const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout }); updateRainUniforms(u, { ...air, objects: said(10) }); expect(u.uBoxLay.value.toArray(), layout).toEqual([RAIN.box.layoutMore[layout], RAIN.box.layoutSize[layout], RAIN.box.layoutLine[layout], RAIN.box.layoutVary[layout]]); expect(u.uBoxOwn.value.y, layout).toBe(10 * RAIN.box.layoutSize[layout]); expect(-u.uBirths.value.z / RAIN.box.layoutMore[layout], layout).toBeCloseTo(-row.uBirths.value.z, 12); }
    expect(row.uBoxLay.value.toArray()).toEqual([1, 1, 1, 0]); expect(RAIN.box.layoutVary.iphone).toBeGreaterThanOrEqual(0); expect(RAIN.box.layoutVary.iphone).toBeLessThanOrEqual(1); expect(RAIN.box.layoutSize.iphone).toBe(1); expect(RAIN.box.layoutMore.iphone).toBeGreaterThan(1); expect(RAIN.box.layoutMore.ipad).toBeGreaterThan(1);
    expect(RAIN_VERT).toContain('if (boxed && uBoxOwn.y > 0.0) lineW *= 1.0 + (uBoxLay.z - 1.0) * boxedBy;');
    // LAB (row 625, the lead's D1774): a miniature's bead has a dark rim, but on the sun's side; the open rain's bead keeps none.
    expect(row.uJarRim.value.toArray()).toEqual([RAIN.box.rim.from, RAIN.box.rim.to, RAIN.box.rim.dark, RAIN.box.rim.clear]); expect(RAIN.box.rim.clear).toBeLessThan(1); expect(row.uSeen.value).toBe(RAIN.box.seen); expect(row.uJarLine.value).toBe(RAIN.box.lineSun); expect(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 }).uJarLine.value).toBe(0); expect(RAIN.box.seen).toBeGreaterThan(RAIN.hangSeen); expect(RAIN.box.rim.dark).toBeGreaterThan(0); expect(RAIN.box.rim.to).toBeGreaterThan(RAIN.box.rim.from); expect(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 }).uJarRim.value.toArray().slice(2)).toEqual([0, 1]); expect(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 }).uSeen.value).toBe(RAIN.hangSeen);
    expect(RAIN_FRAG).toContain('wedge = mix(wedge, smoothstep(uJarRim.x, uJarRim.y, bodyAt / max(r, 1e-3)) * (1.0 - max(dropRim, dropGlint)) * inBall * vKind.x, uJarRim.z);'); expect(RAIN_FRAG).toContain('float dropK = mix(uDropEdge.x * uJarRim.w, 1.0, max(max(dropRim, wedgeHid), dropGlint * uJarRim.z))'); expect([row.uDropRim.value.x, row.uDropRim.value.y]).toEqual([...RAIN.box.rim.lit]); expect(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 }).uDropRim.value.x).toBe(RAIN.drop.rim.from); expect(RAIN.box.letGo).toBeGreaterThan(0); expect(RAIN.box.lean).toBe(0); expect([row.uDropRim.value.z, row.uDropRim.value.w]).toEqual([...RAIN.box.rim.side]); expect([row.uBreak.value.z, row.uPart.value.z, row.uPart.value.w, row.uPartShape.value.y, row.uPartShape.value.z]).toEqual([1, 1, 1, 1, 1]); expect(RAIN.box.linePlain).toBe(1); expect([row.uBeadGlint.value.x, row.uBeadGlint.value.y]).toEqual([...RAIN.box.rim.glintAt]); expect([row.uBeadGlint.value.z, row.uBeadGlint.value.w]).toEqual([...RAIN.box.rim.glint]); expect(row.uDrop.value.z).toBe(RAIN.box.rim.hide); expect(RAIN.box.rim.hide).toBeLessThan(RAIN.drop.hide); expect(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 }).uDrop.value.z).toBe(RAIN.drop.hide); expect(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 }).uBeadGlint.value.z).toBe(RAIN.bead.glint.size); expect(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 }).uBreak.value.z).toBe(RAIN.lead.parts.gapLight); expect(RAIN_VERT).toContain('drop += endV * tr * boxedBy;');
    expect(row.uFoot.value.x).toBe(RAIN.box.foot); expect(RAIN.box.foot).toBeLessThan(RAIN.lead.foot.share); expect(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 }).uFoot.value.x).toBe(RAIN.lead.foot.share); // LAB (row 625): a miniature's streaks end plain; the open rain keeps its share
    expect(RAIN_VERT).toContain('if (boxed && uBoxOwn.y > 0.0) jarLen = 1.0 - (1.0 - uBoxForm.y * jarVary) * boxedBy;'); expect(RAIN_VERT).toContain('if (boxed && uBoxOwn.y > 0.0) back += (1.0 - back) * 1.0 * boxedBy;');
    // LAB (row 625, the lead's word of Dec 14, 10:12 AM MT, over D1769): a miniature's drop may thin to nothing between two shares of its fall, the layout's; from 1 on none thins and the fall reaches the plate, on every layout; the open rain and a far box never read it.
    for (const layout of ['ipad', 'desktop'] as const) { const [a, b] = RAIN.box.layoutGone[layout]; expect(a, layout).toBeGreaterThan(0); expect(b, layout).toBeGreaterThan(a); expect(a, layout).toBeGreaterThanOrEqual(0.5); expect(b, layout).toBeGreaterThan(1); }
    expect(RAIN.box.layoutGone.iphone[0]).toBeGreaterThanOrEqual(1); expect(RAIN.box.layoutGone.iphone[1]).toBeGreaterThan(RAIN.box.layoutGone.iphone[0]);
    expect(RAIN_VERT).toContain('vLead.y *= 1.0 - smoothstep(goneAt, goneAt + ' + RAIN.box.goneSoft + ', drop / max(y0, 1e-4)) * boxedBy;'); expect(RAIN.box.goneSoft).toBeLessThan(0.0625);
    expect(RAIN_VERT).toContain('jarEnd = 1.0 - smoothstep(goneAt - ' + RAIN.box.goneLong + ', goneAt, drop / max(y0, 1e-4)) * boxedBy; D *= jarEnd;'); expect(RAIN_VERT).toContain('streak *= jarLen * jarEnd;'); expect(RAIN.box.goneLong).toBeGreaterThanOrEqual(0.125); expect(RAIN.box.layoutGone.iphone[0] - RAIN.box.goneLong).toBeGreaterThanOrEqual(1); // LAB (row 625): no mark goes out in the air, it grows small first; iPhone's marks do not shrink inside the fall
    expect(row.uLeanK.value.x).toBe(0); expect(row.uLeanK.value.y).toBe(plain.uLeanK.value.y);
    expect(row.uBoxFoot.value.x).toBeCloseTo(plain.uBoxFoot.value.x / RAIN.box.far.wide, 12);
    // Through a move (the share between) the list's runs stand as they were and the wind's lean with them: only the box whole is the one run.
    expect(moving.uBoxOwn.value.toArray()).toEqual([0, 10, 1]); expect(moving.uLeanK.value.x).toBe(plain.uLeanK.value.x);
    // The one run: the list's first, at every phase of the loop, whatever the level cut the list into; a crown's question (from its landing) is not touched.
    const births = Array.from({ length: 6400 }, (_, i) => i / 6400), runs = flightParts(births, RAIN.flight.parts, 2);
    expect(runs.length).toBeGreaterThan(1);
    const rain = objects.find((o) => o.part === 'rain');
    try {
      updateRainWeather(row, rain, at); // the frame's update says the one run before the frame's draws
      for (let step = 0; step < 48; step++) expect(runs.filter((run) => partInFlight(run, step / 48, 0, 0.13)), `${step}`).toEqual([runs[0]]);
      const crowns = runs.filter((run) => partInFlight(run, 0.37, 0.2, 0.3)).length;
      updateRainWeather(moving, rain, at); // through a move, and where the next frame's rain says no size: the list's runs again
      expect(runs.filter((run) => partInFlight(run, 0.37, 0.2, 0.3)).length).toBe(crowns);
      expect(runs.filter((run) => partInFlight(run, 0.37, 0, 1)).length).toBe(runs.length);
      updateRainWeather(row, rain, at); updateRainWeather(plain, rain, at);
      expect(runs.filter((run) => partInFlight(run, 0.37, 0, 1)).length).toBe(runs.length);
    } finally { sayBoxedAir(0); }
    // None in the mirror, and the one coat of a box whole as it was.
    for (const [level, capture] of [['high', true], ['medium', false], ['low', false]] as [string, boolean][]) {
      expect(['mirror', 'behind', 'front'].map((pass) => rainCoats(row, pass, 'iphone', level, capture)), level).toEqual([0, 0, 2]);
      expect(['mirror', 'behind', 'front'].map((pass) => rainCoats(plain, pass, 'iphone', level, capture)), level).toEqual([1, 0, 2]);
    }
    // In the strokes: the size is read once, behind the box's own test, and every line that read the slot's size reads it; the age takes the birth by the row's count.
    expect(RAIN_VERT).toContain('float mm = aSlot.w; if (boxed && uBoxOwn.y > 0.0) mm = aSlot.w * openBy + uBoxOwn.y * boxedBy;');
    const code = RAIN_VERT.split('\n').map((line) => line.replace(/\/\/.*$/, '')).join('\n');
    expect(code.slice(code.indexOf('float mm = aSlot.w;')).match(/aSlot\.w/g)).toHaveLength(2); // its own line alone
    expect(RAIN_VERT).toContain('float age = fract(uLoop - aSlot.x * min(uBoxOwn.z, jarRuns())) * uLoopSec;');
    expect(SLOT).toContain('float slotAge(){ return fract(uLoop - aSlot.x) * uLoopSec; }'); // the same age where the count is 1
  });

  it('LAB: is drawn at 1 less the stage\'s kept share, so it comes as the kept thing thins; with none said it draws as it did', () => {
    expect(RAIN.box.kept).toBe('kept');
    const objects = frameOf('/map?kind=rain', 'desktop').objects, keeps = (kept: number | undefined) => objects.map((o) => (o.part === 'rain' && kept !== undefined ? { ...o, values: { ...o.values, [RAIN.box.kept]: kept } } : o));
    const of = (list: readonly WorldObject[]) => { const u = own(); updateRainUniforms(u, { ...air, objects: list }); return u; };
    const plain = of(objects).uLand.value;
    expect(plain).toBeGreaterThan(0);
    expect(of(keeps(0)).uLand.value).toBe(plain);
    expect(of(keeps(1)).uLand.value).toBe(0);
    expect(of(keeps(2)).uLand.value).toBe(0);
    expect(of(keeps(-1)).uLand.value).toBe(plain);
    expect(of(keeps(0.25)).uLand.value).toBeCloseTo(plain * 0.75, 12);
    // no step: a hundredth less kept is a hundredth more rain
    for (let i = 0; i < 100; i++) expect(of(keeps((i + 1) / 100)).uLand.value - of(keeps(i / 100)).uLand.value).toBeCloseTo(-plain / 100, 12);
    // the land's word after it keeps the share
    const list = keeps(0.5), u = own(); updateRainUniforms(u, { ...air, objects: list });
    expect(rainLandCame(list, 1)).toBe(true); expect(u.uLand.value).toBeCloseTo(rainLandAmount(1) * 0.5, 12);
    // an open rain reads nothing of it
    const open = frameOf('/', 'desktop').objects.map((o) => (o.part === 'rain' ? { ...o, values: { ...o.values, [RAIN.box.kept]: 0.5 } } : o));
    expect(open.some((o) => o.part === 'rain')).toBe(true); expect(rainHeld(open)).toBeNull();
    expect(of(open).uLand.value).toBe(of(frameOf('/', 'desktop').objects).uLand.value);
  });
});
