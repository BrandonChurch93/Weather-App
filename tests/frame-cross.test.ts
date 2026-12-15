// The numbers' cross of a move, the frame's half (src/ui/frame/cross.ts; kit/spec/MOTION.md 9, Place to place:
// "Beat 2: the new one gathers from the other side; the numbers cross-fade"). While the move's `numbers` traveller
// is on its way the frame draws both places' screens and hands the canvas both places' icons, so that two sets of
// words can cross; before and after it one side stands alone. How much of each side is there is the screens' word.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { crossOther, numbersCrossing, OTHER_ID } from '../src/ui/frame/cross';
import { faceOf, screenPropsOf, type IconsOf } from '../src/ui/frame/face';
import { Frame } from '../src/ui/frame/Frame';
import { frameLayout } from '../src/ui/layout/layout';
import type { Navigation, Values } from '../src/ui/screens/contract';
import { partShown } from '../src/ui/screens/shared/move';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const BEAT = 0.25; // of a bar
const [A, B] = ['#/?place=denver-co', '#/?place=nampa-id'];
const on = (hash: string) => parseAddress(hash, config);
const at = (hash: string) => ({ address: on(hash), layout: 'desktop' as const });
/** The move between two addresses, started on bar 8, at this many beats in. */
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null => moveNow(moverOfMove(at(from), at(to), 8, { reducedMotion }), 8 + beats * BEAT);

const valuesWith = (temp: string, icon: string): Values =>
  ({
    get: (name: string) => (name === 'now.temp' ? { text: temp, spoken: temp } : name === 'now.condition' ? { text: 'Clear', spoken: 'Clear' } : name === 'hour[0].icon' ? { text: icon, spoken: icon, raw: icon } : undefined),
    count: (of: string) => (of === 'place' ? 2 : 0),
    ids: (of: string) => (of === 'place' ? ['denver-co', 'nampa-id'] : []),
    of: () => undefined,
    updated: () => ({ text: '6:12 PM', spoken: '6:12 PM' }),
    mode: 'showcase',
    state: null,
    instantMs: 1,
  }) as unknown as Values;
const [TEMP_A, TEMP_B] = ['73°', '41°'];
const [valuesA, valuesB] = [valuesWith(TEMP_A, 'I01'), valuesWith(TEMP_B, 'I16')];

describe('where the numbers cross', () => {
  it('place to place on one screen: nothing in beat 1, the way gone through beat 2, nothing from beat 3', () => {
    expect(numbersCrossing(moveAt(A, B, 0.5))).toBe(0);
    expect(numbersCrossing(moveAt(A, B, 1.5))).toBeCloseTo(0.5, 6);
    expect(numbersCrossing(moveAt(A, B, 1.75))).toBeCloseTo(0.75, 6);
    expect(numbersCrossing(moveAt(A, B, 2.5))).toBe(1);
    expect(crossOther(moveAt(A, B, 0.5), on(A))).toBeNull();
    expect(crossOther(moveAt(A, B, 2.5), on(B))).toBeNull();
  });
  it('through beat 2 the other side is the address arrived at for the one left, and the one left for the one arrived at', () => {
    expect(crossOther(moveAt(A, B, 1.5), on(A))?.place).toBe('nampa-id');
    expect(crossOther(moveAt(A, B, 1.5), on(B))?.place).toBe('denver-co');
    expect(crossOther(moveAt(A, B, 1.5), on('#/?place=boise-id'))).toBeNull();
  });
  it('no move, a move over, a move between two screens and the reduced fade cross none', () => {
    expect(numbersCrossing(null)).toBeNull();
    expect(numbersCrossing(moveAt(A, B, 4))).toBeNull();
    expect(numbersCrossing(moveAt('#/', '#/tonight', 1.5))).toBeNull();
    expect(numbersCrossing(moveAt('#/places', '#/?place=nampa-id', 1.5))).toBeNull();
    expect(numbersCrossing(moveAt(A, B, 0.5, true))).toBeNull();
  });
  it('kind to kind crosses on the vapour\'s beat, and the other side is drawn only where the screens fade a side', () => {
    const [rain, snow] = ['#/?kind=rain', '#/?kind=snow'];
    const moving = moveAt(rain, snow, 1.5);
    expect(numbersCrossing(moveAt(rain, snow, 0.5))).toBe(0);
    expect(numbersCrossing(moving)).toBeCloseTo(0.5, 6);
    expect(numbersCrossing(moveAt(rain, snow, 2.5))).toBe(1);
    // Two sets of words never stand whole on one another: while the screens give both sides whole, one side is drawn.
    const faded = partShown(moving, on(rain)) < 1 || partShown(moving, on(snow)) < 1;
    expect(crossOther(moving, on(rain))?.kind ?? null).toBe(faded ? 'snow' : null);
    expect(crossOther(moving, on(snow))?.kind ?? null).toBe(faded ? 'rain' : null);
  });
});

describe('the frame drawn in the cross', () => {
  const host: StoreHost = { href: () => `http://host.test/${A}`, push: () => undefined, replace: () => undefined, listen: () => () => undefined };
  const drawn = (beats: number, W = 1408, H = 792): string => {
    const moving = moveAt(A, B, beats);
    const stands = moving && moving.state.share >= 0.5 ? B : A;
    const other = crossOther(moving, on(stands));
    return renderToStaticMarkup(
      createElement(Frame, {
        W, H, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values: stands === A ? valuesA : valuesB, worldMinutes: 600, motionBars: 8 + beats * BEAT, reducedMotion: false,
        moving, shown: on(stands), ...(other ? { other: { address: other, values: other.place === 'nampa-id' ? valuesB : valuesA } } : {}),
      }),
    );
  };

  it('in the middle of beat 2 both places\' numbers are on the page, the other side under and out of reach', () => {
    const page = drawn(1.5);
    expect(page).toContain(TEMP_A);
    expect(page).toContain(TEMP_B);
    expect(page).toContain('data-move-other="nampa-id"');
    // The other side lies before the side the frame stands on, so it is drawn under it.
    expect(page.indexOf('data-move-other')).toBeLessThan(page.lastIndexOf(TEMP_A));
    expect(page.indexOf(TEMP_B)).toBeLessThan(page.lastIndexOf(TEMP_A));
  });
  it('in beat 1 the place left stands alone, and from beat 3 the place arrived at', () => {
    const first = drawn(0.5), third = drawn(2.5);
    expect(first).toContain(TEMP_A);
    expect(first).not.toContain(TEMP_B);
    expect(first).not.toContain('data-move-other');
    expect(third).toContain(TEMP_B);
    expect(third).not.toContain(TEMP_A);
    expect(third).not.toContain('data-move-other');
  });
  // LAB (D1962 (6), Dec 14, 2026): Glance drew one side only, so the place arrived at stood whole in one frame at the move's half.
  it('Glance (400x300) draws both places in beat 2 as well, and one alone before and after', () => {
    expect(frameLayout(400, 300, { top: 0, right: 0, bottom: 0, left: 0 }).layout).toBe('glance');
    const page = drawn(1.5, 400, 300);
    expect(page).toContain(TEMP_A);
    expect(page).toContain(TEMP_B);
    expect(page).toContain('data-move-other="nampa-id"');
    expect(page.indexOf(TEMP_B)).toBeLessThan(page.lastIndexOf(TEMP_A));
    const first = drawn(0.5, 400, 300), third = drawn(2.5, 400, 300);
    expect(first).toContain(TEMP_A);
    expect(first).not.toContain(TEMP_B);
    expect(third).toContain(TEMP_B);
    expect(third).not.toContain(TEMP_A);
  });
});

describe('the canvas in the cross', () => {
  const frame = frameLayout(1408, 792);
  const propsOf = (hash: string, values: Values, moving: MoveNow | null) =>
    screenPropsOf({ frame, address: on(hash), nav: {} as Navigation, values, motionBars: 0, worldMinutes: 600, reducedMotion: false, moving, opening: null, hours: null, timeBar: null, touch: null, scroll: null });
  // One hour's icon, as a screen gives it: the code of its values, the share of its side.
  const iconsOf: IconsOf = (props) => [{ id: 'hour:0:icon', rect: { x: 100, y: 100, width: 24, height: 24 }, code: String(props.values.get('hour[0].icon')?.raw), state: 'rest', phase: partShown(props.move ?? null, props.address) }];
  const hourIcons = (beats: number) => {
    const moving = moveAt(A, B, beats);
    const other = crossOther(moving, on(A));
    return faceOf(propsOf(A, valuesA, moving), null, null, iconsOf, null, other ? propsOf(B, valuesB, moving) : null).icons.filter((icon) => icon.id.endsWith('hour:0:icon'));
  };

  it('in the middle of beat 2 both places\' icons are handed, each with its own side\'s share, the other\'s id starting `other:`', () => {
    const moving = moveAt(A, B, 1.5);
    const icons = hourIcons(1.5);
    expect(icons.map((icon) => [icon.id, icon.code])).toEqual([[`${OTHER_ID}hour:0:icon`, 'I16'], ['hour:0:icon', 'I01']]);
    expect(icons[1]!.phase).toBe(partShown(moving, on(A)));
    expect(icons[0]!.phase).toBe(partShown(moving, on(B)));
  });
  it('outside the cross one place\'s icon alone', () => {
    expect(hourIcons(0.5).map((icon) => icon.id)).toEqual(['hour:0:icon']);
    expect(hourIcons(2.5).map((icon) => icon.id)).toEqual(['hour:0:icon']);
  });

  // The screens' half (src/ui/screens/shared/move.tsx, lines 78 to 84; the screens' builder): with both sides drawn
  // the side arrived at can come up through beat 2 as the side left goes, so the two shares sum to 1 there.
  it.todo('through beat 2 the two sides\' shares sum to 1 (the screens\' half)');
});
