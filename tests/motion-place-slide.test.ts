// Place to place where the two places hold different sculptures (kit/spec/MOTION.md 9.3; fault row 30, the lead's D1117, Dec 13, 2026):
// the old place's sculpture slides off and thins, the new one gathers from the other side, and both are handed through the turn,
// so no frame changes one body for the other. What is drawn is the world's; this reads what the stage hands it.
// The slide goes the way of the swipe (kit/spec/SCREENS.md R50; the lead's D1158, Dec 13, 2026): a swipe to the right slides the other way,
// and a tap says nothing and keeps `PLACE_SLIDE.way`. Through the slide the old place's fall is carried rigidly with its sculpture (D1163).
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { KIND_BOTH, PLACE_SLIDE } from '../src/motion/settings';
import { BORN, BORN_STOPPED } from '../src/motion/stageMove';
import { saySwipe, swipeTaken } from '../src/motion/swipe';
import { stageFrame } from '../src/scenes';
import type { SceneValues, Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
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
const stage = (state: motion.Shown, falls?: motion.FallWords): Staged => {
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
    ...(falls ? { weatherEnded: falls.weatherEnded, weatherStartedBeats: falls.weatherStartedBeats } : {}),
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
interface Body { id: string; part: string; x: number; opacity: number }
/** A fall handed with its births stopped: where it stands and how long ago they stopped. */
interface Fall { id: string; x: number; stoppedBeats: number }
/** Every frame of the move: its beat, the hero's bodies handed on it and the falls whose births have stopped. `swipe` is the step of the swipe that asked for it; none is a tap. */
function walk(layout: Layout, swipe?: -1 | 1): { move: motion.MoveSpec; rest: { old: Body; next: Body; fallX: number | null }; frames: { beat: number; bodies: Body[]; falls: Fall[] }[] } {
  const from = shown(`/now?place=${OLD.place}`, layout), to = { ...shown(`/now?place=${NEW.place}`, layout), ...(swipe ? { swipe } : {}) };
  const mover = motion.moverOfMove(from, to, START_BARS);
  expect(mover.legs.length).toBe(1);
  const move = mover.legs[0].move, lengthBars = motion.barsOfBeats(move.lengthBeats), count = Math.round(lengthBars * FRAMES_PER_BAR);
  const body = (one: Staged['objects'][number]): Body => ({ id: one.id, part: one.part, x: one.at.position[0], opacity: (one as motion.MovedObject).arrival?.opacity ?? 1 });
  const heroOf = (staged: Staged) => staged.objects.filter((one) => one.id === HERO || one.id.startsWith(`${HERO}.`)).map(body);
  const fallsOf = (staged: Staged): Fall[] => staged.objects.filter((one) => one.id.startsWith('world.') && one.values[BORN] === 0 && typeof one.values[BORN_STOPPED] === 'number')
    .map((one) => ({ id: one.id, x: one.at.position[0], stoppedBeats: one.values[BORN_STOPPED] as number }));
  const frames = Array.from({ length: count + 1 }, (_, i) => {
    const staged = motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage);
    return { beat: (i / count) * move.lengthBeats, bodies: heroOf(staged), falls: fallsOf(staged) };
  });
  const fall = stage(from).objects.find((one) => one.id.startsWith('world.') && typeof one.values[BORN] === 'number');
  return { move, rest: { old: heroOf(stage(from))[0], next: heroOf(stage(to))[0], fallX: fall ? fall.at.position[0] : null }, frames };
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

  it('the old place\'s fall is carried with its sculpture: births stopped, it stands as far across as the cloud on every frame both are handed', () => {
    expect(rest.fallX).not.toBeNull();
    const widest = Math.max(...olds.filter((one) => one.body).map((one) => Math.abs(one.body!.x - rest.old.x)));
    let both = 0, carriedOff = 0, last: number | null = null;
    for (const frame of frames) {
      const fall = frame.falls[0], old = frame.bodies.find((one) => one.part === rest.old.part);
      if (!fall) continue;
      if (old) {
        both += 1;
        expect(fall.x - rest.fallX!, `beat ${frame.beat}`).toBeCloseTo(old.x - rest.old.x, NINTH_PLACE);
      }
      // It never comes back, and it does not step: no frame moves it by more than a small share of the way.
      if (last !== null) {
        expect((fall.x - last) * PLACE_SLIDE.way, `beat ${frame.beat}`).toBeGreaterThanOrEqual(0);
        expect(Math.abs(fall.x - last), `beat ${frame.beat}`).toBeLessThan(widest * 0.05);
      }
      if (Math.abs(fall.x - rest.fallX!) > 0) carriedOff += 1;
      last = fall.x;
    }
    // The fall is in the air beside the sliding cloud for most of the two beats, and it is off its rest with it.
    expect(both).toBeGreaterThan(FRAMES_PER_BAR / 4);
    expect(carriedOff).toBeGreaterThan(FRAMES_PER_BAR / 4);
  });
});

describe.each(['desktop', 'iphone'] as Layout[])('the slide goes the way of the swipe, %s', (layout) => {
  const tap = walk(layout), left = walk(layout, 1), right = walk(layout, -1);
  const xs = (run: ReturnType<typeof walk>, part: string) => run.frames.map((frame) => frame.bodies.find((one) => one.part === part)?.x ?? null);

  it('a swipe to the left slides as a tap does (the fixed way)', () => {
    expect(xs(left, left.rest.old.part)).toEqual(xs(tap, tap.rest.old.part));
    expect(xs(left, left.rest.next.part)).toEqual(xs(tap, tap.rest.next.part));
  });

  it('a swipe to the right slides the other way: the old sculpture goes off to the right and the new one comes from the left, frame for frame the tap\'s mirror', () => {
    const olds = xs(right, right.rest.old.part), news = xs(right, right.rest.next.part);
    const tapOlds = xs(tap, tap.rest.old.part), tapNews = xs(tap, tap.rest.next.part);
    let moved = 0;
    for (let i = 0; i < olds.length; i += 1) {
      expect(olds[i] === null, `beat ${right.frames[i].beat}`).toBe(tapOlds[i] === null);
      if (olds[i] !== null) expect(olds[i]! - right.rest.old.x, `old, beat ${right.frames[i].beat}`).toBeCloseTo(-(tapOlds[i]! - tap.rest.old.x), NINTH_PLACE);
      if (news[i] !== null) expect(news[i]! - right.rest.next.x, `new, beat ${right.frames[i].beat}`).toBeCloseTo(-(tapNews[i]! - tap.rest.next.x), NINTH_PLACE);
      if (olds[i] !== null && (olds[i]! - right.rest.old.x) * PLACE_SLIDE.way < 0) moved += 1;
    }
    // On main's way the swipe's step was not heard and this count is 0: the right swipe slid as the left one.
    expect(moved).toBeGreaterThan(FRAMES_PER_BAR / 4);
    // The carried fall goes with it.
    const off = right.frames.map((frame) => frame.falls[0]).filter((fall) => fall && Math.abs(fall.x - right.rest.fallX!) > 0);
    for (const fall of off) expect((fall.x - right.rest.fallX!) * PLACE_SLIDE.way).toBeLessThan(0);
    expect(off.length).toBeGreaterThan(0);
  });

  it('starts and ends at rest whichever way it slides', () => {
    for (const run of [left, right]) {
      const first = run.frames[0].bodies, last = run.frames[run.frames.length - 1].bodies;
      expect(first.map((one) => [one.id, one.part, one.opacity])).toEqual([[HERO, run.rest.old.part, 1]]);
      expect(first[0].x).toBeCloseTo(run.rest.old.x, NINTH_PLACE);
      expect(last.map((one) => [one.id, one.part, one.opacity])).toEqual([[HERO, run.rest.next.part, 1]]);
      expect(last[0].x).toBeCloseTo(run.rest.next.x, NINTH_PLACE);
    }
  });
});

describe('the swipe\'s word', () => {
  it('is taken once, by the first state asked for at the place the swipe named', () => {
    saySwipe('denver-co', 'nampa-id', -1);
    expect(swipeTaken('nampa-id')).toBe(-1);
    expect(swipeTaken('nampa-id')).toBeNull();
  });
  it('waits while the app still stands at the place the swipe left', () => {
    saySwipe('denver-co', 'nampa-id', 1);
    expect(swipeTaken('denver-co')).toBeNull();
    expect(swipeTaken('denver-co')).toBeNull();
    expect(swipeTaken('nampa-id')).toBe(1);
  });
  it('is dropped by a state at any other place, so no later tap inherits it', () => {
    saySwipe('denver-co', 'nampa-id', -1);
    expect(swipeTaken('seattle-wa')).toBeNull();
    expect(swipeTaken('nampa-id')).toBeNull();
  });
  it('with no swipe said, a state takes nothing', () => {
    expect(swipeTaken('nampa-id')).toBeNull();
  });
  it('a state with the word is the same state to the mover: no second move starts for it', () => {
    const plain = shown(`/now?place=${NEW.place}`, 'iphone');
    expect(motion.sameShown(plain, { ...plain, swipe: -1 })).toBe(true);
  });
});
