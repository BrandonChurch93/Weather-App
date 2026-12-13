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
      expect(held.length, `share ${share}`).toBe(1);
      expect(seen(held[0]), `share ${share}`).toBe(true);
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
    for (const { share, staged } of walk.slice(1, -1)) {
      const one = (byId(staged, WEATHER) ?? byId(staged, SCULPTURE))!;
      const arrival = arrivalOf(one)!;
      expect(arrival, `share ${share}`).toBeDefined();
      expect(arrival.way).toBe('cloud');
      expect(arrival.vapour).toBe(1);
      expect(arrival.opacity).toBe(1);
      // The name and the part are one screen's: the dome's until the half of its way, Now's from there.
      expect(one.id).toBe(share < 0.5 ? WEATHER : SCULPTURE);
      expect(one.part).toBe(share < 0.5 ? 'dome-weather' : byId(real(now), SCULPTURE)!.part);
      expect(Math.abs(arrival.glass - glassBefore), `share ${share}`).toBeLessThanOrEqual((2 / (walk.length - 1)) * FASTEST);
      glassBefore = arrival.glass;
    }
    expect(arrivalOf(byId(walk[(walk.length - 1) / 2].staged, SCULPTURE))!.glass).toBe(0);
    expect(glassBefore).toBeGreaterThan(1 - (2 / (walk.length - 1)) * FASTEST);
  });

  it("the chosen dome's glass lifts off its plate and clears away over the whole bar, and never clouds over", () => {
    const dome = byId(real(places), DOME)!;
    const tall = dome.box[1] * dome.at.scale[1];
    let upBefore = 0;
    let opacityBefore = 1;
    for (const { share, staged } of walk.slice(1, -1)) {
      const one = byId(staged, DOME)!;
      expect(one, `share ${share}`).toBeDefined();
      const arrival = arrivalOf(one)!;
      const up = one.at.position[1] - dome.at.position[1];
      expect(arrival).toMatchObject({ way: 'unform', vapour: 0, glass: 1, weatherBorn: false });
      expect(up).toBeGreaterThanOrEqual(upBefore);
      expect(up - upBefore).toBeLessThanOrEqual((tall * motion.motionSettings.LIFT_HEIGHT_SHARE / (walk.length - 1)) * FASTEST);
      expect(arrival.opacity).toBeLessThanOrEqual(opacityBefore);
      expect(arrival.opacity).toBeCloseTo(1 - up / (tall * motion.motionSettings.LIFT_HEIGHT_SHARE), 9);
      // Sideways and in depth it does not move: it lifts.
      expect([one.at.position[0], one.at.position[2]]).toEqual([dome.at.position[0], dome.at.position[2]]);
      upBefore = up;
      opacityBefore = arrival.opacity;
    }
    expect(upBefore).toBeGreaterThan(tall * motion.motionSettings.LIFT_HEIGHT_SHARE * 0.9);
    expect(byId(walk[walk.length - 1].staged, DOME)).toBeUndefined();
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
      expect(held.length, `share ${share}`).toBe(1);
      expect(seen(held[0])).toBe(true);
      // At the half itself it bears the name the way there bears at its half: the sculpture's.
      if (share > 0 && share < 1) expect(held[0].id).toBe(share <= 0.5 ? SCULPTURE : WEATHER);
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
    /**
     * What a frame hands, without what it says of the way it runs: an arrival's word and share, the air's words of the move, and a fall's words of its
     * births. A fall runs one way in time (stageMove.ts, `goingBack`; the keeper, Dec 13, 2026): the fall of a screen whose showcase changes hands is
     * stopped on the way there (`born` 0 and the beats since) and begins on the way back (its own `born` and the beats since), read below.
     */
    const BIRTH_WORDS = [motion.BORN, motion.BORN_STOPPED, motion.BORN_STARTED];
    const fall = (one: motion.MovedObject): boolean => one.id.startsWith(motion.WORLDS) && typeof one.values[motion.BORN] === 'number';
    const said = (one: motion.MovedObject) => (fall(one) ? Object.fromEntries(Object.entries(one.values).filter(([key]) => !BIRTH_WORDS.includes(key))) : one.values);
    const handed = (staged: motion.StagedMove) => ({
      camera: staged.camera,
      air: { ...staged.air, kindFrom: null, kindTo: null, kindShare: null, timeScale: null },
      objects: [...staged.objects].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map((one) => {
        const arrival = arrivalOf(one);
        return { id: one.id, part: one.part, unit: one.unit, at: one.at, box: one.box, values: said(one), arrival: arrival ? { vapour: arrival.vapour, glass: arrival.glass, opacity: arrival.opacity } : null };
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
          // A fall's births: the same words both ways, or stopped there and begun here, the two counts of beats making up `form`'s length.
          for (const one of back[i].staged.objects.filter(fall)) {
            const theirs = there[last - i].staged.objects.find((other) => other.id === one.id)!;
            const stopped = theirs.values[motion.BORN_STOPPED], began = one.values[motion.BORN_STARTED];
            if (theirs.values[motion.BORN] === 0 && typeof stopped === 'number' && typeof began === 'number') expect(began + stopped, `${row}, going back at ${share}, ${layout}: ${one.id}`).toBeCloseTo(motion.motionSettings.FORM_BEATS, NINTH_PLACE);
            else expect(BIRTH_WORDS.map((key) => one.values[key]), `${row}, going back at ${share}, ${layout}: ${one.id}`).toEqual(BIRTH_WORDS.map((key) => theirs.values[key]));
          }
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
