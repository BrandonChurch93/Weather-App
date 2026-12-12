// THE FILM'S DRIP ON THIS WEEK (cut/CUTLIST.json, `tour:drip`, bar 22.1: "A drop falls from each rainy day's icon, the second on 22.3"; SMALL ICONS' find of Dec 12, 2026, 2:56 AM MT: the cue
// reached no drawer). Held here: the cued drop's own way (nothing at its let-go, whole by a share of its fall, down ever faster, sunk and gone); where it falls (beside the first lane, right then
// left); which event is the cue; and on a real frame of This Week (`stageFrame`) with a dress that only counts: under the cue each rainy day's icon draws its drops once more for the cued drop, the
// first from the cue's start and the second two beats on, never both; no other icon draws anything more; with no cue, or the kind's own drip, the frame draws what it drew.
import type { Matrix4, WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';
// The showcase's rainy days are I12, whose drops fall in the family's own lanes (settings: DROPS.lanes): a draw's places past them are not the icon's.
const LANES = 3;
const draws: { n: number; shown: number[] }[] = [];
let made = 0;
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return { ...real, dressGlass: (_r: unknown, mesh: { positions: ArrayLike<number> }) => { made += 1; return { draw: (_pass: unknown, _at: unknown, places?: Matrix4[]) => { if (places) draws.push({ n: mesh.positions.length, shown: places.slice(0, LANES).map((place, k) => (place.elements[0] !== 0 ? k : -1)).filter((k) => k >= 0) }); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} }; } };
});
import { parseAddress } from '../src/app/address';
import { cuesForTheApp, filmEventCues } from '../src/film/events';
import { eventsForDrawers, eventsOfFrame } from '../src/motion/events';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldEvent, WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createIconsDrawer } from '../src/world/family/index';
import { cuedDripStart, cuedDrop, cuedDropX } from '../src/world/family/motion';
import { DRIP_CUE, DROPS, RAINS } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { ROW_CODES } from './family-row';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const CYCLE_BEATS = (MOTION.loopBars * MOTION.beatsPerBar) / DROPS.cycles, FALL_BEATS = DROPS.fallShare * CYCLE_BEATS, SINK_BEATS = (1 - DROPS.swellShare - DROPS.holdShare - DROPS.fallShare) * CYCLE_BEATS;
const cue = (startBars: number, more: Partial<WorldEvent> & { on?: string } = {}): WorldEvent => ({ name: 'drip', share: 0, startBars, strength: 1, by: 'cue', fade: false, on: DRIP_CUE.on, ...more } as WorldEvent);
/** This Week at rest, its seven icons given the showcase's codes, at `bars` of motion time with `events`. */
function week(layout: Layout, bars: number, events: WorldEvent[]): WorldFrame {
  const address = parseAddress('/week', config);
  const frame = stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return { ...frame, reducedMotion: false, events, objects: frame.objects.map((object) => (object.part !== 'small-icons' ? object : { ...object, values: { ...object.values, code: ROW_CODES[Number(/\.(\d+)\.icon$/.exec(object.id)?.[1] ?? 0)] } })) } as WorldFrame;
}
/** The draws with places (the drops' alone on this row) of one frame, pass by pass. */
function drawn(one: ReturnType<typeof createIconsDrawer>, frame: WorldFrame): typeof draws {
  draws.length = 0;
  const objects = frame.objects.filter((object) => object.part === 'small-icons');
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
  return draws.map((row) => ({ ...row }));
}
const RAINY = ROW_CODES.filter((code) => DRIP_CUE.codes.includes(code)).length, START = 21;

beforeEach(() => { draws.length = 0; made = 0; });

describe('the cued drop', () => {
  it('is nothing before its let-go and after it has sunk, and nothing at the let-go itself', () => {
    expect(cuedDrop(-0.01)).toBeNull();
    expect(cuedDrop(Number.NaN)).toBeNull();
    expect(cuedDrop(0)).toEqual({ fall: 0, size: 0 });
    expect(cuedDrop(FALL_BEATS + SINK_BEATS)).toBeNull();
    expect(cuedDrop(FALL_BEATS + SINK_BEATS - 1e-6)!.size).toBeLessThan(1e-6);
  });
  it('comes out whole by the named share of its fall, falls ever faster, lies and sinks: no step between two frames', () => {
    expect(cuedDrop(FALL_BEATS * DRIP_CUE.outShare)!.size).toBeCloseTo(1, 9);
    expect(cuedDrop(FALL_BEATS * 0.5)).toEqual({ fall: 0.25, size: 1 });
    expect(cuedDrop(FALL_BEATS)!.fall).toBe(1);
    expect(cuedDrop(FALL_BEATS)!.size).toBeCloseTo(1, 9);
    const step = 1 / 60 / config.motion.liveBeatSeconds;
    let last = cuedDrop(0)!, most = { fall: 0, size: 0 };
    for (let beats = step; beats < FALL_BEATS + SINK_BEATS; beats += step) {
      const now = cuedDrop(beats)!;
      expect(now.fall).toBeGreaterThanOrEqual(last.fall);
      most = { fall: Math.max(most.fall, now.fall - last.fall), size: Math.max(most.size, Math.abs(now.size - last.size)) };
      last = now;
    }
    // A frame of the live page at the kit's tempo: the drop never moves or swells by more than a tenth in one.
    expect(most.fall).toBeLessThan(0.1);
    expect(most.size).toBeLessThan(0.2);
  });
  it('falls beside the first lane: toward the next lane on the right, then on the left; off by the named share where no lane stands there', () => {
    expect(cuedDropX(DROPS.lanes, 0)).toBeCloseTo((-0.026 + 0.19) / 2, 9);
    expect(cuedDropX(DROPS.lanes, 1)).toBeCloseTo((-0.026 - 0.24) / 2, 9);
    expect(cuedDropX(RAINS.I13.lanes, 0)).toBeCloseTo((0.002 + 0.113) / 2, 9);
    expect(cuedDropX(RAINS.I13.lanes, 1)).toBeCloseTo((0.002 - 0.114) / 2, 9);
    expect(cuedDropX([{ x: 0.05 }], 0)).toBeCloseTo(0.05 + DRIP_CUE.aloneShare, 9);
    expect(cuedDropX([{ x: 0.05 }], 1)).toBeCloseTo(0.05 - DRIP_CUE.aloneShare, 9);
  });
  it('is the film\'s cue for the week\'s rainy days alone: not the kind\'s own drip, not a cue for another screen, not one held off', () => {
    expect(cuedDripStart(undefined)).toBeNull();
    expect(cuedDripStart([cue(START)])).toBe(START);
    expect(cuedDripStart([cue(START, { by: 'schedule' })])).toBeNull();
    expect(cuedDripStart([cue(START, { on: 'rain' })])).toBeNull();
    expect(cuedDripStart([cue(START, { on: undefined })])).toBeNull();
    expect(cuedDripStart([cue(START, { waiting: true })])).toBeNull();
    expect(cuedDripStart([cue(START, { name: 'gust' })])).toBeNull();
    expect(DRIP_CUE.on).toBe('this week, rainy days');
  });
});

describe('This Week under the film\'s drip', () => {
  it('holds rainy days to drip on: two of the showcase\'s seven, both I12 in the family\'s own lanes', () => { expect(RAINY).toBe(2); expect(ROW_CODES.filter((code) => DRIP_CUE.codes.includes(code)).every((code) => code === 'I12')).toBe(true); expect(DROPS.lanes.length).toBe(LANES); expect('I12' in RAINS).toBe(false); });
  for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
    it(`${layout}: each rainy day's icon draws one cued drop from the cue's start and the second two beats on, and nothing else changes`, () => {
      const one = createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
      const at = (beats: number) => START + beats / MOTION.beatsPerBar;
      const plain = drawn(one, week(layout, at(0.4), [])), dresses = made;
      // With no cue, and under the kind's own drip, the row draws its drops as it did.
      expect(drawn(one, week(layout, at(0.4), [cue(START, { by: 'schedule', on: 'rain' })]))).toEqual(plain);
      // The cued drop is the first lane's drop alone, drawn once more wherever the icon's own drops are drawn (every pass the size draws them in).
      const more = (with_: typeof draws, without: typeof draws) => { const left = without.map((row) => JSON.stringify(row)); return with_.filter((row) => { const k = left.indexOf(JSON.stringify(row)); if (k < 0) return true; left.splice(k, 1); return false; }); };
      const first = drawn(one, week(layout, at(0.4), [cue(START)])), extra = more(first, plain);
      expect(first.length).toBe(plain.length + extra.length);
      expect(extra.length).toBeGreaterThanOrEqual(RAINY);
      expect(extra.length).toBeLessThanOrEqual(RAINY * GLASS_PASSES.length);
      expect(extra.every((row) => row.shown.length === 1 && row.shown[0] === 0)).toBe(true);
      expect(extra.length).toBe(plain.filter((row) => row.n === extra[0]!.n).length);
      // Between the two drops (the first has sunk, the second is not let go) and after the second: nothing more than the row's own.
      const count = (beats: number, events: WorldEvent[]) => drawn(one, week(layout, at(beats), events)).length;
      expect(count(FALL_BEATS + SINK_BEATS + 0.1, [cue(START)])).toBe(count(FALL_BEATS + SINK_BEATS + 0.1, []));
      expect(count(DRIP_CUE.everyBeats + 0.4, [cue(START)])).toBe(count(DRIP_CUE.everyBeats + 0.4, []) + extra.length);
      expect(count(DRIP_CUE.everyBeats + FALL_BEATS + SINK_BEATS + 0.1, [cue(START)])).toBe(count(DRIP_CUE.everyBeats + FALL_BEATS + SINK_BEATS + 0.1, []));
      // The cue makes no dress: the cued drop wears the icon's own.
      expect(made).toBe(dresses);
    });
  }
  it('the second drop falls two beats after the first, as the cue sheet says (22.1 and 22.3)', () => { expect(DRIP_CUE.everyBeats).toBe(2); expect(DRIP_CUE.drops).toBe(2); expect(FALL_BEATS + SINK_BEATS).toBeLessThan(DRIP_CUE.everyBeats); });
  it('the cue sheet\'s cue reaches This Week\'s drawers through its whole bar, both drops inside it, and no other screen\'s', () => {
    const sheet = filmEventCues().find((one) => one.on === DRIP_CUE.on)!, cues = cuesForTheApp();
    expect(sheet.cue).toBe('tour:drip'); expect(sheet.name).toBe(DRIP_CUE.name);
    // The second drop has fallen and sunk before the bar is out.
    expect(DRIP_CUE.everyBeats + FALL_BEATS + SINK_BEATS).toBeLessThanOrEqual(MOTION.beatsPerBar);
    for (const beats of [0, 0.4, 2, 2.4, 3.99]) {
      const running = eventsOfFrame({ seed: 1, kind: 'partly_cloudy', motionBars: sheet.atBars + beats / MOTION.beatsPerBar, moves: [], cues, reducedMotion: false });
      const mine = (screen: string | null) => eventsForDrawers(running, ['partly_cloudy', undefined, undefined], screen);
      expect(cuedDripStart(mine('week')), `beat ${beats}`).toBeCloseTo(sheet.atBars, 9);
      expect(cuedDripStart(mine('tonight'))).toBeNull(); expect(cuedDripStart(mine('now'))).toBeNull(); expect(cuedDripStart(mine(null))).toBeNull();
    }
    const at = (bars: number) => eventsForDrawers(eventsOfFrame({ seed: 1, kind: 'partly_cloudy', motionBars: bars, moves: [], cues, reducedMotion: false }), [], 'week');
    expect(cuedDripStart(at(sheet.atBars - 0.01))).toBeNull();
    expect(cuedDripStart(at(sheet.atBars + 1))).toBeNull();
  });
});
