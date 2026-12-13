// Place to place where the two places hold different sculptures (kit/spec/MOTION.md 9.3; fault row 30, the lead's D1117, Dec 13, 2026):
// the old place's sculpture slides off and thins, the new one gathers from the other side, and both are handed through the turn,
// so no frame changes one body for the other. What is drawn is the world's; this reads what the stage hands it.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { KIND_BOTH, PLACE_SLIDE } from '../src/motion/settings';
import { stageFrame } from '../src/scenes';
import type { SceneValues, Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { ROOT } from './helpers';

const config = loadConfig(ROOT);
/** The frames of a bar at the live rate. */
const FRAMES_PER_BAR = 60 * config.motion.liveBeatSeconds * 4;
/** The bar the move starts on. */
const START_BARS = 1;
/** The two places and the kind each is staged with here (the showcase's own pair of row 30: light rain's cloud, a sun). */
const OLD = { place: 'denver-co', kind: 'rainbow' };
const NEW = { place: 'nampa-id', kind: 'sunny' };
const HERO = 'now.sculpture';
/** The most a body's opacity may change in one frame of the live rate. Two half-beat ramps of 0.3 over 30 frames are 0.01 a frame; the old cut was a whole 0.2. */
const MOST_A_FRAME = 0.03;
/** The decimal place two numbers that should be one are compared to. */
const NINTH_PLACE = 9;

const values: SceneValues = { get: () => undefined, count: () => 0, ids: () => [] };
const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
/** A place staged with its kind: the mover is told the places alone, as a swipe tells it. */
const stage = (state: motion.Shown): Staged => {
  const size = config.sizes[state.layout];
  const kind = state.address.place === NEW.place ? NEW.kind : OLD.kind;
  const frame = stageFrame({
    address: address(`/now?place=${state.address.place}&kind=${kind}`),
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: START_BARS,
    worldMs: 0,
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 },
    values,
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
interface Body { id: string; part: string; x: number; opacity: number }
/** Every frame of the move: its beat and the hero's bodies handed on it. */
function walk(layout: Layout): { move: motion.MoveSpec; rest: { old: Body; next: Body }; frames: { beat: number; bodies: Body[] }[] } {
  const from = shown(`/now?place=${OLD.place}`, layout), to = shown(`/now?place=${NEW.place}`, layout);
  const mover = motion.moverOfMove(from, to, START_BARS);
  expect(mover.legs.length).toBe(1);
  const move = mover.legs[0].move, lengthBars = motion.barsOfBeats(move.lengthBeats), count = Math.round(lengthBars * FRAMES_PER_BAR);
  const body = (one: Staged['objects'][number]): Body => ({ id: one.id, part: one.part, x: one.at.position[0], opacity: (one as motion.MovedObject).arrival?.opacity ?? 1 });
  const heroOf = (staged: Staged) => staged.objects.filter((one) => one.id === HERO || one.id.startsWith(`${HERO}.`)).map(body);
  const frames = Array.from({ length: count + 1 }, (_, i) => ({ beat: (i / count) * move.lengthBeats, bodies: heroOf(motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage)) }));
  return { move, rest: { old: heroOf(stage(from))[0], next: heroOf(stage(to))[0] }, frames };
}

describe.each(['desktop', 'iphone'] as Layout[])('place to place between two different sculptures, %s', (layout) => {
  const { move, rest, frames } = walk(layout);
  const of = (part: string) => frames.map((frame) => ({ beat: frame.beat, body: frame.bodies.find((one) => one.part === part) }));
  const olds = of(rest.old.part), news = of(rest.next.part);

  it('is the kit\'s place to place, 4 beats, and names the slide', () => {
    expect(move.name).toBe('place-to-place');
    expect(move.lengthBeats).toBe(4);
    expect(move.travels.map((one) => one.name)).toContain(PLACE_SLIDE.traveller);
    expect(rest.old.part).not.toBe(rest.next.part);
  });

  it('starts as the old place at rest and ends as the new one at rest', () => {
    const first = frames[0].bodies, last = frames[frames.length - 1].bodies;
    expect(first.map((one) => [one.id, one.part])).toEqual([[HERO, rest.old.part]]);
    expect(first[0].x).toBeCloseTo(rest.old.x, NINTH_PLACE);
    expect(first[0].opacity).toBe(1);
    expect(last.map((one) => [one.id, one.part])).toEqual([[HERO, rest.next.part]]);
    expect(last[0].x).toBeCloseTo(rest.next.x, NINTH_PLACE);
    expect(last[0].opacity).toBe(1);
  });

  it('hands the name on every frame, once', () => {
    for (const frame of frames) expect(frame.bodies.filter((one) => one.id === HERO).length, `beat ${frame.beat}`).toBe(1);
  });

  it('no frame changes one body for the other: where a body comes or goes, the other stands beside it', () => {
    let together = 0;
    for (let i = 1; i < frames.length; i += 1) {
      const before = new Set(frames[i - 1].bodies.map((one) => one.part)), now = new Set(frames[i].bodies.map((one) => one.part));
      const kept = [...now].filter((part) => before.has(part));
      expect(kept.length, `beat ${frames[i].beat}: ${[...before].join(',')} to ${[...now].join(',')}`).toBeGreaterThan(0);
      if (now.size === 2) together += 1;
    }
    // Both stand through `KIND_BOTH` of the vapour's beat on each side of the turn: one beat's frames at this setting, less the two ends.
    expect(KIND_BOTH).toBeGreaterThan(0);
    expect(together).toBeGreaterThanOrEqual(Math.round(KIND_BOTH * 2 * (FRAMES_PER_BAR / 4)) - 2);
  });

  it('no body\'s opacity steps: it comes from nothing and goes to nothing by small shares', () => {
    for (const run of [olds, news]) {
      for (let i = 1; i < run.length; i += 1) {
        const before = run[i - 1].body?.opacity ?? 0, now = run[i].body?.opacity ?? 0;
        expect(Math.abs(now - before), `beat ${run[i].beat}: ${before} to ${now}`).toBeLessThanOrEqual(MOST_A_FRAME);
      }
    }
  });

  it('the old sculpture slides off the one way and never comes back; the new one comes from the other side and is at rest when it has gathered', () => {
    const far = PLACE_SLIDE.way * PLACE_SLIDE.boxes;
    const oldRun = olds.filter((one) => one.body), newRun = news.filter((one) => one.body);
    for (let i = 1; i < oldRun.length; i += 1) expect((oldRun[i].body!.x - oldRun[i - 1].body!.x) * PLACE_SLIDE.way, `old, beat ${oldRun[i].beat}`).toBeGreaterThanOrEqual(0);
    for (let i = 1; i < newRun.length; i += 1) expect((newRun[i].body!.x - newRun[i - 1].body!.x) * PLACE_SLIDE.way, `new, beat ${newRun[i].beat}`).toBeGreaterThanOrEqual(0);
    // The old one is well off its rest when it is last handed; the new one starts on the other side of its rest.
    expect((oldRun[oldRun.length - 1].body!.x - rest.old.x) * Math.sign(far)).toBeGreaterThan(0);
    expect((newRun[0].body!.x - rest.next.x) * Math.sign(far)).toBeLessThan(0);
    // At rest from the end of the gathering (beat 2) on.
    for (const one of newRun.filter((frame) => frame.beat >= 2)) expect(one.body!.x, `beat ${one.beat}`).toBeCloseTo(rest.next.x, NINTH_PLACE);
    // No step in place: the fastest frame of either is a small share of the way.
    const widest = Math.abs(oldRun[oldRun.length - 1].body!.x - rest.old.x);
    for (const run of [oldRun, newRun]) for (let i = 1; i < run.length; i += 1) expect(Math.abs(run[i].body!.x - run[i - 1].body!.x), `beat ${run[i].beat}`).toBeLessThan(widest * 0.05);
  });
});
