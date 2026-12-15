// The every-kind gate's moves (Phase 2): every kind reached by `?kind=`, every
// one of the 14 routes, and every move between them played "without a stop in
// the weather", through the real `stageFrame` as far as the scenes in the
// branch allow. What could not be covered by a scene of its own is named: the
// list is printed and written to out/work/motion/every.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress, ROUTES, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldCamera, WorldFrame } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, FALL_HELD_BEATS, FIRST_PLACE_AT } from '../src/scenes/settings';
import { WORLD_FALLING } from '../src/scenes/now/world';
import { ROOT } from './helpers';

const config = loadConfig();
const KINDS = Object.keys(config.kinds);
const FRAMES_PER_BAR = 60 * config.motion.liveBeatSeconds * 4;
const FRAME_BARS = 1 / FRAMES_PER_BAR;
/** One frame of the walk in beats. */
const FRAME_BEATS = motion.beatsOfBars(FRAME_BARS);
/** No word leaves faster than `spring`, under 4.2 times its mean speed (tests/motion.test.ts, M11). */
const FASTEST = 4.2;
/** How long past a move's end its fall's two words are still said (src/motion/settings.ts). */
const { FALL_AFTER_BEATS } = motion.motionSettings;
/** A sliver of a bar past an instant, so a sum of bars that should reach it has reached it. */
const SOON_BARS = 1e-9;
/** The bar a move starts on here: off zero, off a beat, so the weather's phase is mid-loop as the move begins. */
const START_BARS = 3.37;

const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
const frameOf = (state: motion.Shown, motionBars: number, falls?: motion.FallWords): WorldFrame => {
  const size = config.sizes[state.layout];
  return stageFrame({
    // The stage's two words of a fall that stops and starts in a move, as the mover says them (src/motion/mover.ts).
    ...(falls ? { weatherEnded: falls.weatherEnded, weatherStartedBeats: falls.weatherStartedBeats } : {}),
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: 0,
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 },
    values: null,
    config,
  });
};
const real = (state: motion.Shown, motionBars: number, falls?: motion.FallWords): Staged => {
  const frame = frameOf(state, motionBars, falls);
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const cameraNumbers = (camera: WorldCamera): number[] => [...camera.position, camera.yawDeg, camera.pitchDeg, camera.headingDeg, camera.focalPx, camera.axisX, camera.near, camera.far, camera.farSoftPx];
/** The camera's rows that are angles (its yaw and its heading in `cameraNumbers`): 359.9 to 0 degrees is a tenth of a degree, not a step. */
const CAMERA_ANGLES = [3, 5];
/** How far one camera row is from another: an angle by the short way round, every other row plainly. */
const cameraApart = (now: number, was: number, i: number): number => {
  const apart = Math.abs(now - was);
  if (!CAMERA_ANGLES.includes(i)) return apart;
  const turn = apart % motion.motionSettings.WHOLE_TURN_DEG;
  return Math.min(turn, motion.motionSettings.WHOLE_TURN_DEG - turn);
};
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
const cameraMost = (from: number[], to: number[], wholeFrames: number, times: number): number[] => from.map((value, i) => ((cameraApart(to[i], value, i) * FASTEST) / wholeFrames) * times + 1e-9);
/** Where a live move stands in its own written beats at a motion time: the share of its time gone (it ends on a beat, `moveEndBars`) times its length. */
const moveBeatAt = (move: motion.MoveSpec, startBars: number, bars: number): number => {
  const length = motion.moveEndBars(move, startBars) - startBars;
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
const arrivalOf = (object: unknown) => (object as motion.MovedObject).arrival;
/**
 * What travels (MOTION 9.4; src/motion/travellers.ts) comes and goes with no arrival and still never whole in one frame: a
 * thing of the sea is under the water in the frame it is first or last there, and a thing carried bears its other name in
 * the frame beside (`beside`: the ids of that frame). THE CARRIED GROUND (`motion.GROUND_CARRIED`, the carry's door, Map to
 * Storm; restated Dec 11, 2026, 10:59 PM MT, red on main since the door landed): the two slabs are one ground in two sizes
 * and neither forms or unforms, so a slab that comes or goes says its share of the carry and the other slab stands in the
 * frame beside. What the eye gets at the hand-over is the land's drawers' (they lay and sink the bodies by that share) and is
 * measured by frames, not here.
 */
function travelsIn(object: WorldFrame['objects'][number], beside: ReadonlySet<string>): boolean {
  // The carried ground first: the Map's slab is a thing of the sea in its other moves, and here it is carried.
  const ground = motion.GROUND_CARRIED;
  for (const [here, there] of [[ground.map, ground.storm], [ground.storm, ground.map]]) {
    if (object.id === here && beside.has(there) && typeof object.values[ground.shareKey] === 'number') return true;
  }
  for (const thing of motion.OF_THE_SEA) {
    if (motion.numberIn(thing.id, object.id) === null) continue;
    return object.at.position[1] + (object.box[1] * object.at.scale[1]) / 2 <= UNDER_THE_SEA_MOST_M;
  }
  for (const pair of motion.CARRIED) {
    for (const [here, there] of [[pair.one, pair.other], [pair.other, pair.one]]) {
      const number = motion.numberIn(here, object.id);
      if (number !== null && beside.has(motion.idOf(there, number))) return true;
    }
  }
  return false;
}
/** A thing of the sea in its first or last frame stands with its top no higher than this over the sea: a millimetre, under the plates' own thickness. */
const UNDER_THE_SEA_MOST_M = 0.001;

/** The place's world and weather: ids that begin `world.` and carry nothing of a screen's name (the lead's ruling D47). */
const isWorld = (id: string) => id.startsWith('world.');
/** A fall of the world (D48): it carries `born`. */
const fallOf = (one: { id: string; values: Record<string, unknown> }) => isWorld(one.id) && typeof one.values.born === 'number';
const ALWAYS = ['world.sky', 'world.water'];
const kindOf = (state: motion.Shown) => state.address.kind ?? frameOf(state, 0).air.kind;
const said = (state: motion.Shown) => `/${state.address.route}${state.address.kind ? `?kind=${state.address.kind}` : ''}`;

/**
 * One move at 60 frames a second, through the real `stageFrame`. Returns what
 * went wrong, frame by frame; nothing when the weather never stopped:
 * - `world.sky` and `world.water` are there exactly once in every frame, with no `arrival`;
 * - the phase of anything `world.*` that loops is the motion time's (the one its own staging gives at that motion time);
 * - between two screens of one kind both give the same `world.*` objects (but for the rain, the screen's to show), and each holds the same way;
 * - between two kinds a `world.*` thing both hold never gets an `arrival`, and one that a single end holds leaves by `unform` or arrives by `form`;
 * - but a fall (`born`) in a move that stops the fall: it has no arrival; the old one is held with nothing born and the beats since its
 *   births stopped until its hold has run out (the stage's `FALL_HELD_BEATS`), the new one is there from the beat its weather begins, empty;
 * - no id twice; nothing appears or vanishes whole in one frame; the loop phase and S never jump; the camera never steps (M11);
 * - the move ends on the arrived screen's own staging, object for object.
 */
function walk(from: motion.Shown, to: motion.Shown, note = ''): string[] {
  const label = `${said(from)} to ${said(to)} (${from.layout}${to.layout === from.layout ? '' : ` to ${to.layout}`}${note})`;
  let mover = motion.moverFollow(motion.moverAt(from), to, START_BARS);
  if (mover.legs.length !== 1) return [`${label}: no move`];
  const leg = mover.legs[0];
  const lengthFrames = (leg.move.lengthBeats / 4) * FRAMES_PER_BAR;
  const frames = Math.round(lengthFrames) + Math.ceil(FRAMES_PER_BAR / 4);
  const a = real(from, START_BARS);
  const b = real(to, START_BARS);
  const inA = new Set(a.objects.map((one) => one.id).filter(isWorld));
  const inB = new Set(b.objects.map((one) => one.id).filter(isWorld));
  const wrong: string[] = [];
  const stops = motion.fallStops(a, b);
  if (kindOf(from) === kindOf(to)) {
    // The rain alone falls only on a screen whose approved picture shows it (the lead's ruling of Dec 5, 2026, narrowing D47;
    // `FALLS_ON`, src/scenes/settings.ts): between two such screens it is held by one end only and leaves or arrives as below.
    const onlyA = [...inA].filter((id) => !inB.has(id) && !WORLD_FALLING.includes(id));
    const onlyB = [...inB].filter((id) => !inA.has(id) && !WORLD_FALLING.includes(id));
    if (onlyA.length + onlyB.length > 0) wrong.push(`${label}: two screens of one kind give different world objects (only the first: ${onlyA.join(' ') || 'none'}; only the second: ${onlyB.join(' ') || 'none'})`);
  }
  // The mean step is taken over the whole move, and inside the camera's own window over the camera's own span as the move names it.
  const wholeMost = cameraMost(cameraNumbers(a.camera), cameraNumbers(b.camera), lengthFrames, 1);
  const windowMost = cameraMost(cameraNumbers(a.camera), cameraNumbers(b.camera), lengthFrames, cameraSpanTimes(leg.move));
  let beatWas = 0;
  const scaleMost = (Math.abs(motion.timeScale(kindOf(to)) - motion.timeScale(kindOf(from))) * FASTEST) / FRAMES_PER_BAR + 1e-9;
  let before: motion.StagedMove = a;
  let phase = motion.loopPhase(START_BARS);
  let last: motion.StagedMove = a;
  for (let f = 0; f <= frames; f += 1) {
    const bars = START_BARS + f * FRAME_BARS;
    mover = motion.moverSettle(mover, bars);
    const fromNow = real(from, bars);
    const toNow = real(to, bars);
    const staged = motion.moverStaged(mover, bars, (state, falls) => (falls ? real(state, bars, falls) : state === to ? toNow : state === from ? fromNow : real(state, bars)));
    const moving = motion.moveNow(mover, bars);
    const under = moving !== null && moving.state.share > 0;
    const ids = staged.objects.map((one) => one.id);
    if (new Set(ids).size !== ids.length) wrong.push(`${label}, frame ${f}: an id twice`);
    // The sky and the water: once, whole, in every frame.
    for (const id of ALWAYS) {
      const found = staged.objects.filter((one) => one.id === id);
      if (found.length !== 1) wrong.push(`${label}, frame ${f}: ${id} is there ${found.length} times`);
    }
    for (const one of staged.objects) {
      if (!isWorld(one.id)) continue;
      const arrival = arrivalOf(one);
      if (inA.has(one.id) && inB.has(one.id)) {
        // Both ends hold it: it is one thing through the move and never arrives or leaves.
        if (arrival) wrong.push(`${label}, frame ${f}: ${one.id}, which both ends hold, has an arrival (${arrival.way})`);
      } else if (stops && fallOf(one)) {
        // A fall one end holds, in a move that stops the fall: its stop and its start are in its births, never in vapour.
        if (arrival) wrong.push(`${label}, frame ${f}: the fall ${one.id} has an arrival (${arrival.way})`);
        if (inA.has(one.id) && moving && !moving.state.oldWeatherBorn && !(one.values.born === 0 && typeof one.values[BORN_STOPPED_VALUE] === 'number')) wrong.push(`${label}, frame ${f}: ${one.id} is held after its weather ended without the beats since its births stopped`);
        if (inB.has(one.id) && under && !(moving!.state.newWeatherBorn && typeof one.values[BORN_STARTED_VALUE] === 'number')) wrong.push(`${label}, frame ${f}: ${one.id} is there before its weather began, or without the beats since it began`);
        if (inA.has(one.id) && !moving && f > 0) wrong.push(`${label}, frame ${f}: ${one.id} is still there after the move`);
        if (inB.has(one.id) && f === 0) wrong.push(`${label}, frame 0: ${one.id} is there before the move`);
      } else if (inA.has(one.id)) {
        if (under && arrival?.way !== 'unform') wrong.push(`${label}, frame ${f}: ${one.id}, which only the first end holds, does not leave by unform (${arrival?.way ?? 'no arrival'})`);
        if (!moving && f > 0) wrong.push(`${label}, frame ${f}: ${one.id} is still there after the move`);
      } else if (inB.has(one.id)) {
        if (under && arrival?.way !== 'form') wrong.push(`${label}, frame ${f}: ${one.id}, which only the second end holds, does not arrive by form (${arrival?.way ?? 'no arrival'})`);
        if (f === 0) wrong.push(`${label}, frame 0: ${one.id} is there before the move`);
      }
      // What loops runs on the motion time: its phase is the one its own staging gives at this motion time.
      if (typeof one.values.phase === 'number') {
        const own = [toNow, fromNow].map((staging) => staging.objects.find((other) => other.id === one.id)?.values.phase).filter((value) => typeof value === 'number');
        if (!own.some((value) => Math.abs((value as number) - (one.values.phase as number)) < 1e-12)) wrong.push(`${label}, frame ${f}: the phase of ${one.id} is not the motion time's`);
      }
    }
    // A world thing both ends hold is in every frame.
    for (const id of inA) if (inB.has(id) && !ids.includes(id)) wrong.push(`${label}, frame ${f}: ${id}, which both ends hold, is missing`);
    // Nothing appears or vanishes whole in one frame: what is new this frame, or was there and is gone, is arriving or leaving.
    if (f > 0) {
      const was = new Set(before.objects.map((one) => one.id));
      const now = new Set(ids);
      // A fall in a move that stops it begins empty (its first frame says its births began within that frame) and is gone only when its hold has run out.
      const begins = (one: motion.StagedMove['objects'][number]) => stops && fallOf(one) && (one.values[BORN_STARTED_VALUE] as number) <= FRAME_BEATS + 1e-9;
      const landed = (one: motion.StagedMove['objects'][number]) => stops && fallOf(one) && one.values.born === 0 && (one.values[BORN_STOPPED_VALUE] as number) >= FALL_HELD_BEATS - FRAME_BEATS - 1e-9;
      for (const one of staged.objects) if (!was.has(one.id) && !arrivalOf(one) && !travelsIn(one, was) && !begins(one)) wrong.push(`${label}, frame ${f}: ${one.id} appears whole`);
      for (const one of before.objects) if (!now.has(one.id) && !arrivalOf(one) && !travelsIn(one, now) && !landed(one)) wrong.push(`${label}, frame ${f}: ${one.id} vanishes whole`);
    }
    // The loop phase never jumps: it goes on by one frame's share of the loop, and the weather's speed S eases across.
    const here = motion.loopPhase(bars);
    const step = (here - phase + 1) % 1;
    if (f > 0 && Math.abs(step - FRAME_BARS / motion.loopBars()) > 1e-9) wrong.push(`${label}, frame ${f}: the loop phase steps ${step}`);
    phase = here;
    const scaleNow = (staged.air as { timeScale?: number }).timeScale;
    const scaleWas = (before.air as { timeScale?: number }).timeScale;
    if (f > 0 && typeof scaleNow === 'number' && typeof scaleWas === 'number' && Math.abs(scaleNow - scaleWas) > scaleMost) wrong.push(`${label}, frame ${f}: S steps ${Math.abs(scaleNow - scaleWas)}`);
    // The camera never steps.
    const beat = moveBeatAt(leg.move, START_BARS, bars);
    const most = inCameraWindow(leg.move, beatWas, beat) ? windowMost : wholeMost;
    const cameraNow = cameraNumbers(staged.camera);
    const cameraWas = cameraNumbers(before.camera);
    cameraNow.forEach((value, i) => {
      if (cameraApart(value, cameraWas[i], i) > most[i]) wrong.push(`${label}, frame ${f}: camera field ${i} steps ${cameraApart(value, cameraWas[i], i)}`);
    });
    before = staged;
    last = staged;
    beatWas = beat;
  }
  const end = START_BARS + frames * FRAME_BARS;
  if (!stops) {
    try {
      expect(last).toEqual(real(to, end));
    } catch {
      wrong.push(`${label}: the move does not end on the arrived screen's own staging`);
    }
    return wrong;
  }
  // A move that stops the fall (9.2 law 2; the lead's ruling of 5:21 PM MT, December 5): past its end the frame is the arrived
  // screen staged with the fall's two words, for `FALL_AFTER_BEATS`; from then on it is the arrived screen's own staging alone.
  const ended = motion.legState(leg, end);
  const words = motion.fallWords(a.air.kind, ended);
  try {
    expect(words).not.toBeNull();
    expect(last).toEqual(real(to, end, words ?? undefined));
  } catch {
    wrong.push(`${label}: past its end the move is not the arrived screen staged with the fall's two words`);
  }
  const gone = ended.endBars + motion.barsOfBeats(FALL_AFTER_BEATS) + SOON_BARS;
  const rested = motion.moverSettle(mover, gone);
  try {
    expect(motion.moverStages(rested, gone)).toBe(false);
    expect(rested.landed).toBeUndefined();
    expect(motion.moverStaged(rested, gone, (state, falls) => real(state, gone, falls))).toEqual(real(to, gone));
  } catch {
    wrong.push(`${label}: ${FALL_AFTER_BEATS} beats after its end the frame is not the arrived screen's own staging alone`);
  }
  return wrong;
}
/** The first faults of a walk, and how many more of the same move there were: enough to name the fault, short enough to read. */
const first = (wrong: string[]) => (wrong.length > 2 ? [...wrong.slice(0, 2), `... and ${wrong.length - 2} more of that move`] : wrong);

/** What `stageFrame` has of its own in this branch. */
const nowObjects = (layout: Layout) => frameOf(shown('/now', layout), 0).objects.map((one) => one.id).join(' ');
const ownScene = (kind: string) => frameOf(shown(`/now?kind=${kind}`, 'desktop'), 0).stagedBy === kind;
const ownStaging = (route: string) => route === 'now' || frameOf(shown(`/${route}`, 'desktop'), 0).objects.map((one) => one.id).join(' ') !== nowObjects('desktop');
const record: Record<string, unknown> = {};
const write = () => {
  mkdirSync(join(ROOT, 'out', 'work', 'motion'), { recursive: true });
  writeFileSync(join(ROOT, 'out', 'work', 'motion', 'every.json'), JSON.stringify(record, null, 2));
};

describe('every kind and every route through stageFrame: every move without a stop in the weather', () => {
  it('every kind is reached by ?kind= and stages a frame that names it', () => {
    expect(KINDS.length).toBe(25);
    for (const kind of KINDS) {
      const frame = frameOf(shown(`/now?kind=${kind}`, 'desktop'), 0);
      expect(frame.air.kind).toBe(kind);
      expect(frame.objects.length).toBeGreaterThan(0);
    }
    const fallback = KINDS.filter((kind) => !ownScene(kind));
    record.kindsWithOwnScene = KINDS.filter(ownScene);
    record.kindsOnTheFallbackScene = fallback;
    write();
    console.info(`kinds with a scene of their own: ${KINDS.length - fallback.length} of ${KINDS.length}; on the fallback scene: ${fallback.join(', ') || 'none'}`);
  });
  it('every kind to every kind: all 600 moves', () => {
    const wrong: string[] = [];
    let pairs = 0;
    for (const from of KINDS) for (const to of KINDS) {
      if (from === to) continue;
      wrong.push(...first(walk(shown(`/now?kind=${from}`, 'desktop'), shown(`/now?kind=${to}`, 'desktop'))));
      pairs += 1;
    }
    expect(pairs).toBe(600);
    expect(wrong).toEqual([]);
    const both = KINDS.filter(ownScene);
    record.kindPairsWalked = pairs;
    record.kindPairsBetweenTwoOwnScenes = both.length * (both.length - 1);
    record.kindPairsNotCovered = `every pair with a kind of kindsOnTheFallbackScene at either end: ${pairs - both.length * (both.length - 1)} of ${pairs}`;
    write();
    console.info(`kind pairs walked: ${pairs}; between two scenes of their own: ${both.length * (both.length - 1)}`);
  });
  it('every route to every route: all 182 moves, on the desktop and the iPhone staging', () => {
    const wrong: string[] = [];
    let pairs = 0;
    for (const layout of ['desktop', 'iphone'] as const) for (const from of ROUTES) for (const to of ROUTES) {
      if (from === to) continue;
      wrong.push(...first(walk(shown(`/${from}`, layout), shown(`/${to}`, layout))));
      pairs += 1;
    }
    expect(ROUTES.length).toBe(14);
    expect(pairs).toBe(364);
    expect(wrong).toEqual([]);
    const own = ROUTES.filter(ownStaging);
    const notCovered = ROUTES.filter((route) => !ownStaging(route));
    record.routesWithOwnStaging = own;
    record.routesStagedAsNow = notCovered;
    record.routePairsWalked = pairs;
    record.routePairsBetweenTwoOwnStagings = own.length * (own.length - 1);
    write();
    console.info(`routes with a staging of their own: ${own.join(', ')}; staged as Now is: ${notCovered.join(', ') || 'none'}`);
  });
  it('a kind change on every route, and a route change that changes the kind as well', () => {
    const wrong: string[] = [];
    for (const route of ROUTES) wrong.push(...first(walk(shown(`/${route}?kind=rain`, 'desktop'), shown(`/${route}?kind=snow`, 'desktop'))));
    wrong.push(...first(walk(shown('/now?kind=thunderstorm', 'ipad'), shown('/tonight?kind=clear_night', 'ipad'))));
    expect(wrong).toEqual([]);
  });
  it('a place change, an hour move and the layout changes', () => {
    const wrong: string[] = [];
    wrong.push(...first(walk(shown('/now', 'desktop'), shown('/now?place=seattle-wa', 'desktop'), ', a place change')));
    wrong.push(...first(walk(shown('/places', 'iphone'), shown('/places?place=seattle-wa', 'iphone'), ', a place change')));
    wrong.push(...first(walk(shown('/now?time=09:00', 'desktop'), shown('/now?time=21:00', 'desktop'), ', an hour move')));
    wrong.push(...first(walk(shown('/tonight?time=09:00', 'iphone'), shown('/tonight?time=15:00', 'iphone'), ', an hour move')));
    for (const [from, to] of [['desktop', 'ipad'], ['ipad', 'iphone'], ['iphone', 'desktop']] as const) {
      wrong.push(...first(walk(shown('/now', from), shown('/now', to))));
      wrong.push(...first(walk(shown('/week?kind=snow', from), shown('/week?kind=snow', to))));
    }
    expect(wrong).toEqual([]);
  });
  it('a move between two screens turned back inside itself is that move read backward: nothing steps at the turn, no word of a fall steps on the way home, and home is the left screen whole (row 570)', () => {
    const PAIRS = [['now', 'tonight'], ['tonight', 'now'], ['now', 'week'], ['now', 'wind'], ['now', 'map'], ['map', 'now'], ['map', 'storm'], ['places', 'now'], ['now', 'search'], ['search', 'now'], ['storm', 'warning'],
      // Place to place (D1826, term 4; D1849): its way back is the move run the other way too.
      ['now?place=denver-co', 'now?place=nampa-id'], ['now?place=nampa-id', 'now?place=denver-co'], ['week?place=denver-co', 'week?place=nampa-id'], ['map?place=nampa-id', 'map?place=denver-co']] as const;
    /** Pairs whose kinds differ, so the fall stops and starts in the move (`fallStops`): their way home is walked frame by frame. */
    const FALL_PAIRS = [['now?kind=thunderstorm', 'tonight?kind=clear_night'], ['now?kind=rain', 'tonight?kind=clear_night'], ['tonight?kind=snow', 'now?kind=rain'], ['now?kind=heavy_rain', 'week?kind=sunny'], ['now?kind=rainbow', 'tonight?kind=stars']] as const;
    /** How far the move has run when it turns back, as a share of its way. */
    const TURNED_AT = [0.2, 0.5, 0.8] as const;
    /** How far home the way back is when it is turned a second time, as a share of the way home. */
    const TURNED_AGAIN_AT = 0.4;
    /** Two numbers of a staging are the same body in the same place: the mirror's arithmetic is not exact to the last bit. */
    const SAME = 1e-6;
    /** Everything two things say differently, number for number and word for word. */
    const apart = (a: unknown, b: unknown, path: string, out: string[]): void => {
      if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > SAME) out.push(`${path} ${a} to ${b}`); return; }
      if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') {
        for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) apart((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], `${path}.${key}`, out);
        return;
      }
      if (a !== b) out.push(`${path} ${String(a)} to ${String(b)}`);
    };
    /** A whole frame of a mover: every thing with all it says (place, box, values, arrival), their order, the air, and the hands (the place's name and numbers, a number of the state). */
    const frameAt = (mover: motion.Mover, bars: number, from: motion.Shown) => {
      const staged = motion.moverStaged(mover, bars, (state, falls) => real(state, bars, falls));
      const number = (state: motion.Shown): number => (motion.sameShown(state, from) ? 0 : 1);
      return {
        staged,
        said: {
          things: Object.fromEntries(staged.objects.map((one) => [one.id, one])), order: staged.objects.map((one) => one.id), air: staged.air,
          place: motion.moverPlace(mover, bars, (state) => ({ id: state.address.route, latDeg: number(state), lonDeg: 0, heightM: 0, utcOffsetMinutes: 0 }), false),
          number: motion.moverNumber(mover, bars, number),
        },
      };
    };
    const same = (label: string, was: ReturnType<typeof frameAt>, now: ReturnType<typeof frameAt>, wrong: string[]): void => {
      const out: string[] = [];
      // A thing in one of the two frames alone is nothing there (at the half the new rest stands at no glass and no vapour, and the mirror's share is the half to the last bit only): it has no step to take.
      const alone = (a: typeof was, b: typeof was): string[] => a.staged.objects.filter((one) => !(one.id in b.said.things)).map((one) => {
        const arrival = (one as motion.MovedObject).arrival;
        if (!arrival || arrival.glass + arrival.vapour > SAME) out.push(`${one.id} is in one frame alone`);
        return one.id;
      });
      const gone = new Set([...alone(was, now), ...alone(now, was)]);
      const kept = (one: typeof was) => ({ ...one.said, things: Object.fromEntries(Object.entries(one.said.things).filter(([id]) => !gone.has(id))), order: one.said.order.filter((id) => !gone.has(id)) });
      apart(kept(was), kept(now), '', out);
      cameraNumbers(was.staged.camera).forEach((value, k) => { if (cameraApart(cameraNumbers(now.staged.camera)[k], value, k) > SAME) out.push(`camera row ${k}`); });
      if (out.length) wrong.push(`${label}: ${out.length} differ, first ${out.slice(0, 3).join('; ')}`);
    };
    /** The fall's words on a thing: the beats since its births stopped, the beats since they started. */
    const WORDS = [BORN_STOPPED_VALUE, BORN_STARTED_VALUE] as const;
    /** No word of a fall steps between two frames one frame apart: it moves by a frame's beats at most, it comes and goes at none, and a thing held for a stopped fall goes when it has been held out (`FALL_HELD_BEATS`). */
    const fallSteps = (label: string, was: Staged, now: Staged, wrong: string[]): void => {
      const a = new Map(was.objects.map((one) => [one.id, one.values])), b = new Map(now.objects.map((one) => [one.id, one.values]));
      const most = FRAME_BEATS + SAME;
      for (const id of new Set([...a.keys(), ...b.keys()])) for (const word of WORDS) {
        const x = a.get(id)?.[word], y = b.get(id)?.[word];
        if (typeof x === 'number' && typeof y === 'number') { if (Math.abs(x - y) > most) wrong.push(`${label}: ${id} ${word} ${x} to ${y}`); continue; }
        const one = typeof x === 'number' ? x : typeof y === 'number' ? y : null;
        if (one === null) continue;
        if (a.has(id) && b.has(id) ? one > most : word === BORN_STOPPED_VALUE ? one < FALL_HELD_BEATS - most : one > most) wrong.push(`${label}: ${id} ${word} ${String(x)} to ${String(y)}`);
      }
    };
    const wrong: string[] = [];
    let walked = 0;
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const [a, b] of [...PAIRS, ...FALL_PAIRS]) for (const at of TURNED_AT) for (const live of [true, false]) {
      const from = shown(`/${a}`, layout), to = shown(`/${b}`, layout), label = `${layout}, ${a} to ${b} turned at ${at}${live ? ', live' : ''}`;
      const one = live ? motion.moverFollow(motion.moverAt(from), to, START_BARS) : motion.moverOfMove(from, to, START_BARS);
      const ran = motion.legState(one.legs[0], START_BARS);
      const turned = START_BARS + at * (ran.endBars - START_BARS);
      const two = motion.moverFollow(one, from, turned);
      if (two.legs.length !== 1 || !two.legs[0].turned) { wrong.push(`${label}: ${two.legs.length} moves, not the one move read backward`); continue; }
      // The way home takes as long as the move had run by its written beats, and no longer.
      const home = motion.legState(two.legs[0], turned).endBars - turned;
      if (Math.abs(home - at * motion.barsOfBeats(one.legs[0].move.lengthBeats)) > SAME) wrong.push(`${label}: ${motion.beatsOfBars(home)} beats home`);
      // The frame at the turn is the frame the move stood on: every thing with its values (the fall's words among them) and its arrival, the air, the camera, the hands.
      same(`${label}, at the turn`, frameAt(one, turned, from), frameAt(two, turned, from), wrong);
      // Home is the left screen's own staging, whole, with no word of a fall left on it, on the first frame at or after the way home's end; and no move is left.
      const end = turned + home + SOON_BARS, settled = motion.moverSettle(two, end);
      if (settled.legs.length !== 0 || settled.landed?.length || !motion.sameShown(settled.shown, from)) wrong.push(`${label}: not home at its end`);
      const rest = { staged: real(from, end), said: { ...frameAt(motion.moverAt(from), end, from).said } };
      same(`${label}, home`, rest, frameAt(two, end, from), wrong);
      same(`${label}, home and settled`, rest, frameAt(settled, end, from), wrong);
      // Turned a second time it is the first move again from the frame it stands on, and turned a third time the way back again.
      const again = turned + TURNED_AGAIN_AT * home, three = motion.moverFollow(two, to, again);
      if (three.legs.length !== 1 || three.legs[0].turned) wrong.push(`${label}: turned again, ${three.legs.length} moves`);
      else {
        same(`${label}, turned again`, frameAt(two, again, from), frameAt(three, again, from), wrong);
        const left = motion.legState(three.legs[0], again).endBars - again;
        if (Math.abs(left - (1 - at * (1 - TURNED_AGAIN_AT)) * motion.barsOfBeats(one.legs[0].move.lengthBeats)) > SAME) wrong.push(`${label}: turned again, ${motion.beatsOfBars(left)} beats to go`);
        const third = again + FRAME_BARS, four = motion.moverFollow(three, from, third);
        same(`${label}, turned a third time`, frameAt(three, third, from), frameAt(four, third, from), wrong);
      }
      // The way home frame by frame, where a fall stops in the move: from the frame at the turn to the first frame home.
      if (!live || !FALL_PAIRS.some((pair) => pair[0] === a && pair[1] === b)) continue;
      walked += 1;
      let was = frameAt(two, turned, from).staged;
      for (let k = 1; ; k += 1) {
        const bars = turned + k * FRAME_BARS, mover = motion.moverSettle(two, bars), now = frameAt(mover, bars, from).staged;
        fallSteps(`${label}, frame ${k} of the way home`, was, now, wrong);
        was = now;
        if (mover.legs.length === 0) break;
      }
    }
    expect(walked).toBeGreaterThan(0);
    expect(wrong.slice(0, 12)).toEqual([]);
  });
  it('a move turned back inside itself brings its own events read backward, and none when it is home; turned again it goes on with no step (row 570)', () => {
    const from = shown('/now?kind=rainbow', 'desktop'), to = shown('/tonight?kind=cold', 'desktop');
    const kindOf = (state: motion.Shown) => (state.address.route === 'now' ? 'rainbow' : 'cold');
    const events = (moves: motion.EventMove[], kind: string, motionBars: number) => motion.eventsOfFrame({ seed: config.seed, kind, motionBars, moves, cues: null, reducedMotion: false }).filter((event) => event.by === 'move');
    // The page's own telling of its moves (src/capture/drawn.ts, `tellEventsOfMoves`), on the mover's own legs.
    const tell = (moves: motion.EventMove[], mover: motion.Mover, bars: number) => {
      for (const leg of mover.legs) {
        const endBars = motion.legState(leg, bars).endBars, known = motion.moveTold(moves, leg, bars, mover.legs.length === 1);
        if (known) known.endBars = endBars;
        else moves.push({ startBars: leg.startedAtBars, endBars, spec: leg.move, fromKind: kindOf(leg.from), toKind: kindOf(leg.to), reduced: false });
      }
    };
    const words = (list: motion.RunningEvent[]) => list.map((event) => [event.name, event.on, event.waiting ?? false, event.leaving ?? false]);
    const same = (now: motion.RunningEvent[], was: motion.RunningEvent[], what: string) => {
      expect(words(now), what).toEqual(words(was));
      now.forEach((event, i) => expect(event.share, `${what}, ${event.name}`).toBeCloseTo(was[i].share, 9));
    };
    for (const at of [0.1, 0.3, 0.6]) {
      // A live move: lengthened to end on a beat, so its own clock is not its written beats.
      const one = motion.moverFollow(motion.moverAt(from), to, START_BARS), spec = one.legs[0].move, written = motion.barsOfBeats(spec.lengthBeats);
      const endBars = motion.legState(one.legs[0], START_BARS).endBars;
      expect(endBars - START_BARS).toBeGreaterThan(written + 1e-6);
      const told: motion.EventMove = { startBars: START_BARS, endBars, spec, fromKind: 'rainbow', toKind: 'cold', reduced: false };
      const moves: motion.EventMove[] = [];
      const turned = START_BARS + at * (endBars - START_BARS), home = at * written;
      tell(moves, one, START_BARS);
      tell(moves, one, turned);
      const was = events(moves, 'rainbow', turned);
      expect(was.length).toBeGreaterThan(0);
      // Turned back: one record still, home that share of its written beats on; at the turn the events are the move's own, share for share.
      const two = motion.moverFollow(one, from, turned);
      tell(moves, two, turned);
      expect(moves.length).toBe(1);
      expect(moves[0].endBars).toBeCloseTo(turned + home, 9);
      same(events(moves, 'rainbow', turned), was, `turned at ${at}`);
      // Half the way home they are the move's at half as far as it had run.
      same(events(moves, 'rainbow', turned + home / 2), events([told], 'rainbow', START_BARS + (turned - START_BARS) / 2), `half the way home from ${at}`);
      // Turned again half the way home: the leg that goes on takes the same record, and nothing steps (a live move's lengthening with it).
      const again = turned + home / 2;
      tell(moves, two, again);
      const before = events(moves, 'rainbow', again);
      const three = motion.moverFollow(two, to, again);
      expect(three.legs.length).toBe(1);
      expect(three.legs[0].turned).toBeUndefined();
      const onward = moves.map((move) => ({ ...move }));
      tell(onward, three, again);
      expect(onward.length).toBe(1);
      same(events(onward, 'rainbow', again), before, `turned again from ${at}`);
      // A frame on it is the first move's a frame of its own clock on; and it ends as a move of its own ends, the arrival's events with it.
      const pace = (endBars - START_BARS) / written, stood = START_BARS + (turned - START_BARS) / 2;
      same(events(onward, 'rainbow', again + FRAME_BARS), events([told], 'rainbow', stood + FRAME_BARS * pace), `a frame on from ${at}`);
      const ends = onward[0].endBars, plain: motion.EventMove = { ...told, startBars: ends - written, endBars: ends };
      expect(ends).toBeCloseTo(again + (1 - at / 2) * written, 9);
      expect(events(onward, 'cold', ends).length).toBeGreaterThan(0);
      for (const bars of [ends - FRAME_BARS, ends, ends + FRAME_BARS, ends + 0.3]) {
        tell(onward, three, bars);
        expect(onward.length).toBe(1);
        if (bars >= ends) for (const kind of ['rainbow', 'cold']) same(events(onward, kind, bars), events([plain], kind, bars), `gone on from ${at}, ${bars - ends} bars after its end, ${kind}`);
      }
      // Turned a third time, a tenth of its written beats on: one record, nothing steps, and it comes home.
      const third = again + 0.1 * written;
      const thrice = moves.map((move) => ({ ...move }));
      tell(thrice, three, again);
      tell(thrice, three, third);
      const beforeThird = events(thrice, 'rainbow', third);
      const four = motion.moverFollow(three, from, third);
      expect(four.legs.length).toBe(1);
      expect(four.legs[0].turned).toBeDefined();
      tell(thrice, four, third);
      expect(thrice.length).toBe(1);
      same(events(thrice, 'rainbow', third), beforeThird, `turned a third time from ${at}`);
      // Home, and after, with the leg still listed as the page lists it until the next address: one record, and nothing arrived, so nothing is brought on either kind.
      for (const [list, mover, homeBars] of [[moves, two, turned + home], [thrice, four, thrice[0].endBars]] as const) {
        for (const bars of [homeBars, homeBars + FRAME_BARS, Math.max(endBars, homeBars), endBars + 1]) {
          tell(list, mover, bars);
          expect(list.length).toBe(1);
          for (const kind of ['rainbow', 'cold']) expect(events(list, kind, bars)).toEqual([]);
        }
      }
    }
  });
});
