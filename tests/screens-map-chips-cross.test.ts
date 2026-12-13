// The Map's chips at a step of the time bar (kit/spec/MOTION.md 8.2, City chips): "While the time bar plays a number
// changes on the beat by a quarter-beat cross-fade; digits never roll." Before, a town's value changed whole on the
// first frame of the step's move (the land's seat's line of 4:35 PM MT, Dec 11, 2026). Now, in the first quarter beat
// of that move, what stood after the name stands under what stands now and the two cross; a chip that comes or goes
// fades whole; from a quarter beat on, and with no move, the chips are as they were.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { valuesBefore } from '../src/ui/frame/late';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { CHIP_CROSS_BEATS, CHIP_SIDE_TURN_AT, chipParts, crossFade, crossedFrom, labelWidth, sideTurnLabel, tailDiffers, type PlacedChip } from '../src/ui/screens/group3/chips';
import map from '../src/ui/screens/map';
import { fromDisk } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
const SIZES = ['desktop', 'ipad', 'iphone'] as const;
const LAYERS = ['rain', 'temperature', 'wind', 'cloud'] as const;
const never = () => undefined;
const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);

const address = (layer: string, step: number) => ({ route: 'map', place: 'denver-co', layer, view: null, step, recorded: null, kind: null, time: null });

/** The Map at `step`; with `from` and `beat` it is that far into the move of a step from `from`. */
function props(values: Values, size: readonly [number, number], layer: string, step: number, from?: number, beat = 0): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: address(layer, step),
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    move: from === undefined ? null : { from: address(layer, from), to: address(layer, step), move: { name: 'hour-to-hour' }, state: { beat, share: beat } },
  } as unknown as ScreenProps;
}

async function valuesAt(layer: string, step: number): Promise<Values> {
  const config = loadConfig();
  const at = parseAddress(`/map?mode=capture&place=denver-co&layer=${layer}&step=${step}`, config);
  const source = createSource(config, at, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
  await source.load(at);
  return source.values(at, Date.parse(config.showcase.moment)) as unknown as Values;
}

/** The chips of a drawing: a city's markup by its id, the ones leaving apart. */
function drawn(given: ScreenProps) {
  const parts = map.parts(given);
  const chips = new Map(parts.filter((part) => part.name.startsWith('chip:')).map((part) => [part.name.slice(5), renderToStaticMarkup(part.content as never)]));
  const leaving = new Map(parts.filter((part) => part.name.startsWith('own:chip-leaving:')).map((part) => [part.name.slice(17), renderToStaticMarkup(part.content as never)]));
  return { chips, leaving };
}
const text = (markup: string): string => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const crossOf = (markup: string): number | null => { const m = /data-chip-cross="([0-9.]+)"/.exec(markup); return m ? Number(m[1]) : null; };
const fadeOf = (markup: string): number | null => { const m = /data-chip-fade="([0-9.]+)"/.exec(markup); return m ? Number(m[1]) : null; };
const labelFadeOf = (markup: string): number | null => { const m = /data-chip-label-fade="([0-9.]+)"/.exec(markup); return m ? Number(m[1]) : null; };
const was = (markup: string): string => { const m = /data-chip-tail="was"[^>]*>(.*?)<\/span><\/span>/.exec(markup); return m ? text(m[1]!) : ''; };

const chip = (id: string, side: 'right' | 'left', value: string | undefined, note?: string): PlacedChip =>
  ({ id, kind: 'plain', side, dot: { x: 0, y: 0, size: 6 }, label: { x: 0, y: 0, width: 10, height: 10 }, body: { x: 0, y: 0, width: 10, height: 10 }, words: { name: id, value, notes: [], spoken: id, opensStorm: false }, note, slide: 0 }) as PlacedChip;

describe('the parts of a cross', () => {
  it('a quarter beat, as MOTION 8.2 writes it', () => {
    expect(CHIP_CROSS_BEATS).toBe(0.25);
  });
  it('what stands after the name differs by the value, the unit or the note, and by nothing else', () => {
    expect(tailDiffers(chip('a', 'right', '9'), chip('a', 'right', '9'))).toBe(false);
    expect(tailDiffers(chip('a', 'right', '9'), chip('a', 'right', '12'))).toBe(true);
    expect(tailDiffers(chip('a', 'right', '9', 'south'), chip('a', 'right', '9', 'west'))).toBe(true);
    expect(tailDiffers(chip('a', 'right', '9'), chip('a', 'left', '9'))).toBe(false);
  });
  it('a chip crosses from the chip that stood on its side of its city; another side or no chip before is a whole fade', () => {
    const before = [chip('a', 'right', '9'), chip('b', 'right', '5'), chip('c', 'left', '7')];
    const after = [chip('a', 'right', '12'), chip('b', 'left', '5'), chip('d', 'right', '3')];
    const cross = { share: 0.4, was: before };
    expect(crossedFrom(cross, after[0]!)?.words.value).toBe('9');
    expect(crossedFrom(cross, after[1]!)).toBeUndefined();
    expect(crossedFrom({ share: 1, was: before }, after[0]!)).toBeUndefined();
    expect(crossedFrom(undefined, after[0]!)).toBeUndefined();
    const fade = crossFade(cross, after);
    expect(fade.share).toBe(0.4);
    expect(fade.fresh).toEqual(['b', 'd']);
    expect(fade.leaving.map((one) => `${one.id} ${one.side}`)).toEqual(['b right', 'c left']);
  });
});

describe('a label that changes its side in a fade', () => {
  // The lead's find of Dec 12, 2026 (D673 row c): mid step Los Angeles stood twice, a label on each side of its dot, each at half.
  const before = [chip('a', 'right', '9'), chip('b', 'right', '5'), chip('c', 'left', '7')];
  const after = [chip('a', 'right', '12'), chip('b', 'left', '5'), chip('d', 'right', '3')];
  const at = (share: number) => {
    const cross = { share, was: before };
    const parts = chipParts(after, 'desktop', 1, () => 0, () => undefined, crossFade(cross, after), undefined, cross);
    return new Map(parts.map((part) => [part.name, renderToStaticMarkup(part.content as never)]));
  };
  it('the label left goes first and the new one comes after: never the two at once', () => {
    expect(CHIP_SIDE_TURN_AT).toBe(0.5);
    expect([0, 0.25, 0.5, 0.75, 1].map((share) => sideTurnLabel(share, true))).toEqual([1, 0.5, 0, 0, 0]);
    expect([0, 0.25, 0.5, 0.75, 1].map((share) => sideTurnLabel(share, false))).toEqual([0, 0, 0, 0.5, 1]);
    for (let share = 0; share <= 1; share += 0.01) expect(Math.min(sideTurnLabel(share, true), sideTurnLabel(share, false)), `share ${share}`).toBe(0);
    expect(sideTurnLabel(-1, true)).toBe(1);
    expect(sideTurnLabel(2, false)).toBe(1);
  });
  it('the dot is one dot at full through the turn; the label that leaves has no dot of its own', () => {
    for (const share of [0, 0.2, 0.4, 0.5, 0.6, 0.8]) {
      const now = at(share);
      const [comes, goes] = [now.get('chip:b')!, now.get('own:chip-leaving:b')!];
      // The chip that stands: whole, its dot seen, its label at the turn's share.
      expect(fadeOf(comes), `share ${share}`).toBeNull();
      expect(comes, `share ${share}`).not.toMatch(/visibility:hidden/);
      expect(comes, `share ${share}`).toContain('data-chip-side="left"');
      expect(labelFadeOf(comes), `share ${share}`).toBeCloseTo(sideTurnLabel(share, false), 3);
      // The label left: under it, no dot, on its own side.
      expect(fadeOf(goes), `share ${share}`).toBeNull();
      expect(goes, `share ${share}`).toMatch(/visibility:hidden[^>]*data-chip-dot/);
      expect(goes, `share ${share}`).toContain('data-chip-side="right"');
      expect(labelFadeOf(goes) ?? 1, `share ${share}`).toBeCloseTo(sideTurnLabel(share, true), 3);
      // Never both labels: one of the two is at nothing.
      expect(Math.min(labelFadeOf(comes) ?? 1, labelFadeOf(goes) ?? 1), `share ${share}`).toBe(0);
    }
  });
  it('a chip that only comes or only goes fades whole as before, and a chip that stays is not touched', () => {
    const now = at(0.4);
    expect(fadeOf(now.get('chip:d')!)).toBe(0.4);
    expect(labelFadeOf(now.get('chip:d')!)).toBeNull();
    expect(fadeOf(now.get('own:chip-leaving:c')!)).toBe(0.6);
    expect(labelFadeOf(now.get('own:chip-leaving:c')!)).toBeNull();
    expect(now.get('own:chip-leaving:c')!).not.toMatch(/visibility:hidden/);
    expect(fadeOf(now.get('chip:a')!)).toBeNull();
    expect(labelFadeOf(now.get('chip:a')!)).toBeNull();
    expect(crossOf(now.get('chip:a')!)).toBe(0.4);
    // With the fade over, the chips are the placing's own.
    // A form that changes on its own side (a note that leaves after a rest) is no turn: the two forms cross whole, as before.
    const same = chipParts([chip('a', 'right', '9')], 'desktop', 1, () => 0, () => undefined, { share: 0.25, fresh: ['a'], leaving: [chip('a', 'right', '9', 'gusts')] });
    expect(same.map((part) => fadeOf(renderToStaticMarkup(part.content as never)))).toEqual([0.75, 0.25]);
    for (const part of same) expect(labelFadeOf(renderToStaticMarkup(part.content as never))).toBeNull();
    const done = at(1);
    expect([...done.keys()]).toEqual(['chip:a', 'chip:b', 'chip:d']);
    for (const markup of done.values()) expect(labelFadeOf(markup)).toBeNull();
  });
});

describe('nothing stands past the glass in a cross', () => {
  // The fault of Dec 11, 2026 (film frame 3090): at Waurika the note that left, "Tornado", stood past the end of the narrowing glass.
  const long = chip('waurika-ok', 'right', '71°', 'Tornado');
  const short = chip('waurika-ok', 'right', '65°');
  const wider = labelWidth('desktop', long.words, long.note) - labelWidth('desktop', short.words, short.note);
  const face = (now: PlacedChip, was: PlacedChip, share: number, scale = 1): string =>
    renderToStaticMarkup(chipParts([now], 'desktop', scale, () => 0, () => undefined, undefined, undefined, { share, was: [was] })[0]!.content as never);
  const cutOf = (markup: string, tail: 'now' | 'was'): number | null => {
    const m = new RegExp(`clip-path:inset\\(0 ([0-9.]+)px 0 0\\)[^>]*data-chip-tail="${tail}"`).exec(markup);
    return m ? Number(m[1]) : null;
  };

  it('a narrowing chip: what leaves is cut where the glass ends, more as the glass narrows; what comes is whole', () => {
    expect(wider).toBeGreaterThan(20);
    expect(cutOf(face(short, long, 0), 'was')).toBeNull();
    for (const share of [0.25, 0.5, 0.9]) {
      expect(cutOf(face(short, long, share), 'was')).toBeCloseTo(wider * share, 1);
      expect(cutOf(face(short, long, share), 'now')).toBeNull();
    }
    // At twice the scale the cut is twice as wide.
    expect(cutOf(face(short, long, 0.5, 2), 'was')).toBeCloseTo(wider, 1);
  });

  it('a growing chip: what comes is cut where the glass ends, less as the glass grows; what leaves is whole', () => {
    for (const share of [0, 0.5, 0.9]) {
      expect(cutOf(face(long, short, share), 'now')).toBeCloseTo(wider * (1 - share), 1);
      expect(cutOf(face(long, short, share), 'was')).toBeNull();
    }
  });

  it('a chip whose two labels are as wide is cut nowhere', () => {
    const markup = face(chip('a', 'right', '65°'), chip('a', 'right', '69°'), 0.5);
    expect(markup).toContain('data-chip-cross="0.5"');
    expect(markup).not.toContain('clip-path');
  });
});

describe('a step of the time bar on the showcase day', () => {
  const values = new Map<string, Values>();
  beforeAll(async () => {
    for (const layer of LAYERS) for (const step of [0, 1, 2]) values.set(`${layer} ${step}`, await valuesAt(layer, step));
  });

  it('on its first frame every chip reads what it read at the step left, and nothing of the new step is seen yet', () => {
    let crossed = 0;
    const turned: string[] = [];
    for (const size of SIZES) for (const layer of LAYERS) for (const [from, to] of [[0, 1], [1, 2], [2, 1], [1, 0]] as const) {
      const here = values.get(`${layer} ${to}`)!;
      const before = drawn(props(values.get(`${layer} ${from}`)!, FRAMES[size], layer, from));
      const rest = drawn(props(here, FRAMES[size], layer, to));
      const first = drawn(props(here, FRAMES[size], layer, to, from, 0));
      const where = `${size} ${layer} ${from} to ${to}`;
      // The chips that stand are the new step's, in its order: nothing of the placing waits.
      expect([...first.chips.keys()], where).toEqual([...rest.chips.keys()]);
      for (const [id, markup] of first.chips) {
        const old = before.chips.get(id);
        if (crossOf(markup) !== null) {
          crossed += 1;
          expect(crossOf(markup), `${where} ${id}`).toBe(0);
          // What leaves is what the chip read at the step left.
          expect(old, `${where} ${id}`).toBeDefined();
          expect(text(old!), `${where} ${id}`).toContain(was(markup));
          expect(markup, `${where} ${id}`).toMatch(/opacity:0[;"][^>]*data-chip-tail="now"/);
        } else if (fadeOf(markup) !== null) {
          // A chip that comes, comes whole.
          expect(fadeOf(markup), `${where} ${id}`).toBe(0);
        } else if (labelFadeOf(markup) !== null) {
          // A chip whose label changed its side: its dot stands, its new label is not seen yet, and the label left stands whole with no dot of its own.
          turned.push(`${where} ${id}`);
          expect(labelFadeOf(markup), `${where} ${id}`).toBe(0);
          expect(first.leaving.get(id), `${where} ${id}`).toBeDefined();
          expect(labelFadeOf(first.leaving.get(id)!), `${where} ${id}`).toBeNull();
          expect(fadeOf(first.leaving.get(id)!), `${where} ${id}`).toBeNull();
          expect(first.leaving.get(id)!, `${where} ${id}`).toMatch(/visibility:hidden[^>]*data-chip-dot/);
          // The label left reads what the chip read at the step left. Back to step 0 this harness's values hold no other step
          // (MEASURED: a source that loaded step 0 alone says no city's number at step 1), so the label left is the name alone there.
          if (to === 0) expect(text(old ?? ''), `${where} ${id}`).toContain(text(first.leaving.get(id)!));
          else expect(text(first.leaving.get(id)!), `${where} ${id}`).toBe(text(old ?? ''));
        } else {
          // A chip with no cross and no fade reads at the new step what it read at the old one.
          expect(markup, `${where} ${id}`).toBe(rest.chips.get(id));
          expect(text(markup), `${where} ${id}`).toBe(text(old ?? ''));
        }
      }
      // A chip of the step left that does not stand now leaves whole, at full strength on the first frame.
      for (const id of before.chips.keys()) if (!first.chips.has(id)) expect(first.leaving.has(id), `${where} ${id} leaves`).toBe(true);
    }
    // The showcase day's hours differ: the cross is seen.
    expect(crossed).toBeGreaterThan(20);
    // And a label changes its side on it (the lead's find, D673 row c, was Los Angeles on a live page): Chicago, iPad, Cloud, the second step.
    expect(turned).toContain('ipad cloud 1 to 2 chicago-il');
  });

  it('half way through the quarter beat the two stand at a half each; from a quarter beat on the chips are the step\'s own', () => {
    for (const size of SIZES) for (const layer of LAYERS) {
      const here = values.get(`${layer} 1`)!;
      const rest = drawn(props(here, FRAMES[size], layer, 1));
      const half = drawn(props(here, FRAMES[size], layer, 1, 0, CHIP_CROSS_BEATS / 2));
      for (const markup of half.chips.values()) {
        if (crossOf(markup) !== null) expect(crossOf(markup)).toBe(0.5);
        if (fadeOf(markup) !== null) expect(fadeOf(markup)).toBe(0.5);
        // A label that changed its side has not come yet at the half; the one left is just gone.
        if (labelFadeOf(markup) !== null) expect(labelFadeOf(markup)).toBe(0);
      }
      for (const beat of [CHIP_CROSS_BEATS, 0.5, 1]) {
        const after = drawn(props(here, FRAMES[size], layer, 1, 0, beat));
        expect([...after.chips.entries()], `${size} ${layer} beat ${beat}`).toEqual([...rest.chips.entries()]);
        expect(after.leaving.size, `${size} ${layer} beat ${beat}`).toBe(0);
      }
    }
  });

  it('the values of one address say what another step reads, and say nothing before the numbers have landed', () => {
    for (const layer of LAYERS) {
      const [zero, one] = [values.get(`${layer} 0`)!, values.get(`${layer} 1`)!];
      const back = one.step?.(0);
      expect(back, layer).toBeDefined();
      for (const id of zero.ids('city')) for (const field of ['name', 'temp', 'wind', 'gust', 'cloud', 'sky', 'condition'] as const) {
        expect(back!.get(`city[${id}].${field}` as never), `${layer} ${id} ${field}`).toEqual(zero.get(`city[${id}].${field}` as never));
      }
      expect(back!.ids('city'), layer).toEqual(zero.ids('city'));
      expect(valuesBefore(one).step?.(0), layer).toBeUndefined();
    }
  });

  it('a move that is no step of the time bar alone crosses nothing', () => {
    const here = values.get('wind 1')!;
    const given = props(here, FRAMES.iphone, 'wind', 1, 0, 0);
    (given.move as unknown as { from: { layer: string } }).from.layer = 'rain';
    const other = drawn(given);
    expect([...other.chips.entries()]).toEqual([...drawn(props(here, FRAMES.iphone, 'wind', 1)).chips.entries()]);
  });
});
