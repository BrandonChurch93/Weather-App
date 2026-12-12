// The words of Now's week row in a move between Now and This Week (fault 364): the week's pillars rise out of the
// row's own plates, so a day's name, high and low go with the ring's lowest hours, before a dome stands behind them,
// and come back as late.
import { readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { frameLayout, type LayoutName } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { FOOT_DAY_PARTS, FOOT_HOURS_BEATS, footHoursShown, partShown } from '../src/ui/screens/shared/move';
import { diskSet, SHOWCASE } from './dataSet';

const BEAT = 0.25; // of a bar
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const on = (hash: string) => parseAddress(hash, CONFIG);
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null =>
  moveNow(moverOfMove({ address: on(from), layout: 'ipad' as const }, { address: on(to), layout: 'ipad' as const }, 8, { reducedMotion }), 8 + beats * BEAT);
const near = (x: number | null, y: number) => expect(Math.abs((x ?? NaN) - y)).toBeLessThan(1e-6);
const never = () => undefined;
function partsOf(route: 'now' | 'week', values: Values, W: number, H: number, layout: LayoutName, move: MoveNow | null): ScreenPart[] {
  const props = {
    frame: frameLayout(W, H, undefined, null, layout),
    address: { ...on(route === 'now' ? '#/' : '#/week'), place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '', savePlace: never },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    move,
  } as unknown as ScreenProps;
  return (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props);
}
const shownOf = (part: ScreenPart): number => {
  const box = /data-shown="([\d.]+)"/.exec(renderToStaticMarkup(createElement(Fragment, null, part.content)));
  return box ? Number(box[1]) : 1;
};

describe("the words of Now's week row in a move between Now and This Week (fault 364)", () => {
  let day: Values;
  beforeAll(async () => {
    day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it("a day's words go as the ring's lowest hours do: gone at three quarters of a beat, where the screen's other type is half seen at beat 1", () => {
    expect(FOOT_HOURS_BEATS).toBeLessThanOrEqual(1);
    for (const beats of [0, 0.25, 0.5, 0.75, 1, 1.5]) {
      const move = moveAt('#/', '#/week', beats);
      for (const d of [0, 3, 6]) near(partShown(move, on('#/'), `day:${d}`), footHoursShown(move, on('#/')) ?? NaN);
    }
    near(partShown(moveAt('#/', '#/week', 0.25), on('#/'), 'day:2'), 2 / 3);
    expect(partShown(moveAt('#/', '#/week', 0.75), on('#/'), 'day:2')).toBe(0);
    expect(partShown(moveAt('#/', '#/week', 1), on('#/'), 'day:2')).toBe(0);
    near(partShown(moveAt('#/', '#/week', 1), on('#/'), 'reading:wind'), 0.5);
    near(partShown(moveAt('#/', '#/week', 1), on('#/'), 'hero'), 0.5);
  });

  it('on the way back they come over the last three quarters of a beat', () => {
    expect(partShown(moveAt('#/week', '#/', 3.25), on('#/'), 'day:4')).toBe(0);
    near(partShown(moveAt('#/week', '#/', 3.5), on('#/'), 'day:4'), 1 / 3);
    near(partShown(moveAt('#/week', '#/', 3.75), on('#/'), 'day:4'), 2 / 3);
    expect(partShown(moveAt('#/week', '#/', 4), on('#/'), 'day:4')).toBe(1);
  });

  it("This Week's own day words, every other move and reduced motion keep the rule they had", () => {
    expect(FOOT_DAY_PARTS.test('day:0')).toBe(true);
    for (const name of ['days', 'day', 'day:x', 'hour:3', 'reading:wind', 'place']) expect(FOOT_DAY_PARTS.test(name), name).toBe(false);
    // The side arrived at: This Week's days come with the screen over beats 3 and 4.
    for (const beats of [0.5, 1, 2.5, 3, 3.5]) near(partShown(moveAt('#/', '#/week', beats), on('#/week'), 'day:2'), partShown(moveAt('#/', '#/week', beats), on('#/week')));
    // Another screen left for: the row's words go sooner still, before the row's own plates come over them (tests/now-words-leave.test.ts).
    for (const to of ['#/tonight', '#/wind', '#/map', '#/places']) expect(partShown(moveAt('#/', to, 0.5), on('#/'), 'day:2'), to).toBe(0);
    // A change of kind on Now: the dip, as before.
    near(partShown(moveAt('#/', '#/?kind=rain', 1), on('#/'), 'day:2'), partShown(moveAt('#/', '#/?kind=rain', 1), on('#/'), 'day:5'));
    // Reduced motion: the one fade for every part.
    near(partShown(moveAt('#/', '#/week', 0.25, true), on('#/'), 'day:2'), partShown(moveAt('#/', '#/week', 0.25, true), on('#/')));
  });

  it('on the three sizes all seven days of Now wear it and nothing else of the row does', () => {
    const move = moveAt('#/', '#/week', 0.5);
    for (const [W, H, layout] of [[1194, 834, 'ipad'], [393, 852, 'iphone'], [1408, 792, 'desktop']] as const) {
      const parts = partsOf('now', day, W, H, layout, move);
      const days = parts.filter((p) => FOOT_DAY_PARTS.test(p.name));
      expect(days.length, layout).toBe(7);
      for (const p of days) expect(shownOf(p), `${layout} ${p.name}`).toBeCloseTo(1 / 3, 2);
      const hero = parts.find((p) => p.name === 'hero')!;
      expect(shownOf(hero), layout).toBeCloseTo(0.75, 2);
    }
  });
});
