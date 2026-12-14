// What travels of the place chosen (kit/spec/MOTION.md 9.3, "Something always travels from the old screen to the new", and 9.4,
// Places to Now: "The chosen dome's glass lifts off its plate and clears away while the camera goes from the rest values of
// Places to those of Now (The camera), moving in. The weather that was inside it is the showcase."; Going back: "The same move
// run the other way."). Through the real stage (`stageFrame`), with a list of saved places as the values give it.
//
// The last test reads every row of 9.4 at its middle and writes what is handed there to out/work/motion/middle.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { SceneValues, Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { ROOT } from './helpers';

const config = loadConfig();
/** The frames of a bar at the live rate. */
const FRAMES_PER_BAR = 60 * config.motion.liveBeatSeconds * 4;
/** The bar the move starts on: off a bar line, so the weather is mid-loop. */
const START_BARS = 3.37;
/** No word leaves faster than `spring`, under 4.2 times its mean speed (tests/motion.test.ts, M11). */
const FASTEST = 4.2;
/** The shares a move is read at: its quarter and its half. */
const QUARTER = 0.25;
const HALF = 0.5;
/** The decimal place two numbers that should be one are compared to. */
const NINTH_PLACE = 9;
/** The saved places, in the order the values show them: the chosen one is the third dome. */
const SAVED = ['boise-id', 'denver-co', 'seattle-wa', 'miami-fl', 'chicago-il'];
const CHOSEN_PLACE = 'seattle-wa';
const CHOSEN_DOME = SAVED.indexOf(CHOSEN_PLACE);
const WEATHER = `places.dome.${CHOSEN_DOME}.weather`;
/**
 * LAB (the lead's D1687 item 3 as D1738 restates it; not for main until the lead rules). The most a handed thing's opacity
 * and its glass change in one frame of the hand-over: of a thing that stays, of the one thing across the frame its name
 * changes, and of a thing as it joins or leaves the kept one. The lead's figure of D1620 for a thing that thins.
 */
const KEPT_STEP = 0.1;
/** Rounding of the hand-over's own sums: two opacities that are one whole, two places that are one seat (metres). */
const KEPT_EPS = 1e-9;
/**
 * LAB (D1687, D1692): the place read on each layout. The test's own (Seattle, the third jar) where the layout's first page stands its
 * jar; on iPhone the first saved place, jar 0 (MEASURED Dec 14, 2026: Seattle's jar is not staged on iPhone here).
 */
const CHOSEN_ON: Record<Layout, string> = { desktop: CHOSEN_PLACE, ipad: CHOSEN_PLACE, iphone: SAVED[0] };
const DOME = `places.dome.${CHOSEN_DOME}`;
const SCULPTURE = 'now.sculpture';

const values: SceneValues = { get: () => undefined, count: (of) => (of === 'place' ? SAVED.length : 0), ids: (of) => (of === 'place' ? SAVED : []) };
const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string, layout: Layout = 'desktop'): motion.Shown => ({ address: address(path), layout });
const stagedBy = (list: SceneValues | null) => (state: motion.Shown): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: START_BARS,
    worldMs: 0,
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 },
    values: list,
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const real = stagedBy(values);
const arrivalOf = (object: WorldObject | undefined) => (object as motion.MovedObject | undefined)?.arrival;
/** Whether an object handed is seen at all: whole, or with glass or vapour of it standing (src/world/standin reads the same three). */
const seen = (object: WorldObject): boolean => {
  const arrival = arrivalOf(object);
  return !arrival || arrival.opacity * Math.max(arrival.glass, arrival.vapour) > 0;
};
const isWorld = (id: string) => id.startsWith('world.');

/** Every frame of one move, first to last: the share and the staging. */
function frames(from: motion.Shown, to: motion.Shown, stage: (state: motion.Shown) => Staged = real): { share: number; staged: motion.StagedMove }[] {
  // Capture's and the film's mover: one move, as long as written, from the bar it is told.
  const mover = motion.moverOfMove(from, to, START_BARS);
  expect(mover.legs.length).toBe(1);
  const lengthBars = motion.barsOfBeats(mover.legs[0].move.lengthBeats);
  const count = Math.round(lengthBars * FRAMES_PER_BAR);
  return Array.from({ length: count + 1 }, (_, i) => ({ share: i / count, staged: motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage) }));
}
const byId = (staged: Staged, id: string) => staged.objects.find((one) => one.id === id);

describe('Places to Now (9.4): the weather inside the chosen dome is the showcase', () => {
  const places = shown(`/places?place=${CHOSEN_PLACE}`);
  const now = shown(`/now?place=${CHOSEN_PLACE}`);
  const walk = frames(places, now);

  it('the stage names the chosen place on one dome, and Now holds a sculpture', () => {
    expect(byId(real(places), DOME)?.values.place).toBe(CHOSEN_PLACE);
    expect(byId(real(places), WEATHER)).toBeDefined();
    expect(byId(real(now), SCULPTURE)).toBeDefined();
    expect(motion.moverOfMove(places, now, START_BARS).legs[0].move.travels.map((one) => one.name)).toContain('dome-glass-lifts');
  });

  it("the chosen place's weather is handed on every frame of the bar, once, and is seen on every one", () => {
    for (const { share, staged } of walk) {
      const held = staged.objects.filter((one) => one.id === WEATHER || one.id === SCULPTURE);
      // LAB (D1738): one thing, or two while one of them is kept; how the two stand is the kept law's, below.
      expect([1, 2], `share ${share}`).toContain(held.length);
      expect(held.some(seen), `share ${share}`).toBe(true);
    }
    // The lead's reading on the stage's clip: at the middle nothing of either screen was handed.
    const middle = walk[(walk.length - 1) / 2].staged;
    expect(middle.objects.filter((one) => !isWorld(one.id) && seen(one)).map((one) => one.id)).toContain(SCULPTURE);
  });

  it('it starts as the dome\'s own weather and ends as Now\'s own sculpture, object for object', () => {
    const { arrival: first, ...start } = byId(walk[0].staged, WEATHER) as motion.MovedObject;
    expect(start).toEqual(byId(real(places), WEATHER));
    expect(first).toMatchObject({ way: 'cloud', glass: 1, vapour: 1, opacity: 1 });
    expect(walk[walk.length - 1].staged).toEqual(real(now));
  });

  it('it goes from its place in the dome to the sculpture\'s place and size with no step', () => {
    const from = byId(real(places), WEATHER)!;
    const to = byId(real(now), SCULPTURE)!;
    const far = Math.hypot(...to.at.position.map((n, i) => n - from.at.position[i]));
    expect(far).toBeGreaterThan(0.1);
    let before = from;
    let gone = 0;
    for (const { share, staged } of walk) {
      const one = (byId(staged, WEATHER) ?? byId(staged, SCULPTURE))!;
      const step = Math.hypot(...one.at.position.map((n, i) => n - before.at.position[i]));
      expect(step, `share ${share}`).toBeLessThanOrEqual((far / (walk.length - 1)) * FASTEST);
      gone += step;
      // Its box is between the two, never outside them.
      one.box.forEach((n, i) => {
        expect(n).toBeGreaterThanOrEqual(Math.min(from.box[i], to.box[i]) - 1e-12);
        expect(n).toBeLessThanOrEqual(Math.max(from.box[i], to.box[i]) + 1e-12);
      });
      before = one;
    }
    // A straight way, gone once: no doubling back.
    expect(gone).toBeCloseTo(far, 9);
  });

  it('two different parts change hands at the half under their own vapour: glass whole at both ends, none at the half, no step', () => {
    expect(byId(real(places), WEATHER)!.part).not.toBe(byId(real(now), SCULPTURE)!.part);
    let glassBefore = 1;
    let nameBefore = WEATHER;
    for (const { share, staged } of walk.slice(1, -1)) {
      const one = (byId(staged, WEATHER) ?? byId(staged, SCULPTURE))!;
      const arrival = arrivalOf(one)!;
      expect(arrival, `share ${share}`).toBeDefined();
      expect(arrival.way).toBe('cloud');
      expect(arrival.vapour).toBe(1);
      // LAB (D1687 item 3): the opacity, the name and the part are read by the kept law below, on the three layouts and both
      // ways. From the half on they are Now's and whole, as they were.
      if (share >= 0.5) {
        expect(arrival.opacity).toBe(1);
        expect(one.id).toBe(SCULPTURE);
        expect(one.part).toBe(byId(real(now), SCULPTURE)!.part);
      }
      // The glass is counted within one name: across the frame the name changes it is the kept law's hold.
      if (one.id === nameBefore) expect(Math.abs(arrival.glass - glassBefore), `share ${share}`).toBeLessThanOrEqual((2 / (walk.length - 1)) * FASTEST);
      glassBefore = arrival.glass;
      nameBefore = one.id;
    }
    expect(arrivalOf(byId(walk[(walk.length - 1) / 2].staged, SCULPTURE))!.glass).toBe(0);
    expect(glassBefore).toBeGreaterThan(1 - (2 / (walk.length - 1)) * FASTEST);
  });

  // LAB (D1687 item 5, D1689 item 4, row 642 of D1692): on every layout, each with its own jar and its own bound. The lift's one-frame
  // step was read on Desktop alone (MEASURED Dec 14, 2026, iPhone, start bar 3.37: main 0.0052 m against 0.0145 m; the land's cell
  // b77d447a2 0.0307 m into F120 and F121).
  for (const [layout, lead] of [['desktop', ''], ['ipad', 'iPad: '], ['iphone', 'iPhone: ']] as const) it(`${lead}the chosen dome's glass lifts off its plate and clears away over the whole bar, and never clouds over`, () => {
    const place = CHOSEN_ON[layout], jar = `places.dome.${SAVED.indexOf(place)}`;
    const from = shown(`/places?place=${place}`, layout);
    const lifted = frames(from, shown(`/now?place=${place}`, layout));
    const dome = byId(real(from), jar)!;
    expect(dome, 'the jar is staged').toBeDefined();
    const tall = dome.box[1] * dome.at.scale[1];
    let upBefore = 0;
    let opacityBefore = 1;
    for (const { share, staged } of lifted.slice(1, -1)) {
      const one = byId(staged, jar)!;
      expect(one, `share ${share}`).toBeDefined();
      const arrival = arrivalOf(one)!;
      const up = one.at.position[1] - dome.at.position[1];
      expect(arrival).toMatchObject({ way: 'unform', vapour: 0, glass: 1, weatherBorn: false });
      expect(up).toBeGreaterThanOrEqual(upBefore);
      expect(up - upBefore, `share ${share}`).toBeLessThanOrEqual((tall * motion.motionSettings.LIFT_HEIGHT_SHARE / (lifted.length - 1)) * FASTEST);
      expect(arrival.opacity).toBeLessThanOrEqual(opacityBefore);
      expect(arrival.opacity).toBeCloseTo(1 - up / (tall * motion.motionSettings.LIFT_HEIGHT_SHARE), 9);
      // Sideways and in depth it does not move: it lifts.
      expect([one.at.position[0], one.at.position[2]]).toEqual([dome.at.position[0], dome.at.position[2]]);
      upBefore = up;
      opacityBefore = arrival.opacity;
    }
    expect(upBefore).toBeGreaterThan(tall * motion.motionSettings.LIFT_HEIGHT_SHARE * 0.9);
    expect(byId(lifted[lifted.length - 1].staged, jar)).toBeUndefined();
  });

  it('the other domes, their weather and every plate leave by unform in the first half, as before', () => {
    const others = real(places).objects.filter((one) => one.id.startsWith('places.') && one.id !== DOME && one.id !== WEATHER).map((one) => one.id);
    // Four objects a place: its plate, its dome, and the weather's two boxes (the body and the fall under it).
    expect(others.length).toBe(SAVED.length * 4 - 2);
    for (const { share, staged } of walk.slice(1)) {
      for (const id of others) {
        const one = byId(staged, id);
        if (share >= 0.5) expect(one, `${id} at share ${share}`).toBeUndefined();
        else expect(arrivalOf(one)?.way, `${id} at share ${share}`).toBe('unform');
      }
    }
  });
});

describe('Now to Places (9.4, going back): the same move run the other way', () => {
  const places = shown(`/places?place=${CHOSEN_PLACE}`);
  const now = shown(`/now?place=${CHOSEN_PLACE}`);
  const forward = frames(places, now);
  const back = frames(now, places);

  it('the showcase is handed on every frame and becomes the weather inside the dome of its place', () => {
    for (const { share, staged } of back) {
      const held = staged.objects.filter((one) => one.id === WEATHER || one.id === SCULPTURE);
      // LAB (D1738): one thing, or two while one of them is kept; how the two stand is the kept law's, below.
      expect([1, 2], `share ${share}`).toContain(held.length);
      expect(held.some(seen)).toBe(true);
      // At the half itself it bears the name the way there bears at its half: the sculpture's.
      // LAB (D1687 item 3): to the half it is Now's; past the half the name changes once, by the kept law below.
      if (share > 0 && share <= 0.5) expect(held.map((one) => one.id)).toEqual([SCULPTURE]);
    }
    expect(back[back.length - 1].staged).toEqual(real(places));
  });

  it('frame for frame it is the way there run backward: the same place, the same glass, the same lift', () => {
    expect(back.length).toBe(forward.length);
    for (let i = 1; i < back.length - 1; i += 1) {
      const there = forward[forward.length - 1 - i].staged;
      const here = back[i].staged;
      const a = (byId(there, WEATHER) ?? byId(there, SCULPTURE))!;
      const b = (byId(here, WEATHER) ?? byId(here, SCULPTURE))!;
      b.at.position.forEach((n, k) => expect(n).toBeCloseTo(a.at.position[k], 9));
      expect(arrivalOf(b)!.glass).toBeCloseTo(arrivalOf(a)!.glass, 9);
      const domeThere = byId(there, DOME)!;
      const domeHere = byId(here, DOME)!;
      expect(domeHere.at.position[1]).toBeCloseTo(domeThere.at.position[1], 9);
      expect(arrivalOf(domeHere)!.opacity).toBeCloseTo(arrivalOf(domeThere)!.opacity, 9);
      expect(arrivalOf(domeHere)!.way).toBe('form');
    }
  });
});

// LAB (the lead's D1687 item 3 as D1738 restates it, way B; not for main until the lead rules). Lines 137 to 142 and 198 by the kept
// law (the lead's D1556 and D1590: Now's sculpture, its own draw, kept on the jar's side of the half and thinning there). In every
// frame of the hand-over one thing is handed, or two only while one of them is the kept thing; both stand in one seat; their
// opacities sum to 1; each opacity and each glass steps at most KEPT_STEP a frame; the name changes once and never back; no frame
// with neither. By eye no two glass bodies read in one seat: the kept one is all vapour. Read from Now's seat toward the jar's, so
// one law holds both ways. Every fault is collected, so one run says all of them.
// How a step is counted (KEEPER's reading of D1738, said to the lead): a thing handed in both frames, by its own numbers; where one
// thing stands before and one after under another name (main's way, the name changing on one thing), the one against the other;
// a thing that joins a thing that stays comes in at KEPT_STEP of opacity at most, and one that leaves it goes from as little
// (its glass is counted from the frame it is there).
describe('LAB (D1738, way B): the hand-over by the kept law, on the three layouts and both ways', () => {
  interface Held { id: string; opacity: number; glass: number; kept: boolean; at: readonly number[] }
  for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const there of [false, true]) {
    it(`${layout}, ${there ? 'Now to Places' : 'Places to Now'}: one thing handed or two with one kept, in one seat, summing to whole, no step, the name changed once`, () => {
      const place = CHOSEN_ON[layout], weather = `places.dome.${SAVED.indexOf(place)}.weather`;
      const places = shown(`/places?place=${place}`, layout);
      const now = shown(`/now?place=${place}`, layout);
      expect(byId(real(places), weather), 'the jar and its weather are staged').toBeDefined();
      const walk = there ? frames(now, places) : frames(places, now);
      const last = walk.length - 1, nowPart = byId(real(now), SCULPTURE)!.part;
      const faults: string[] = [];
      const hold = (ok: boolean, frame: number, said: string): void => { if (!ok) faults.push(`F${frame} ${said}`); };
      const f4 = (n: number): string => n.toFixed(4);
      let before: Held[] | null = null;
      // The frames each name is handed on, counted from Now's seat: each must be one run.
      const worn: Record<string, number[]> = { [SCULPTURE]: [], [weather]: [] };
      for (let k = 0; k <= last; k += 1) {
        const i = there ? k : last - k;
        const things = walk[i].staged.objects.filter((one) => one.id === weather || one.id === SCULPTURE);
        const held: Held[] = things.map((one) => {
          const arrival = arrivalOf(one) as { glass: number; opacity: number; kept?: boolean } | undefined;
          return { id: one.id, opacity: arrival?.opacity ?? 1, glass: arrival?.glass ?? 1, kept: arrival?.kept === true, at: one.at.position };
        });
        for (const one of held) worn[one.id].push(k);
        // One thing, or two; no frame with neither.
        hold(held.length === 1 || held.length === 2, i, `${held.length} things handed`);
        if (held.length < 1 || held.length > 2) { before = null; continue; }
        const nows = held.find((one) => one.id === SCULPTURE), jars = held.find((one) => one.id === weather);
        // Their opacities sum to 1.
        hold(Math.abs(held.reduce((sum, one) => sum + one.opacity, 0) - 1) <= KEPT_EPS, i, `the opacities ${held.map((one) => f4(one.opacity)).join(' and ')} do not sum to 1`);
        if (held.length === 2) {
          // Two only while one of them is the kept thing: Now's, all vapour; the jar's own is not kept. Both in one seat.
          hold(nows !== undefined && jars !== undefined && nows.kept && !jars.kept, i, `two handed: ${held.map((one) => `${one.id} kept ${one.kept}`).join(', ')}`);
          hold(Math.hypot(...held[0].at.map((n, axis) => n - held[1].at[axis])) <= KEPT_EPS, i, `two handed ${f4(Math.hypot(...held[0].at.map((n, axis) => n - held[1].at[axis])))} m apart`);
        }
        if (k > 0 && k < last) {
          for (const one of things) {
            const arrival = arrivalOf(one);
            hold(arrival?.way === 'cloud' && arrival.vapour === 1, i, `${one.id} way ${arrival?.way}, vapour ${arrival?.vapour}`);
          }
          // Now's side of the half, the half with it: Now's name and part alone, whole, not kept.
          if (k / last <= HALF) hold(held.length === 1 && nows !== undefined && things[0].part === nowPart && nows.opacity === 1 && !nows.kept, i, `on Now's side ${held.map((one) => `${one.id} opacity ${one.opacity} kept ${one.kept}`).join(', ')}`);
          else {
            // The jar's side: under Now's name the kept thing, all vapour; under the jar's name the jar's own part.
            if (nows) hold(nows.kept && nows.glass === 0, i, `under Now's name on the jar's side: kept ${nows.kept}, glass ${nows.glass}`);
            if (jars) hold(things.find((one) => one.id === weather)!.part === 'dome-weather' && !jars.kept, i, `under the jar's name: part ${things.find((one) => one.id === weather)!.part}, kept ${jars.kept}`);
          }
        }
        if (before) {
          const was = before;
          for (const one of held) {
            const same = was.find((old) => old.id === one.id);
            if (same) {
              // A thing that stays: its opacity and its glass step at most KEPT_STEP; the kept thing is never firmer toward the seat.
              hold(Math.abs(one.opacity - same.opacity) <= KEPT_STEP, i, `${one.id} opacity ${f4(same.opacity)} to ${f4(one.opacity)}`);
              hold(Math.abs(one.glass - same.glass) <= KEPT_STEP, i, `${one.id} glass ${f4(same.glass)} to ${f4(one.glass)}`);
              if (one.id === SCULPTURE) hold(one.opacity <= same.opacity + KEPT_EPS, i, `Now's thing firmer toward the seat, ${f4(same.opacity)} to ${f4(one.opacity)}`);
            } else if (was.length === 1 && held.length === 1) {
              // The name changes on one thing: the one before against the one after.
              hold(Math.abs(one.opacity - was[0].opacity) <= KEPT_STEP, i, `the name changes with the opacity ${f4(was[0].opacity)} to ${f4(one.opacity)}`);
              hold(Math.abs(one.glass - was[0].glass) <= KEPT_STEP, i, `the name changes with the glass ${f4(was[0].glass)} to ${f4(one.glass)}`);
            } else hold(one.opacity <= KEPT_STEP, i, `${one.id} joins at opacity ${f4(one.opacity)}`);
          }
          // A thing that leaves the one that stays goes from KEPT_STEP of opacity at most.
          if (!(was.length === 1 && held.length === 1)) for (const old of was) if (!held.some((one) => one.id === old.id)) hold(old.opacity <= KEPT_STEP, i, `${old.id} leaves from opacity ${f4(old.opacity)}`);
        }
        before = held;
      }
      // The name changes once and never back: Now's name from Now's seat in one run, the jar's in one run to the jar's seat.
      const oneRun = (frames: number[]): boolean => frames.length > 0 && frames[frames.length - 1] - frames[0] + 1 === frames.length;
      hold(oneRun(worn[SCULPTURE]) && worn[SCULPTURE][0] === 0, last, `Now's name is worn on ${worn[SCULPTURE].length} frames, not one run from Now's seat`);
      hold(oneRun(worn[weather]) && worn[weather][worn[weather].length - 1] === last, last, `the jar's name is worn on ${worn[weather].length} frames, not one run to the jar's seat`);
      expect(faults, `${faults.length} faults: ${faults.slice(0, 8).join('; ')}`).toEqual([]);
    });
  }
});

describe('where nothing is chosen, nothing is carried', () => {
  it('a place no dome stands for (the list not on hand, or the place not saved): the move is as it was, old leaving and new arriving', () => {
    const none = stagedBy(null);
    for (const [from, to, stage] of [
      [shown(`/places?place=${CHOSEN_PLACE}`), shown(`/now?place=${CHOSEN_PLACE}`), none],
      [shown('/places?place=boise-id'), shown('/now?place=portland-or'), real],
    ] as const) {
      for (const { share, staged } of frames(from, to, stage).slice(1, -1)) {
        for (const one of staged.objects.filter((object) => object.id.startsWith('places.'))) expect(arrivalOf(one)?.way, `${one.id} at ${share}`).toBe('unform');
        const sculpture = byId(staged, SCULPTURE);
        if (sculpture) expect(arrivalOf(sculpture)?.way).toBe('form');
      }
    }
  });

  it('two ends of one part go whole, with no vapour: the stand-in is all that clouds', () => {
    const samePart = (state: motion.Shown): Staged => {
      const staged = real(state);
      const part = byId(real(shown(`/now?place=${CHOSEN_PLACE}`)), SCULPTURE)!.part;
      return { ...staged, objects: staged.objects.map((one) => (one.id === WEATHER ? { ...one, part } : one)) };
    };
    for (const { share, staged } of frames(shown(`/places?place=${CHOSEN_PLACE}`), shown(`/now?place=${CHOSEN_PLACE}`), samePart)) {
      const one = (byId(staged, WEATHER) ?? byId(staged, SCULPTURE))!;
      expect(arrivalOf(one), `share ${share}`).toBeUndefined();
    }
  });
});

describe('every row of 9.4 at its middle: what is handed there', () => {
  /** The rows of the table, by their addresses: the way there and the way back. */
  const ROWS: readonly { row: string; from: string; to: string }[] = [
    { row: 'Now to Tonight', from: '/now', to: '/tonight' },
    { row: 'Now to This week', from: '/now', to: '/week' },
    { row: 'Now to Wind', from: '/now', to: '/wind' },
    { row: 'Now to Humidity', from: '/now', to: '/humidity' },
    { row: 'Now to Pressure', from: '/now', to: '/pressure' },
    { row: 'Now to Sun', from: '/now', to: '/sun' },
    { row: 'Instrument to instrument', from: '/wind', to: '/humidity' },
    { row: 'Now to Map', from: '/now', to: '/map' },
    { row: 'Map to Storm', from: '/map', to: '/storm' },
    { row: 'Storm to Warning', from: '/storm', to: '/warning' },
    { row: 'Places to Now', from: `/places?place=${CHOSEN_PLACE}`, to: `/now?place=${CHOSEN_PLACE}` },
    { row: 'Now to Search', from: '/now', to: '/search' },
  ];
  it('is read and written down, both ways, on the desktop and the iPhone staging', () => {
    const lines: Record<string, unknown>[] = [];
    for (const layout of ['desktop', 'iphone'] as const) {
      for (const { row, from, to } of ROWS) {
        for (const back of [false, true]) {
          // On iPhone the domes are paged two at a time: the chosen place's dome is on the page it is chosen from.
          const start = from.startsWith('/places') && layout === 'iphone' ? `${from}&page=${Math.floor(CHOSEN_DOME / 2) + 1}` : from;
          const [a, b] = back ? [shown(to, layout), shown(start, layout)] : [shown(start, layout), shown(to, layout)];
          const walk = frames(a, b);
          const own = (staged: Staged) => staged.objects.filter((one) => !isWorld(one.id) && seen(one));
          const old = new Set(real(a).objects.map((one) => one.id));
          const next = new Set(real(b).objects.map((one) => one.id));
          const middle = own(walk[Math.round((walk.length - 1) / 2)].staged);
          const fewest = walk.reduce((least, one) => (own(one.staged).length < own(least.staged).length ? one : least), walk[0]);
          lines.push({
            row: back ? `${row}, going back` : row, layout, move: motion.moverOfMove(a, b, START_BARS).legs[0].move.name,
            atRestFrom: own(real(a)).length, atRestTo: own(real(b)).length,
            middle: middle.length,
            middleOfBoth: middle.filter((one) => old.has(one.id) && next.has(one.id)).length,
            middleOfOldOnly: middle.filter((one) => old.has(one.id) && !next.has(one.id)).length,
            middleOfNewOnly: middle.filter((one) => !old.has(one.id) && next.has(one.id)).length,
            middleWhole: middle.filter((one) => !arrivalOf(one)).length,
            middleIds: middle.slice(0, 6).map((one) => `${one.id}${arrivalOf(one) ? ` (${arrivalOf(one)!.way})` : ''}`),
            fewest: own(fewest.staged).length, fewestAtShare: Number(fewest.share.toFixed(4)),
          });
        }
      }
    }
    const dir = join(ROOT, 'out', 'work', 'motion');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'middle.json'), `${JSON.stringify(lines, null, 2)}\n`);
    // Places to Now hands the chosen place's weather at its middle, both ways, on both stagings.
    for (const line of lines.filter((one) => String(one.row).startsWith('Places to Now'))) expect(line.middle, `${line.row} ${line.layout}`).toBeGreaterThan(0);
    expect(lines.length).toBe(ROWS.length * 4);
  });

  it('going back leaves over the first half and arrives over the second, as the way there does (9.3; 9.4: "The same move run the other way")', () => {
    for (const { row, from, to } of ROWS) {
      for (const back of [false, true]) {
        const [a, b] = back ? [shown(to), shown(from)] : [shown(from), shown(to)];
        const leg = motion.moverOfMove(a, b, START_BARS).legs[0];
        const at = (share: number) => motion.moveState(leg.move, START_BARS, START_BARS + share * motion.barsOfBeats(leg.move.lengthBeats), { film: true });
        const label = back ? `${row}, going back` : row;
        // At the quarter: what only the old screen holds is on its way out and nothing of the new has begun.
        expect(motion.leaveShare(at(QUARTER)), `${label}: leaving at the quarter`).toBeGreaterThan(0);
        expect(motion.leaveShare(at(QUARTER)), `${label}: leaving at the quarter`).toBeLessThan(1);
        expect(motion.arriveShare(at(QUARTER)), `${label}: arriving at the quarter`).toBe(0);
        // At the half: the old has left and the new begins.
        expect(motion.leaveShare(at(HALF)), `${label}: leaving at the half`).toBe(1);
        expect(motion.arriveShare(at(HALF)), `${label}: arriving at the half`).toBe(0);
        // At three quarters: the new is on its way in.
        expect(motion.leaveShare(at(1 - QUARTER)), `${label}: leaving at three quarters`).toBe(1);
        expect(motion.arriveShare(at(1 - QUARTER)), `${label}: arriving at three quarters`).toBeGreaterThan(0);
        expect(motion.arriveShare(at(1 - QUARTER)), `${label}: arriving at three quarters`).toBeLessThan(1);
      }
    }
  });

  it('going back at share s hands what the way there hands at 1 - s: every object by its name, part, place, box, values, glass and vapour, the camera and the air (the lead\'s ruling, Dec 5, 2026)', () => {
    /** What a frame hands, without what it says of the way it runs: an arrival's word and share, and the air's words of the move. */
    const handed = (staged: motion.StagedMove) => ({
      camera: staged.camera,
      air: { ...staged.air, kindFrom: null, kindTo: null, kindShare: null, timeScale: null },
      objects: [...staged.objects].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map((one) => {
        const arrival = arrivalOf(one);
        return { id: one.id, part: one.part, unit: one.unit, at: one.at, box: one.box, values: one.values, arrival: arrival ? { vapour: arrival.vapour, glass: arrival.glass, opacity: arrival.opacity } : null };
      }),
    });
    /** Numbers to the ninth place: the two instants are each read from their own start, a last bit apart. */
    const rounded = (value: unknown): unknown => JSON.parse(JSON.stringify(value, (_key, one) => (typeof one === 'number' ? Number(one.toFixed(NINTH_PLACE)) : one)));
    let read = 0;
    for (const layout of ['desktop', 'iphone'] as const) {
      for (const { row, from, to } of ROWS) {
        const start = from.startsWith('/places') && layout === 'iphone' ? `${from}&page=${Math.floor(CHOSEN_DOME / 2) + 1}` : from;
        const there = frames(shown(start, layout), shown(to, layout));
        const back = frames(shown(to, layout), shown(start, layout));
        expect(back.length).toBe(there.length);
        const last = there.length - 1;
        for (const share of [QUARTER, HALF, 1 - QUARTER]) {
          const i = Math.round(share * last);
          expect(rounded(handed(back[i].staged)), `${row}, going back at ${share}, ${layout}`).toEqual(rounded(handed(there[last - i].staged)));
          // What is said of the way it runs is the way back's own: what forms there unforms here.
          const forward = new Map(there[last - i].staged.objects.map((one) => [one.id, arrivalOf(one)]));
          for (const one of back[i].staged.objects) {
            const mine = arrivalOf(one);
            const theirs = forward.get(one.id);
            if (!mine || !theirs) continue;
            expect(mine.way, `${row}, going back at ${share}, ${layout}: ${one.id}`).toBe(theirs.way === 'form' ? 'unform' : theirs.way === 'unform' ? 'form' : theirs.way);
          }
          read += 1;
        }
      }
    }
    expect(read).toBe(ROWS.length * 2 * 3);
  });
});

// LAB (D1710, on KEEPER's proposal for D1687 item 2; not for main until the lead rules). Line 115's figure kept in the world on the three
// layouts and both ways: whatever raise a later form gives the handed thing, it steps one frame to the next by at most the straight way
// between its two rest seats / frames x FASTEST (0.0092 m on Desktop and iPad, 0.0103 m on iPhone; MEASURED Dec 14, 2026, start bar 3.37:
// main 304ddf4d4 most 0.0033 m and 0.0037 m, 2.78 times under). The share form of the jar's side (0.0350 of the way a frame) stands
// beside it when it lands with the raise, the smaller of the two binding. It is not read against the jar's lifted seat: the jar's lift
// has its own line.
describe('LAB (D1710): the handed thing steps in the world by at most line 115\'s figure, on the three layouts and both ways', () => {
  for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const there of [false, true]) {
    it(`${layout}, ${there ? 'Now to Places' : 'Places to Now'}: one frame to the next at most the straight way between the rest seats / frames x FASTEST`, () => {
      const place = CHOSEN_ON[layout], weather = `places.dome.${SAVED.indexOf(place)}.weather`;
      const places = shown(`/places?place=${place}`, layout);
      const now = shown(`/now?place=${place}`, layout);
      const jarSeat = byId(real(places), weather)!, nowSeat = byId(real(now), SCULPTURE)!;
      expect(jarSeat, 'the jar and its weather are staged').toBeDefined();
      const far = Math.hypot(...nowSeat.at.position.map((n, i) => n - jarSeat.at.position[i]));
      const walk = there ? frames(now, places) : frames(places, now);
      const bound = (far / (walk.length - 1)) * FASTEST;
      const over: string[] = [];
      let before: WorldObject | undefined, most = 0, mostAt = -1;
      walk.forEach(({ staged }, i) => {
        const held = staged.objects.filter((one) => one.id === weather || one.id === SCULPTURE);
        // One thing, or two in one seat (D1738): the first stands for both.
        if (held.length < 1 || held.length > 2) { over.push(`F${i} ${held.length} things handed`); before = undefined; return; }
        if (before) {
          const step = Math.hypot(...held[0].at.position.map((n, at) => n - before!.at.position[at]));
          if (step > most) { most = step; mostAt = i; }
          if (step > bound) over.push(`F${i} ${step.toFixed(4)} m`);
        }
        before = held[0];
      });
      expect(over, `most ${most.toFixed(4)} m into F${mostAt} against ${bound.toFixed(4)} m; ${over.length} frames over: ${over.slice(0, 6).join('; ')}`).toEqual([]);
    });
  }
});
