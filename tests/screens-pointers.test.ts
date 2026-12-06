// The Map's storm pointers (kit/spec/SCREENS.md, section 4, R25): a warned storm the view does not hold has a
// pointer at the edge of the map nearest to it, a violet dot and the city's name, three at most; pressed, it
// moves the map to the storm. No picture shows one (section 12, row 21): the tests here are its proof.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { mapCityPoints } from '../src/scenes/map/chips';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { chipRoom } from '../src/ui/screens/group3/chipRoom';
import { boxGap, CHIP_CLEAR, CHIP_LABEL, type Box } from '../src/ui/screens/group3/chips';
import { placePointers, POINTER_CAP, POINTER_FADE, pointerWidth, type PointersInput } from '../src/ui/screens/group3/pointers';
import map from '../src/ui/screens/map';
import { diskSet, SHOWCASE } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
const PHONE_INSETS = { top: 54, right: 0, bottom: 22, left: 0 };
const LAYERS = ['rain', 'temperature', 'wind', 'cloud'] as const;

let day: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
});

function props(layout: keyof typeof FRAMES, values: Values, address: Record<string, unknown> = {}, set: unknown[] = [], state: Partial<ScreenProps['state']> = {}): ScreenProps {
  const never = () => undefined;
  const [W, H] = FRAMES[layout];
  return {
    frame: frameLayout(W, H, layout === 'iphone' ? PHONE_INSETS : undefined),
    address: { route: 'map', place: 'denver-co', layer: 'rain', view: null, step: 0, ...address },
    nav: { go: never, set: (change: unknown) => set.push(change), back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false, ...state },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}

const pointers = (parts: readonly ScreenPart[]): ScreenPart[] => parts.filter((part) => part.name.startsWith('own:storm-pointer:'));
const html = (part: ScreenPart): string => renderToStaticMarkup(part.content as ReactElement);
const within: Box = { x: 20, y: 54, width: 353, height: 776 };
const input = (more: Partial<PointersInput> = {}): PointersInput => ({ layout: 'iphone', scale: 1, frame: { width: 393, height: 852 }, storms: [], keepOut: [], within, ...more });

describe('The placing of the storm pointers (R25)', () => {
  it('a storm on the frame has no pointer; one beyond an edge has it at that edge, level with the storm', () => {
    expect(placePointers(input({ storms: [{ id: 'a', x: 200, y: 400, name: 'Atlanta' }] }))).toEqual([]);
    const height = CHIP_LABEL.iphone.height;
    const width = pointerWidth('iphone', 'Atlanta');
    const [right] = placePointers(input({ storms: [{ id: 'a', x: 700, y: 400, name: 'Atlanta' }] }));
    expect(right).toMatchObject({ id: 'a', name: 'Atlanta', edge: 'right', strength: 1 });
    expect(right!.box.x + right!.box.width).toBeCloseTo(373, 6);
    expect(right!.box.y + height / 2).toBeCloseTo(400, 6);
    expect(right!.box.width).toBeCloseTo(width, 6);
    const [left] = placePointers(input({ storms: [{ id: 'a', x: -300, y: 400, name: 'Seattle' }] }));
    expect(left).toMatchObject({ edge: 'left' });
    expect(left!.box.x).toBe(20);
    const [top] = placePointers(input({ storms: [{ id: 'a', x: 200, y: -90, name: 'Boise' }] }));
    expect(top).toMatchObject({ edge: 'top' });
    expect(top!.box.y).toBe(54);
    expect(top!.box.x + top!.box.width / 2).toBeCloseTo(200, 6);
    const [bottom] = placePointers(input({ storms: [{ id: 'a', x: 200, y: 1200, name: 'El Paso' }] }));
    expect(bottom).toMatchObject({ edge: 'bottom' });
    expect(bottom!.box.y + height).toBeCloseTo(830, 6);
  });

  it('beyond two edges it takes the edge it lies farthest beyond, and is held to the edge\'s own length', () => {
    const [far] = placePointers(input({ storms: [{ id: 'a', x: 900, y: 1000, name: 'Miami' }] }));
    expect(far).toMatchObject({ edge: 'right' });
    expect(far!.box.y + far!.box.height).toBeCloseTo(830, 6);
    const [down] = placePointers(input({ storms: [{ id: 'a', x: 420, y: 1400, name: 'Miami' }] }));
    expect(down).toMatchObject({ edge: 'bottom' });
    expect(down!.box.x + down!.box.width).toBeCloseTo(373, 6);
  });

  it('keeps 8 px from a block, a chip and a pointer already placed: it is tried along its edge, nearest first', () => {
    const block: Box = { x: 300, y: 380, width: 73, height: 40 };
    const [moved] = placePointers(input({ storms: [{ id: 'a', x: 700, y: 400, name: 'Atlanta' }], keepOut: [block] }));
    expect(boxGap(moved!.box, block)).toBeGreaterThanOrEqual(CHIP_CLEAR);
    expect(boxGap(moved!.box, block)).toBeLessThan(CHIP_CLEAR + 4.001);
    const two = placePointers(input({ storms: [{ id: 'a', x: 700, y: 400, name: 'Atlanta' }, { id: 'b', x: 800, y: 402, name: 'Miami' }] }));
    expect(two.map((pointer) => pointer.id)).toEqual(['a', 'b']);
    expect(boxGap(two[0]!.box, two[1]!.box)).toBeGreaterThanOrEqual(CHIP_CLEAR);
  });

  it('at most three, in the order given; with no room on its edge a pointer is left out', () => {
    const storms = ['a', 'b', 'c', 'd'].map((id, n) => ({ id, x: 700, y: 200 + 100 * n, name: 'Atlanta' }));
    expect(placePointers(input({ storms })).map((pointer) => pointer.id)).toEqual(['a', 'b', 'c']);
    expect(POINTER_CAP).toBe(3);
    const wall: Box = { x: 300, y: 0, width: 93, height: 852 };
    expect(placePointers(input({ storms: storms.slice(0, 1), keepOut: [wall] }))).toEqual([]);
  });

  it('is fainter as the storm nears the frame, and is gone as it comes in: no frame loses it whole', () => {
    const at = (x: number): number | undefined => placePointers(input({ storms: [{ id: 'a', x, y: 400, name: 'Atlanta' }] }))[0]?.strength;
    expect(at(393 + POINTER_FADE)).toBe(1);
    expect(at(393 + POINTER_FADE / 2)).toBeCloseTo(0.5, 6);
    expect(at(393 + POINTER_FADE / 100)).toBeCloseTo(0.01, 6);
    expect(at(393)).toBeUndefined();
  });

  it('is the same again from the same input', () => {
    const one = input({ storms: [{ id: 'a', x: 700, y: 400, name: 'Atlanta' }, { id: 'b', x: -40, y: 90, name: 'Seattle' }], keepOut: [{ x: 300, y: 380, width: 73, height: 40 }] });
    expect(placePointers(one)).toEqual(placePointers(one));
  });
});

describe('The storm pointer on the Map', () => {
  it.each(LAYERS)('iPhone, %s: Atlanta\'s storm lies outside the opening view and its pointer stands at the right margin, clear of the blocks and the chips', (layer) => {
    const frame = frameLayout(393, 852, PHONE_INSETS);
    const parts = map.parts(props('iphone', day, { layer }));
    const found = pointers(parts);
    expect(found.map((part) => part.name)).toEqual(['own:storm-pointer:atlanta-ga']);
    const [pointer] = found;
    expect(pointer!.group).toBe('chips');
    expect(pointer!.spoken).toBe('Severe thunderstorm warning near Atlanta. Moves the map there.');
    expect(pointer!.at).toMatchObject({ x: 393 - frame.margin, space: 'frame', hang: ['right', 'top'] });
    const markup = html(pointer!);
    expect(markup).toMatch(/data-storm-pointer="atlanta-ga" data-storm-pointer-edge="right"/);
    expect(markup).toMatch(/background:#e3d9ff[^"]*" data-storm-pointer-dot=""/);
    expect(markup).toMatch(/data-storm-pointer-name="">Atlanta<\/span>/);
    expect(markup).not.toContain('data-storm-pointer-strength');
    // Clear of the blocks.
    const scale = Math.max(1, frame.s);
    const box: Box = { x: pointer!.at.x - pointerWidth('iphone', 'Atlanta') * scale, y: pointer!.at.y, width: pointerWidth('iphone', 'Atlanta') * scale, height: CHIP_LABEL.iphone.height * scale };
    const room = chipRoom(frame, { title: 'Mountain West', date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM', headline: day.get('map.headline')?.text, line: day.get('map.line')?.text });
    for (const block of room.keepOut) expect(boxGap(box, block)).toBeGreaterThanOrEqual(CHIP_CLEAR * scale - 1e-6);
    expect(box.y).toBeGreaterThanOrEqual(room.within.y);
    expect(box.y + box.height).toBeLessThanOrEqual(room.within.y + room.within.height);
  });

  it.each(['desktop', 'ipad'] as const)('%s: the opening view holds the storm, so no pointer stands', (layout) => {
    for (const layer of LAYERS) expect(pointers(map.parts(props(layout, day, { layer }))), layer).toEqual([]);
  });

  it('pressed, it moves the map to the storm: the view\'s middle is the storm\'s point and its width is kept', () => {
    // The storm's point is the values' own (`storm.lat`, `storm.lon`), to a hundredth of a degree: read from the day, never typed here,
    // so the test follows the day's storm and not a table's.
    const hundredth = (n: number): number => Math.floor(n * 100 + 0.5) / 100;
    const at = [day.get('storm.lat')?.raw, day.get('storm.lon')?.raw].map((n) => hundredth(Number(n))).join(',');
    expect(at).toMatch(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/);
    // 23.41: the stage's opening width on iPhone, measured (`REST_VIEW_WIDTH_DEG.iphone`; the lead's yes of Dec 6, 2026, 1:59 PM MT, fault 129 c). It was 26.
    const set: unknown[] = [];
    const [pointer] = pointers(map.parts(props('iphone', day, {}, set)));
    pointer!.press!();
    expect(set).toEqual([{ view: `${at},23.41` }]);
    // In that view the storm stands at the frame's middle, on the frame, and the pointer is gone.
    const format = { layout: 'iphone' as const, width: 393, height: 852 };
    const storm = mapCityPoints({ config: loadConfig(), format, address: { view: `${at},23.41` }, values: day }).find((point) => point.id === 'atlanta-ga')!;
    expect(storm.inFrame).toBe(true);
    expect(storm.x).toBeCloseTo(393 / 2, 0);
    const there = map.parts(props('iphone', day, { view: `${at},23.41` }));
    expect(pointers(there)).toEqual([]);
    expect(there.some((part) => part.name === 'chip:atlanta-ga')).toBe(true);
    // From a narrower view the width written is that view's own.
    const narrow: unknown[] = [];
    pointers(map.parts(props('iphone', day, { view: '39.74,-104.99,12' }, narrow)))[0]!.press!();
    expect(narrow).toEqual([{ view: `${at},12` }]);
  });

  it('stands at NOW only, and not on a bared screen or with no warned storm', () => {
    expect(pointers(map.parts(props('iphone', day, { step: 3 })))).toEqual([]);
    expect(pointers(map.parts(props('iphone', day, {}, [], { name: 'first-open', words: ['Reading the sky'], slot: 'headline', bare: true })))).toEqual([]);
    const calm = { ...day, get: (name: string) => day.get(name as never), count: (of: never) => day.count(of), ids: (of: string) => (of === 'storm' ? [] : day.ids(of as never)) } as unknown as Values;
    expect(pointers(map.parts(props('iphone', calm)))).toEqual([]);
  });
});
