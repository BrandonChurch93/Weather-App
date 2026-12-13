// The Map's chips at a change of kind. The frame draws one side at a time: the kind left until the move's half, the
// kind arrived at from there, and a chip's words dip about the half (src/ui/screens/shared/move.tsx, `MAP_KIND_DIP`).
// Before, at the half a chip's glass changed its width in one frame and a chip only one of the two kinds has came or
// went in one frame (the type seat's find, Dec 11, 2026). Now, by the words' own curve: a chip the other side does
// not have goes and comes whole with them, and the glass of a chip both sides have eases from the width left while its
// new words come. The hurricane is the one kind with a place of its own, so its change changes the place too: the Map
// dips there as well.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { MOVES, moveState } from '../src/motion/moves';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import map from '../src/ui/screens/map';
import { partSame, partShown } from '../src/ui/screens/shared/move';
import { fromDisk } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
const SIZES = ['desktop', 'ipad', 'iphone'] as const;
const never = () => undefined;
const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
const MOVE = MOVES['kind-to-kind'];
const HALF = MOVE.lengthBeats / 2;

type End = { kind: string | null; place: string };
const DAY: End = { kind: null, place: 'denver-co' };
const SNOW: End = { kind: 'snow', place: 'denver-co' };
const HURRICANE: End = { kind: 'hurricane', place: 'miami-fl' };
const address = (end: End) => ({ route: 'map', place: end.place, layer: 'rain', view: null, step: 0, recorded: null, kind: end.kind, time: null });
const keyOf = (end: End) => `${end.kind ?? 'day'}@${end.place}`;

let source: ReturnType<typeof createSource>;
const held = new Map<string, Values>();

/** The values of the Map at one end, as the page has them: one source holds both ends' sets. */
async function hold(end: End): Promise<void> {
  const config = loadConfig();
  const at = parseAddress(`/map?mode=capture&place=${end.place}&layer=rain&step=0${end.kind ? `&kind=${end.kind}` : ''}`, config);
  source ??= createSource(config, at, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
  await source.load(at);
  held.set(keyOf(end), source.values(at, Date.parse(config.showcase.moment)) as unknown as Values);
}

/** The move from one end to the other at a beat, in bars from its start. */
function moveAt(from: End, to: End, beat: number) {
  return { from: address(from), to: address(to), move: MOVE, state: moveState(MOVE, 1, 1 + beat / 4, { film: true }) };
}

/** The Map at `end`; with `from`, `to` and `beat` it is the side `end` of that move, that far in. */
function props(size: readonly [number, number], end: End, from?: End, to?: End, beat = 0): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: address(end),
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values: held.get(keyOf(end))!,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    move: from && to ? moveAt(from, to, beat) : null,
  } as unknown as ScreenProps;
}

function drawn(given: ScreenProps) {
  const parts = map.parts(given);
  return new Map(parts.filter((part) => part.name.startsWith('chip:')).map((part) => [part.name.slice(5), renderToStaticMarkup(part.content as never)]));
}
const fadeOf = (markup: string): number | null => { const m = /data-chip-fade="([0-9.]+)"/.exec(markup); return m ? Number(m[1]) : null; };
const crossOf = (markup: string): number | null => { const m = /data-chip-cross="([0-9.]+)"/.exec(markup); return m ? Number(m[1]) : null; };

beforeAll(async () => {
  await hold(DAY);
  await hold(SNOW);
  await hold(HURRICANE);
});

describe('the seam: the same address under another kind', () => {
  it('hands the other side\'s own words, and nothing where the set is not held', () => {
    const day = held.get(keyOf(DAY))!;
    const snow = held.get(keyOf(SNOW))!;
    expect(day.kind?.('snow', null, 'denver-co')?.get('city[denver-co].condition')?.text).toBe(snow.get('city[denver-co].condition')?.text);
    expect(snow.kind?.(null, null, 'denver-co')?.get('city[denver-co].condition')?.text).toBe(day.get('city[denver-co].condition')?.text);
    expect(day.kind?.('hurricane', null, 'miami-fl')?.get('city[miami-fl].condition')?.text).toBe(held.get(keyOf(HURRICANE))!.get('city[miami-fl].condition')?.text);
    expect(day.kind?.('fog', null, 'denver-co')).toBeUndefined();
  });
});

describe('a change of kind in one place (the day to snow, Denver)', () => {
  for (const size of SIZES) {
    it(`${size}: before the words dip and after they have come the chips are those at rest`, () => {
      expect([...drawn(props(FRAMES[size], DAY, DAY, SNOW, HALF - 0.5))]).toEqual([...drawn(props(FRAMES[size], DAY))]);
      expect([...drawn(props(FRAMES[size], SNOW, DAY, SNOW, HALF + 0.5))]).toEqual([...drawn(props(FRAMES[size], SNOW))]);
    });

    it(`${size}: on the side left, a chip snow does not have goes whole with the words; the one both have stands`, () => {
      const rest = drawn(props(FRAMES[size], DAY));
      const other = drawn(props(FRAMES[size], SNOW));
      const at = drawn(props(FRAMES[size], DAY, DAY, SNOW, HALF - 0.25));
      const shown = partShown(moveAt(DAY, SNOW, HALF - 0.25) as never, address(DAY) as never, 'chip:denver-co');
      expect(shown).toBeCloseTo(0.5, 6);
      expect([...at.keys()]).toEqual([...rest.keys()]);
      let alone = 0;
      for (const [id, markup] of at) {
        if (other.has(id)) { expect(fadeOf(markup)).toBeNull(); expect(crossOf(markup)).toBeNull(); expect(markup).toContain('--dip-value:0.5'); }
        else { alone += 1; expect(fadeOf(markup)).toBeCloseTo(shown, 3); }
      }
      expect(alone).toBeGreaterThan(0);
    });

    it(`${size}: on the side arrived at, the glass of the chip both have eases from the width left and no old word is drawn`, () => {
      const at = drawn(props(FRAMES[size], SNOW, DAY, SNOW, HALF + 0.25));
      const denver = at.get('denver-co')!;
      expect(crossOf(denver)).toBeCloseTo(0.5, 3);
      expect(denver).not.toContain('data-chip-tail="was"');
      expect(denver).toContain('data-chip-tail="now"');
      expect(fadeOf(denver)).toBeNull();
      // At the half itself the glass is as wide as the one left.
      expect(crossOf(drawn(props(FRAMES[size], SNOW, DAY, SNOW, HALF)).get('denver-co')!)).toBe(0);
    });

    it(`${size}: back to the day, the chips snow does not have come whole with the words`, () => {
      const rest = drawn(props(FRAMES[size], DAY));
      const other = drawn(props(FRAMES[size], SNOW));
      const at = drawn(props(FRAMES[size], DAY, SNOW, DAY, HALF + 0.25));
      expect([...at.keys()]).toEqual([...rest.keys()]);
      for (const [id, markup] of at) {
        if (other.has(id)) expect(crossOf(markup)).toBeCloseTo(0.5, 3);
        else expect(fadeOf(markup)).toBeCloseTo(0.5, 3);
      }
    });
  }

  it('with values that cannot say the other side, nothing differs from before', () => {
    const { kind: _kind, ...bare } = held.get(keyOf(DAY))! as Values & { kind?: unknown };
    const given = props(FRAMES.desktop, DAY, DAY, SNOW, HALF - 0.25);
    const at = drawn({ ...given, values: bare as Values });
    expect([...at.keys()]).toEqual([...drawn(props(FRAMES.desktop, DAY)).keys()]);
    for (const [, markup] of at) { expect(fadeOf(markup)).toBeNull(); expect(crossOf(markup)).toBeNull(); }
  });
});

describe('the hurricane: a change of kind that changes the place too (Denver to Miami)', () => {
  it('the Map\'s words dip about the half there as well, and the view\'s name and the bar stand', () => {
    for (const part of ['headline', 'place', 'time-bar', 'chip:miami-fl']) {
      expect(partShown(moveAt(DAY, HURRICANE, HALF - 0.75) as never, address(DAY) as never, part)).toBe(1);
      expect(partShown(moveAt(DAY, HURRICANE, HALF - 0.25) as never, address(DAY) as never, part)).toBeCloseTo(0.5, 6);
      expect(partShown(moveAt(DAY, HURRICANE, HALF) as never, address(HURRICANE) as never, part)).toBe(0);
      expect(partShown(moveAt(DAY, HURRICANE, HALF + 0.25) as never, address(HURRICANE) as never, part)).toBeCloseTo(0.5, 6);
      expect(partShown(moveAt(DAY, HURRICANE, HALF + 0.75) as never, address(HURRICANE) as never, part)).toBe(1);
    }
    // One side at a time: whoever asks with no part's name gets 1; a part that does not change with the kind stands.
    expect(partShown(moveAt(DAY, HURRICANE, HALF - 0.25) as never, address(DAY) as never)).toBe(1);
    expect(partShown(moveAt(DAY, HURRICANE, HALF - 0.25) as never, address(DAY) as never, 'layers')).toBe(1);
    expect(partSame(moveAt(DAY, HURRICANE, HALF - 0.25) as never, address(DAY) as never, 'place')?.words).toBe('date');
    expect(partSame(moveAt(DAY, HURRICANE, HALF - 0.25) as never, address(DAY) as never, 'time-bar')?.words).toBe('bar');
  });

  for (const size of SIZES) {
    it(`${size}: the day's chips go whole before the half and the hurricane's come whole after it`, () => {
      const rest = drawn(props(FRAMES[size], DAY));
      const before = drawn(props(FRAMES[size], DAY, DAY, HURRICANE, HALF - 0.25));
      expect([...before.keys()]).toEqual([...rest.keys()]);
      const gone = [...before.values()].filter((markup) => fadeOf(markup) !== null);
      expect(gone.length).toBeGreaterThanOrEqual(before.size - 1);
      for (const markup of gone) expect(fadeOf(markup)).toBeCloseTo(0.5, 3);
      const after = drawn(props(FRAMES[size], HURRICANE, DAY, HURRICANE, HALF + 0.25));
      expect(after.size).toBeGreaterThan(0);
      for (const [, markup] of after) expect(fadeOf(markup) ?? crossOf(markup)).toBeCloseTo(0.5, 3);
      expect([...drawn(props(FRAMES[size], HURRICANE, DAY, HURRICANE, HALF + 0.5))]).toEqual([...drawn(props(FRAMES[size], HURRICANE))]);
    });
  }
});
