// The small icons in a change of kind (kit/spec/MOTION.md 9.3, 9.4; Q20): each side's icons go and come by the
// move's share as its numbers do, so no code swaps in one frame. The frame draws both sides while the words cross
// and asks each for its icons with its own address; `screenIcons` gives each its own codes and its own share.
// Beside it: a part that names the control whose look it wears (`ScreenPart.wears`) names a control of its screen.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenProps, Values } from '../src/ui/screens/contract';
import { screenIcons } from '../src/ui/screens/icons';
import { SCREENS } from '../src/ui/screens/registry';
import { partShown } from '../src/ui/screens/shared/move';
import { diskSet, RECORDED, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
const BEAT = 0.25; // of a bar
const never = () => undefined;
const on = (hash: string) => parseAddress(hash, CONFIG);

function propsOf(hash: string, layout: keyof typeof FRAMES, values: Values, move: MoveNow | null = null): ScreenProps {
  const [W, H] = FRAMES[layout];
  return {
    frame: frameLayout(W, H),
    address: { ...on(hash), mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    move,
  } as unknown as ScreenProps;
}

describe('the small icons in a change of kind', () => {
  // Two days stand for the two kinds: their hours carry different codes.
  let one: Values;
  let two: Values;
  beforeAll(async () => {
    one = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
    two = screenValues(setValues(await diskSet(RECORDED), 'recorded'), 'denver-co') as unknown as Values;
  });
  const [RAIN, SNOW] = ['#/?kind=rain', '#/?kind=snow'];
  const moveAt = (beats: number): MoveNow | null => moveNow(moverOfMove({ address: on(RAIN), layout: 'desktop' }, { address: on(SNOW), layout: 'desktop' }, 8, { reducedMotion: false }), 8 + beats * BEAT);

  it('at five shares of the cross the side left goes as the side arrived at comes, the two summing to 1, and each keeps its own codes', () => {
    const rows = [1, 1.25, 1.5, 1.75, 2].map((beats) => {
      const move = moveAt(beats);
      const left = screenIcons(propsOf(RAIN, 'desktop', one, move));
      const come = screenIcons(propsOf(SNOW, 'desktop', two, move));
      expect(left).toHaveLength(10);
      expect(come).toHaveLength(10);
      // One share for every icon of a side.
      expect(new Set(left.map((icon) => icon.phase)).size).toBe(1);
      expect(new Set(come.map((icon) => icon.phase)).size).toBe(1);
      // The codes are each side's own at every share: none swaps.
      expect(left.map((icon) => icon.code)).toEqual(screenIcons(propsOf(RAIN, 'desktop', one)).map((icon) => icon.code));
      expect(come.map((icon) => icon.code)).toEqual(screenIcons(propsOf(SNOW, 'desktop', two)).map((icon) => icon.code));
      expect(left[0]!.phase).toBe(partShown(move, on(RAIN)));
      expect(left[0]!.phase + come[0]!.phase).toBeCloseTo(1, 6);
      return [Math.floor(left[0]!.phase * 100 + 0.5) / 100, Math.floor(come[0]!.phase * 100 + 0.5) / 100];
    });
    expect(rows).toEqual([[1, 0], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0, 1]]);
    // The two days' hours do carry different codes, so a swap would show.
    expect(screenIcons(propsOf(RAIN, 'desktop', one)).slice(0, 6).map((icon) => icon.code)).not.toEqual(screenIcons(propsOf(SNOW, 'desktop', two)).slice(0, 6).map((icon) => icon.code));
  });

  it('before the cross the side left is whole and after it the side arrived at; a reading page\'s glyph follows the same share', () => {
    expect(screenIcons(propsOf(RAIN, 'desktop', one, moveAt(0.5)))[0]!.phase).toBe(1);
    expect(screenIcons(propsOf(SNOW, 'desktop', two, moveAt(0.5)))[0]!.phase).toBe(0);
    expect(screenIcons(propsOf(SNOW, 'desktop', two, moveAt(2.5)))[0]!.phase).toBe(1);
    const move = moveNow(moverOfMove({ address: on('#/wind?kind=rain'), layout: 'desktop' }, { address: on('#/wind?kind=snow'), layout: 'desktop' }, 8, { reducedMotion: false }), 8 + 1.25 * BEAT);
    expect(screenIcons(propsOf('#/wind?kind=rain', 'desktop', one, move))[0]!.phase).toBeCloseTo(0.75, 6);
    expect(screenIcons(propsOf('#/wind?kind=snow', 'desktop', two, move))[0]!.phase).toBeCloseTo(0.25, 6);
  });
});

describe('a part that wears a control\'s look (`ScreenPart.wears`)', () => {
  let values: Values;
  beforeAll(async () => {
    values = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  const partsOf = (hash: string, layout: keyof typeof FRAMES) => (SCREENS as unknown as Record<string, ScreenDefinition>)[on(hash).route]!.parts(propsOf(hash, layout, values));

  it('Desktop Now: every row of the hours list wears the look of the one control that covers the list', () => {
    const parts = partsOf('#/', 'desktop');
    const rows = parts.filter((part) => /^hour:\d+$/.test(part.name));
    expect(rows).toHaveLength(6);
    for (const row of rows) expect(row.wears, row.name).toBe('own:hours');
    expect(parts.find((part) => part.name === 'own:hours')?.press).toBeTypeOf('function');
    // A row is no control itself: the list is one.
    for (const row of rows) expect(row.press, row.name).toBeUndefined();
  });

  it('on every screen and size a look is worn only from a control of the same screen, and no control wears another\'s', () => {
    let worn = 0;
    for (const hash of ['#/', '#/tonight', '#/week', '#/wind', '#/humidity', '#/pressure', '#/sun', '#/moon', '#/map', '#/places', '#/storm', '#/sources']) {
      for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
        const parts = partsOf(hash, layout);
        for (const part of parts) {
          if (part.wears === undefined) continue;
          worn += 1;
          expect(part.press, `${hash} ${layout} ${part.name}`).toBeUndefined();
          expect(parts.find((other) => other.name === part.wears)?.press, `${hash} ${layout} ${part.name}`).toBeTypeOf('function');
        }
      }
    }
    // Today the six rows of Desktop Now alone.
    expect(worn).toBe(6);
  });
});
