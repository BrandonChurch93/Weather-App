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

// The glint (Dec 11, 2026; settings: TONIGHT_GLINT; MOTION 7.3 and line 285).
import { tonightGlint } from '../src/world/small/motion';
import { TONIGHT_GLINT } from '../src/world/small/settings';
import { MOTION as SHARED_MOTION } from '../src/world/shared/motion';
describe('the small things: Tonight\'s glint', () => {
  const all = SHARED_MOTION.loopBars * SHARED_MOTION.beatsPerBar, barsOfBeat = (beat: number): number => beat / SHARED_MOTION.beatsPerBar;
  const on = (bars: number, phase: number, reduced = false): number => tonightGlint(bars, phase, TONIGHT_GLINT.riseBeats, TONIGHT_GLINT.fadeBeats, reduced);
  it('is whole at the instant the loop stands at i ÷ n, for every hour of nine and of five (MOTION 7.3, Tests)', () => {
    for (const n of [9, 5]) for (let i = 0; i < n; i += 1) expect(on(barsOfBeat((all * i) / n), i / n)).toBeCloseTo(1, 9);
  });
  it('rises over a quarter of a beat and fades over half a beat, and is out for the rest of the loop: one a loop', () => {
    const phase = 3 / 9, at = (all * 3) / 9;
    expect(on(barsOfBeat(at - TONIGHT_GLINT.riseBeats / 2), phase)).toBeCloseTo(0.5, 9);
    expect(on(barsOfBeat(at - TONIGHT_GLINT.riseBeats), phase)).toBeCloseTo(0, 9);
    expect(on(barsOfBeat(at + TONIGHT_GLINT.fadeBeats / 2), phase)).toBeCloseTo(0.5, 9);
    expect(on(barsOfBeat(at + TONIGHT_GLINT.fadeBeats), phase)).toBeCloseTo(0, 9);
    let lit = 0; const steps = 960;
    for (let k = 0; k < steps; k += 1) if (on((SHARED_MOTION.loopBars * k) / steps, phase) > 0) lit += 1;
    expect(lit / steps).toBeLessThan((TONIGHT_GLINT.riseBeats + TONIGHT_GLINT.fadeBeats) / all + 0.01);
    expect(TONIGHT_GLINT.riseBeats).toBe(0.25); expect(TONIGHT_GLINT.fadeBeats).toBe(0.5);
  });
  it('the first hour\'s rise lies at the end of the loop before, and the loop closes', () => {
    expect(on(SHARED_MOTION.loopBars - barsOfBeat(TONIGHT_GLINT.riseBeats / 2), 0)).toBeCloseTo(0.5, 9);
    expect(on(0.3, 4 / 9)).toBeCloseTo(on(0.3 + SHARED_MOTION.loopBars, 4 / 9), 9);
  });
  it('with reduced motion fires in every other loop (MOTION line 137)', () => {
    const phase = 4 / 9, at = barsOfBeat((all * 4) / 9);
    expect(on(at, phase, true)).toBeCloseTo(1, 9);
    expect(on(at + SHARED_MOTION.loopBars, phase, true)).toBe(0);
    expect(on(at + 2 * SHARED_MOTION.loopBars, phase, true)).toBeCloseTo(1, 9);
  });
});

// The film's cue for the glint (Dec 12, 2026; settings: TONIGHT_CUE; cut/CUTLIST.json, tour:hours: "The hour sculptures glint in order from now, one on each half beat of the bar").
import { tonightCuedGlint } from '../src/world/small/motion';
import { TONIGHT_CUE } from '../src/world/small/settings';
import { cuesForTheApp, filmEventCues } from '../src/film/events';
import { eventsForDrawers, eventsOfFrame } from '../src/motion/events';

describe('Tonight\'s glint under the film\'s cue', () => {
  const START = 19, beat = (beats: number): number => START + beats / SHARED_MOTION.beatsPerBar;
  const on = (bars: number, index: number): number => tonightCuedGlint(bars, START, index, TONIGHT_CUE.everyBeats, TONIGHT_GLINT.riseBeats, TONIGHT_GLINT.fadeBeats);
  it('each hour starts its star on its own half beat from now, peaks a quarter beat on and is gone three quarters on', () => {
    for (let index = 0; index < 9; index += 1) {
      const at = index * TONIGHT_CUE.everyBeats;
      expect(on(beat(at) - 1e-6, index)).toBe(0);
      expect(on(beat(at + TONIGHT_GLINT.riseBeats / 2), index)).toBeCloseTo(0.5, 9);
      expect(on(beat(at + TONIGHT_GLINT.riseBeats), index)).toBeCloseTo(1, 9);
      expect(on(beat(at + TONIGHT_GLINT.riseBeats + TONIGHT_GLINT.fadeBeats / 2), index)).toBeCloseTo(0.5, 9);
      expect(on(beat(at + TONIGHT_GLINT.riseBeats + TONIGHT_GLINT.fadeBeats), index)).toBeCloseTo(0, 9);
    }
    // In order: at each half beat's peak the hour of that place is the brightest of the nine.
    for (let k = 0; k < 8; k += 1) {
      const lit = Array.from({ length: 9 }, (_, index) => on(beat(k * TONIGHT_CUE.everyBeats + TONIGHT_GLINT.riseBeats), index));
      expect(lit.indexOf(Math.max(...lit))).toBe(k);
    }
  });
  it('the cue sheet\'s cue reaches Tonight\'s drawers through its whole bar, and no other screen\'s', () => {
    const cue = filmEventCues().find((one) => one.on === TONIGHT_CUE.on)!, cues = cuesForTheApp();
    expect(cue.cue).toBe('tour:hours'); expect(cue.name).toBe(TONIGHT_CUE.name);
    for (const beats of [0, 0.5, 2, 3.99]) {
      const running = eventsOfFrame({ seed: 1, kind: 'partly_cloudy', motionBars: cue.atBars + beats / SHARED_MOTION.beatsPerBar, moves: [], cues, reducedMotion: false });
      const mine = (screen: string | null) => eventsForDrawers(running, ['partly_cloudy', undefined, undefined], screen).filter((one) => one.name === TONIGHT_CUE.name && one.by === 'cue' && one.on === TONIGHT_CUE.on);
      expect(mine('tonight'), `beat ${beats}`).toHaveLength(1);
      expect(mine('tonight')[0].startBars).toBeCloseTo(cue.atBars, 9);
      expect(mine('week')).toHaveLength(0); expect(mine('now')).toHaveLength(0); expect(mine(null)).toHaveLength(0);
    }
    const before = eventsOfFrame({ seed: 1, kind: 'partly_cloudy', motionBars: cue.atBars - 0.01, moves: [], cues, reducedMotion: false });
    const after = eventsOfFrame({ seed: 1, kind: 'partly_cloudy', motionBars: cue.atBars + 1, moves: [], cues, reducedMotion: false });
    expect(eventsForDrawers(before, [], 'tonight').some((one) => one.on === TONIGHT_CUE.on)).toBe(false);
    expect(eventsForDrawers(after, [], 'tonight').some((one) => one.on === TONIGHT_CUE.on)).toBe(false);
  });
});
