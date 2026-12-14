// The moves in the staging (kit/spec/MOTION.md, 9.2, law M11), on numbers:
// `stageMove` and the mover, sampled at 60 frames a second. The weather's
// object is in every frame, its motion phase runs on with motion time, the
// camera never steps, and a move ends on the arrived screen's own staging.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress, ROUTES, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldAir, WorldCamera, WorldFormat, WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const KINDS = Object.keys(config.kinds);
const FRAME_BARS = 1 / 60 / motion.liveSecondsOfBars(1);
/** No word leaves faster than `spring`, under 4.2 times its mean speed (tests/motion.test.ts, M11). */
const FASTEST = 4.2;
const WEATHER = 'world.weather';
const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string, layout: Layout = 'desktop'): motion.Shown => ({ address: address(path), layout });

const pose = (x: number, y: number, z: number) => ({ position: [x, y, z] as const, rotation: [0, 0, 0] as const, scale: [1, 1, 1] as const });
const object = (id: string, part: string, x: number, values: WorldObject['values'] = {}): WorldObject => ({ id, part, unit: 'made-up', at: pose(x, 0.5, 0), box: [0.6, 0.4, 0.3], values });
const cameraOf = (n: number): WorldCamera => ({
  position: [0.1 * n, 0.3 + 0.05 * n, 2 + 0.2 * n], yawDeg: n, pitchDeg: 0, headingDeg: 200 + n, focalPx: 1800 + 40 * n, axisX: 700 + 10 * n,
  horizonY: n % 5 === 4 ? null : 400 + 6 * n, near: 0.05, far: 400, farSoftPx: 12,
});
const airOf = (kind: string): WorldAir => {
  const one = config.kinds[kind];
  return { kind, windFromDeg: one.windFromDeg, windMph: one.windMph, gustMph: one.gustMph, rateMmH: one.rateMmH ?? null, snowWord: null, cloudCoverPct: null, visibilityM: null, temperatureF: null, humidityPct: null };
};

/**
 * A made-up staging: every state has the sky, the water and the weather's
 * box (one staging everywhere, its phase read from motion time alone), a
 * sculpture that stands differently on each layout, and things of its own
 * screen, place and kind.
 */
function madeUp(state: motion.Shown, motionBars: number): Staged {
  const { route, kind, place } = state.address;
  const n = ROUTES.indexOf(route) + (state.layout === 'desktop' ? 0 : state.layout === 'ipad' ? 20 : 40);
  return {
    camera: cameraOf(n),
    air: airOf(kind ?? 'rainbow'),
    objects: [
      object('world.sky', 'sky', 0),
      object('world.water', 'water', 0),
      object(WEATHER, 'rain', 0, { phase: motion.loopPhase(motionBars) }),
      object('now.sculpture', 'glass', n * 0.01, { code: kind ?? 'rainbow', lift: n }),
      object(`${route}.own`, 'platforms', 1),
      object(`${route}.own.2`, 'small-icons', -1),
      object(`place.${place}`, 'platforms', 2),
    ],
  };
}

const cameraNumbers = (camera: WorldCamera): number[] => [...camera.position, camera.yawDeg, camera.pitchDeg, camera.headingDeg, camera.focalPx, camera.axisX, camera.near, camera.far, camera.farSoftPx];
/**
 * How many times shorter than the move its camera's own span is: the traveller named `camera` in `move.travels`, its
 * `fromBeat` to its `toBeat` (src/motion/moves.ts). 1 where the move names no camera traveller, or one with no span, or
 * one that spans the whole move: the bound is then the whole move's, as it was.
 */
const cameraSpanTimes = (move: motion.MoveSpec): number => {
  const camera = move.travels.find((one) => one.name === 'camera');
  const span = camera ? camera.toBeat - camera.fromBeat : 0;
  return span > 0 && span < move.lengthBeats ? move.lengthBeats / span : 1;
};
/** The camera's largest step in one frame: FASTEST times its mean step over its own span, of a move of `wholeFrames` frames. */
const cameraMost = (from: number[], to: number[], wholeFrames: number, times: number): number[] => from.map((value, i) => ((Math.abs(to[i] - value) * FASTEST) / Math.max(wholeFrames, 1)) * times + 1e-9);
/**
 * Where a move stands in its own written beats at a motion time: the share of its time gone times its length. Live it ends on a
 * beat (`moveEndBars`); a film leg ends where it is written to, and hands its end in.
 */
const moveBeatAt = (move: motion.MoveSpec, startBars: number, bars: number, endBars: number = motion.moveEndBars(move, startBars)): number => {
  const length = endBars - startBars;
  return length <= 0 ? move.lengthBeats : Math.min(Math.max((bars - startBars) / length, 0), 1) * move.lengthBeats;
};
/**
 * Whether the step into a frame is inside the camera's own window: some of the frame's beats, from `beatWas` to `beat`, lie
 * between the camera traveller's `fromBeat` and its `toBeat`; a frame that only touches an edge (within `NEAR_A_BEAT`) is outside.
 * Never where the bound is the whole move's (`cameraSpanTimes` 1). Outside the window the camera is held to the whole move's
 * bound, as it was before the span was taken.
 */
const inCameraWindow = (move: motion.MoveSpec, beatWas: number, beat: number): boolean => {
  const camera = move.travels.find((one) => one.name === 'camera');
  return camera !== undefined && cameraSpanTimes(move) !== 1 && beat > camera.fromBeat + motion.NEAR_A_BEAT && beatWas < camera.toBeat - motion.NEAR_A_BEAT;
};

interface Run { frames: number; first: Staged; last: Staged; end: motion.Mover; endBars: number; move: motion.MoveSpec }
/** A film leg (`moverOfMove`, as src/capture/drawn.ts makes it): the length handed in, if any, and the motion bars of each frame after the start. */
/** `fit` (FILM's seam D537, `FilmMove.fit`): the film's size step is made in the length written, its parts set for it. */
interface FilmLeg { lengthBeats?: number; fit?: boolean; barsAt: (frame: number) => number }
/**
 * Runs one move through the mover at 60 frames a second, from the frame it
 * starts on to the frame after it ends, and asserts M11 on every frame.
 * With `film` the leg is the film's: one move on the bar it is told, exactly
 * as long as written, walked on the film's own frames.
 */
function run(from: motion.Shown, to: motion.Shown, stage: (state: motion.Shown, bars: number) => Staged, weatherId: string, options: { reducedMotion?: boolean; start?: number; move?: motion.MoveSpec; film?: FilmLeg } = {}): Run {
  const start = options.start ?? 1.3;
  const film = options.film;
  let mover = film
    ? motion.moverOfMove(from, to, start, { lengthBeats: film.lengthBeats, reducedMotion: options.reducedMotion ?? false, fit: film.fit ?? false })
    : motion.moverFollow(motion.moverAt(from, options.reducedMotion ?? false), to, start);
  expect(mover.legs, 'a move starts').toHaveLength(1);
  // A made move in the place of the table's (the camera's own window, below): the mover runs it as it runs its own.
  if (options.move) mover = { ...mover, legs: [{ ...mover.legs[0], move: options.move }] };
  const leg = mover.legs[0];
  expect(leg.film === true, 'the leg is a film leg only when asked').toBe(film !== undefined);
  // The film's move is exactly as long as written; live it ends on a beat.
  const endBars = film ? start + motion.barsOfBeats(leg.move.lengthBeats) : motion.moveEndBars(leg.move, start);
  expect(motion.legState(leg, endBars + 9).endBars).toBe(endBars);
  const barsAt = film ? film.barsAt : (f: number) => start + f * FRAME_BARS;
  let frames = Math.ceil((endBars - start) / FRAME_BARS) + 1;
  if (film) {
    // The film's frames are the cut list's, not 60 to a beat: the first frame at or after the end, and one more.
    let n = 0;
    while (barsAt(n) < endBars) n += 1;
    frames = n + 1;
  }
  let doneAt = -1;
  const a = cameraNumbers(stage(from, start).camera);
  const b = cameraNumbers(stage(to, start).camera);
  // The mean step is taken over the whole move, and inside the camera's own window over the camera's own span as the move names it.
  const wholeMost = cameraMost(a, b, frames - 1, 1);
  const windowMost = cameraMost(a, b, frames - 1, cameraSpanTimes(leg.move));
  let beatWas = 0;
  let before = stage(from, start);
  const first = motion.moverStaged(mover, start, (state) => stage(state, start));
  expect(first.camera).toEqual(before.camera);
  let last: Staged = first;
  // What went wrong, by frame: one list for the whole move, so that 60 frames a second of every pair stays quick.
  const wrong: string[] = [];
  const label = `${leg.move.name} ${leg.move.from} to ${leg.move.to}`;
  for (let f = 0; f <= frames; f += 1) {
    const bars = barsAt(f);
    const beat = moveBeatAt(leg.move, start, bars, endBars);
    const most = inCameraWindow(leg.move, beatWas, beat) ? windowMost : wholeMost;
    mover = motion.moverSettle(mover, bars);
    if (doneAt < 0 && mover.legs.length === 0) doneAt = f;
    const staged = motion.moverStaged(mover, bars, (state) => stage(state, bars));
    // The weather's object is in every frame, whole, and its phase is the motion time's.
    const weather = staged.objects.filter((one) => one.id === weatherId);
    if (weather.length !== 1) wrong.push(`${label}, frame ${f}: ${weather.length} weather objects`);
    else {
      if ((weather[0] as motion.MovedObject).arrival !== undefined) wrong.push(`${label}, frame ${f}: the weather's object is arriving or leaving`);
      if ('phase' in weather[0].values && weather[0].values.phase !== motion.loopPhase(bars)) wrong.push(`${label}, frame ${f}: the weather's phase is not the motion time's`);
    }
    // No id twice.
    if (new Set(staged.objects.map((one) => one.id)).size !== staged.objects.length) wrong.push(`${label}, frame ${f}: an id twice`);
    // The camera never steps.
    if (!options.reducedMotion) {
      const now = cameraNumbers(staged.camera);
      const was = cameraNumbers(before.camera);
      now.forEach((value, i) => {
        if (Math.abs(value - was[i]) > most[i]) wrong.push(`${label}, frame ${f}: camera field ${i} steps ${Math.abs(value - was[i])}, more than ${most[i]}`);
      });
    }
    before = staged;
    last = staged;
    beatWas = beat;
  }
  expect(wrong).toEqual([]);
  // The move ends on the arrived screen's own staging, object for object.
  const endAt = barsAt(frames);
  expect(mover.legs).toHaveLength(0);
  // A film leg is dropped on the first frame at or after its written end, never a frame sooner and never held to a beat.
  if (film) expect(doneAt).toBe(frames - 1);
  expect(motion.sameShown(mover.shown, to)).toBe(true);
  expect(last).toEqual(stage(to, endAt));
  return { frames, first, last, end: mover, endBars, move: leg.move };
}

describe('stageMove: one staging from two and a move', () => {
  const from = shown('/now');
  const to = shown('/tonight');
  const move = motion.screenMove('now', 'tonight');
  const at = (bars: number) => motion.stageMove(madeUp(from, bars), madeUp(to, bars), motion.moveState(move, 2, bars, { film: true }));
  it('before the move it is the old staging, after it the new one, themselves', () => {
    const a = madeUp(from, 1.5);
    const b = madeUp(to, 1.5);
    expect(motion.stageMove(a, b, motion.moveState(move, 2, 1.5, { film: true }))).toBe(a);
    const c = madeUp(from, 3);
    const d = madeUp(to, 3);
    expect(motion.stageMove(c, d, motion.moveState(move, 2, 3, { film: true }))).toBe(d);
  });
  it('the old screen leaves by unform in the first two beats and the new arrives by form in the last two', () => {
    const early = at(2.25);
    const leaving = early.objects.find((one) => one.id === 'now.own');
    expect(leaving?.arrival).toMatchObject({ way: 'unform', share: 0.5, glass: 0, vapour: 1, weatherBorn: false });
    expect(early.objects.find((one) => one.id === 'tonight.own')).toBeUndefined();
    const late = at(2.75);
    expect(late.objects.find((one) => one.id === 'now.own')).toBeUndefined();
    expect(late.objects.find((one) => one.id === 'tonight.own')?.arrival).toMatchObject({ way: 'form', share: 0.5, vapour: 1, glass: 0, weatherBorn: true });
    // Rigid glass never grows from nothing: the box and the scale are the object's own on every frame.
    for (const bars of [2.01, 2.3, 2.6, 2.99]) for (const one of at(bars).objects) if (one.arrival?.way !== undefined && one.id.endsWith('.own')) {
      expect(one.box).toEqual([0.6, 0.4, 0.3]);
      expect(one.at.scale).toEqual([1, 1, 1]);
    }
  });
  it('an object both hold with one staging is handed through untouched; one that stands differently travels with the camera', () => {
    const mid = at(2.5);
    const b = madeUp(to, 2.5);
    for (const id of ['world.sky', 'world.water', WEATHER]) {
      const one = mid.objects.find((item) => item.id === id) as motion.MovedObject;
      expect(one).toEqual(b.objects.find((item) => item.id === id));
      expect(one.arrival).toBeUndefined();
    }
    const sculpture = mid.objects.find((one) => one.id === 'now.sculpture') as motion.MovedObject;
    expect(sculpture.at.position[0]).toBeCloseTo(0.005, 12);
    expect(sculpture.values.lift).toBeCloseTo(0.5, 12);
    expect(sculpture.arrival).toBeUndefined();
  });
  it('the camera goes from one rest value to the other, every field, by swell', () => {
    const a = madeUp(from, 2.5).camera;
    const b = madeUp(to, 2.5).camera;
    const mid = at(2.5).camera;
    [0.05, 0.325, 2.1].forEach((value, i) => expect(mid.position[i]).toBeCloseTo(value, 12));
    expect(mid.focalPx).toBe((a.focalPx + b.focalPx) / 2);
    expect(mid.horizonY).toBe(((a.horizonY as number) + (b.horizonY as number)) / 2);
    const quarter = at(2.25).camera;
    expect(quarter.yawDeg).toBeCloseTo(motion.swell(0.25), 12);
  });
  it('the air goes across: numbers ease, the kind changes hands on the beat the new weather starts, S eases and never steps', () => {
    const half = KINDS.find((kind) => motion.timeScale(kind) === 0.5) as string;
    const whole = KINDS.find((kind) => motion.timeScale(kind) === 1) as string;
    const a = { ...madeUp(from, 0), air: airOf(whole) };
    const b = { ...madeUp(from, 0), air: airOf(half) };
    const kind = motion.MOVES['kind-to-kind'];
    let last = 1;
    for (let f = 0; f <= 240; f += 1) {
      const state = motion.moveState(kind, 0, f / 240, { film: true });
      const air = motion.stageMove(a, b, state).air;
      const s = state.done ? motion.timeScale(half) : (air.timeScale as number);
      expect(Math.abs(s - last)).toBeLessThan(0.01);
      last = s;
      if (state.running) {
        expect(air.kind).toBe(state.beat < 2 ? whole : half);
        expect(air.kindFrom).toBe(whole);
        expect(air.kindTo).toBe(half);
        expect(air.windMph).toBeCloseTo((a.air.windMph as number) + ((b.air.windMph as number) - (a.air.windMph as number)) * state.place, 9);
      }
    }
    expect(last).toBe(0.5);
  });
  it('one name for two different things: the old clouds over and the new clears, and no frame is without it', () => {
    const a: Staged = { ...madeUp(from, 0), objects: [object('hero', 'glass', 0)] };
    const b: Staged = { ...madeUp(from, 0), objects: [object('hero', 'glass-cloud', 0)] };
    const kind = motion.MOVES['kind-to-kind'];
    let lastGlass = 1;
    for (let f = 1; f < 240; f += 1) {
      const hero = motion.stageMove(a, b, motion.moveState(kind, 0, f / 240, { film: true })).objects.filter((one) => one.id === 'hero');
      expect(hero).toHaveLength(1);
      const glass = hero[0].arrival?.glass as number;
      expect(Math.abs(glass - lastGlass)).toBeLessThan(0.03);
      if (hero[0].part === 'glass-cloud' && f < 239) expect(lastGlass).toBeLessThan(0.05 + glass);
      lastGlass = glass;
    }
  });
  it('a fall both kinds hold (D48): one sculpture, the rate eases and the fall never stops; two sculptures, it stops on beat 1 and the new rate holds from beat 3; never an arrival', () => {
    const kind = motion.MOVES['kind-to-kind'];
    const staged = (code: string, sculpture: string, rateMmH: number): Staged => ({
      ...madeUp(from, 0), air: airOf(code),
      objects: [object('world.sky', 'sky', 0), object('world.rain', 'rain', 0, { rateMmH, born: 1 }), object(sculpture, 'glass', 0)],
    });
    const rainAt = (a: Staged, b: Staged, beat: number) => {
      const rain = motion.stageMove(a, b, motion.moveState(kind, 0, motion.barsOfBeats(beat), { film: true })).objects.filter((one) => one.id === 'world.rain');
      expect(rain).toHaveLength(1);
      expect(rain[0].arrival).toBeUndefined();
      return rain[0].values;
    };
    // One sculpture: the same glass at both ends.
    const light = staged('rain', 'now.sculpture', 2.5);
    const heavy = staged('heavy_rain', 'now.sculpture', 50);
    expect(motion.fallStops(light, heavy)).toBe(false);
    let last = 2.5;
    for (let f = 1; f < 240; f += 1) {
      const values = rainAt(light, heavy, (f / 240) * kind.lengthBeats);
      expect(values.born).toBe(1);
      expect(values.rateMmH as number).toBeGreaterThanOrEqual(last);
      last = values.rateMmH as number;
    }
    expect(last).toBeGreaterThan(49);
    // Two sculptures: the fall stops and starts.
    const other = staged('thunderstorm', 'thunderstorm.sculpture', 50);
    expect(motion.fallStops(light, other)).toBe(true);
    for (let f = 1; f < 240; f += 1) {
      const beat = (f / 240) * kind.lengthBeats;
      const values = rainAt(light, other, beat);
      const started = beat >= (kind.newWeatherStartsBeat as number);
      expect(values.born).toBe(started ? 1 : 0);
      expect(values.rateMmH).toBe(started ? 50 : 2.5);
    }
    // One rate in both kinds and two sculptures: it still stops.
    expect(rainAt(staged('rain', 'now.sculpture', 50), other, 1).born).toBe(0);
    // A kind with no fall of its own is not touched.
    expect(motion.stageMove(light, heavy, motion.moveState(kind, 0, 0.5, { film: true })).objects.find((one) => one.id === 'world.sky')?.values.born).toBeUndefined();
  });
  it('reduced motion (D53): no travel and no pose between; the frame is the old one at the start and the new one whole from the first frame after', () => {
    const fade = motion.reducedMove(move);
    for (let f = 0; f <= 60; f += 1) {
      const bars = 2 + f / 240;
      const a = madeUp(from, bars);
      const b = madeUp(to, bars);
      const staged = motion.stageMove(a, b, motion.moveState(fade, 2, bars, { film: true }));
      // The runtime holds the last picture as a still and fades this frame in over it (src/capture/still.ts): nothing here is between the two.
      expect(staged).toBe(f === 0 ? a : b);
      for (const one of staged.objects) expect(one.arrival).toBeUndefined();
    }
  });
});

describe('the mover: M11 at 60 frames a second', () => {
  it('every pair of the 14 routes, on made-up stagings', () => {
    let pairs = 0;
    for (const from of ROUTES) for (const to of ROUTES) {
      if (from === to) continue;
      run(shown(`/${from}`), shown(`/${to}`), madeUp, WEATHER);
      pairs += 1;
    }
    expect(pairs).toBe(182);
  });
  it('every kind to every kind, on made-up stagings: the full square', () => {
    let pairs = 0;
    for (const from of KINDS) for (const to of KINDS) {
      if (from === to) continue;
      run(shown(`/now?kind=${from}`), shown(`/now?kind=${to}`), madeUp, WEATHER);
      pairs += 1;
    }
    expect(pairs).toBe(KINDS.length * (KINDS.length - 1));
  });
  it('a place change, an hour move and a layout change, on made-up stagings (the real ones: tests/motion-every.test.ts)', () => {
    expect(run(shown('/now?place=denver-co'), shown('/now?place=boise-id'), madeUp, WEATHER).frames).toBeGreaterThan(60);
    run(shown('/now?time=06:00'), shown('/now?time=18:00'), madeUp, WEATHER);
    run(shown('/now?time=06:00'), shown('/now?time=05:00', 'desktop'), madeUp, WEATHER);
    for (const [a, b] of [['iphone', 'desktop'], ['desktop', 'ipad'], ['ipad', 'iphone']] as [Layout, Layout][]) run(shown('/now', a), shown('/now', b), madeUp, WEATHER);
  });
  it('each change takes its own move from the table', () => {
    const name = (a: motion.Shown, b: motion.Shown) => motion.moveBetween(a, b)?.name ?? null;
    expect(name(shown('/now'), shown('/tonight'))).toBe('screen-to-screen');
    expect(name(shown('/wind'), shown('/moon'))).toBe('tab-to-tab');
    expect(name(shown('/now?kind=rain'), shown('/now?kind=snow'))).toBe('kind-to-kind');
    expect(name(shown('/now?place=denver-co'), shown('/now?place=boise-id'))).toBe('place-to-place');
    expect(name(shown('/now?time=06:00'), shown('/now?time=18:00'))).toBe('hour-to-hour');
    expect(motion.moveBetween(shown('/now?time=00:00'), shown('/now?time=23:00'))?.lengthBeats).toBe(5.75);
    expect(name(shown('/map?layer=rain'), shown('/map?layer=wind'))).toBe('tab-to-tab');
    expect(name(shown('/now', 'iphone'), shown('/now', 'desktop'))).toBe('size-to-size');
    expect(motion.moveBetween(shown('/now', 'iphone'), shown('/now', 'desktop'), 7)?.lengthBeats).toBe(7);
    expect(name(shown('/places?page=1'), shown('/places?page=2'))).toBeNull();
    expect(name(shown('/now'), shown('/now'))).toBeNull();
  });
  it('reduced motion takes the 1-beat fade, and the weather stays through it', () => {
    const done = run(shown('/now'), shown('/map'), madeUp, WEATHER, { reducedMotion: true, start: 2 });
    expect(done.endBars).toBe(2.25);
    const mover = motion.moverFollow(motion.moverAt(shown('/now'), true), shown('/map'), 2);
    expect(mover.legs[0].move.name).toBe('reduced-fade');
    expect(motion.setReducedMotion(motion.moverAt(shown('/now')), true).reducedMotion).toBe(true);
  });
  it('live, a move starts on the frame its address lands and ends on a beat; the film move is exact', () => {
    const live = motion.moverFollow(motion.moverAt(shown('/now')), shown('/tonight'), 1.3);
    expect(live.legs[0].startedAtBars).toBe(1.3);
    expect(motion.legState(live.legs[0], 9).endBars).toBe(2.5);
    const film = motion.moverOfMove(shown('/now'), shown('/tonight'), 1.3);
    expect(motion.legState(film.legs[0], 9).endBars).toBeCloseTo(2.3, 12);
    expect(motion.moverOfMove(shown('/now'), shown('/now'), 1.3).legs).toHaveLength(0);
  });
});

describe("the camera's bound: FASTEST times its mean step over its own span", () => {
  it('a camera that travels beats 0 to 2 of 6 gets exactly 3 times the bound of the whole move, and a camera faster than that still fails', () => {
    const from = shown('/now', 'desktop');
    const to = shown('/now', 'ipad');
    const START = 2;
    const BEATS = 6;
    // Made moves, of no table: the size move of 6 beats, and the same with its camera (and its parts) in a window of their own.
    const whole = motion.sizeMove(BEATS);
    const made = (fromBeat: number, toBeat: number): motion.MoveSpec => ({ ...whole, travels: whole.travels.map((one) => ({ ...one, fromBeat, toBeat })) });
    const wholeFrames = Math.round(motion.barsOfBeats(BEATS) / FRAME_BARS);
    const a = cameraNumbers(madeUp(from, START).camera);
    const b = cameraNumbers(madeUp(to, START).camera);
    const moving = a.map((value, i) => (b[i] === value ? -1 : i)).filter((i) => i >= 0);
    expect(wholeFrames).toBe(360);
    expect(moving.length).toBeGreaterThan(0);
    /** The camera's largest step in one frame, row by row, through a move played as the film plays it (exactly its beats) at 60 frames a second. */
    const fastest = (move: motion.MoveSpec): number[] => {
      const steps = a.map(() => 0);
      let was = a;
      for (let f = 1; f <= wholeFrames; f += 1) {
        const bars = START + f * FRAME_BARS;
        const now = cameraNumbers(motion.stageMove(madeUp(from, bars), madeUp(to, bars), motion.moveState(move, START, bars, { film: true })).camera);
        now.forEach((value, i) => { steps[i] = Math.max(steps[i], Math.abs(value - was[i])); });
        was = now;
      }
      return steps;
    };
    /** The rows of the camera that step more than their bound. */
    const over = (steps: number[], most: number[]) => moving.filter((i) => steps[i] > most[i]);

    // The span is the camera traveller's own window; the whole move where there is none, or where it has no length.
    expect(cameraSpanTimes(whole)).toBe(1);
    expect(cameraSpanTimes({ ...whole, travels: whole.travels.filter((one) => one.name !== 'camera') })).toBe(1);
    expect(cameraSpanTimes(made(0, 0))).toBe(1);
    expect(cameraSpanTimes(made(0, 2))).toBe(3);
    expect(cameraSpanTimes(made(4, 6))).toBe(3);

    // The bound of the whole move is the one written before the span was taken, to the last digit; the bound of a third of it is 3 times that.
    const wholeMost = cameraMost(a, b, wholeFrames, cameraSpanTimes(whole));
    const spanMost = cameraMost(a, b, wholeFrames, cameraSpanTimes(made(0, 2)));
    a.forEach((value, i) => {
      const asItWas = (Math.abs(b[i] - value) * FASTEST) / Math.max(wholeFrames, 1);
      expect(wholeMost[i]).toBe(asItWas + 1e-9);
      expect(spanMost[i]).toBe(asItWas * 3 + 1e-9);
    });

    // A camera on the whole move keeps under the whole move's bound.
    expect(over(fastest(whole), wholeMost)).toEqual([]);
    // A camera in beats 0 to 2, or 4 to 6, steps more than the whole move's bound in every row that moves, with its ease unchanged, and keeps under its own.
    for (const move of [made(0, 2), made(4, 6)]) {
      const steps = fastest(move);
      expect(over(steps, wholeMost)).toEqual(moving);
      expect(over(steps, spanMost)).toEqual([]);
    }
    // A camera faster than that still fails: the same way gone in half a beat, against the bound of beats 0 to 2.
    expect(over(fastest(made(0, 0.5)), spanMost)).toEqual(moving);
    // And a camera with no window at all (a step in one frame) is held to the whole move's bound, and fails it.
    expect(over(fastest(made(3, 3)), cameraMost(a, b, wholeFrames, cameraSpanTimes(made(3, 3))))).toEqual(moving);
  });
  it("outside its own window the camera is held to the bound of the whole move: a step there that 3 times the bound would let through fails, through the mover's own run", () => {
    const from = shown('/now', 'desktop');
    const to = shown('/now', 'ipad');
    const START = 1.3;
    const whole: motion.MoveSpec = { ...motion.sizeMove(6), from: 'desktop', to: 'ipad' };
    const made = (fromBeat: number, toBeat: number): motion.MoveSpec => ({ ...whole, travels: whole.travels.map((one) => ({ ...one, fromBeat, toBeat })) });
    // The window is the camera traveller's own: a frame is inside it when some of its beats are. A camera on the whole move has none (its bound is the whole move's).
    expect(inCameraWindow(made(0, 2), 0, 0)).toBe(false);
    expect(inCameraWindow(made(0, 2), 0, 0.01)).toBe(true);
    expect(inCameraWindow(made(0, 2), 1.99, 2.01)).toBe(true);
    expect(inCameraWindow(made(0, 2), 2, 2.01)).toBe(false);
    expect(inCameraWindow(made(4, 6), 3.99, 4)).toBe(false);
    expect(inCameraWindow(made(4, 6), 3.99, 4 + 1e-12)).toBe(false);
    expect(inCameraWindow(made(0, 2), 2 - 1e-12, 2.01)).toBe(false);
    expect(inCameraWindow(made(4, 6), 3.99, 4.01)).toBe(true);
    expect(inCameraWindow(made(4, 6), 6, 6)).toBe(false);
    expect(inCameraWindow(whole, 1, 1.01)).toBe(false);
    // The beats of a live move: started at 1.3 bars (5.2 beats) the 6 beats end on beat 12, 6.8 beats on.
    expect(moveBeatAt(whole, START, START)).toBe(0);
    expect(moveBeatAt(whole, START, START + motion.barsOfBeats(3.4))).toBeCloseTo(3, 12);
    expect(moveBeatAt(whole, START, 9)).toBe(6);
    /**
     * A made-up staging whose camera also goes a way of its own, at both ends alike: its axis (row 7 of `cameraNumbers`) goes as far
     * again as the move takes it, by the same ease, in the beats `fromBeat` to `toBeat` of the move. That step is the camera's own
     * step in a window of 2 beats of 6: 4.5 times the whole move's mean, over FASTEST and under 3 times FASTEST.
     */
    const far = madeUp(to, START).camera.axisX - madeUp(from, START).camera.axisX;
    const stray = (fromBeat: number, toBeat: number) => (state: motion.Shown, bars: number): Staged => {
      const staged = madeUp(state, bars);
      const share = Math.min(Math.max((moveBeatAt(whole, START, bars) - fromBeat) / (toBeat - fromBeat), 0), 1);
      return { ...staged, camera: { ...staged.camera, axisX: staged.camera.axisX + far * motion.ease('swell', share) } };
    };
    expect(far).toBe(200);
    // The camera in its own window, beats 0 to 2 or 4 to 6, and nothing else: no step over its bound.
    run(from, to, madeUp, WEATHER, { move: made(0, 2) });
    run(from, to, madeUp, WEATHER, { move: made(4, 6) });
    // The stray step inside the window, on top of the camera's own: 9 times the whole move's mean, under 3 times FASTEST. It passes.
    run(from, to, stray(0, 2), WEATHER, { move: made(0, 2) });
    // The same stray step outside the window, in beats 3 to 5 while the camera named 0 to 2 should stand: it fails, and only in those beats.
    let faults: string[] = [];
    try {
      run(from, to, stray(3, 5), WEATHER, { move: made(0, 2) });
    } catch (error) {
      faults = (error as { actual: string[] }).actual;
    }
    expect(faults.length).toBeGreaterThan(0);
    const frames = faults.map((one) => Number(/, frame (\d+): camera field 7 steps /.exec(one)?.[1]));
    const beats = frames.map((frame) => moveBeatAt(whole, START, START + frame * FRAME_BARS));
    expect(frames.every(Number.isFinite)).toBe(true);
    expect(Math.min(...beats)).toBeGreaterThan(3);
    expect(Math.max(...beats)).toBeLessThan(5);
    // Before the window as well: the camera named 4 to 6, the stray step in beats 1 to 3.
    expect(() => run(from, to, stray(1, 3), WEATHER, { move: made(4, 6) })).toThrow();
  });
});

describe('a film leg (moverOfMove): the move the film hands the app, on the film\'s own frames', () => {
  // The film's bar is the music's, 137 or 138 frames of 60 a second (cut/CUTLIST.json); a made-up leg is walked on 137.
  const FILM_FRAME_BARS = 1 / 137;
  const START = 15.25;
  const even = (start: number) => (f: number) => start + f * FILM_FRAME_BARS;
  /**
   * The film's moves as the cut list and the motion table have them today, by cue; a new cut or a new table restates these lines.
   * `tour:play` (the Map's step) has no move in the motion table: the app is at the new address at once.
   * THE FILM'S SIZE STEPS ARE FITTED (FILM's seam D537, on main since dbc5aff8, Dec 11, 2026): on Now a step between iPad and Desktop
   * is the ring's move, never under `SIZE_RING.beats` (6) on a visitor's page; the film writes 2 beats for `sizes:ipad` and
   * `closeups:desktop` (the beats between their cues, src/film/moves.ts) and hands `fit` with them (`FilmMove.fit`), so the app
   * makes each in the 2 beats written. The walk hands `one.fit` as the film does. Before: both rows read
   * 'size-to-size 6 beats, the film writes 2'.
   */
  const WALKED = [
    'sizes:phone: size-to-size 2 beats',
    'sizes:ipad: size-to-size 2 beats',
    'tour:play: hour-to-hour 1 beats',
    'tour:steps: hour-to-hour 1 beats',
    'desk:lights: kind-to-kind 4 beats',
    'desk:gather: kind-to-kind 4 beats',
    'closeups:desktop: size-to-size 2 beats',
    'closeups:ipad: size-to-size 2 beats',
  ];
  /** One of each move of the table, as the mover names it. */
  const EACH: [string, motion.Shown, motion.Shown][] = [
    ['screen-to-screen', shown('/now'), shown('/tonight')],
    ['tab-to-tab', shown('/wind'), shown('/moon')],
    ['kind-to-kind', shown('/now?kind=northern_lights'), shown('/now?kind=thunderstorm')],
    ['place-to-place', shown('/now?place=denver-co'), shown('/now?place=boise-id')],
    ['hour-to-hour', shown('/now?time=06:00'), shown('/now?time=18:00')],
    ['tab-to-tab', shown('/map?layer=rain'), shown('/map?layer=wind')],
    ['size-to-size', shown('/now', 'iphone'), shown('/now', 'ipad')],
  ];
  it('one of each move, the table\'s own length: exact to the beat fraction, bounded frame by frame, ending on the arrived staging', () => {
    for (const [name, from, to] of EACH) {
      const written = motion.moveBetween(from, to) as motion.MoveSpec;
      const done = run(from, to, madeUp, WEATHER, { start: START, film: { barsAt: even(START) } });
      expect(done.move.name).toBe(name);
      expect(done.move).toEqual(written);
      expect(done.endBars).toBe(START + written.lengthBeats / 4);
      // Not held to a beat: 15.25 bars is on a beat, so a start a third of a beat later shows it.
      const late = START + 1 / 12;
      expect(run(from, to, madeUp, WEATHER, { start: late, film: { barsAt: even(late) } }).endBars).toBe(late + written.lengthBeats / 4);
    }
  });
  it('a length handed in stretches the move and every window in it; a size step is never under 2 beats', () => {
    for (const [name, from, to] of EACH) for (const beats of [1, 2, 7, 8]) {
      const written = motion.moveBetween(from, to) as motion.MoveSpec;
      const done = run(from, to, madeUp, WEATHER, { start: START, film: { lengthBeats: beats, barsAt: even(START) } });
      const size = name === 'size-to-size';
      const length = size ? Math.max(2, beats) : beats;
      expect(done.move.lengthBeats).toBe(length);
      expect(done.endBars).toBe(START + length / 4);
      if (size) expect(done.move.travels.map((one) => [one.fromBeat, one.toBeat])).toEqual(done.move.travels.map(() => [0, length]));
      else {
        const stretch = beats / written.lengthBeats;
        expect(done.move.travels.map((one) => [one.name, one.fromBeat, one.toBeat])).toEqual(written.travels.map((one) => [one.name, one.fromBeat * stretch, one.toBeat * stretch]));
        // The camera's own span stays the same share of the move: the bound's `times` is the table's.
        expect(cameraSpanTimes(done.move)).toBeCloseTo(cameraSpanTimes(written), 9);
      }
    }
  });
  it('the film\'s own moves (src/film/moves.ts), each on the cut list\'s bars from its cue, at the film\'s 60 frames a second and the preview\'s 30', async () => {
    const g = globalThis as Record<string, unknown>;
    g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
    g.__FILM_RECORDED__ = ['20261205T0639Z'];
    const moves = await import('../src/film/moves');
    const timeline = await import('../src/film/timeline');
    const seen = new Map<string, import('../src/film/moves').FilmMove>();
    for (let frame = 0; frame < timeline.FILM_FRAMES; frame += 1) {
      const one = moves.moveAt(frame);
      if (one && !seen.has(one.cue)) seen.set(one.cue, one);
    }
    const sized = (path: string): motion.Shown => {
      const one = address(path);
      return { address: one, layout: (one.size.name ?? 'desktop') as Layout };
    };
    const walked: string[] = [];
    for (const one of seen.values()) {
      const from = sized(one.from);
      const to = sized(one.to);
      // An address the motion table has no move for is no leg: the app is at the new address at once (src/capture/drawn.ts).
      if (!motion.moveBetween(from, to)) {
        expect(motion.moverOfMove(from, to, one.startedAtBars).legs).toHaveLength(0);
        walked.push(`${one.cue}: no leg`);
        continue;
      }
      for (const every of [1, 2]) {
        const done = run(from, to, madeUp, WEATHER, { start: one.startedAtBars, film: { lengthBeats: one.lengthBeats ?? undefined, fit: one.fit, barsAt: (f) => moves.motionBars(one.startedAtFrame + f * every) } });
        // The leg ends where the mover's own move says. Where the film wrote the same length, that is the film's end too.
        const end = moves.moveEndBars(one);
        const same = one.lengthBeats === null || one.lengthBeats === done.move.lengthBeats;
        if (end !== null && same) expect(done.endBars).toBe(end);
        if (every === 1) walked.push(`${one.cue}: ${done.move.name} ${done.move.lengthBeats} beats${same ? '' : `, the film writes ${one.lengthBeats}`}`);
      }
    }
    expect(walked).toEqual(WALKED);
  });
});

describe('a new address during a move (the kit is silent)', () => {
  it('the new move starts at once from the frame as it stands: the camera never steps and the weather never stops', () => {
    let mover = motion.moverFollow(motion.moverAt(shown('/now')), shown('/tonight'), 1);
    const steps: number[] = [];
    let before = cameraNumbers(madeUp(shown('/now'), 1).camera);
    const turns: [number, string][] = [[40, '/map'], [70, '/now?kind=snow'], [75, '/week']];
    for (let f = 0; f <= 60 * 12; f += 1) {
      const bars = 1 + f * FRAME_BARS;
      const turn = turns.find(([frame]) => frame === f);
      mover = turn ? motion.moverFollow(mover, shown(turn[1]), bars) : motion.moverSettle(mover, bars);
      const staged = motion.moverStaged(mover, bars, (state) => madeUp(state, bars));
      const weather = staged.objects.filter((one) => one.id === WEATHER);
      expect(weather).toHaveLength(1);
      expect(weather[0].values.phase).toBe(motion.loopPhase(bars));
      expect((weather[0] as motion.MovedObject).arrival).toBeUndefined();
      expect(new Set(staged.objects.map((one) => one.id)).size).toBe(staged.objects.length);
      const now = cameraNumbers(staged.camera);
      steps.push(Math.max(...now.map((value, i) => Math.abs(value - before[i]) / [1, 1, 1, 13, 1, 13, 520, 130, 1, 1, 1][i])));
      before = now;
      if (f === 76) expect(mover.legs.length).toBe(4);
    }
    // Four moves at most run at once here; each alone steps by under 4.2 / 121 of its way in a frame.
    expect(Math.max(...steps)).toBeLessThan((4 * FASTEST) / 120);
    expect(mover.legs).toHaveLength(0);
    expect(motion.sameShown(mover.shown, shown('/week'))).toBe(true);
    const end = 1 + 60 * 12 * FRAME_BARS;
    expect(motion.moverStaged(mover, end, (state) => madeUp(state, end))).toEqual(madeUp(shown('/week'), end));
  });
  it('an object that was arriving when the app turned away leaves from where it stood, with no step', () => {
    let mover = motion.moverFollow(motion.moverAt(shown('/now')), shown('/tonight'), 1);
    let last: number | null = null;
    for (let f = 150; f <= 360; f += 1) {
      const bars = 1 + f * FRAME_BARS;
      mover = f === 200 ? motion.moverFollow(mover, shown('/map'), bars) : motion.moverSettle(mover, bars);
      const own = motion.moverStaged(mover, bars, (state) => madeUp(state, bars)).objects.find((one) => one.id === 'tonight.own') as motion.MovedObject | undefined;
      const here = own ? (own.arrival ? own.arrival.vapour + own.arrival.glass : 2) : 0;
      if (last !== null) expect(Math.abs(here - last)).toBeLessThan(0.12);
      last = here;
    }
    expect(last).toBe(0);
  });
  it('past the most moves at once, the newest state waits and starts when a move ends', () => {
    let mover = motion.moverAt(shown('/now'));
    const routes = ['tonight', 'week', 'wind', 'map', 'storm', 'places', 'sources', 'now'];
    routes.forEach((route, i) => { mover = motion.moverFollow(mover, shown(`/${route}`), 1 + i * 0.01); });
    expect(mover.legs).toHaveLength(motion.motionSettings.MAX_RUNNING_MOVES);
    expect(motion.sameShown(mover.queued as motion.Shown, shown('/now'))).toBe(true);
    expect(motion.sameShown(motion.moverTarget(mover), shown('/now'))).toBe(true);
    for (let f = 0; f <= 60 * 16; f += 1) mover = motion.moverSettle(mover, 1.1 + f * FRAME_BARS);
    expect(mover.legs).toHaveLength(0);
    expect(mover.queued).toBeNull();
    expect(motion.sameShown(mover.shown, shown('/now'))).toBe(true);
  });
  it('a state that differs in nothing that moves is simply the new one', () => {
    const mover = motion.moverFollow(motion.moverAt(shown('/places?page=1')), shown('/places?page=2'), 3);
    expect(mover.legs).toHaveLength(0);
    expect(mover.shown.address.page).toBe(2);
  });
});

describe('what the frame reads of the mover', () => {
  it('world time glides across an hour move with the sky and never steps', () => {
    const mover = motion.moverOfMove(shown('/now?time=06:00'), shown('/now?time=18:00'), 2);
    const of = (state: motion.Shown) => (state.address.time as number) * 60000;
    expect(motion.moverNumber(mover, 1, of)).toBe(6 * 3600000);
    expect(motion.moverNumber(mover, 2.5, of)).toBe(12 * 3600000);
    expect(motion.moverNumber(mover, 3, of)).toBe(18 * 3600000);
    let last = 6 * 3600000;
    for (let f = 0; f <= 240; f += 1) {
      const now = motion.moverNumber(mover, 2 + f / 240, of);
      expect(now - last).toBeLessThan((12 * 3600000 * FASTEST) / 240);
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
  });
  it("the place of the frame glides with the sky: the left place's own on the first frame, the arrived one's at the end, its name changing hands once", () => {
    const mover = motion.moverOfMove(shown('/now?place=denver-co'), shown('/now?place=nampa-id'), 2);
    const denver = { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 };
    const nampa = { id: 'nampa-id', latDeg: 43.5407, lonDeg: -116.5635, heightM: 767, utcOffsetMinutes: -360 };
    const of = (state: motion.Shown) => (state.address.place === 'nampa-id' ? nampa : denver);
    expect(motion.moveNow(mover, 2)?.move.name).toBe('place-to-place');
    expect(motion.moverPlace(mover, 1.5, of)).toEqual(denver);
    expect(motion.moverPlace(mover, 2, of)).toEqual(denver);
    expect(motion.moverPlace(mover, 3, of)).toEqual(nampa);
    expect(motion.moverPlace(mover, 4, of)).toEqual(nampa);
    let last = denver.latDeg;
    const names: string[] = [];
    for (let f = 0; f <= 240; f += 1) {
      const now = motion.moverPlace(mover, 2 + f / 240, of);
      expect(now.latDeg).toBeGreaterThanOrEqual(last);
      expect(now.latDeg - last).toBeLessThan(((nampa.latDeg - denver.latDeg) * FASTEST) / 240);
      expect(now.utcOffsetMinutes).toBe(-360);
      last = now.latDeg;
      if (names[names.length - 1] !== now.id) names.push(now.id);
    }
    expect(names).toEqual(['denver-co', 'nampa-id']);
    // Reduced motion: no glide; the place is the arrived one's as soon as the fade has begun, as the frame is.
    const reduced = motion.moverOfMove(shown('/now?place=denver-co'), shown('/now?place=nampa-id'), 2, { reducedMotion: true });
    expect(motion.moverPlace(reduced, 2, of)).toEqual(denver);
    expect(motion.moverPlace(reduced, 2.01, of)).toEqual(nampa);
  });
  it('an angle of a move goes the short way round: a heading of 332 to 0 degrees turns 28 degrees on, never 332 back', () => {
    expect(motion.mixDeg(332, 0, 0)).toBe(332);
    expect(motion.mixDeg(332, 0, 1)).toBe(0);
    expect(motion.mixDeg(332, 0, 0.5)).toBeCloseTo(346, 9);
    expect(motion.mixDeg(0, 332, 0.5)).toBeCloseTo(346, 9);
    expect(motion.mixDeg(350, 20, 0.5)).toBeCloseTo(5, 9);
    expect(motion.mixDeg(10, 50, 0.25)).toBeCloseTo(20, 9);
    expect(motion.mixDeg(-10, 10, 0.5)).toBeCloseTo(0, 9);
    expect(motion.mixDeg(0, 180, 0.5)).toBeCloseTo(90, 9);
    expect(motion.mixDeg(180, 0, 0.5)).toBeCloseTo(90, 9);
    // Rainbow to thunderstorm with the headings the scenes give (332 and 0 degrees): the camera stays in the 28 degrees between the two and never steps.
    const staging = (kind: string, headingDeg: number, windFromDeg: number, windMph: number): Staged => ({
      camera: { ...cameraOf(0), headingDeg }, air: { ...airOf(kind), windFromDeg, windMph }, objects: [object('world.sky', 'sky', 0)],
    });
    const from = staging('rainbow', 332, 350, 4);
    const to = staging('thunderstorm', 0, 10, 8);
    const away = (a: number, b: number): number => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
    const mover = motion.moverOfMove(shown('/now?kind=rainbow'), shown('/now?kind=thunderstorm'), 2);
    const at = (bars: number): Staged => motion.moverStaged(mover, bars, (state) => (state.address.kind === 'thunderstorm' ? to : from));
    let last = 332;
    for (let f = 0; f <= 240; f += 1) {
      const now = at(2 + f / 240).camera.headingDeg;
      expect(now === 0 || now >= 332).toBe(true);
      expect(away(now, last)).toBeLessThan((28 * FASTEST) / 240 + 1e-9);
      last = now;
    }
    expect(last).toBe(0);
    // The air's bearing goes the short way too; a number that is no bearing mixes plainly.
    const half = at(2.5).air;
    expect(Math.min(half.windFromDeg as number, 360 - (half.windFromDeg as number))).toBeCloseTo(0, 9);
    expect(half.windMph).toBeCloseTo(6, 9);
  });
  it('moveNow gives the interface the move of the frame, and events are held off while it runs', () => {
    const mover = motion.moverOfMove(shown('/now'), shown('/tonight'), 2);
    expect(motion.moveNow(mover, 1.9)).toBeNull();
    const now = motion.moveNow(mover, 2.5) as motion.MoveNow;
    expect(now.from.route).toBe('now');
    expect(now.to.route).toBe('tonight');
    expect(now.state).toMatchObject({ move: 'screen-to-screen', share: 0.5, weatherBars: 2.5 });
    expect(now.state.travels.find((one) => one.name === 'ribbon')?.glass).toMatchObject({ vapour: 0, glass: 0 });
    expect(motion.eventsHeldOff(mover, 2.5)).toBe(true);
    expect(motion.eventsHeldOff(mover, 3)).toBe(false);
    expect(motion.moveNow(mover, 3)).toBeNull();
  });
});

describe('what travels from the old screen to the new (9.4): Now to This week and back', () => {
  // Made-up stagings with the stage's own names (src/scenes/now/stage.ts, src/scenes/week/index.ts): seven plates with an
  // icon over each on Now, seven pillars with an icon over each on This week. A centre is the middle of the box; the sea is y 0.
  const DAYS = 7;
  const thing = (id: string, part: string, unit: string, at: readonly [number, number, number], box: readonly [number, number, number], values: WorldObject['values']): WorldObject => ({
    id, part, unit, at: pose(at[0], at[1], at[2]), box: [box[0], box[1], box[2]], values,
  });
  const plateX = (i: number) => (i - 3) * 0.3 + 0.2;
  const pillarX = (i: number) => (i - 3) * 0.5;
  const pillarTall = (i: number) => 0.4 + 0.1 * ((i * 3) % DAYS);
  const days = Array.from({ length: DAYS }, (_, i) => i);
  const nowStaged: Staged = {
    camera: cameraOf(0), air: airOf('rainbow'), objects: [
      object('world.sky', 'sky', 0), object('world.water', 'water', 0), object('now.sculpture', 'glass', 0, { code: 'rainbow' }),
      ...days.flatMap((i) => [
        thing(`now.plate.${i}`, 'platforms', 'now', [plateX(i), 0.01, 0.4], [0.2, 0.02, 0.2], { index: i, phase: i / DAYS, shear: 0.05 * (i - 3) }),
        thing(`now.plate.${i}.icon`, 'small-icons', 'now', [plateX(i), 0.14, 0.4], [0.1, 0.1, 0.1], { index: i, phase: i / DAYS, shear: 0.05 * (i - 3), code: 'sunny' }),
      ]),
    ],
  };
  const weekStaged: Staged = {
    camera: cameraOf(3), air: airOf('rainbow'), objects: [
      object('world.sky', 'sky', 0), object('world.water', 'water', 0), object('week.own', 'platforms', 2),
      ...days.flatMap((i) => [
        thing(`week.pillar.${i}`, 'pillars', 'week', [pillarX(i), pillarTall(i) / 2, 0], [0.3, pillarTall(i), 0.3], { day: i, of: DAYS }),
        thing(`week.pillar.${i}.icon`, 'small-icons', 'week', [pillarX(i), pillarTall(i) + 0.2, 0], [0.2, 0.2, 0.2], { day: i, phase: i / DAYS, code: 'rain' }),
      ]),
    ],
  };
  const START = 2;
  const stagedOf = (state: motion.Shown): Staged => (state.address.route === 'week' ? weekStaged : nowStaged);
  const framesOf = (from: string, to: string): Staged[] => {
    const mover = motion.moverOfMove(shown(from), shown(to), START);
    const end = motion.moveEndBars(mover.legs[0].move, START);
    const count = Math.ceil((end - START) / FRAME_BARS);
    return Array.from({ length: count + 2 }, (_, f) => motion.moverStaged(motion.moverSettle(mover, START + f * FRAME_BARS), START + f * FRAME_BARS, stagedOf));
  };
  const arrivalOf = (one: WorldObject) => (one as motion.MovedObject).arrival;
  // A thing of the sea is never formed, unformed or clouded over: it has no arrival, or one that only takes its opacity down
  // (a plate goes out of sight before the sea meets its face; src/motion/settings.ts, `PLATE_GONE_WAYS`; rows 580 and 594).
  const formsOrClouds = (one: WorldObject): boolean => { const arrival = arrivalOf(one); return !!arrival && !(arrival.vapour === 1 && arrival.glass === 1); };
  // Such a thing is still staged while it is out of sight (opacity 0), to the move's end: here it is THERE while it is seen.
  const seenOf = (objects: readonly WorldObject[], id: string): WorldObject | undefined => { const one = objects.find((each) => each.id === id); return one && opacityOf(one) > 0 ? one : undefined; };
  /** The most of its opacity such a thing may have on the frame it is first seen, or last seen, above the sea: it comes from nothing and goes to nothing, never whole in one frame. */
  const SEEN_STEP_MOST = 0.25;
  const opacityOf = (one: WorldObject): number => arrivalOf(one)?.opacity ?? 1;
  const topOf = (one: WorldObject): number => one.at.position[1] + (one.box[1] * one.at.scale[1]) / 2;
  const ICON = /^(?:now\.plate|week\.pillar)\.(\d+)\.icon$/;
  const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  /** One way of the move: `first` and `last` are the two screens, `sinks` the name of what goes under the sea, `rises` of what comes out of it. */
  const check = (from: string, to: string, first: Staged, last: Staged, sinks: string, rises: string) => {
    const frames = framesOf(from, to);
    const wrong: string[] = [];
    // The first frame holds the old screen's plates, pillars and icons as they stand, and nothing of the new; the last frame is the new screen's own staging.
    const travelling = (staged: Staged) => staged.objects.filter((one) => /^(?:now\.plate|week\.pillar)\./.test(one.id));
    expect(travelling(frames[0])).toEqual(travelling(first));
    expect(frames[frames.length - 1]).toEqual(last);
    const steps = frames.length - 1;
    for (const i of days) {
      const ends = [first, last].map((staged) => staged.objects.find((one) => ICON.exec(one.id)?.[1] === String(i)) as WorldObject);
      const most = (far(ends[0].at.position, ends[1].at.position) * FASTEST) / steps + 1e-9;
      const shearMost = (Math.abs(0.05 * (i - 3)) * FASTEST) / steps + 1e-9;
      let before: WorldObject | null = null;
      let names = 0;
      let roseTop = Number.NEGATIVE_INFINITY;
      let sankTop = Number.POSITIVE_INFINITY;
      let roseSeen = 0;
      let sankSeen = 1;
      let risen = false;
      let sunk = false;
      frames.forEach((staged, f) => {
        // The icon: one, whole, in every frame, and its place never steps (M11).
        const icons = staged.objects.filter((one) => ICON.exec(one.id)?.[1] === String(i));
        if (icons.length !== 1) { wrong.push(`${from} to ${to}, frame ${f}: icon ${i} is there ${icons.length} times`); return; }
        const icon = icons[0];
        if (arrivalOf(icon)) wrong.push(`${from} to ${to}, frame ${f}: icon ${i} has an arrival (${arrivalOf(icon)?.way})`);
        if (before) {
          if (far(icon.at.position, before.at.position) > most) wrong.push(`${from} to ${to}, frame ${f}: icon ${i} steps ${far(icon.at.position, before.at.position)}`);
          const shear = (one: WorldObject) => (typeof one.values.shear === 'number' ? one.values.shear : 0);
          if (Math.abs(shear(icon) - shear(before)) > shearMost) wrong.push(`${from} to ${to}, frame ${f}: the lean of icon ${i} steps ${Math.abs(shear(icon) - shear(before))}`);
          if (icon.id !== before.id) names += 1;
        }
        before = icon;
        // What rises out of the sea: not there before the move, never an arrival, under the sea when it is first there, and it only rises, beneath its icon.
        const rising = seenOf(staged.objects, `${rises}.${i}`);
        if (f === 0 && rising) wrong.push(`${from} to ${to}, frame 0: ${rises}.${i} is there before the move`);
        if (rising) {
          if (formsOrClouds(rising)) wrong.push(`${from} to ${to}, frame ${f}: ${rises}.${i} has an arrival`);
          if (opacityOf(rising) < roseSeen - 1e-12) wrong.push(`${from} to ${to}, frame ${f}: ${rises}.${i} goes out of sight again`);
          roseSeen = opacityOf(rising);
          // At the sea or under it, to the millimetre the sinking side's line below has: a plate's top stands AT the sea where the crown takes its icon (rows 580 and 594).
          if (!risen && topOf(rising) > 0.001 && opacityOf(rising) > SEEN_STEP_MOST) wrong.push(`${from} to ${to}, frame ${f}: ${rises}.${i} is first there above the sea (${topOf(rising)})`);
          if (topOf(rising) < roseTop - 1e-12) wrong.push(`${from} to ${to}, frame ${f}: ${rises}.${i} goes down`);
          if (topOf(rising) > icon.at.position[1] - (icon.box[1] * icon.at.scale[1]) / 2) wrong.push(`${from} to ${to}, frame ${f}: ${rises}.${i} stands through its icon`);
          risen = true;
          roseTop = topOf(rising);
        } else if (risen) wrong.push(`${from} to ${to}, frame ${f}: ${rises}.${i} is gone again`);
        // What sinks: whole until it is under the sea, never an arrival, it only goes down, and it is not there again.
        const sinking = seenOf(staged.objects, `${sinks}.${i}`);
        if (sinking) {
          if (sunk) wrong.push(`${from} to ${to}, frame ${f}: ${sinks}.${i} is there again`);
          if (formsOrClouds(sinking)) wrong.push(`${from} to ${to}, frame ${f}: ${sinks}.${i} has an arrival`);
          if (opacityOf(sinking) > sankSeen + 1e-12) wrong.push(`${from} to ${to}, frame ${f}: ${sinks}.${i} comes into sight again`);
          sankSeen = opacityOf(sinking);
          if (topOf(sinking) > sankTop + 1e-12) wrong.push(`${from} to ${to}, frame ${f}: ${sinks}.${i} goes up`);
          sankTop = topOf(sinking);
        } else if (!sunk) {
          if (sankTop > 0.001 && sankSeen > SEEN_STEP_MOST) wrong.push(`${from} to ${to}, frame ${f}: ${sinks}.${i} is gone from above the sea (${sankTop}) at ${sankSeen} of its opacity`);
          sunk = true;
        }
      });
      // One thing with two names: the name changes hands once.
      if (names !== 1) wrong.push(`${from} to ${to}: the name of icon ${i} changes ${names} times`);
      if (!risen) wrong.push(`${from} to ${to}: ${rises}.${i} never rose`);
      if (!sunk) wrong.push(`${from} to ${to}: ${sinks}.${i} never sank`);
    }
    expect(wrong).toEqual([]);
    return frames;
  };

  it('Now to This week: the seven icons rise whole, their pillars rise out of the sea beneath them, the plates sink under the water', () => {
    const frames = check('/', '/week', nowStaged, weekStaged, 'now.plate', 'week.pillar');
    // Halfway by the clock: seven icons, seven pillars on their way up, and the rest of the two screens leaving and arriving as before.
    const half = frames[Math.floor(frames.length / 2)];
    expect(half.objects.filter((one) => ICON.test(one.id))).toHaveLength(DAYS);
    expect(half.objects.filter((one) => /^week\.pillar\.\d+$/.test(one.id))).toHaveLength(DAYS);
    const quarter = frames[Math.floor(frames.length / 4)];
    expect(arrivalOf(quarter.objects.find((one) => one.id === 'now.sculpture') as WorldObject)?.way).toBe('unform');
    const late = frames[Math.floor((frames.length * 3) / 4)];
    expect(arrivalOf(late.objects.find((one) => one.id === 'week.own') as WorldObject)?.way).toBe('form');
  });

  it('This week to Now: the same move run the other way', () => {
    check('/week', '/', weekStaged, nowStaged, 'week.pillar', 'now.plate');
  });
});


// LAB ONLY (the lead's D1618, D1620 and D1653, Dec 14, 2026; kit/FAULTS.md row 594; KEEPER's term 2 of 2:35 AM MT and its four
// adds of 4:01 AM MT): the plates of Now as they go out of sight to This week and come back, with THE MADE WEEK (`values: null`,
// the week the stage makes where no forecast is handed it; the week the capture draws under a kind is run by the stage's probe,
// not here) through the real `stageFrame`, on the three layouts, both ways, every frame. Written by the stage, read by the keeper
// of this file.
describe('row 594, the plates under the rising crowns: Now to This week and back, the made week, three layouts', () => {
  /** The most of a plate that one frame may take or give (the lead's D1620: 0.10 at every frame, ends included). */
  const PLATE_STEP_MOST = 0.1;
  /** The most a plate's drawn width may change in one frame, in times of its own width (the lead's D1653, change three). */
  const WIDE_STEP_MOST = 0.1;
  /** The fewest frames from a plate's last whole frame to its first gone frame (D1618 term a). */
  const PLATE_LEAVING_FRAMES_LEAST = 16;
  /** How far a plate that is seen may stand off its crown's axis, metres (the lead's D1653, change one: it keeps its crown's axis). */
  const OFF_AXIS_MOST_M = 1e-9;
  /**
   * The least support (D1618 term d as the lead put it in D1653 item 3: 0.60 or over). What it counts, on one frame under one
   * icon: the greater of the plate's seen share and the height of its crown's top over the sea as a share of the plate's own
   * thickness, never over 1.
   */
  const SUPPORT_LEAST = 0.6;
  const DAYS = [0, 1, 2, 3, 4, 5, 6], START = 3, LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
  const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
  const stagedAt = (path: string, bars: number, layout: Layout): Staged => {
    const at = address(path), frame = stageFrame({ address: at, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: at.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
    return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
  };
  const seenOf = (one: WorldObject | undefined): number => (one ? (one as motion.MovedObject).arrival?.opacity ?? 1 : 0);
  const topOf = (one: WorldObject): number => one.at.position[1] + (one.box[1] * one.at.scale[1]) / 2;
  /** How wide a crown is at a height under its top, metres of radius: its own radius under its rounding, a circle's chord in it. */
  const girthOf = (crown: WorldObject, underTopM: number): number => {
    const radius = (crown.box[0] * crown.at.scale[0]) / 2, share = crown.values[motion.motionSettings.CROWN_ROUND_KEY], round = radius * (typeof share === 'number' ? share : 0);
    return underTopM <= 0 ? 0 : underTopM >= round ? radius : radius - round + Math.sqrt(round * round - (round - underTopM) * (round - underTopM));
  };
  type PlateFrame = { seen: number; wide: number; support: number; offM: number; ringM: number; under: boolean };
  /** Every frame of one way on one layout: per day the plate's seen share, its drawn width, its support, how far it stands off its crown's axis, the ring of it round its crown's cap, and whether its top stands over a crown that is through the sea. */
  const run = (from: string, to: string, layout: Layout) => {
    const move = motion.screenMove(address(from).route, address(to).route), end = motion.moveEndBars(move, START);
    const frames: PlateFrame[][] = [];
    // A plate's thickness is its own on Now (it is not staged on This week, where the crown alone holds the icon).
    const thick = DAYS.map((d) => { const plate = stagedAt('/', START, layout).objects.find((one) => one.id === `now.plate.${d}`)!; return plate.box[1] * plate.at.scale[1]; });
    for (let bars = START; bars < end + FRAME_BARS / 2; bars += FRAME_BARS) {
      const objects = motion.stageMove(stagedAt(from, bars, layout), stagedAt(to, bars, layout), motion.moveState(move, START, Math.min(bars, end))).objects;
      frames.push(DAYS.map((d) => {
        const plate = objects.find((one) => one.id === `now.plate.${d}`), crown = objects.find((one) => one.id === `week.pillar.${d}`);
        const seen = seenOf(plate), wide = plate && typeof plate.values[motion.DRAWN_WIDE] === 'number' ? (plate.values[motion.DRAWN_WIDE] as number) : 1;
        const both = plate !== undefined && crown !== undefined && seen > 0;
        const offM = both ? Math.hypot(plate.at.position[0] - crown.at.position[0], plate.at.position[2] - crown.at.position[2]) : 0;
        // The ring: the disc as drawn less the crown's cap at the height of the plate's top, where the cap stands through that top.
        const through = both && topOf(crown) > topOf(plate) && topOf(plate) > 0;
        const ringM = through ? Math.max(0, (wide * plate.box[0] * plate.at.scale[0]) / 2 - girthOf(crown, topOf(crown) - topOf(plate))) : 0;
        return { seen, wide, support: Math.max(seen, crown ? Math.min(1, Math.max(0, topOf(crown) / thick[d])) : 0), offM, ringM, under: both && topOf(crown) > 0 && topOf(plate) > topOf(crown) };
      }));
    }
    return frames;
  };
  for (const [from, to, name] of [['/', '/week', 'Now to This week'], ['/week', '/', 'This week to Now']] as const) it(`${name}: no frame takes a tenth of a plate or of its width, the seven go together over 16 frames or more, each plate keeps its crown's axis, and something stands under every icon`, () => {
    const wrong: string[] = [], said: string[] = [];
    for (const layout of LAYOUTS) {
      const frames = run(from, to, layout), out = from === '/';
      const least: string[] = [];
      for (const d of DAYS) {
        const seen = frames.map((frame) => frame[d].seen);
        let most = 0, low = Infinity, lowAt = -1, wideStep = 0, wideAt = -1, narrow = 1, off = 0, offAt = -1, ring = 0, ringAt = -1;
        const under: number[] = [];
        seen.forEach((now, f) => {
          const was = f === 0 ? (out ? 1 : 0) : seen[f - 1], one = frames[f][d];
          most = Math.max(most, Math.abs(now - was));
          if (out ? now > was + 1e-12 : now < was - 1e-12) wrong.push(`${name}, ${layout}, plate ${d}, frame ${f}: seen ${out ? 'rises' : 'falls'} (${was} to ${now})`);
          if (one.support < low) { low = one.support; lowAt = f; }
          if (one.wide > 1 + 1e-12 || one.wide <= 0) wrong.push(`${name}, ${layout}, plate ${d}, frame ${f}: drawn ${one.wide} of its width`);
          if (now !== frames[f][0].seen) wrong.push(`${name}, ${layout}, plate ${d}, frame ${f}: seen ${now}, plate 0 ${frames[f][0].seen} (the row leaves together)`);
          // Its width, where it is seen on this frame or the one before: against a whole width at the first frame.
          const widened = Math.abs(one.wide - (f === 0 ? 1 : frames[f - 1][d].wide));
          if ((now > 0 || was > 0) && widened > wideStep) { wideStep = widened; wideAt = f; }
          if (now > 0) narrow = Math.min(narrow, one.wide);
          if (one.offM > off) { off = one.offM; offAt = f; }
          if (one.ringM > ring) { ring = one.ringM; ringAt = f; }
          if (one.under) under.push(f);
        });
        const whole = seen.map((v, f) => (v === 1 ? f : -1)).filter((f) => f >= 0), gone = seen.map((v, f) => (v === 0 ? f : -1)).filter((f) => f >= 0);
        const span = out ? Math.min(...gone) - Math.max(...whole.filter((f) => f < Math.min(...gone))) : Math.min(...whole) - Math.max(...gone.filter((f) => f < Math.min(...whole)));
        if (!(span >= PLATE_LEAVING_FRAMES_LEAST)) wrong.push(`${name}, ${layout}, plate ${d}: whole to gone in ${span} frames`);
        if (most > PLATE_STEP_MOST) wrong.push(`${name}, ${layout}, plate ${d}: a frame takes ${most} of it`);
        if (wideStep > WIDE_STEP_MOST) wrong.push(`${name}, ${layout}, plate ${d}: its width changes by ${wideStep} of itself at frame ${wideAt}`);
        if (off > OFF_AXIS_MOST_M) wrong.push(`${name}, ${layout}, plate ${d}: ${off} m off its crown's axis at frame ${offAt}`);
        if (low < SUPPORT_LEAST) wrong.push(`${name}, ${layout}, plate ${d}: support ${low} at frame ${lowAt}`);
        // PRINTED, held by nothing (KEEPER's add b: the figure is the lead's): the widest ring of plate round its crown's cap, and the frames the plate's top stands over a crown that is through the sea.
        least.push(`plate ${d} support ${low.toFixed(2)} at F${lowAt}, step ${most.toFixed(3)}, ${span} frames, width step ${wideStep.toFixed(3)} at F${wideAt}, least width ${narrow.toFixed(3)}, off axis ${(off * 1000).toFixed(3)} mm, widest ring ${(ring * 1000).toFixed(1)} mm at F${ringAt}, top over a crown that is through F${under.length ? `${under[0]} to F${under[under.length - 1]}` : 'none'}`);
      }
      said.push(`${name}, ${layout}: ${least.join('; ')}`);
    }
    console.info(said.join('\n'));
    expect(wrong).toEqual([]);
  });
});
