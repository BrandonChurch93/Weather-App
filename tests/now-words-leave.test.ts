// The words of Now's hours and of its week row in a move between Now and any screen but This Week: the row's plates
// come to the eye and the ring travels to the instrument's place from the move's first frame, so these words go
// before a plate or an icon stands on them, and come back as late (the lead's ruling of Dec 9, 2026: no icon over
// type that is still seen).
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
import { footHoursShown, NOW_WORDS_BEATS, nowWordsShown, partShown } from '../src/ui/screens/shared/move';
import { diskSet, SHOWCASE } from './dataSet';

const BEAT = 0.25; // of a bar
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const on = (hash: string) => parseAddress(hash, CONFIG);
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null =>
  moveNow(moverOfMove({ address: on(from), layout: 'ipad' as const }, { address: on(to), layout: 'ipad' as const }, 8, { reducedMotion }), 8 + beats * BEAT);
const near = (x: number | null, y: number) => expect(Math.abs((x ?? NaN) - y)).toBeLessThan(1e-6);
const never = () => undefined;
function partsOfNow(values: Values, W: number, H: number, layout: LayoutName, move: MoveNow | null): ScreenPart[] {
  const props = {
    frame: frameLayout(W, H, undefined, null, layout),
    address: { ...on('#/'), place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '', savePlace: never },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    move,
  } as unknown as ScreenProps;
  return (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props);
}
const markup = (part: ScreenPart): string => renderToStaticMarkup(createElement(Fragment, null, part.content));
const shownOf = (part: ScreenPart): number => {
  const box = /data-shown="([\d.]+)"/.exec(markup(part));
  return box ? Number(box[1]) : 1;
};
const OTHERS = ['#/tonight', '#/wind', '#/humidity', '#/pressure', '#/sun', '#/moon', '#/map', '#/places'];

describe("the words of Now's hours and week row in a move between Now and another screen", () => {
  let day: Values;
  beforeAll(async () => {
    day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('they are gone at an eighth of a beat, where the plates reach the days on the way to the Map, and the rest of the screen goes over its two beats', () => {
    expect(NOW_WORDS_BEATS).toBeLessThanOrEqual(0.125);
    for (const to of OTHERS) {
      expect(nowWordsShown(moveAt('#/', to, 0), on('#/')), to).toBe(1);
      near(nowWordsShown(moveAt('#/', to, 0.0625), on('#/')), 1 / 2);
      expect(nowWordsShown(moveAt('#/', to, 0.125), on('#/')), to).toBe(0);
      expect(nowWordsShown(moveAt('#/', to, 1), on('#/')), to).toBe(0);
      // A day's words and the word NOW wear it; the hero and a reading keep the screen's own share.
      for (const beats of [0.0625, 0.125, 0.375, 1]) {
        near(partShown(moveAt('#/', to, beats), on('#/'), 'day:3'), nowWordsShown(moveAt('#/', to, beats), on('#/')) ?? NaN);
        near(partShown(moveAt('#/', to, beats), on('#/'), 'own:now-mark'), nowWordsShown(moveAt('#/', to, beats), on('#/')) ?? NaN);
      }
      near(partShown(moveAt('#/', to, 1), on('#/'), 'hero'), 0.5);
      near(partShown(moveAt('#/', to, 1), on('#/'), 'reading:wind'), 0.5);
    }
  });

  it('on the way back they come over the last eighth of a beat, after the plates from the Map have left the days', () => {
    for (const from of OTHERS) {
      expect(nowWordsShown(moveAt(from, '#/', 3.5), on('#/')), from).toBe(0);
      // Beat 3.75: from the Map the plates still stand on the days' names (iPad and iPhone); at 3.875 they are clear.
      expect(nowWordsShown(moveAt(from, '#/', 3.75), on('#/')), from).toBe(0);
      expect(nowWordsShown(moveAt(from, '#/', 3.875), on('#/')), from).toBe(0);
      near(nowWordsShown(moveAt(from, '#/', 3.9375), on('#/')), 1 / 2);
      expect(nowWordsShown(moveAt(from, '#/', 4), on('#/')) ?? 1, from).toBe(1);
      near(partShown(moveAt(from, '#/', 3.9375), on('#/'), 'day:0'), 1 / 2);
      near(partShown(moveAt(from, '#/', 3.9375), on('#/'), 'own:now-mark'), 1 / 2);
    }
  });

  it('This Week keeps its own rule, a list or a sheet over Now takes no word away, and reduced motion keeps its one fade', () => {
    // Now and This Week: the foot's hours and the days by `footHoursShown`, the other hours with the screen.
    for (const beats of [0.25, 0.5, 1]) {
      expect(nowWordsShown(moveAt('#/', '#/week', beats), on('#/'))).toBeNull();
      expect(nowWordsShown(moveAt('#/week', '#/', beats), on('#/'))).toBeNull();
      near(partShown(moveAt('#/', '#/week', beats), on('#/'), 'day:2'), footHoursShown(moveAt('#/', '#/week', beats), on('#/')) ?? NaN);
    }
    // The other screen's side, a move that does not touch Now, a change of kind and no move.
    expect(nowWordsShown(moveAt('#/', '#/wind', 0.25), on('#/wind'))).toBeNull();
    expect(nowWordsShown(moveAt('#/wind', '#/humidity', 0.25), on('#/wind'))).toBeNull();
    expect(nowWordsShown(moveAt('#/', '#/?kind=rain', 0.25), on('#/'))).toBeNull();
    expect(nowWordsShown(null, on('#/'))).toBeNull();
    // A list or a sheet that stands over Now (Search): nothing of the scene moves, the screen's share is 1 and every word of Now stays whole.
    for (const beats of [0.25, 1, 2, 3.75]) {
      for (const move of [moveAt('#/', '#/search', beats), moveAt('#/search', '#/', beats)]) {
        expect(partShown(move, on('#/')), `search ${beats}`).toBe(1);
        expect(nowWordsShown(move, on('#/')) ?? 1, `search ${beats}`).toBe(1);
        expect(partShown(move, on('#/'), 'day:2'), `search ${beats}`).toBe(1);
      }
    }
    // Reduced motion: the one fade for every part.
    expect(nowWordsShown(moveAt('#/', '#/wind', 0.25, true), on('#/'))).toBeNull();
    near(partShown(moveAt('#/', '#/wind', 0.25, true), on('#/'), 'day:2'), partShown(moveAt('#/', '#/wind', 0.25, true), on('#/')));
  });

  it('on the three sizes the seven days and every hour of Now wear it, and nothing else does', () => {
    const move = moveAt('#/', '#/wind', 0.0625);
    const screen = partShown(move, on('#/'));
    near(screen, 0.96875);
    for (const [W, H, layout] of [[1194, 834, 'ipad'], [393, 852, 'iphone'], [1408, 792, 'desktop']] as const) {
      const parts = partsOfNow(day, W, H, layout, move);
      const days = parts.filter((p) => /^day:\d+$/.test(p.name));
      expect(days.length, layout).toBe(7);
      for (const p of days) expect(shownOf(p), `${layout} ${p.name}`).toBeCloseTo(1 / 2, 2);
      expect(shownOf(parts.find((p) => p.name === 'hero')!), layout).toBeCloseTo(0.96875, 2);
      const hours = parts.filter((p) => /^hour:\d+$/.test(p.name));
      if (layout === 'desktop') {
        // Desktop's hours are a list beside the scene: nothing travels over it, its rows go with the screen.
        for (const p of hours) expect(markup(p), p.name).not.toMatch(/data-foot/);
        continue;
      }
      expect(hours.length, layout).toBeGreaterThanOrEqual(6);
      // The ring's hours: the part's box wears the screen's share, the words inside it what is left of theirs over it.
      for (const p of hours) {
        const inner = /data-foot="([\d.]+)"/.exec(markup(p));
        expect(inner, `${layout} ${p.name}`).not.toBeNull();
        expect(shownOf(p) * Number(inner![1]), `${layout} ${p.name}`).toBeCloseTo(1 / 2, 2);
      }
    }
  });
});
