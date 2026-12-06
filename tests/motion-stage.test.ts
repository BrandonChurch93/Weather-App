// The moves in the staging (kit/spec/MOTION.md, 9.2, law M11), on numbers:
// `stageMove` and the mover, sampled at 60 frames a second. The weather's
// object is in every frame, its motion phase runs on with motion time, the
// camera never steps, and a move ends on the arrived screen's own staging.

import { describe, expect, it } from 'vitest';
import { parseAddress, ROUTES, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldAir, WorldCamera, WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import type { Staged } from '../src/scenes/contract';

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

interface Run { frames: number; first: Staged; last: Staged; end: motion.Mover; endBars: number }
/**
 * Runs one move through the mover at 60 frames a second, from the frame it
 * starts on to the frame after it ends, and asserts M11 on every frame.
 */
function run(from: motion.Shown, to: motion.Shown, stage: (state: motion.Shown, bars: number) => Staged, weatherId: string, options: { reducedMotion?: boolean; start?: number } = {}): Run {
  const start = options.start ?? 1.3;
  let mover = motion.moverFollow(motion.moverAt(from, options.reducedMotion ?? false), to, start);
  expect(mover.legs, 'a move starts').toHaveLength(1);
  const leg = mover.legs[0];
  const endBars = motion.moveEndBars(leg.move, start);
  const frames = Math.ceil((endBars - start) / FRAME_BARS) + 1;
  const a = cameraNumbers(stage(from, start).camera);
  const b = cameraNumbers(stage(to, start).camera);
  const most = a.map((value, i) => (Math.abs(b[i] - value) * FASTEST) / Math.max(frames - 1, 1) + 1e-9);
  let before = stage(from, start);
  const first = motion.moverStaged(mover, start, (state) => stage(state, start));
  expect(first.camera).toEqual(before.camera);
  let last: Staged = first;
  // What went wrong, by frame: one list for the whole move, so that 60 frames a second of every pair stays quick.
  const wrong: string[] = [];
  const label = `${leg.move.name} ${leg.move.from} to ${leg.move.to}`;
  for (let f = 0; f <= frames; f += 1) {
    const bars = start + f * FRAME_BARS;
    mover = motion.moverSettle(mover, bars);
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
  }
  expect(wrong).toEqual([]);
  // The move ends on the arrived screen's own staging, object for object.
  const endAt = start + frames * FRAME_BARS;
  expect(mover.legs).toHaveLength(0);
  expect(motion.sameShown(mover.shown, to)).toBe(true);
  expect(last).toEqual(stage(to, endAt));
  return { frames, first, last, end: mover, endBars };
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
