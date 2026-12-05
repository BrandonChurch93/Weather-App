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
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { ROOT } from './helpers';

const config = loadConfig();
const KINDS = Object.keys(config.kinds);
const FRAMES_PER_BAR = 60 * config.motion.liveBeatSeconds * 4;
const FRAME_BARS = 1 / FRAMES_PER_BAR;
/** No word leaves faster than `spring`, under 4.2 times its mean speed (tests/motion.test.ts, M11). */
const FASTEST = 4.2;
/** The bar a move starts on here: off zero, off a beat, so the weather's phase is mid-loop as the move begins. */
const START_BARS = 3.37;

const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
const frameOf = (state: motion.Shown, motionBars: number): WorldFrame => {
  const size = config.sizes[state.layout];
  return stageFrame({
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: 0,
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 },
    values: null,
    config,
  });
};
const real = (state: motion.Shown, motionBars: number): Staged => {
  const frame = frameOf(state, motionBars);
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const cameraNumbers = (camera: WorldCamera): number[] => [...camera.position, camera.yawDeg, camera.pitchDeg, camera.headingDeg, camera.focalPx, camera.axisX, camera.near, camera.far, camera.farSoftPx];
const arrivalOf = (object: unknown) => (object as motion.MovedObject).arrival;

/** One move at 60 frames a second. Returns what went wrong, frame by frame; nothing when the weather never stopped. */
function walk(from: motion.Shown, to: motion.Shown): string[] {
  const label = `${from.address.route}${from.address.kind ? `?kind=${from.address.kind}` : ''} to ${to.address.route}${to.address.kind ? `?kind=${to.address.kind}` : ''} (${from.layout})`;
  let mover = motion.moverFollow(motion.moverAt(from), to, START_BARS);
  if (mover.legs.length !== 1) return [`${label}: no move`];
  const leg = mover.legs[0];
  const frames = Math.round(leg.move.lengthBeats / 4 * FRAMES_PER_BAR) + Math.ceil(FRAMES_PER_BAR / 4);
  const a = real(from, START_BARS);
  const b = real(to, START_BARS);
  // The things both screens hold under one id, the same part: the sky, the water, the weather's box. They are one thing through the move.
  const held = a.objects.filter((one) => b.objects.some((other) => other.id === one.id && other.part === one.part)).map((one) => one.id);
  const wrong: string[] = [];
  if (held.length === 0) wrong.push(`${label}: the two screens hold nothing in common`);
  const most = cameraNumbers(a.camera).map((value, i) => (Math.abs(cameraNumbers(b.camera)[i] - value) * FASTEST) / (leg.move.lengthBeats / 4 * FRAMES_PER_BAR) + 1e-9);
  const scaleMost = (Math.abs(motion.timeScale(to.address.kind ?? 'rainbow') - motion.timeScale(from.address.kind ?? 'rainbow')) * FASTEST) / FRAMES_PER_BAR + 1e-9;
  let before: motion.StagedMove = a;
  let phase = motion.loopPhase(START_BARS);
  let last: motion.StagedMove = a;
  for (let f = 0; f <= frames; f += 1) {
    const bars = START_BARS + f * FRAME_BARS;
    mover = motion.moverSettle(mover, bars);
    const staged = motion.moverStaged(mover, bars, (state) => real(state, bars));
    const ids = staged.objects.map((one) => one.id);
    if (new Set(ids).size !== ids.length) wrong.push(`${label}, frame ${f}: an id twice`);
    // Never unformed, never missing: what both screens hold.
    for (const id of held) {
      const found = staged.objects.filter((one) => one.id === id);
      if (found.length !== 1) wrong.push(`${label}, frame ${f}: ${id} is there ${found.length} times`);
      else if (arrivalOf(found[0])?.way === 'unform' || arrivalOf(found[0])?.way === 'form') wrong.push(`${label}, frame ${f}: ${id} is unformed or formed`);
    }
    // Nothing appears or vanishes whole in one frame: what is new this frame, or was there and is gone, is arriving or leaving.
    if (f > 0) {
      const was = new Map(before.objects.map((one) => [one.id, one]));
      const now = new Set(ids);
      for (const one of staged.objects) if (!was.has(one.id) && !arrivalOf(one)) wrong.push(`${label}, frame ${f}: ${one.id} appears whole`);
      for (const one of before.objects) if (!now.has(one.id) && !arrivalOf(one)) wrong.push(`${label}, frame ${f}: ${one.id} vanishes whole`);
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
    const cameraNow = cameraNumbers(staged.camera);
    const cameraWas = cameraNumbers(before.camera);
    cameraNow.forEach((value, i) => {
      if (Math.abs(value - cameraWas[i]) > most[i]) wrong.push(`${label}, frame ${f}: camera field ${i} steps ${Math.abs(value - cameraWas[i])}`);
    });
    before = staged;
    last = staged;
  }
  const end = START_BARS + frames * FRAME_BARS;
  try {
    expect(last).toEqual(real(to, end));
  } catch {
    wrong.push(`${label}: the move does not end on the arrived screen's own staging`);
  }
  return wrong;
}

/** What `stageFrame` has of its own in this branch. */
const nowObjects = (layout: Layout) => frameOf(shown('/now', layout), 0).objects.map((one) => one.id).join(' ');
const ownScene = (kind: string) => frameOf(shown(`/now?kind=${kind}`, 'desktop'), 0).stagedBy === kind;
const ownStaging = (route: string) => route === 'now' || frameOf(shown(`/${route}`, 'desktop'), 0).objects.map((one) => one.id).join(' ') !== nowObjects('desktop');
const record: Record<string, unknown> = {};
const write = () => {
  mkdirSync(join(ROOT, 'out', 'work', 'motion'), { recursive: true });
  writeFileSync(join(ROOT, 'out', 'work', 'motion', 'every.json'), JSON.stringify(record, null, 2));
};

describe('every kind and every route, every move without a stop in the weather (through stageFrame)', () => {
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
      wrong.push(...walk(shown(`/now?kind=${from}`, 'desktop'), shown(`/now?kind=${to}`, 'desktop')).slice(0, 3));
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
      wrong.push(...walk(shown(`/${from}`, layout), shown(`/${to}`, layout)).slice(0, 3));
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
  it('a kind change on every route that is not Now, and a route change that changes the kind as well', () => {
    const wrong: string[] = [];
    for (const route of ROUTES) wrong.push(...walk(shown(`/${route}?kind=rain`, 'desktop'), shown(`/${route}?kind=snow`, 'desktop')).slice(0, 3));
    wrong.push(...walk(shown('/now?kind=thunderstorm', 'ipad'), shown('/tonight?kind=clear_night', 'ipad')).slice(0, 3));
    expect(wrong).toEqual([]);
  });
});
