// `props.move` (kit/spec/MOTION.md 9): how much of a screen's part is there at an instant of a move, read off the
// runtime's own moves (src/motion/mover.ts), with no clock.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseAddress } from '../src/app/address';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps } from '../src/ui/screens/contract';
import { arrivalOf, inMove, moved, partShown } from '../src/ui/screens/shared/move';

const BEAT = 0.25; // of a bar
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const at = (hash: string) => ({ address: parseAddress(hash, CONFIG), layout: 'ipad' as const });
/** The move between two addresses, started on bar 8, at this many beats in. */
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null => moveNow(moverOfMove(at(from), at(to), 8, { reducedMotion }), 8 + beats * BEAT);
const near = (x: number, y: number) => expect(Math.abs(x - y)).toBeLessThan(1e-6);

describe('props.move: how much of a part is there', () => {
  it('with no move every part is there', () => {
    expect(partShown(null, 'hero')).toBe(1);
    expect(partShown(undefined, 'hour:3')).toBe(1);
  });

  it('screen to screen: the rest of the new screen comes up as its glass clears, beats 3 and 4', () => {
    for (const [from, to] of [['#/', '#/tonight'], ['#/', '#/week'], ['#/', '#/wind'], ['#/', '#/map'], ['#/places', '#/']]) {
      expect(partShown(moveAt(from, to, 0.5), 'title')).toBe(0);
      expect(partShown(moveAt(from, to, 2.9), 'title')).toBe(0);
      near(partShown(moveAt(from, to, 3.5), 'title'), 0.5);
      near(partShown(moveAt(from, to, 3.9), 'hour:2'), 0.9);
    }
  });

  it('going back, the screen come back to arrives the same way', () => {
    expect(partShown(moveAt('#/tonight', '#/', 1), 'hero')).toBe(0);
    near(partShown(moveAt('#/tonight', '#/', 3.5), 'hero'), 0.5);
    near(partShown(moveAt('#/wind', '#/', 3.25), 'reading:wind'), 0.25);
  });

  it('a move that is over leaves every part whole', () => {
    expect(moveAt('#/', '#/tonight', 4)).toBeNull();
    expect(partShown(moveAt('#/', '#/tonight', 4), 'title')).toBe(1);
  });

  it('place to place: the numbers come up through beat 2 on the screens that are the place\'s', () => {
    const swipe = (beats: number) => moveAt('#/?place=denver-co', '#/?place=nampa-id', beats);
    expect(partShown(swipe(0.5), 'hero')).toBe(0);
    near(partShown(swipe(1.5), 'hero'), 0.5);
    near(partShown(swipe(1.75), 'day:3'), 0.75);
    expect(partShown(swipe(2.5), 'place')).toBe(1);
    // On the Map the chips and the headline stay.
    expect(partShown(moveAt('#/map?place=denver-co', '#/map?place=nampa-id', 0.5), 'chip:denver-co')).toBe(1);
  });

  it('Search and the Warning sheet: the type comes up over the second of 2 beats, and what is under was there all along', () => {
    expect(partShown(moveAt('#/', '#/search', 0.5), 'own:list')).toBe(0);
    near(partShown(moveAt('#/', '#/search', 1.5), 'own:list'), 0.5);
    expect(partShown(moveAt('#/search', '#/', 0.5), 'hero')).toBe(1);
    expect(partShown(moveAt('#/storm', '#/warning', 0.9), 'title')).toBe(0);
    near(partShown(moveAt('#/storm', '#/warning', 1.5), 'title'), 0.5);
    expect(partShown(moveAt('#/warning', '#/storm', 0.5), 'title')).toBe(1);
  });

  it('a change of kind, of hour or of the Map\'s layer hides nothing', () => {
    expect(partShown(moveAt('#/?kind=rain', '#/?kind=snow', 1), 'hero')).toBe(1);
    expect(partShown(moveAt('#/?time=19:42', '#/?time=23:00', 1), 'hero')).toBe(1);
    expect(partShown(moveAt('#/map?layer=rain', '#/map?layer=wind', 1), 'layer-row')).toBe(1);
  });

  it('reduced motion: a 1-beat fade with no order, for a screen and for a place; a kind fades nothing', () => {
    near(partShown(moveAt('#/', '#/tonight', 0.25, true), 'title'), 0.25);
    near(partShown(moveAt('#/', '#/tonight', 0.75, true), 'hour:1'), 0.75);
    near(partShown(moveAt('#/?place=denver-co', '#/?place=nampa-id', 0.5, true), 'hero'), 0.5);
    expect(partShown(moveAt('#/?kind=rain', '#/?kind=snow', 0.5, true), 'hero')).toBe(1);
  });

  it('the groups of Now that arrive in an opening', () => {
    expect(arrivalOf('place')).toBeNull();
    expect(arrivalOf('hero')).toBeNull();
    expect(arrivalOf('reading:wind')).toBe('readings');
    expect(arrivalOf('own:readings')).toBe('readings');
    expect(arrivalOf('hour:4')).toBe('hours');
    expect(arrivalOf('own:ring')).toBe('hours');
    expect(arrivalOf('day:2')).toBe('week');
  });

  it('every part keeps one box, so nothing in it is made again when a move starts or ends', () => {
    const part: ScreenPart = { name: 'title', at: { x: 0, y: 0 }, content: createElement('b', null, 'Tonight') };
    const draw = (move: MoveNow | null) => renderToStaticMarkup(createElement(Fragment, null, inMove({ move } as unknown as ScreenProps, [part])[0]!.content));
    expect(draw(null)).toBe('<div style="display:block;width:100%;height:100%"><b>Tonight</b></div>');
    expect(draw(moveAt('#/', '#/tonight', 3.5))).toBe('<div data-shown="0.5" style="display:block;width:100%;height:100%;opacity:0.5"><b>Tonight</b></div>');
    const pressed = inMove({ move: null } as unknown as ScreenProps, [{ ...part, press: () => undefined, spoken: 'Tonight' }])[0]!;
    expect(renderToStaticMarkup(createElement(Fragment, null, pressed.content))).toMatch(/^<span /);
    const screen = moved({ route: 'tonight', parts: (_: ScreenProps) => [part] });
    expect(screen.parts({ move: null, frame: frameLayout(1194, 834) } as unknown as ScreenProps)).toHaveLength(1);
    expect(screen.route).toBe('tonight');
  });
});
