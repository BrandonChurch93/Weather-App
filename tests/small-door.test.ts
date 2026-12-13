// THE SMALL THINGS' DOOR BEHIND THE PRELOADER (kit/03-METHOD.md part 16; kit/FAULTS.md 162; the lead's ruling of
// Dec 7, 2026, 12:22 AM MT). The glass's REAL dress on a card that only writes down what it is asked to draw: a
// PROGRAM is a material's two texts, its defines, its side and whether it blends (what three.js keys a program by,
// of the things a dress sets); a BUFFER is a mesh first handed to the card (three.js makes a geometry's buffers at
// its first draw). After the door says no more: no program is made by anything this folder can draw, the ways in
// included; no buffer is made by the frame at rest nor by a bar of it.
import { NormalBlending, Vector2, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { openingObjects } from '../src/motion/opening';
import { stageFrame } from '../src/scenes';
// The kind a fixture's values hold: a page on Live data whose values give none has no weather known and stages no ring (D591; tests/stage-no-weather.test.ts).
import { KIND_VALUE, SHOWCASE_KIND } from '../src/scenes/settings';
import { cameraOf, type PartDrawer, type PartPass } from '../src/world';
import { dressGlass, GLASS_OVER_PASS, publishGlass } from '../src/world/glass/dress';
import { SMALL_GLASS } from '../src/world/family/settings';
import { boxPasses, clearDress, createHourRingDrawer, createIconBoxDrawer, registerSmallParts } from '../src/world/small';
import { holderMesh, programName } from '../src/world/small/door';
import { createIceDrawer } from '../src/world/small/ice';
import { createNightDrawer, NIGHT_PARTS } from '../src/world/small/night';
import { lightOf } from '../src/world/light/frame';
import { DOOR, DRAWN_CODES, ICE, ICON_BOX_PART, MIRRORED, OFF_VIEW, RING, RING_PART_NAME, RING_PASSES, RING_SHARE, SMALL_PX } from '../src/world/small/settings';
import { NIGHT_BODIES, TUBE_BUBBLES } from '../src/world/small/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
type Layout = 'desktop' | 'ipad' | 'iphone';
/** A card that draws nothing and writes down the programs and the meshes it is handed. */
function card() {
  const programs = new Set<string>(), buffers = new Set<object>();
  let draws = 0;
  const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial; geometry: object }[] }) { const mesh = scene.children[0]!, m = mesh.material; draws += 1; programs.add(`${m.vertexShader}\n${m.fragmentShader}\n${JSON.stringify(m.defines ?? {})}|${m.side}|${m.transparent === false && m.blending === NormalBlending}`); buffers.add(mesh.geometry); } };
  publishGlass(renderer as unknown as WebGLRenderer, { uRT: { value: new Vector2(800, 600) } });
  return { renderer: renderer as unknown as WebGLRenderer, count: () => ({ programs: programs.size, buffers: buffers.size, draws }) };
}
/** What `step` made: programs and buffers the card had not been handed before. */
function made(count: () => { programs: number; buffers: number; draws: number }, step: () => void): { programs: number; buffers: number } {
  const before = count(); step(); const after = count();
  return { programs: after.programs - before.programs, buffers: after.buffers - before.buffers };
}
const DAY = ['I01', 'I03', 'I06', 'I07', 'I09', 'I12', 'I17', 'I27', 'I25', 'I02', 'I12', 'I06'], OTHER = ['I06', 'I06', 'I01', 'I01', 'I17', 'I17', 'I09', 'I09', 'I25', 'I27', 'I07', 'I03'];
/** The frame of a layout at rest, its hours' icons `codes` in turn. */
function staged(layout: Layout, codes: readonly string[] = DAY, kind = ''): WorldFrame {
  const size = config.sizes[layout];
  const values = { get: (name: string) => { const hour = /^hour\[(\d+)\]\.icon$/.exec(name); return hour ? { raw: codes[Number(hour[1]) % codes.length]! } : name === KIND_VALUE ? { raw: SHOWCASE_KIND } : undefined; }, count: () => 0, ids: () => [] };
  return stageFrame({ address: parseAddress(kind ? `/?kind=${kind}` : '/', config), format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: values as never, config });
}
const DUSK = { sunDirection: [0.6, 0.2, -0.77], sunAltitudeDeg: 7.5 } as const;
/** One frame through a drawer, in the passes the pipeline hands it. */
function drawFrame(drawer: PartDrawer, frame: WorldFrame, objects: readonly WorldObject[], light: { sunDirection: readonly number[]; sunAltitudeDeg: number } | null = DUSK): void {
  const camera = cameraOf(frame);
  for (const name of ['mirror', 'glass-back', 'glass', GLASS_OVER_PASS] as const) if (drawer.passes?.includes(name)) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light, near: null }, frame, objects, camera } as unknown as PartPass);
}
const ringOf = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === RING_PART_NAME);
/** The door, called until it says no more; how many calls it took, and the most the card was handed in one call. */
function door(drawer: PartDrawer, renderer: WebGLRenderer, layout: Layout, count: () => { draws: number }): { calls: number; mostDraws: number } {
  let calls = 0, mostDraws = 0, more = true;
  while (more) { const before = count().draws; more = drawer.warmBuffers!(renderer, layout) === true; mostDraws = Math.max(mostDraws, count().draws - before); calls += 1; if (calls > 5000) throw new Error('the door never says no more'); }
  return { calls, mostDraws };
}
/** The opening of a frame, `steps` frames of it (src/motion/opening.ts): the ways in. */
const opening = (frame: WorldFrame, steps: number): WorldObject[][] => Array.from({ length: steps + 1 }, (_, n) => openingObjects(frame.objects, { sculpture: n / steps, weather: n > steps / 2, reducedMotion: false } as never).filter((object) => object.part === RING_PART_NAME));

describe('the hour ring behind the preloader (kit/FAULTS.md 162)', () => {
  for (const layout of ['ipad', 'iphone'] as const) {
    it(`${layout}: after the door, no program in anything the ring draws and no buffer at rest`, () => {
      const { renderer, count } = card(), ring = createHourRingDrawer({ renderer, config, seed: 1 });
      const frame = staged(layout), hours = ringOf(frame);
      expect(hours.length).toBeGreaterThan(12);
      // The frame behind the preloader stages the screen at rest: the door is handed it by the drawer's own draw.
      const first = made(count, () => drawFrame(ring, frame, hours));
      expect(first.programs).toBeGreaterThan(0);
      const through = door(ring, renderer, layout, count);
      // One counted piece a call: a dress made, or one program of one dress.
      expect(through.mostDraws).toBe(1);
      const total = count();
      // AT REST and through a bar of it (the mark's levels, MOTION 7.1): nothing.
      expect(made(count, () => drawFrame(ring, frame, hours))).toEqual({ programs: 0, buffers: 0 });
      expect(made(count, () => { for (let n = 1; n <= 48; n += 1) drawFrame(ring, { ...frame, motionBars: n / 48 }, hours); })).toEqual({ programs: 0, buffers: 0 });
      // THE WAYS IN: no program, and no buffer either since the stars left the eighths (Dec 12, 2026: every hour wears its one forming dress, which the door made; before, the stars' levels were made on the way in and this line asked for more than 0).
      const ways = made(count, () => { for (const objects of opening(frame, 48)) drawFrame(ring, frame, objects); });
      expect(ways).toEqual({ programs: 0, buffers: 0 });
      // A fade (reduced motion's way in), the sun's step, a low sun, the eye's step, a step of width over the two sizes' line, other codes, other kinds, the other layouts: no program.
      const steps: Record<string, () => void> = {
        fade: () => { for (let n = 1; n < 8; n += 1) drawFrame(ring, frame, hours.map((object) => ({ ...object, arrival: { way: 'fade', share: n / 8, vapour: 1, glass: 1, opacity: n / 8, weatherBorn: true } })) as unknown as WorldObject[]); },
        sun: () => drawFrame(ring, frame, hours, { sunDirection: [-0.2, 0.5, -0.8], sunAltitudeDeg: 40 }),
        lowSun: () => drawFrame(ring, frame, hours, { sunDirection: [0.6, 0.03, -0.8], sunAltitudeDeg: 2 }),
        eye: () => drawFrame(ring, { ...frame, camera: { ...frame.camera, position: [frame.camera.position[0] + 0.3, frame.camera.position[1] + 0.2, frame.camera.position[2]] } }, hours),
        wider: () => drawFrame(ring, { ...frame, camera: { ...frame.camera, focalPx: frame.camera.focalPx * 1.6 } }, hours),
        narrower: () => drawFrame(ring, { ...frame, camera: { ...frame.camera, focalPx: frame.camera.focalPx * 0.6 } }, hours),
        codes: () => { const other = staged(layout, OTHER); drawFrame(ring, other, ringOf(other)); },
        standIns: () => { const other = staged(layout, ['I02', 'I39', 'I20']); drawFrame(ring, other, ringOf(other)); },
        kinds: () => { for (const kind of ['clear_night', 'rainbow', 'thunderstorm', 'snow', 'northern_lights', 'fog']) { const other = staged(layout, DAY, kind); drawFrame(ring, other, ringOf(other)); for (const objects of opening(other, 8)) drawFrame(ring, other, objects); } },
        layouts: () => { for (const other of ['ipad', 'iphone'] as const) { const there = staged(other); drawFrame(ring, there, ringOf(there)); for (const objects of opening(there, 8)) drawFrame(ring, there, objects); } },
      };
      for (const [name, step] of Object.entries(steps)) expect(made(count, step).programs, name).toBe(0);
      expect(count().programs).toBe(total.programs);
      ring.dispose();
    });
  }

  it('with no frame of hours handed (the opening\'s first frame stages none), the door makes every program and no buffer of the frame at rest', () => {
    const { renderer, count } = card(), ring = createHourRingDrawer({ renderer, config, seed: 1 });
    const frame = staged('ipad');
    expect(opening(frame, 48)[0]).toEqual([]);
    drawFrame(ring, frame, []);
    door(ring, renderer, 'ipad', count);
    const rest = made(count, () => drawFrame(ring, frame, ringOf(frame)));
    expect(rest.programs).toBe(0);
    expect(rest.buffers).toBeGreaterThan(0);
    // Met again with the frame at rest in hand (the world meets every part again after a change of layout): then nothing more at rest.
    door(ring, renderer, 'ipad', count);
    expect(made(count, () => { for (let n = 0; n <= 48; n += 1) drawFrame(ring, { ...frame, motionBars: n / 48 }, ringOf(frame)); })).toEqual({ programs: 0, buffers: 0 });
    ring.dispose();
  });

  it('on a live page a move makes nothing after its first frame: the eye nears the ring while its hours go, and the tube\'s width, the eye\'s step and each hour\'s width stand as they stood at rest; a capture draws each frame from the frame alone', () => {
    for (const capture of [false, true]) {
      const { renderer, count } = card(), ring = createHourRingDrawer({ renderer, config, seed: 1 });
      const still = staged('ipad', DAY.filter((code) => code !== 'I07') /* the stars still go by the eighths, a dress a step (the lead's ruling of Dec 9, 2026, 6:22 PM MT) */), frame: WorldFrame = { ...still, format: { ...still.format, capture, tier: capture ? 'final' : 'high' } }, hours = ringOf(frame).filter((object) => typeof object.values.hour === 'number');
      const all = ringOf(frame), mid = [0, 1, 2].map((k) => hours.reduce((sum, object) => sum + object.at.position[k]!, 0) / hours.length);
      drawFrame(ring, frame, all); door(ring, renderer, 'ipad', count); drawFrame(ring, frame, all);
      // The move: forty frames, the eye a fifth of its way nearer the ring and a little aside, every hour thinning to nothing.
      const step = (n: number): void => { const s = n / 40, eye = frame.camera.position; drawFrame(ring, { ...frame, camera: { ...frame.camera, position: [eye[0] + (mid[0]! - eye[0]) * 0.2 * s + 0.3 * s, eye[1] + (mid[1]! - eye[1]) * 0.2 * s + 0.2 * s, eye[2] + (mid[2]! - eye[2]) * 0.2 * s] } }, all.map((object) => ({ ...object, arrival: { way: 'form', share: 1 - s, glass: 1 - s, vapour: 1, opacity: 1 - s / 2, weatherBorn: false } })) as unknown as WorldObject[]); };
      const first = made(count, () => step(1)), rest = made(count, () => { for (let n = 2; n < 40; n += 1) step(n); });
      expect(first.programs + rest.programs, `capture ${capture}`).toBe(0);
      if (capture) expect(rest.buffers).toBeGreaterThan(0); else expect(rest.buffers).toBe(0);
      // Whole again where it stood: nothing.
      expect(made(count, () => drawFrame(ring, frame, all))).toEqual({ programs: 0, buffers: 0 });
      ring.dispose();
    }
  });

  it('a step of the level makes nothing: the door has the ring at rest at every level (settings: RING_SHARE)', () => {
    for (const layout of ['ipad', 'iphone'] as const) {
      const { renderer, count } = card(), ring = createHourRingDrawer({ renderer, config, seed: 1 });
      const capture = staged(layout), hours = ringOf(capture), at = (tier: 'high' | 'medium' | 'low'): WorldFrame => ({ ...capture, format: { ...capture.format, tier, capture: false } });
      drawFrame(ring, at('high'), hours);
      door(ring, renderer, layout, count);
      for (const tier of ['high', 'medium', 'low', 'high'] as const) expect(made(count, () => drawFrame(ring, at(tier), hours)), `${layout} ${tier}`).toEqual({ programs: 0, buffers: 0 });
      ring.dispose();
    }
  });

  it('the door asks the glass for every pass a row of RING_SHARE names on either layout and for no other: no program of the water\'s image, which no page draws the ring in (settings: RING_PASSES; the lead\'s ruling of Dec 7, 2026, 11:23 AM MT)', () => {
    const named = new Set(Object.values(RING_SHARE).flatMap((levels) => Object.values(levels).flatMap((row) => [...row.own, ...row.hours])));
    expect([...named].sort()).toEqual([...RING_PASSES].sort());
    expect(RING_PASSES).not.toContain('mirror');
  });

  it('with no frame of hours handed before the door, a step of the level still makes no program on either layout, whatever the day (kit/03-METHOD.md line 304)', () => {
    for (const layout of ['ipad', 'iphone'] as const) for (const codes of [DAY, OTHER]) {
      const { renderer, count } = card(), ring = createHourRingDrawer({ renderer, config, seed: 1 });
      const capture = staged(layout, codes), hours = ringOf(capture), at = (tier: 'high' | 'medium' | 'low'): WorldFrame => ({ ...capture, format: { ...capture.format, tier, capture: false } });
      // The opening's first frame stages no hour: the door has every dress the ring can wear at any level and no frame at rest.
      drawFrame(ring, at('high'), []);
      door(ring, renderer, layout, count);
      for (const tier of ['high', 'medium', 'low', 'high'] as const) expect(made(count, () => drawFrame(ring, at(tier), hours)).programs, `${layout} ${tier}`).toBe(0);
      ring.dispose();
    }
  });

  it('asked by name before a frame is drawn, the door makes the ring of the frame it is handed; at the step `fill` it is done in one call and makes nothing (the world\'s `warmPart`)', () => {
    for (const layout of ['ipad', 'iphone'] as const) {
      const { renderer, count } = card(), ring = createHourRingDrawer({ renderer, config, seed: 1 });
      const capture = staged(layout), hours = ringOf(capture), at = (tier: 'high' | 'medium' | 'low'): WorldFrame => ({ ...capture, format: { ...capture.format, tier, capture: false } });
      // Nothing has been drawn: the door's third word is the frame that will be, its fourth the step behind the cover.
      let calls = 0;
      while (ring.warmBuffers!(renderer, layout, at('high'), 'empty') === true) { calls += 1; if (calls > 5000) throw new Error('the door never says no more'); }
      // A door before the first frame reckons the frame's light as the pipeline will (the world's `lightOf`, src/world/light/frame.ts; the lead's word of Dec 7, 2026, 7:42 AM MT): with that light, the first frame and a step of the level make nothing.
      for (const tier of ['high', 'medium', 'low', 'high'] as const) expect(made(count, () => drawFrame(ring, at(tier), hours, lightOf(at(tier)))), `${layout} ${tier}`).toEqual({ programs: 0, buffers: 0 });
      // With another light no program is made; the bodies keyed by the light (the tube and its core by the sun's step, the half sun by the hour) are buffers of that light.
      expect(made(count, () => drawFrame(ring, at('high'), hours)).programs, layout).toBe(0);
      // After the cover, and after a frame: `fill` answers done at once, and the card is handed nothing.
      const before = count();
      expect(ring.warmBuffers!(renderer, layout, at('high'), 'fill')).toBe(false);
      expect(count()).toEqual(before);
      ring.dispose();
    }
  });

  it('where no pipeline stands the door does nothing and says more', () => {
    const { renderer, count } = card(), ring = createHourRingDrawer({ renderer, config, seed: 1 });
    publishGlass(renderer, null);
    for (let n = 0; n < 400; n += 1) expect(ring.warmBuffers!(renderer, 'iphone')).toBe(true);
    expect(count().draws).toBe(0);
    ring.dispose();
  });

  it('no text of the tube reads the ring\'s radius: its bend is over the glass\'s floor at the stage\'s radius, and at the door\'s', () => {
    for (const layout of ['ipad', 'iphone'] as const) {
      const hours = ringOf(staged(layout)).filter((object) => typeof object.values.hour === 'number');
      const cx = hours.reduce((sum, object) => sum + object.at.position[0], 0) / hours.length, cy = hours.reduce((sum, object) => sum + object.at.position[1], 0) / hours.length;
      const radius = Math.hypot(hours[0]!.at.position[0] - cx, hours[0]!.at.position[1] - cy);
      expect(radius * RING.ticks.tube).toBeGreaterThanOrEqual(SMALL_GLASS.floorM);
    }
    expect(DOOR.ringM * RING.ticks.tube).toBeGreaterThanOrEqual(SMALL_GLASS.floorM);
  });
});

describe('the icon boxes behind the preloader (kit/FAULTS.md 162)', () => {
  const codes = DRAWN_CODES as readonly string[];
  const icons = (size: number, phase: number, state: string | null = null, only: readonly string[] = codes) => only.map((code, n) => ({ id: `t:${code}`, code, rect: { x: 40 + (n % 12) * 70, y: 100 + Math.floor(n / 12) * 70, width: size, height: size }, phase, state, panel: n % 2 ? 'now' : null }));
  const framed = (size: number, phase: number, state: string | null = null, only: readonly string[] = codes): WorldFrame => ({ ...staged('desktop'), icons: icons(size, phase, state, only) as never });

  it('after the door, no program in anything a box draws and no buffer at rest', () => {
    const { renderer, count } = card(), boxes = createIconBoxDrawer({ renderer, config, seed: 1 });
    expect(DOOR.smallPx).toBeLessThanOrEqual(SMALL_PX);
    expect(DOOR.mediumPx).toBeGreaterThan(SMALL_PX);
    // The opening's first frame: every box is in the frame, none has begun to arrive, nothing is drawn.
    const none = made(count, () => drawFrame(boxes, framed(30, 0), []));
    expect(none).toEqual({ programs: 0, buffers: 0 });
    const through = door(boxes, renderer, 'desktop', count);
    expect(through.mostDraws).toBe(1);
    const total = count();
    if (process.env.SMALL_DOOR_SAYS) console.log(`BOXDOOR programs ${total.programs}`);
    // AT REST, and through a bar of it: nothing.
    expect(made(count, () => { for (let n = 0; n <= 16; n += 1) drawFrame(boxes, { ...framed(30, 1), motionBars: n / 16 }, []); })).toEqual({ programs: 0, buffers: 0 });
    // Arriving, another size, the two sizes' line crossed, mirrored, a low sun, reduced motion, a code this folder does not make: no program.
    const steps: Record<string, () => void> = {
      arriving: () => { for (let n = 1; n < 8; n += 1) drawFrame(boxes, framed(30, n / 8), []); },
      size44: () => drawFrame(boxes, framed(44, 1), []),
      medium: () => drawFrame(boxes, framed(64, 1), []),
      mediumArriving: () => { for (let n = 1; n < 8; n += 1) drawFrame(boxes, framed(64, n / 8), []); },
      mirrored: () => { for (const size of [30, 64]) for (const phase of [0.5, 1]) drawFrame(boxes, framed(size, phase, MIRRORED), []); },
      lowSun: () => drawFrame(boxes, framed(30, 1), [], { sunDirection: [0.6, 0.02, -0.8], sunAltitudeDeg: 1 }),
      reduced: () => drawFrame(boxes, { ...framed(30, 1), reducedMotion: true }, []),
      standIns: () => drawFrame(boxes, framed(30, 1, null, ['I02', 'I39', 'I20', 'I33']), []),
      kinds: () => { for (const kind of ['clear_night', 'northern_lights', 'thunderstorm']) drawFrame(boxes, { ...staged('desktop', DAY, kind), icons: icons(30, 1) as never }, []); },
    };
    for (const [name, step] of Object.entries(steps)) expect(made(count, step).programs, name).toBe(0);
    expect(count().programs).toBe(total.programs);
    boxes.dispose();
  });
  it('on a live page a box in a move keeps the metres it stood at: the eye\'s lens changes while the boxes go, and nothing is made; back at rest nothing; a capture draws each frame from the frame alone (STAGE\'s read of Dec 11, 2026, 10:12 PM MT: 2 bodies a frame in Now to Storm)', () => {
    const row = ['I17', 'I17', 'I12', 'wind', 'drop'];
    for (const capture of [false, true]) {
      const { renderer, count } = card(), boxes = createIconBoxDrawer({ renderer, config, seed: 1 });
      const still = framed(30, 1, null, row), rest: WorldFrame = { ...still, format: { ...still.format, capture, tier: capture ? 'final' : 'high' } };
      drawFrame(boxes, rest, []); door(boxes, renderer, 'desktop', count); drawFrame(boxes, rest, []);
      // The move: forty frames, the lens a tenth longer by its end, every box thinning to nothing.
      const step = (n: number): void => drawFrame(boxes, { ...rest, camera: { ...rest.camera, focalPx: rest.camera.focalPx * (1 + (0.1 * n) / 40) }, icons: icons(30, 1 - n / 40, null, row) as never }, []);
      const moved = made(count, () => { for (let n = 1; n < 40; n += 1) step(n); });
      expect(moved.programs, `capture ${capture}`).toBe(0);
      if (capture) expect(moved.buffers).toBeGreaterThan(0); else expect(moved.buffers).toBe(0);
      // The lens alone moving, every box whole (a move that keeps its boxes): nothing either, live.
      const whole = made(count, () => { for (let n = 1; n < 8; n += 1) drawFrame(boxes, { ...rest, camera: { ...rest.camera, focalPx: rest.camera.focalPx * (1 + (0.1 * n) / 40) } }, []); });
      if (!capture) expect(whole).toEqual({ programs: 0, buffers: 0 });
      // At rest where it stood: nothing (the second frame at rest is the frame's own width again).
      expect(made(count, () => { drawFrame(boxes, rest, []); drawFrame(boxes, rest, []); }), `capture ${capture}`).toEqual({ programs: 0, buffers: 0 });
      boxes.dispose();
    }
  });
  it('the boxes\' door asks the glass for `glass` alone: a box is drawn in `glass` or in the pass after the panels, which the glass draws by the same program, and in no other (the lead\'s ruling of Dec 7, 2026, 12:47 PM MT, 8)', () => {
    for (const boxes of [[], [{ over: false }], [{ over: true }], [{ over: false }, { over: true }]]) expect(boxPasses(boxes).filter((name) => name !== 'glass' && name !== GLASS_OVER_PASS)).toEqual([]);
  });
});

describe('the icon boxes at the door by name (the world\'s `partsOf` and `warmPart`)', () => {
  const boxed = (phase: number, diagnostic: string | null = null): WorldFrame => { const frame = staged('desktop'); return { ...frame, format: { ...frame.format, diagnostic }, icons: (DRAWN_CODES as readonly string[]).slice(0, 6).map((code, n) => ({ id: `t:${code}`, code, rect: { x: 40 + n * 70, y: 100, width: 30, height: 30 }, phase, state: null, panel: null })) as never }; };

  it('the part says by its third word whether a frame has a box to draw: no object of a frame names it', () => {
    const words = new Map<string, ((frame: WorldFrame) => boolean) | undefined>();
    registerSmallParts((name, _factory, without) => { words.set(name, without); });
    const without = words.get(ICON_BOX_PART)!;
    expect(boxed(1).objects.some((object) => object.part === ICON_BOX_PART)).toBe(false);
    // A box that has not begun to arrive counts: the door is met before it is drawn.
    expect(without(boxed(1))).toBe(true);
    expect(without(boxed(0))).toBe(true);
    expect(without({ ...boxed(1), icons: [] })).toBe(false);
    expect(without({ ...boxed(1), icons: boxed(1).icons.map((icon) => ({ ...icon, code: 'no-such-code' })) })).toBe(false);
    expect(without(boxed(1, OFF_VIEW))).toBe(false);
    // Only the boxes' part, the tube's bubbles (./tube.ts: they read the stage's tube and have no object of their own) and the streams' bubbles on Wind (./windbubbles.ts: they read the stage's figure) have the word: the others are named by a frame's objects.
    expect([...words].filter(([, word]) => word).map(([name]) => name)).toEqual([ICON_BOX_PART, TUBE_BUBBLES.part, 'wind-bubbles']);
    const tubed = words.get(TUBE_BUBBLES.part)!;
    expect(tubed(boxed(1))).toBe(boxed(1).objects.some((object) => object.part === TUBE_BUBBLES.tube));
  });

  it('handed the frame that will be drawn, the door makes its boxes: the first frame makes nothing; at `fill` it is done at once', () => {
    const { renderer, count } = card(), boxes = createIconBoxDrawer({ renderer, config, seed: 1 });
    let calls = 0;
    while (boxes.warmBuffers!(renderer, 'desktop', boxed(0), 'empty') === true) { calls += 1; if (calls > 5000) throw new Error('the door never says no more'); }
    expect(made(count, () => { for (let n = 0; n <= 8; n += 1) drawFrame(boxes, { ...boxed(1), motionBars: n / 8 }, []); })).toEqual({ programs: 0, buffers: 0 });
    const before = count();
    expect(boxes.warmBuffers!(renderer, 'desktop', boxed(1), 'fill')).toBe(false);
    expect(count()).toEqual(before);
    boxes.dispose();
  });
});

describe('a program\'s name (src/world/small/door.ts)', () => {
  it('leaves out every number but the glass\'s floor, and reads which options a dress names', () => {
    const one = programName({ pieced: false, opts: { grade: 'light', floorM: 0.0002, blur: 1, milk: { lobes: [[0, 0, 0, 1]], amount: 2 } } as never });
    expect(programName({ pieced: false, opts: { grade: 'light', floorM: 0.0002, blur: 0.3, milk: { lobes: [[1, 2, 3, 4]], amount: 9 } } as never })).toBe(one);
    expect(programName({ pieced: true, opts: { grade: 'light', floorM: 0.0002, blur: 1, milk: { lobes: [[0, 0, 0, 1]], amount: 2 } } as never })).not.toBe(one);
    expect(programName({ pieced: false, opts: { grade: 'full', floorM: 0.0002, blur: 1, milk: { lobes: [[0, 0, 0, 1]], amount: 2 } } as never })).not.toBe(one);
    expect(programName({ pieced: false, opts: { grade: 'light', floorM: 0.0004, blur: 1, milk: { lobes: [[0, 0, 0, 1]], amount: 2 } } as never })).not.toBe(one);
    expect(programName({ pieced: false, opts: { grade: 'light', floorM: 0.0002, blur: 1, milk: { lobes: [[0, 0, 0, 1], [0, 0, 0, 1]], amount: 2 } } as never })).not.toBe(one);
    expect(programName({ pieced: false, opts: { grade: 'light', floorM: 0.0002, blur: 1 } as never })).not.toBe(one);
  });
  it('leaves the lit rim\'s tint out: on the card the glass\'s real materials are the same texts with a tint and without (the lead\'s ruling of Dec 7, 2026, 7:50 AM MT)', () => {
    const { renderer, count } = card(), plain = clearDress('small'), tinted = { ...plain, rimTint: [1, 0.5, 0.1] as const };
    const texts = (opts: typeof plain) => made(count, () => { const dress = dressGlass(renderer, holderMesh(false), opts); while (dress.warmBuffers()) { /* one program a call */ } dress.dispose(); }).programs;
    expect([texts(plain) > 0, texts(tinted), programName({ pieced: false, opts: tinted }) === programName({ pieced: false, opts: plain })]).toEqual([true, 0, true]);
  });
});

describe('the night bodies behind the preloader (kit/FAULTS.md 162)', () => {
  const KINDS = ['clear_night', 'partly_cloudy_night', 'full_moon', 'stars', 'northern_lights'];
  for (const layout of ['desktop', 'iphone'] as const) {
    it(`${layout}: after the door, no program in anything a night body draws and no buffer at rest; the small stars at rest are one draw a pass`, () => {
      let parts = 0;
      for (const kind of KINDS) {
        const frame = staged(layout, DAY, kind);
        for (const part of [...NIGHT_PARTS, ICE.part]) {
          const objects = frame.objects.filter((object) => object.part === part);
          if (objects.length === 0) continue;
          parts += 1;
          const { renderer, count } = card(), body = part === ICE.part ? createIceDrawer({ renderer, config, seed: 1 }) : createNightDrawer(part)({ renderer, config, seed: 1 });
          // Behind the preloader the frame's objects are handed while they are still on their way in: the door makes them as they stand at rest.
          drawFrame(body, frame, openingObjects(frame.objects, { sculpture: 0.5, weather: false, reducedMotion: false } as never).filter((object) => object.part === part));
          const through = door(body, renderer, layout, count);
          expect(through.mostDraws, part).toBeLessThanOrEqual(1);
          const before = count().draws;
          expect(made(count, () => drawFrame(body, frame, objects)), part).toEqual({ programs: 0, buffers: 0 });
          // The stars of a part at rest: one draw a pass, however many they are (they were a draw a star).
          if (part.endsWith('small-stars')) { expect(objects.length, part).toBeGreaterThan(1); expect(count().draws - before, part).toBe(body.passes!.length); }
          expect(made(count, () => { for (let n = 1; n <= 48; n += 1) drawFrame(body, { ...frame, motionBars: n / 48 }, objects); }), part).toEqual({ programs: 0, buffers: 0 });
          // The ways in, and the fade: no program.
          expect(made(count, () => { for (let n = 0; n <= 48; n += 1) drawFrame(body, frame, openingObjects(frame.objects, { sculpture: n / 48, weather: n > 24, reducedMotion: false } as never).filter((object) => object.part === part)); }).programs, part).toBe(0);
          expect(made(count, () => { for (let n = 1; n < 8; n += 1) drawFrame(body, frame, objects.map((object) => ({ ...object, arrival: { way: 'fade', share: n / 8, vapour: 1, glass: 1, opacity: n / 8, weatherBorn: true } })) as unknown as WorldObject[]); }).programs, part).toBe(0);
          body.dispose();
        }
      }
      expect(parts).toBe(NIGHT_PARTS.length + 1);
    });
  }

  it('asked by name before a frame is drawn, a night body\'s door and the ice crystals\' make the frame they are handed; at the step `fill` they are done at once and make nothing', () => {
    for (const layout of ['desktop', 'iphone'] as const) for (const kind of KINDS) {
      const frame = staged(layout, DAY, kind);
      for (const part of [...NIGHT_PARTS, ICE.part]) {
        const objects = frame.objects.filter((object) => object.part === part);
        if (objects.length === 0) continue;
        const { renderer, count } = card(), body = part === ICE.part ? createIceDrawer({ renderer, config, seed: 1 }) : createNightDrawer(part)({ renderer, config, seed: 1 });
        let calls = 0;
        while (body.warmBuffers!(renderer, layout, frame, 'empty') === true) { calls += 1; if (calls > 5000) throw new Error('the door never says no more'); }
        expect(made(count, () => drawFrame(body, frame, objects)), `${layout} ${part}`).toEqual({ programs: 0, buffers: 0 });
        const before = count();
        expect(body.warmBuffers!(renderer, layout, frame, 'fill'), part).toBe(false);
        expect(count(), part).toEqual(before);
        body.dispose();
      }
    }
  });

  it('every part of small stars stages as many stars as its table has sizes, on every layout (the one body the door makes is made by the table\'s count)', () => {
    const met = new Set<string>(), sizesOf = (part: string) => { const body = NIGHT_BODIES[part]!; return body.form === 'star' ? body.sizes : undefined; };
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const kind of KINDS) {
      const frame = staged(layout, DAY, kind);
      for (const part of NIGHT_PARTS) {
        const sizes = sizesOf(part), stars = frame.objects.filter((object) => object.part === part).length;
        if (!sizes || stars === 0) continue;
        met.add(part);
        expect(stars, `${layout} ${kind} ${part}`).toBe(sizes.length);
      }
    }
    expect([...met].sort()).toEqual(NIGHT_PARTS.filter((part) => sizesOf(part)).sort());
  });

  it('a move to another night kind makes no program: the doors of the kind the page opened at make every night body\'s', () => {
    for (const layout of ['desktop', 'iphone'] as const) for (const from of KINDS) {
      const { renderer, count } = card(), first = staged(layout, DAY, from);
      const drawers = new Map(NIGHT_PARTS.map((part) => [part, createNightDrawer(part)({ renderer, config, seed: 1 })] as const));
      // The frame asks a door by the parts its opening frame holds, and no other.
      for (const part of NIGHT_PARTS) if (first.objects.some((object) => object.part === part)) { let calls = 0; while (drawers.get(part)!.warmBuffers!(renderer, layout, first, 'empty') === true) { calls += 1; if (calls > 5000) throw new Error('the door never says no more'); } }
      for (const to of KINDS) {
        if (to === from) continue;
        const frame = staged(layout, DAY, to);
        for (const part of NIGHT_PARTS) {
          const objects = frame.objects.filter((object) => object.part === part), body = drawers.get(part)!;
          if (objects.length === 0) continue;
          // On its way in at every grade a body can be handed, then at rest.
          expect(made(count, () => {
            for (let glass = 0; glass <= 8; glass += 1) for (let here = 1; here <= 8; here += 1) drawFrame(body, frame, objects.map((object) => ({ ...object, arrival: { way: 'form', share: 0.5, vapour: here / 8, glass: glass / 8, opacity: 1, weatherBorn: true } })) as unknown as WorldObject[]);
            drawFrame(body, frame, objects);
          }).programs, `${layout} ${from} to ${to}: ${part}`).toBe(0);
        }
      }
      for (const body of drawers.values()) body.dispose();
    }
  });
});
