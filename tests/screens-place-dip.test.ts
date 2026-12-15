// Place to place, the words (the lead's ruling D1819, Dec 14, 2026, 11:56 AM MT, on Denver to Nampa, where two temperatures stood one over
// the other; kit/spec/MOTION.md 9.3, "Beat 2: ... the numbers cross-fade"). src/ui/screens/shared/move.tsx.
// - Every word whose text differs between the two places dips inside beat 2: the old word is gone before the new one is seen (out over the
//   beat's first half, in over its second), no step over a thirtieth a frame.
// - A word whose text is the same at both places (an hour's name, a day's name, a reading's label, the date line when equal) stands lit and
//   still: it is drawn whole by one side alone on every frame and never changes its own strength.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseAddress } from '../src/app/address';
import { legState, moveNow, moverAt, moverFollow, moverOfMove, moverSettle, type MoveNow } from '../src/motion';
import type { ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { inMove, partShown, placeEqual, placeFades, placeMarks, placeStands, PLACE_HALF } from '../src/ui/screens/shared/move';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { diskSet, SHOWCASE } from './dataSet';

const BEAT = 0.25; // of a bar
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const at = (hash: string) => ({ address: parseAddress(hash, CONFIG), layout: 'ipad' as const });
const moveAt = (from: string, to: string, beats: number): MoveNow | null => moveNow(moverOfMove(at(from), at(to), 8), 8 + beats * BEAT);
const on = (hash: string) => parseAddress(hash, CONFIG);
const near = (x: number, y: number) => expect(Math.abs(x - y)).toBeLessThan(1e-6);
const [A, B] = ['#/?place=denver-co', '#/?place=nampa-id'];
/** The parts whose words are a place's own. */
const OWN = ['hero', 'place', 'headline', 'hour:3', 'day:2', 'reading:wind', 'fact:sunset', 'own:now-mark'];
/** Sixtieths of a beat through the bar: every frame of the live rate. */
const FRAMES = Array.from({ length: 241 }, (_, i) => i / 60);

/** Two places' values by hand: what one place reads, and through `of` what the other does. */
const DENVER: Record<string, string> = {
  'place.name': 'Denver', 'place.state': 'Colorado', 'place.date': 'Thursday, June 18', 'place.time': '7:42 PM',
  'now.temp': '64°', 'now.condition': 'Light rain', 'now.feels': '62°', 'day[0].high': '84°', 'day[0].low': '57°',
  'hour[3].label': '10 PM', 'hour[3].temp': '60°', 'hour[4].label': '11 PM', 'hour[4].temp': '59°', 'hour[1].label': '8 PM', 'hour[1].temp': '62°', 'hour[1].pop': '40%',
  'day[2].name': 'SAT', 'day[2].high': '88°', 'day[2].low': '60°', 'day[3].name': 'SUN', 'day[3].high': '91°', 'day[3].low': '62°',
  'wind.speed': '9 mph', 'wind.dir': 'W', 'hum.value': '71%', 'pres.value': '29.92 in', 'sun.next': 'Sunset', 'sun.next_time': '8:30 PM',
};
const NAMPA: Record<string, string> = {
  ...DENVER, 'place.name': 'Nampa', 'place.state': 'Idaho', 'now.temp': '83°', 'now.condition': 'Sunny', 'now.feels': '83°', 'day[0].high': '91°', 'day[0].low': '60°',
  'hour[3].temp': '75°', 'hour[1].temp': '80°', 'hour[1].pop': '', 'day[2].high': '95°', 'wind.speed': '8 mph', 'wind.dir': 'NW', 'hum.value': '24%', 'pres.value': '29.87 in', 'sun.next_time': '9:30 PM',
};
delete NAMPA['hour[1].pop'];
/** A place three hours east, on the next day's side of midnight for the sun: its hours' names, its date line and its sun's label are its own. */
const ATLANTA: Record<string, string> = { ...NAMPA, 'place.name': 'Atlanta', 'place.state': 'Georgia', 'place.time': '9:42 PM', 'hour[3].label': '12 AM', 'hour[4].label': '1 AM', 'hour[1].label': '10 PM', 'sun.next': 'Sunrise', 'sun.next_time': '6:27 AM' };
const SETS: Record<string, Record<string, string>> = { 'denver-co': DENVER, 'nampa-id': NAMPA, 'atlanta-ga': ATLANTA };
const valuesOf = (place: string): Values => ({
  get: (name: string) => (SETS[place]![name] === undefined ? undefined : { text: SETS[place]![name]!, spoken: SETS[place]![name]!, raw: SETS[place]![name]! }),
  count: () => 0, ids: () => [], of: (id: string) => (SETS[id] ? valuesOf(id) : undefined),
}) as unknown as Values;

/** A part as the screen hands it to the frame in the move, read off its markup: the box's strength and the strength of its values and of its same words inside it. */
function drawn(move: MoveNow | null, hash: string, name: string, values: Values | undefined = valuesOf(on(hash).place)): { box: number; value: number; same: number; words: string } {
  const part = { name, at: { x: 0, y: 0 }, content: createElement('b', null, name) } as unknown as ScreenPart;
  const markup = renderToStaticMarkup(createElement(Fragment, null, inMove({ move, address: on(hash), values } as unknown as ScreenProps, [part])[0]!.content));
  const read = (what: RegExp) => Number(what.exec(markup)?.[1] ?? 1);
  const box = read(/opacity:([\d.]+)/);
  return { box, value: box * read(/--dip-value:([\d.]+)/), same: box * read(/--dip-same:([\d.]+)/), words: /class="[^"]*?(dipLabel|dipDate)/.exec(markup)?.[1] ?? '' };
}

describe('place to place: the place\'s own words dip inside beat 2', () => {
  it.each(OWN)('%s: the side left is whole through beat 1, out over the first half of beat 2; the new side comes over the second half and is whole from beat 3', (part) => {
    expect(partShown(moveAt(A, B, 0.5), on(A), part)).toBe(1);
    expect(partShown(moveAt(A, B, 0.5), on(B), part)).toBe(0);
    near(partShown(moveAt(A, B, 1.25), on(A), part), 0.5);
    expect(partShown(moveAt(A, B, 1.25), on(B), part)).toBe(0);
    expect(partShown(moveAt(A, B, 1.5), on(A), part)).toBe(0);
    expect(partShown(moveAt(A, B, 1.5), on(B), part)).toBe(0);
    expect(partShown(moveAt(A, B, 1.75), on(A), part)).toBe(0);
    near(partShown(moveAt(A, B, 1.75), on(B), part), 0.5);
    expect(partShown(moveAt(A, B, 2.25), on(B), part)).toBe(1);
    expect(partShown(moveAt(A, B, 3.5), on(B), part)).toBe(1);
  });

  it.each(OWN)('%s: on no frame of the bar are both sides there, and neither steps by more than a thirtieth a frame', (part) => {
    let before: [number, number] | null = null;
    for (const beats of FRAMES) {
      const move = moveAt(A, B, beats);
      const now: [number, number] = [partShown(move, on(A), part), partShown(move, on(B), part)];
      if (move) expect(Math.min(now[0], now[1]), `beat ${beats}`).toBe(0);
      if (before && move) for (const side of [0, 1]) expect(Math.abs(now[side]! - before[side]!), `beat ${beats}`).toBeLessThanOrEqual(1 / 30 + 1e-9);
      before = move ? now : null;
    }
  });

  it('whoever asks with no part\'s name keeps the cross through beat 2 (the frame\'s cross of the two sides, the shade, a screen\'s icons)', () => {
    for (const beats of [1.25, 1.5, 1.75]) {
      near(partShown(moveAt(A, B, beats), on(A)), 2 - beats);
      near(partShown(moveAt(A, B, beats), on(B)), beats - 1);
    }
  });

  it('on the Map place to place leaves the chips and the headline where they are, as before', () => {
    expect(partShown(moveAt('#/map?place=denver-co', '#/map?place=nampa-id', 1.5), on('#/map?place=denver-co'), 'headline')).toBe(1);
    expect(placeStands(moveAt('#/map?place=denver-co', '#/map?place=nampa-id', 1.5), on('#/map?place=denver-co'))).toBeNull();
  });
});

describe('place to place: which words are the same at both places (D1819)', () => {
  const move = moveAt(A, B, 1.25)!;
  const far = moveAt(A, '#/?place=atlanta-ga', 1.25)!;
  it('Denver to Nampa, one zone: the hours\' names, the days\' names, the readings\' labels and the date line are the same; the name, the hero and the figures are not', () => {
    for (const side of [A, B]) {
      const values = valuesOf(on(side).place);
      expect(placeEqual(move, on(side), 'hour:3', values)).toBe('label');
      expect(placeEqual(move, on(side), 'hour:1', values)).toBe('label');
      expect(placeEqual(move, on(side), 'day:2', values)).toBe('label');
      for (const name of ['wind', 'humidity', 'pressure', 'sun']) expect(placeEqual(move, on(side), `reading:${name}`, values), name).toBe('label');
      expect(placeEqual(move, on(side), 'place', values)).toBe('date');
      expect(placeEqual(move, on(side), 'hero', values)).toBeNull();
      expect(placeEqual(move, on(side), 'own:now-mark', values)).toBe('all');
      // An hour and a day that read the same at both places are the same whole.
      expect(placeEqual(move, on(side), 'hour:4', values)).toBe('all');
      expect(placeEqual(move, on(side), 'day:3', values)).toBe('all');
    }
  });
  it('Denver to Atlanta, two zones: an hour\'s name, the date line, the word NOW and the sun\'s label are each place\'s own and dip; a day\'s name and the other labels are the same', () => {
    for (const side of [A, '#/?place=atlanta-ga']) {
      const values = valuesOf(on(side).place);
      expect(placeEqual(far, on(side), 'hour:3', values)).toBeNull();
      expect(placeEqual(far, on(side), 'place', values)).toBeNull();
      expect(placeEqual(far, on(side), 'own:now-mark', values)).toBeNull();
      expect(placeEqual(far, on(side), 'reading:sun', values)).toBeNull();
      expect(placeEqual(far, on(side), 'day:2', values)).toBe('label');
      expect(placeEqual(far, on(side), 'reading:wind', values)).toBe('label');
    }
  });
  it('with the other place\'s values not to be read, only the copy\'s own labels are known to be the same', () => {
    expect(placeEqual(move, on(A), 'hour:3', undefined)).toBeNull();
    expect(placeEqual(move, on(A), 'day:2', undefined)).toBeNull();
    expect(placeEqual(move, on(A), 'place', undefined)).toBeNull();
    expect(placeEqual(move, on(A), 'reading:wind', undefined)).toBe('label');
    expect(placeEqual(move, on(A), 'reading:sun', undefined)).toBeNull();
  });
});

describe('place to place: a word that is the same at both places stands lit and still (D1819)', () => {
  it('one side alone draws it: the side left until the half of beat 2, the side arrived at from it', () => {
    expect(placeStands(moveAt(A, B, 0.5), on(A))).toBe(1);
    expect(placeStands(moveAt(A, B, 0.5), on(B))).toBe(0);
    expect(placeStands(moveAt(A, B, 1 + PLACE_HALF - 1 / 60), on(A))).toBe(1);
    expect(placeStands(moveAt(A, B, 1 + PLACE_HALF + 1 / 60), on(A))).toBe(0);
    expect(placeStands(moveAt(A, B, 1 + PLACE_HALF + 1 / 60), on(B))).toBe(1);
    expect(placeStands(moveAt(A, B, 3.5), on(B))).toBe(1);
    // No move, a move between two screens, a change of kind: not this.
    expect(placeStands(null, on(A))).toBeNull();
    expect(placeStands(moveAt('#/', '#/tonight', 1.5), on('#/'))).toBeNull();
    expect(placeStands(moveAt('#/?kind=rain', '#/?kind=snow', 1.5), on('#/?kind=rain'))).toBeNull();
  });

  /** [part, which strength of the drawn part its same words wear] */
  const SAME: readonly [string, 'same' | 'value' | 'box'][] = [['hour:3', 'same'], ['hour:1', 'same'], ['day:2', 'same'], ['reading:wind', 'same'], ['reading:sun', 'same'], ['place', 'value'], ['own:now-mark', 'box'], ['hour:4', 'box'], ['day:3', 'box']];
  it.each(SAME)('%s: on every frame of the bar its same words are whole on one side and not there on the other, so their strength never changes', (part, wears) => {
    for (const beats of FRAMES) {
      const move = moveAt(A, B, beats);
      const sides = [drawn(move, A, part)[wears], drawn(move, B, part)[wears]];
      if (!move) continue; // the move is over: the frame draws the place arrived at alone
      expect(sides[0]! + sides[1]!, `beat ${beats}`).toBe(1);
      expect(Math.max(sides[0]!, sides[1]!), `beat ${beats}`).toBe(1);
    }
  });

  /** [part, which strength its own words (the ones that differ) wear] */
  const DIFFER: readonly [string, 'same' | 'value' | 'box'][] = [['hour:3', 'value'], ['hour:1', 'value'], ['day:2', 'value'], ['reading:wind', 'value'], ['reading:sun', 'value'], ['place', 'same'], ['hero', 'box']];
  it.each(DIFFER)('%s: its words that differ are on one side at a time on every frame, and step by no more than a thirtieth a frame', (part, wears) => {
    let before: number[] | null = null;
    for (const beats of FRAMES) {
      const move = moveAt(A, B, beats);
      const sides = [drawn(move, A, part)[wears], drawn(move, B, part)[wears]];
      if (move) expect(Math.min(sides[0]!, sides[1]!), `beat ${beats}`).toBe(0);
      // The markup says a share to three places.
      if (before && move) for (const side of [0, 1]) expect(Math.abs(sides[side]! - before[side]!), `beat ${beats}`).toBeLessThanOrEqual(1 / 30 + 2e-3);
      before = move ? sides : null;
    }
  });

  it('the glance draws one side alone: there a word that is the same stands whole on the side drawn in every frame, in full motion and in the reduced fade', () => {
    const part = { name: 'hour:3', at: { x: 0, y: 0 }, content: createElement('b', null, 'hour:3') } as unknown as ScreenPart;
    const same = (move: MoveNow | null, hash: string): number => {
      const markup = renderToStaticMarkup(createElement(Fragment, null, inMove({ move, address: on(hash), values: valuesOf(on(hash).place), frame: { layout: 'glance' } } as unknown as ScreenProps, [part])[0]!.content));
      const read = (what: RegExp) => Number(what.exec(markup)?.[1] ?? 1);
      return read(/opacity:([\d.]+)/) * read(/--dip-same:([\d.]+)/);
    };
    for (const beats of FRAMES) for (const hash of [A, B]) {
      expect(same(moveAt(A, B, beats), hash), `beat ${beats}`).toBe(1);
      expect(same(moveNow(moverOfMove(at(A), at(B), 8, { reducedMotion: true }), 8 + (beats / 4) * BEAT), hash), `share ${beats / 4}`).toBe(1);
    }
  });

  it('the glance in full motion: its one side goes out over the whole of the numbers\' beat and the side arrived at is whole from the frame the words change hands; no more than 2 frames in a row under 0.03', () => {
    // MEASURED on d463f400b (400 by 300, Denver to Nampa, the live page): with the dip's half the glance held no temperature on frames 115 to 152.
    const hero = (move: MoveNow | null, hash: string): number => {
      const part = { name: 'hero', at: { x: 0, y: 0 }, content: createElement('b', null, 'hero') } as unknown as ScreenPart;
      const markup = renderToStaticMarkup(createElement(Fragment, null, inMove({ move, address: on(hash), values: valuesOf(on(hash).place), frame: { layout: 'glance' } } as unknown as ScreenProps, [part])[0]!.content));
      return Number(/opacity:([\d.]+)/.exec(markup)?.[1] ?? 1);
    };
    let run = 0;
    let longest = 0;
    let before: number | null = null;
    for (const beats of FRAMES) {
      const move = moveAt(A, B, beats);
      // The frame draws the side left until the words change hands (beat 2, where the numbers' beat ends), the side arrived at from there.
      const stood = beats < 2 ? A : B;
      const seen = hero(move, stood);
      // The markup says a share to three places.
      expect(Math.abs(seen - partShown(move, on(stood))), `beat ${beats}`).toBeLessThanOrEqual(1e-3);
      if (beats >= 2) expect(seen, `beat ${beats}`).toBe(1);
      if (beats <= 1) expect(seen, `beat ${beats}`).toBe(1);
      if (before !== null && beats < 2) expect(Math.abs(seen - before), `beat ${beats}`).toBeLessThanOrEqual(1 / 30 + 2e-3);
      before = seen;
      run = seen < 0.03 ? run + 1 : 0;
      longest = Math.max(longest, run);
    }
    expect(longest).toBeLessThanOrEqual(2);
    // The reduced fade keeps its dip on the glance: out over the fade's first half, in over its second.
    const fade = (share: number) => moveNow(moverOfMove(at(A), at(B), 8, { reducedMotion: true }), 8 + share * BEAT);
    near(hero(fade(0.25), A), 0.5);
    expect(hero(fade(0.5), A)).toBe(0);
    near(hero(fade(0.75), B), 0.5);
  });

  it('the place\'s part wears the sheet\'s `date` turned: the name dips and the line under it stands', () => {
    const half = drawn(moveAt(A, B, 1.25), A, 'place');
    expect(half.words).toBe('dipDate');
    near(half.same, 0.5); // the name
    expect(half.value).toBe(1); // the line under it
  });

  it('Denver to Atlanta: an hour\'s name is each place\'s own, so the whole hour dips and no two names stand at one place', () => {
    const C = '#/?place=atlanta-ga';
    for (const beats of FRAMES) {
      const move = moveAt(A, C, beats);
      if (!move) continue;
      const sides = [drawn(move, A, 'hour:3'), drawn(move, C, 'hour:3')];
      expect(Math.min(sides[0]!.box, sides[1]!.box), `beat ${beats}`).toBe(0);
      for (const side of sides) expect(side.words).toBe('');
    }
  });
});

// Reduced motion (the lead's ruling D1826, term 3, Dec 14, 2026, 12:43 PM MT: "Reduced motion: one fade, no doubled words"). The frame draws
// both sides through the fade (src/ui/frame/fade.ts) and, between two places, hands the screens the move: the dip rides the fade's own share.
describe('place to place under reduced motion: one fade, no doubled words (D1826, term 3)', () => {
  /** The reduced fade is 1 beat: the beats are its share. */
  const fadeAt = (from: string, to: string, share: number): MoveNow | null => moveNow(moverOfMove(at(from), at(to), 8, { reducedMotion: true }), 8 + share * BEAT);
  const SHARES = Array.from({ length: 59 }, (_, i) => (i + 1) / 60);

  it('is told from every other move: a reduced fade between two places of one screen of the place\'s', () => {
    expect(placeFades(fadeAt(A, B, 0.5))).toBe(true);
    expect(placeFades(moveAt(A, B, 1.5))).toBe(false); // full motion
    expect(placeFades(fadeAt('#/', '#/tonight', 0.5))).toBe(false); // two screens
    expect(placeFades(fadeAt('#/?kind=rain', '#/?kind=snow', 0.5))).toBe(false); // a change of kind
    expect(placeFades(null)).toBe(false);
  });

  it.each(OWN)('%s: the side left is out over the fade\'s first half and the side arrived at in over its second; never both', (part) => {
    for (const share of SHARES) {
      const move = fadeAt(A, B, share);
      near(partShown(move, on(A), part), Math.max(0, 1 - 2 * share));
      near(partShown(move, on(B), part), Math.max(0, 2 * share - 1));
      expect(Math.min(partShown(move, on(A), part), partShown(move, on(B), part)), `share ${share}`).toBe(0);
    }
  });

  it('a part that is no word of the place\'s keeps the fade\'s cross, and whoever asks with no part\'s name gets 1 as a screen handed no move does', () => {
    for (const share of [0.25, 0.5, 0.75]) {
      const move = fadeAt(A, B, share);
      near(partShown(move, on(A), 'own:plate'), 1 - share);
      near(partShown(move, on(B), 'own:plate'), share);
      expect(partShown(move, on(A))).toBe(1);
      expect(partShown(move, on(B))).toBe(1);
    }
  });

  // The lead's ruling D1856, term 3 (Dec 14, 2026, 3:13 PM MT): "the 4 frames with no temperature ... are allowed as the bottom of the one
  // fade, no more than 4, pinned by a test". The live fade is lengthened to end on a beat, so it is 1 to 2 beats long by where it starts.
  it('the live fade, started on any sixtieth of a beat: no more than 4 frames in a row with no temperature (under 0.03 of its strength), and no step over a thirtieth', () => {
    const FRAME = BEAT / 60;
    let most = 0;
    for (let k = 0; k < 60; k += 1) {
      const start = 8 + k * FRAME, mover = moverFollow(moverAt(at(A), true), at(B), start);
      let run = 0, before: number[] | null = null;
      for (let f = 0; f < 200; f += 1) {
        const bars = start + f * FRAME, move = moveNow(moverSettle(mover, bars), bars);
        if (!move) break;
        const sides = [partShown(move, on(A), 'hero'), partShown(move, on(B), 'hero')];
        expect(Math.min(sides[0]!, sides[1]!), `start ${k}, frame ${f}`).toBe(0);
        if (before) for (const side of [0, 1]) expect(Math.abs(sides[side]! - before[side]!), `start ${k}, frame ${f}`).toBeLessThanOrEqual(1 / 30 + 1e-9);
        run = Math.max(sides[0]!, sides[1]!) < 0.03 ? run + 1 : 0;
        most = Math.max(most, run);
        before = sides;
      }
    }
    expect(most).toBeLessThanOrEqual(4);
    expect(most).toBeGreaterThanOrEqual(1);
  });

  const SAME: readonly [string, 'same' | 'value' | 'box'][] = [['hour:3', 'same'], ['day:2', 'same'], ['reading:wind', 'same'], ['reading:sun', 'same'], ['place', 'value'], ['own:now-mark', 'box'], ['hour:4', 'box'], ['day:3', 'box']];
  it.each(SAME)('%s: its same words are whole on one side and not there on the other at every share of the fade', (part, wears) => {
    for (const share of SHARES) {
      const move = fadeAt(A, B, share);
      const sides = [drawn(move, A, part)[wears], drawn(move, B, part)[wears]];
      expect(sides[0]! + sides[1]!, `share ${share}`).toBe(1);
      expect(sides[0]!, `share ${share}`).toBe(share < PLACE_HALF ? 1 : 0);
    }
  });

  const DIFFER: readonly [string, 'same' | 'value' | 'box'][] = [['hour:3', 'value'], ['day:2', 'value'], ['reading:wind', 'value'], ['place', 'same'], ['hero', 'box']];
  it.each(DIFFER)('%s: its words that differ are on one side at a time at every share of the fade', (part, wears) => {
    for (const share of SHARES) {
      const move = fadeAt(A, B, share);
      expect(Math.min(drawn(move, A, part)[wears], drawn(move, B, part)[wears]), `share ${share}`).toBe(0);
    }
  });
});

// A place move turned back inside itself (the lead's rulings D1826, term 4: "A move turned back mid-dip ends on the right place's words",
// and D1849). Its way back is the move it turned in read backward (src/motion/mover.ts, `startLeg`): the words go back out as they came in.
describe('place to place turned back mid-dip: the words go back the way they came and end on the place left (D1826, term 4)', () => {
  const FRAME = BEAT / 60; // a sixtieth of a beat, in bars: a frame of the live rate
  /** Shares of the move's way at which it is turned: before the dip, in its first half, in its second half, after it. */
  const TURNS = [0.2, 0.3, 0.396, 0.45, 0.6];
  it.each(TURNS)('turned at %s of its way: no word steps at the turn, the two places\' words are never seen together, and it ends on Denver\'s whole', (share) => {
    const one = moverFollow(moverAt(at(A)), at(B), 8);
    const ran = legState(one.legs[0]!, 8);
    const turned = 8 + share * (ran.endBars - 8);
    const two = moverFollow(one, at(A), turned);
    expect(two.legs.length).toBe(1);
    const [was, now] = [moveNow(one, turned), moveNow(two, turned)];
    for (const part of OWN) for (const side of [A, B]) near(partShown(now, on(side), part), partShown(was, on(side), part));
    for (const side of [A, B]) expect(placeStands(now, on(side))).toBe(placeStands(was, on(side)));
    let before = [partShown(now, on(A), 'hero'), partShown(now, on(B), 'hero')];
    let bars = turned;
    for (let k = 1; k < 400; k += 1) {
      bars = turned + k * FRAME;
      const mover = moverSettle(two, bars), move = moveNow(mover, bars);
      if (!move) { expect(mover.shown.address.place).toBe(on(A).place); break; }
      const sides = [partShown(move, on(A), 'hero'), partShown(move, on(B), 'hero')];
      expect(Math.min(sides[0]!, sides[1]!), `frame ${k}`).toBe(0);
      // Nampa's only goes, Denver's only comes, by a thirtieth a frame at most.
      expect(sides[1]!, `frame ${k}`).toBeLessThanOrEqual(before[1]! + 1e-9);
      expect(sides[0]!, `frame ${k}`).toBeGreaterThanOrEqual(before[0]! - 1e-9);
      for (const side of [0, 1]) expect(Math.abs(sides[side]! - before[side]!), `frame ${k}`).toBeLessThanOrEqual(1 / 30 + 1e-9);
      // The words that are the same at both places are drawn whole by one side alone.
      expect(placeStands(move, on(A))! + placeStands(move, on(B))!, `frame ${k}`).toBe(1);
      before = sides;
    }
    // Home no later than the way out took.
    expect(bars - turned).toBeLessThanOrEqual(share * (ran.endBars - 8) + 2 * FRAME);
    expect(moveNow(moverSettle(two, bars + FRAME), bars + FRAME)).toBeNull();
  });
});

describe('place to place, word by word: a unit is part of its reading (D1849)', () => {
  // The lead's ruling D1849 (Dec 14, 2026, 2:40 PM MT): "A unit (mph, the percent sign, in, PM) may dip with its figure only where the figure's
  // text differs between the two places. Where the figure's text is the same at both places, figure and unit both stand lit and still. A label
  // that is the same at both places always stands."
  /** The showcase's Denver, and beside it a place that reads as Nampa does but for the names in `SAME_THERE`, which read as Denver's. */
  const SAME_THERE = ['hum.value', 'wind.speed', 'wind.dir', 'hour[3].temp', 'day[2].high', 'now.temp'];
  let denver: Values;
  let twin: Values;
  beforeAll(async () => {
    const set = setValues(await diskSet(SHOWCASE), 'showcase');
    const [here, there] = [screenValues(set, 'denver-co'), screenValues(set, 'nampa-id')] as unknown as [Values, Values];
    const wrap = (own: Values, other: () => Values, read: (name: string) => unknown): Values =>
      ({ get: read, count: (of: never) => own.count(of), ids: (of: never) => own.ids(of), of: () => other() }) as unknown as Values;
    denver = wrap(here, () => twin, (name) => here.get(name as never));
    twin = wrap(there, () => denver, (name) => (SAME_THERE.includes(name) ? here.get(name as never) : there.get(name as never)));
  });
  const FRAMES_OF: Record<string, FrameLayout> = { desktop: frameLayout(1408, 792), ipad: frameLayout(1194, 834), iphone: frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 }), short: frameLayout(704, 396) };
  const propsOf = (layout: string, hash: string, values: Values, move: MoveNow | null): ScreenProps =>
    ({
      frame: FRAMES_OF[layout]!, address: on(hash), values, move,
      nav: { go: () => {}, set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} },
      state: { name: null, words: [], slot: null, note: null, bare: false }, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false,
    }) as unknown as ScreenProps;
  /** A part's markup as Now hands it to the frame in the move. */
  const markupOf = (layout: string, hash: string, values: Values, move: MoveNow | null, name: string): string => {
    const part = now.parts(propsOf(layout, hash, values, move)).find((one) => one.name === name);
    return part ? renderToStaticMarkup(createElement(Fragment, null, part.content)) : '';
  };
  /** The strength of the words of a part that carry a mark, and of those that carry the other: the box's times the share the type's sheet gives the mark (src/ui/type/css.ts, `.dipLabel`). */
  const strengths = (markup: string): { same: number; value: number; label: boolean } => {
    const read = (what: RegExp) => Number(what.exec(markup)?.[1] ?? 1);
    const box = read(/opacity:([\d.]+)/);
    const label = /class="[^"]*dipLabel/.test(markup);
    return { same: box * (label ? read(/--dip-same:([\d.]+)/) : 1), value: box * (label ? read(/--dip-value:([\d.]+)/) : 1), label };
  };
  const mid = () => moveAt(A, B, 1.25)!;

  it.each(['desktop', 'ipad', 'iphone', 'short'])('%s: a figure that reads the same at both places carries the mark that stands, with its unit inside it; a figure that differs carries the mark that dips, with its unit inside it', (layout) => {
    const humidity = markupOf(layout, A, denver, mid(), 'reading:humidity');
    // 71 percent at both places: the figure and the percent sign inside it stand.
    expect(humidity).toMatch(/data-dip="same"[^>]*>71<span[^>]*>%<\/span>/);
    // The label is the same and stands; the line under it, which Desktop alone draws, differs and dips.
    expect(humidity).toMatch(/data-dip="same"[^>]*>HUMIDITY</i);
    if (layout === 'desktop') expect(humidity).toMatch(/data-dip="value"[^>]*>Dew point/);
    // The wind reads W 9 mph at both: figure and unit stand. The pressure differs: figure and unit dip, the label stands.
    expect(markupOf(layout, A, denver, mid(), 'reading:wind')).toMatch(/data-dip="same"[^>]*>W 9<span[^>]*>mph<\/span>/);
    const pressure = markupOf(layout, A, denver, mid(), 'reading:pressure');
    expect(pressure).toMatch(/data-dip="value"[^>]*>29\.92<span[^>]*>in<\/span>/);
    expect(pressure).toMatch(/data-dip="same"[^>]*>PRESSURE</i);
    // The sun's time differs: the figure and PM dip together.
    expect(markupOf(layout, A, denver, mid(), 'reading:sun')).toMatch(/data-dip="value"[^>]*>8:30<span[^>]*>PM<\/span>/);
    for (const name of ['humidity', 'wind', 'pressure', 'sun']) expect(strengths(markupOf(layout, A, denver, mid(), `reading:${name}`)).label, name).toBe(true);
  });

  it.each(['desktop', 'ipad', 'iphone'])('%s: the hero\'s temperature, an hour\'s degrees and a day\'s high that read the same stand while the words beside them dip', (layout) => {
    const hero = markupOf(layout, A, denver, mid(), 'hero');
    expect(hero).toMatch(/data-dip="same"[^>]*>64°</);
    expect(hero).toMatch(/data-dip="value"[^>]*>Light rain</);
    expect(hero).toMatch(/data-dip="value"[^>]*>Feels like/);
    const day = markupOf(layout, A, denver, mid(), 'day:2');
    expect(day).toMatch(/data-dip="same"[^>]*>SAT</);
    expect(day).toMatch(/data-dip="same"[^>]*>88°</);
    expect(day).toMatch(/data-dip="value"[^>]*>60°</);
    const hour = markupOf(layout, A, denver, mid(), 'hour:3');
    if (hour !== '') {
      expect(hour).toMatch(/data-dip="same"[^>]*>10 PM</);
      expect(hour).toMatch(/data-dip="same"[^>]*>60°</);
    }
  });

  it('no mark is drawn outside a move between two places: at rest, in a move between two screens and in a change of kind the markup is the layout\'s own', () => {
    for (const move of [null, moveAt('#/', '#/tonight', 0.5), moveAt('#/?kind=rain', '#/?kind=snow', 1.25)]) {
      for (const name of ['reading:humidity', 'hero', 'day:2']) expect(markupOf('ipad', '#/', denver, move, name), name).not.toMatch(/data-dip="(same|value)"[^>]*>[^<]/);
    }
  });

  it.each(['reading:humidity', 'reading:wind', 'hero', 'day:2'])('%s: on every frame of the bar, on both ways, the words that stand are whole on one side and not there on the other; the words that dip are on one side at a time and step by no more than a thirtieth a frame', (name) => {
    for (const [from, to] of [[A, B], [B, A]] as const) {
      let before: number[] | null = null;
      for (const beats of FRAMES) {
        const move = moveAt(from, to, beats);
        if (!move) { before = null; continue; }
        const sides = [strengths(markupOf('iphone', A, denver, move, name)), strengths(markupOf('iphone', B, twin, move, name))];
        expect(sides[0]!.same + sides[1]!.same, `stands, beat ${beats}`).toBe(1);
        expect(Math.min(sides[0]!.value, sides[1]!.value), `dips, beat ${beats}`).toBe(0);
        const dips = [sides[0]!.value, sides[1]!.value];
        if (before) for (const side of [0, 1]) expect(Math.abs(dips[side]! - before[side]!), `beat ${beats}`).toBeLessThanOrEqual(1 / 30 + 2e-3);
        before = dips;
      }
    }
  });

  it('under reduced motion the same holds on the fade\'s own share: a figure that is the same stands with its unit, one that differs goes out and comes in with its unit', () => {
    for (const k of Array.from({ length: 59 }, (_, i) => (i + 1) / 60)) {
      const move = moveNow(moverOfMove(at(A), at(B), 8, { reducedMotion: true }), 8 + k * BEAT);
      if (!move) continue;
      const sides = [strengths(markupOf('iphone', A, denver, move, 'reading:humidity')), strengths(markupOf('iphone', B, twin, move, 'reading:humidity'))];
      expect(sides[0]!.same + sides[1]!.same, `share ${k}`).toBe(1);
      expect(Math.min(sides[0]!.value, sides[1]!.value), `share ${k}`).toBe(0);
    }
  });

  it('where the words are drawn with no marks (a move between two layouts; a screen that is not Now or This Week) a part whose label differs dips whole, as before', () => {
    const far = moveAt(B, '#/?place=atlanta-ga', 1.25)!;
    const values = valuesOf('nampa-id');
    // Nampa to Atlanta by hand: hour 3 reads 75 degrees at both and is 10 PM at one, 12 AM at the other.
    expect(placeEqual(far, on(B), 'hour:3', values)).toBe('label');
    expect(placeMarks({ move: far, address: on(B), values }, 'hour:3')).toEqual({ label: 'value', value: 'same', chance: 'same' });
    const part = { name: 'hour:3', at: { x: 0, y: 0 }, content: createElement('b', null, 'hour:3') } as unknown as ScreenPart;
    const classOf = (props: Partial<ScreenProps>) => /dipLabel/.test(renderToStaticMarkup(createElement(Fragment, null, inMove({ move: far, values, ...props } as unknown as ScreenProps, [part])[0]!.content)));
    expect(classOf({ address: on(B) })).toBe(true);
    expect(classOf({ address: on(B), reflow: { from: 'desktop' } as unknown as ScreenProps['reflow'] })).toBe(false);
    const tonightFar = moveAt('#/tonight?place=nampa-id', '#/tonight?place=atlanta-ga', 1.25)!;
    expect(/dipLabel/.test(renderToStaticMarkup(createElement(Fragment, null, inMove({ move: tonightFar, values, address: on('#/tonight?place=nampa-id') } as unknown as ScreenProps, [part])[0]!.content)))).toBe(false);
  });
});
