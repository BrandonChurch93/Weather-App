// Place to place where the two places hold different sculptures (kit/spec/MOTION.md 9.3; fault row 30, the lead's D1117, Dec 13, 2026):
// the old place's sculpture slides off and thins, the new one gathers from the other side, and both are handed through the turn,
// so no frame changes one body for the other. What is drawn is the world's; this reads what the stage hands it.
// The slide goes the way of the swipe (kit/spec/SCREENS.md R50; the lead's D1158, Dec 13, 2026): a swipe to the right slides the other way,
// and a tap says nothing and keeps `PLACE_SLIDE.way`. Through the slide the old place's fall is carried rigidly with its sculpture (D1163).
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { KIND_BOTH, PLACE_SLIDE, SWIPE_FOLLOW } from '../src/motion/settings';
import { BORN, BORN_STOPPED, carriedAcross } from '../src/motion/stageMove';
import { dragSwipe, letGoSwipe, saySwipe, swipeHeldPx, swipeMoveTook, swipeTaken } from '../src/motion/swipe';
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
/** A third place whose kind differs from the old one's and whose sculpture is the same (a storm's cloud): the one body (`PLACE_SLIDE.one`). */
const SAME = { place: 'atlanta-ga', kind: 'thunderstorm' };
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
  const kind = state.address.kind ?? (state.address.place === NEW.place ? NEW.kind : state.address.place === SAME.place ? SAME.kind : OLD.kind);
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
interface Body { id: string; part: string; x: number; opacity: number; wide: number }
/** A fall handed with its births stopped: where it stands and how long ago they stopped. */
interface Fall { id: string; x: number; stoppedBeats: number }
/** Every frame of the move: its beat, the hero's bodies handed on it and the falls whose births have stopped. `swipe` is the step of the swipe that asked for it; none is a tap. */
function walk(layout: Layout, swipe?: -1 | 1, held?: number): { move: motion.MoveSpec; rest: { old: Body; next: Body; fallX: number | null; attend: Body[] }; frames: { beat: number; bodies: Body[]; falls: Fall[]; attend: Body[] }[] } {
  const from = shown(`/now?place=${OLD.place}`, layout), to = { ...shown(`/now?place=${NEW.place}`, layout), ...(swipe ? { swipe } : {}), ...(held ? { held } : {}) };
  const mover = motion.moverOfMove(from, to, START_BARS);
  expect(mover.legs.length).toBe(1);
  const move = mover.legs[0].move, lengthBars = motion.barsOfBeats(move.lengthBeats), count = Math.round(lengthBars * FRAMES_PER_BAR);
  const body = (one: Staged['objects'][number]): Body => ({ id: one.id, part: one.part, x: one.at.position[0], opacity: (one as motion.MovedObject).arrival?.opacity ?? 1, wide: one.box[0] });
  const heroOf = (staged: Staged) => staged.objects.filter((one) => one.id === HERO || one.id.startsWith(`${HERO}.`)).map(body);
  /** What attends the hero: the things of one word under its screen (the sun's orb and core). */
  const attendOf = (staged: Staged) => staged.objects.filter((one) => /^now\.[a-z-]+$/.test(one.id) && one.id !== HERO).map(body);
  const fallsOf = (staged: Staged): Fall[] => staged.objects.filter((one) => one.id.startsWith('world.') && one.values[BORN] === 0 && typeof one.values[BORN_STOPPED] === 'number')
    .map((one) => ({ id: one.id, x: one.at.position[0], stoppedBeats: one.values[BORN_STOPPED] as number }));
  const frames = Array.from({ length: count + 1 }, (_, i) => {
    const staged = motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage);
    return { beat: (i / count) * move.lengthBeats, bodies: heroOf(staged), falls: fallsOf(staged), attend: attendOf(staged) };
  });
  const fall = stage(from).objects.find((one) => one.id.startsWith('world.') && typeof one.values[BORN] === 'number');
  return { move, rest: { old: heroOf(stage(from))[0], next: heroOf(stage(to))[0], fallX: fall ? fall.at.position[0] : null, attend: attendOf(stage(to)) }, frames };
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

  it('the two bodies never stand in each other\'s box: their middles keep half the sum of their widths apart', () => {
    // MEASURED on Desktop, Dec 13, 2026: 0.365 m apart at the nearest with boxes 0.600 and 0.389 m wide, the cloud that goes cut a bite from the sun that comes.
    expect(PLACE_SLIDE.apart).toBeGreaterThanOrEqual(1);
    let together = 0;
    for (const frame of frames) {
      if (frame.bodies.length !== 2) continue;
      together += 1;
      const [one, other] = frame.bodies;
      expect(Math.abs(one.x - other.x), `beat ${frame.beat}`).toBeGreaterThanOrEqual((PLACE_SLIDE.apart * (one.wide + other.wide)) / 2 - 1e-9);
    }
    expect(together).toBeGreaterThan(0);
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
    const far = PLACE_SLIDE.way * PLACE_SLIDE.apart;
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
  it('what attends the new sculpture comes in with it: the sun\'s orb and core stand as far off their rests as its rays and as much there, on every frame the rays are handed', () => {
    // Row 30, the lead's line of Dec 13, 2026, 8:52 AM MT: the rays came in as vapour alone and the orb and core arrived at rest, in place, after them.
    expect(rest.attend.map((one) => one.id).sort()).toEqual(['now.core', 'now.orb']);
    let offRest = 0;
    for (const frame of frames) {
      const rays = frame.bodies.find((one) => one.part === rest.next.part);
      if (!rays) { expect(frame.attend, `beat ${frame.beat}`).toEqual([]); continue; }
      expect(frame.attend.map((one) => one.id).sort(), `beat ${frame.beat}`).toEqual(['now.core', 'now.orb']);
      for (const one of frame.attend) {
        const at = rest.attend.find((other) => other.id === one.id)!;
        expect(one.x - at.x, `${one.id}, beat ${frame.beat}`).toBeCloseTo(rays.x - rest.next.x, NINTH_PLACE);
        expect(one.opacity, `${one.id}, beat ${frame.beat}`).toBeCloseTo(rays.opacity, NINTH_PLACE);
      }
      if (Math.abs(rays.x - rest.next.x) > 0) offRest += 1;
    }
    expect(offRest).toBeGreaterThan(FRAMES_PER_BAR / 8);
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

// Fault row 586 (kit/spec/MOTION.md 9.3: "During a swipe the sculptures follow the finger one for one until let go"): what the runtime is told of the finger,
// and how the move goes on from where the finger left the sculpture.
describe('the sculpture follows the finger', () => {
  it('stands as far off its rest as the finger has gone, px for px, while the finger is down', () => {
    for (const px of [0, 1, 12.5, -40, 180, -393]) {
      dragSwipe(px);
      expect(swipeHeldPx(7)).toBe(px);
      expect(swipeHeldPx(9)).toBe(px);
    }
    letGoSwipe(false);
    swipeHeldPx(0);
    expect(swipeHeldPx(100)).toBe(0);
  });
  it('lifted short of a swipe, it comes back to rest in the written beats, never past it and never away again', () => {
    dragSwipe(-60);
    letGoSwipe(false);
    const bars = SWIPE_FOLLOW.backBeats / 4, steps = 60;
    let last = -60;
    for (let i = 0; i <= steps; i += 1) {
      const px = swipeHeldPx(3 + (i / steps) * bars);
      if (i === 0) expect(px).toBe(-60);
      expect(px).toBeLessThanOrEqual(0);
      expect(px).toBeGreaterThanOrEqual(last);
      last = px;
    }
    expect(last).toBe(0);
    expect(swipeHeldPx(3 + bars * 2)).toBe(0);
  });
  it('lifted on a swipe, it is held where the finger left it until the move has started, and nothing is held after', () => {
    dragSwipe(-120);
    letGoSwipe(true);
    expect(swipeHeldPx(5)).toBe(-120);
    expect(swipeHeldPx(5.5)).toBe(-120);
    swipeMoveTook();
    expect(swipeHeldPx(5.6)).toBe(0);
  });
  it('a finger that never went sideways holds nothing, lifted either way', () => {
    letGoSwipe(true);
    expect(swipeHeldPx(1)).toBe(0);
    letGoSwipe(false);
    expect(swipeHeldPx(1)).toBe(0);
  });
});

describe.each(['desktop', 'iphone'] as Layout[])('the slide goes on from where the finger left the sculpture, %s', (layout) => {
  const tap = walk(layout, 1);
  // A third of the slide's own way, the way of the swipe: to the left for a swipe to the left, to the right for one to the right.
  const box = Math.max(...tap.frames.map((frame) => Math.abs((frame.bodies.find((one) => one.part === tap.rest.old.part)?.x ?? tap.rest.old.x) - tap.rest.old.x)));
  it.each([[1 as const, 'left'], [-1 as const, 'right']])('step %i, to the %s: the first frame stands where the finger left it and no frame puts it back', (step, _word) => {
    const held = (box / 3) * PLACE_SLIDE.way * step, run = walk(layout, step, held), free = walk(layout, step);
    const xs = run.frames.map((frame) => frame.bodies.find((one) => one.part === run.rest.old.part)?.x ?? null);
    expect(xs[0]! - run.rest.old.x).toBeCloseTo(held, NINTH_PLACE);
    for (let i = 1; i < xs.length; i += 1) {
      if (xs[i] === null || xs[i - 1] === null) continue;
      expect((xs[i]! - xs[i - 1]!) * Math.sign(held), `frame ${i}`).toBeGreaterThanOrEqual(0);
    }
    // The rest of the move is the tap's own: the same bodies at the same shares, and the new sculpture comes in as it does with no finger.
    expect(run.frames.map((frame) => frame.bodies.map((one) => [one.id, one.part, one.opacity]))).toEqual(free.frames.map((frame) => frame.bodies.map((one) => [one.id, one.part, one.opacity])));
    const news = (frames: typeof run.frames) => frames.map((frame) => frame.bodies.find((one) => one.part === run.rest.next.part)?.x ?? null);
    expect(news(run.frames)).toEqual(news(free.frames));
    // The fall goes with its cloud from the first frame it is carried.
    for (const frame of run.frames) {
      const fall = frame.falls[0], old = frame.bodies.find((one) => one.part === run.rest.old.part);
      if (fall && old) expect(fall.x - run.rest.fallX!, `beat ${frame.beat}`).toBeCloseTo(old.x - run.rest.old.x, NINTH_PLACE);
    }
  });
});

describe('what is carried with the place', () => {
  it('the sculpture, what attends it (one word, and the crescent\'s small stars) and its fall go; the plates, the ring and the type stay', () => {
    const at = (id: string, values: Record<string, number> = {}) => ({ id, part: 'p', at: { position: [1, 2, 3] as [number, number, number], turnDeg: 0 }, box: [1, 1, 1] as [number, number, number], values }) as unknown as Staged['objects'][number];
    const goes = ['now.sculpture', 'now.orb', 'now.core', 'now.lightning', 'now.mist', 'now.star.0', 'now.star.3'], stays = ['now.plate.0', 'now.plate.0.icon', 'now.ring.hour.3', 'now.ring.mark', 'map.pin', 'world.sea'];
    const moved = carriedAcross([...goes.map((id) => at(id)), ...stays.map((id) => at(id)), at('world.rain', { [BORN]: 1 })], 0.25);
    expect(moved.filter((one) => one.at.position[0] === 1.25).map((one) => one.id)).toEqual([...goes, 'world.rain']);
    expect(moved.filter((one) => one.at.position[0] === 1).map((one) => one.id)).toEqual(stays);
    for (const one of moved) expect(one.at.position.slice(1)).toEqual([2, 3]);
  });
});

describe.each(['desktop', 'iphone'] as Layout[])('the glass of the slide\'s two bodies, %s', (layout) => {
  it('the one that comes, and what attends it, never holds less glass than the named least; the one that goes clouds over whole', () => {
    const from = shown(`/now?place=${OLD.place}`, layout), to = shown(`/now?place=${NEW.place}`, layout);
    const mover = motion.moverOfMove(from, to, START_BARS), move = mover.legs[0].move, lengthBars = motion.barsOfBeats(move.lengthBeats), count = Math.round(lengthBars * FRAMES_PER_BAR);
    const oldPart = stage(from).objects.find((one) => one.id === HERO)!.part, newParts = stage(to).objects.filter((one) => /^now\.[a-z-]+$/.test(one.id)).map((one) => one.part);
    let oldLeast = 1, comers = 0;
    for (let i = 0; i <= count; i += 1) {
      for (const one of motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage).objects as motion.MovedObject[]) {
        if (!one.arrival || one.arrival.way !== 'cloud') continue;
        if (one.part === oldPart) oldLeast = Math.min(oldLeast, one.arrival.glass);
        else if (newParts.includes(one.part)) { comers += 1; expect(one.arrival.glass, `${one.id} frame ${i}`).toBeGreaterThanOrEqual(0); }
      }
    }
    expect(comers).toBeGreaterThan(0);
    expect(oldLeast).toBe(0);
  });
});

// "Choosing a row closes the list, then place to place" (kit/spec/MOTION.md 9.4, Any screen to Search). MEASURED before it on the live page (Dec 13, 2026,
// 11:11 AM MT, headless Chrome, iPad): the route's change took the whole move and the sculpture clouded over in place.
describe('a row of Search', () => {
  const list = shown(`/search?place=${OLD.place}`, 'ipad'), row = shown(`/now?place=${NEW.place}`, 'ipad');
  const closeBars = motion.barsOfBeats(motion.screenMove('search', 'now')!.lengthBeats);
  /** A frame of the live rate, in bars. */
  const FRAME_BARS = 1 / FRAMES_PER_BAR;
  it('closes the list over the place it stood on, and the place waits', () => {
    const mover = motion.moverFollow(motion.moverAt(list), row, START_BARS);
    expect(mover.legs.map((leg) => [leg.move.name, leg.to.address.route, leg.to.address.place])).toEqual([[motion.screenMove('search', 'now')!.name, 'now', OLD.place]]);
    expect(motion.sameShown(motion.moverTarget(mover), row)).toBe(true);
    // The same state asked again starts nothing, and through the close no second move runs.
    const later = motion.moverFollow(mover, row, START_BARS + closeBars - FRAME_BARS);
    expect(later.legs.length).toBe(1);
    expect(motion.moveNow(later, START_BARS + closeBars - FRAME_BARS)?.leads).toBe(true);
    expect(motion.moveNow(later, START_BARS + closeBars - FRAME_BARS)?.to.place).toBe(OLD.place);
  });
  it('then goes place to place, from the frame the list has closed on', () => {
    const closing = motion.moverFollow(motion.moverAt(list), row, START_BARS);
    const after = motion.moverFollow(closing, row, START_BARS + closeBars);
    expect(after.legs.map((leg) => [leg.move.name, leg.from.address.place, leg.to.address.place, leg.startedAtBars])).toEqual([['place-to-place', OLD.place, NEW.place, START_BARS + closeBars]]);
    expect(after.queued).toBeNull();
    expect(after.waits).toBeUndefined();
    expect(motion.moveNow(after, START_BARS + closeBars + FRAME_BARS)?.leads).toBeUndefined();
    // The sculpture slides in it as it does for a swipe: a frame in the vapour's beat stands off its rest.
    const staged = motion.moverStaged(after, START_BARS + closeBars + motion.barsOfBeats(1), stage);
    const hero = staged.objects.find((one) => one.id === `${HERO}.was`) ?? staged.objects.find((one) => one.id === HERO);
    expect(Math.abs(hero!.at.position[0])).toBeGreaterThan(0);
  });
  it('a row of the place the list stands over closes the list and nothing else', () => {
    const same = shown(`/now?place=${OLD.place}`, 'ipad');
    const mover = motion.moverFollow(motion.moverAt(list), same, START_BARS);
    expect(mover.legs.length).toBe(1);
    expect(mover.queued).toBeNull();
    expect(mover.waits).toBeUndefined();
  });
  it('a newer state asked while the place waits starts at once and nothing waits', () => {
    const closing = motion.moverFollow(motion.moverAt(list), row, START_BARS);
    const other = shown('/now?place=seattle-wa', 'ipad');
    const mover = motion.moverFollow(closing, other, START_BARS + closeBars / 2);
    expect(mover.legs.map((leg) => leg.to.address.place)).toEqual([OLD.place, 'seattle-wa']);
    expect(mover.queued).toBeNull();
    expect(mover.waits).toBeUndefined();
  });
});

// D1150 item 2 (walked Dec 13, 2026, 11:30 AM MT, lab 01e9034b, Desktop, rainbow to sunny): with both bodies standing in one place the world's one marched
// glass body hid the sun that came, all but a sliver, until the cloud had gone. Both stand only where the slide parts them.
describe('a kind change in place', () => {
  it('hands one body of the hero a frame, as main does: nothing parts two, so none stands inside the other', () => {
    const from = shown(`/now?kind=${OLD.kind}`, 'desktop'), to = shown(`/now?kind=${NEW.kind}`, 'desktop');
    const mover = motion.moverOfMove(from, to, START_BARS);
    const lengthBars = motion.barsOfBeats(mover.legs[0].move.lengthBeats), count = Math.round(lengthBars * FRAMES_PER_BAR);
    const parts = new Set<string>();
    for (let i = 0; i <= count; i += 1) {
      const staged = motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage);
      const bodies = staged.objects.filter((one) => one.id === HERO || one.id.startsWith(`${HERO}.`));
      expect(bodies.length, `frame ${i}`).toBe(1);
      expect(bodies[0].at.position[0], `frame ${i}`).toBeCloseTo(0, NINTH_PLACE);
      parts.add(bodies[0].part);
    }
    expect(parts.size).toBe(2);
  });
});

// Two places of different kinds that hold the same sculpture (the lead's D1272 item 3, Dec 13, 2026; `PLACE_SLIDE.one`): the kit excepts only the same kind,
// and the world marches one glass body a frame, so one body goes off and the same body comes from the other side.
describe.each(['desktop', 'iphone'] as Layout[])('place to place between two kinds with the same sculpture, %s', (layout) => {
  const frames = (to: string, swipe?: -1 | 1) => {
    const mover = motion.moverOfMove(shown(`/now?place=${OLD.place}`, layout), { ...shown(to, layout), ...(swipe ? { swipe } : {}) }, START_BARS);
    const lengthBars = motion.barsOfBeats(mover.legs[0].move.lengthBeats), count = Math.round(lengthBars * FRAMES_PER_BAR);
    return Array.from({ length: count + 1 }, (_, i) => {
      const staged = motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage);
      const bodies = staged.objects.filter((one) => one.id === HERO || one.id.startsWith(`${HERO}.`));
      return { beat: (i / count) * mover.legs[0].move.lengthBeats, bodies: bodies.map((one) => ({ id: one.id, part: one.part, x: one.at.position[0], opacity: (one as motion.MovedObject).arrival?.opacity ?? 1 })) };
    });
  };
  const all = frames(`/now?place=${SAME.place}`);
  it('the two places hold one part and two kinds', () => {
    expect(stage(shown(`/now?place=${OLD.place}`, layout)).objects.find((one) => one.id === HERO)!.part).toBe(stage(shown(`/now?place=${SAME.place}`, layout)).objects.find((one) => one.id === HERO)!.part);
    expect(SAME.kind).not.toBe(OLD.kind);
  });
  it('hands one body a frame, under the hero\'s own name', () => {
    for (const frame of all) expect(frame.bodies.map((one) => one.id), `beat ${frame.beat}`).toEqual([HERO]);
  });
  it('starts and ends whole at rest', () => {
    for (const end of [all[0], all[all.length - 1]]) {
      expect(end.bodies[0].x).toBeCloseTo(0, NINTH_PLACE);
      expect(end.bodies[0].opacity).toBe(1);
    }
  });
  it('goes off the one way, ever farther, to nothing at the turn; from the turn it comes from the other side, ever nearer, to rest', () => {
    const turn = all.findIndex((frame) => frame.bodies[0].x * PLACE_SLIDE.way < 0);
    expect(turn).toBeGreaterThan(0);
    // No frame of the live rate need stand on the turn itself: the frame before it and the frame after are within one frame's step of nothing.
    for (const at of [turn - 1, turn]) expect(all[at].bodies[0].opacity, `beat ${all[at].beat}`).toBeLessThanOrEqual(MOST_A_FRAME);
    for (let i = 1; i < turn; i += 1) expect(all[i].bodies[0].x * PLACE_SLIDE.way, `beat ${all[i].beat}`).toBeGreaterThanOrEqual(all[i - 1].bodies[0].x * PLACE_SLIDE.way);
    expect(all[turn - 1].bodies[0].x * PLACE_SLIDE.way).toBeGreaterThan(0);
    for (let i = turn + 1; i < all.length; i += 1) {
      expect(all[i].bodies[0].x * PLACE_SLIDE.way, `beat ${all[i].beat}`).toBeLessThanOrEqual(0);
      expect(all[i].bodies[0].x * PLACE_SLIDE.way, `beat ${all[i].beat}`).toBeGreaterThanOrEqual(all[i - 1].bodies[0].x * PLACE_SLIDE.way);
    }
  });
  it('its opacity never steps', () => {
    for (let i = 1; i < all.length; i += 1) expect(Math.abs(all[i].bodies[0].opacity - all[i - 1].bodies[0].opacity), `beat ${all[i].beat}`).toBeLessThanOrEqual(MOST_A_FRAME);
  });
  // LAB (Dec 14, 2026; the lead's line of 11:32 AM MT, the ring's middle stood empty): the comer gathers to `oneThin` of itself by `oneGathered` of the vapour's beat.
  it('the comer has gathered to its vapour share by the named share of beat 2, holds it to the beat\'s end, and is whole when its glass has cleared', () => {
    const count = all.length - 1, at = (beat: number) => all[Math.round((beat / 4) * count)].bodies[0].opacity;
    expect(at(1 + PLACE_SLIDE.oneGathered)).toBeCloseTo(PLACE_SLIDE.oneThin, 2);
    expect(at(2)).toBeCloseTo(PLACE_SLIDE.oneThin, 6);
    expect(at(3)).toBe(1);
    // Half of the way there by the middle of its gathering: it does not wait at nothing.
    expect(at(1 + (PLACE_SLIDE.oneTurn + PLACE_SLIDE.oneGathered) / 2)).toBeGreaterThan(PLACE_SLIDE.oneThin / 2 - MOST_A_FRAME);
    // The fewest frames with less than 0.4 of any body, the goer's and the comer's together.
    const thinFrames = all.filter((frame) => frame.bodies[0].opacity < 0.4).length * (240 / count);
    expect(thinFrames).toBeLessThanOrEqual(30);
  });
  it('a swipe to the right is its mirror', () => {
    const back = frames(`/now?place=${SAME.place}`, -1);
    for (let i = 0; i < all.length; i += 1) {
      expect(back[i].bodies[0].x, `beat ${all[i].beat}`).toBeCloseTo(-all[i].bodies[0].x, NINTH_PLACE);
      expect(back[i].bodies[0].opacity).toBe(all[i].bodies[0].opacity);
    }
  });
  it('two places of the same kind: the sculpture stays (the kit\'s own exception)', () => {
    for (const frame of frames(`/now?place=${SAME.place}&kind=${OLD.kind}`)) {
      expect(frame.bodies.length, `beat ${frame.beat}`).toBe(1);
      expect(frame.bodies[0].x, `beat ${frame.beat}`).toBeCloseTo(0, NINTH_PLACE);
    }
  });
});
