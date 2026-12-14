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
import { inMove, moved, partShown } from '../src/ui/screens/shared/move';

const BEAT = 0.25; // of a bar
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const at = (hash: string) => ({ address: parseAddress(hash, CONFIG), layout: 'ipad' as const });
/** The move between two addresses, started on bar 8, at this many beats in. */
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null => moveNow(moverOfMove(at(from), at(to), 8, { reducedMotion }), 8 + beats * BEAT);
const near = (x: number, y: number) => expect(Math.abs(x - y)).toBeLessThan(1e-6);

/** The address a screen is drawn for. */
const on = (hash: string) => parseAddress(hash, CONFIG);

describe('props.move: how much of a part is there', () => {
  it('with no move every part is there', () => {
    expect(partShown(null)).toBe(1);
    expect(partShown(undefined, on('#/'))).toBe(1);
  });

  it('screen to screen (9.3): the type of the screen left goes over beats 1 and 2, the type of the new one comes over beats 3 and 4', () => {
    for (const [from, to] of [['#/', '#/tonight'], ['#/', '#/week'], ['#/', '#/wind'], ['#/', '#/map'], ['#/places', '#/'], ['#/tonight', '#/'], ['#/wind', '#/']]) {
      // The side left: steadily over its two beats, so it is still half there at the end of beat 1 and not gone until the end of beat 2.
      near(partShown(moveAt(from, to, 0.25), on(from)), 0.875);
      near(partShown(moveAt(from, to, 0.5), on(from)), 0.75);
      near(partShown(moveAt(from, to, 1), on(from)), 0.5);
      near(partShown(moveAt(from, to, 1.5), on(from)), 0.25);
      expect(partShown(moveAt(from, to, 2), on(from))).toBe(0);
      // The side arrived at; with no address told, that is the side. Nothing of it before beat 3, half at the end of beat 3.
      expect(partShown(moveAt(from, to, 0.5), on(to))).toBe(0);
      expect(partShown(moveAt(from, to, 2), on(to))).toBe(0);
      near(partShown(moveAt(from, to, 2.5), on(to)), 0.25);
      near(partShown(moveAt(from, to, 3), on(to)), 0.5);
      near(partShown(moveAt(from, to, 3.5), on(to)), 0.75);
      near(partShown(moveAt(from, to, 3.9)), 0.95);
    }
  });

  it('a move that is over leaves every part whole', () => {
    expect(moveAt('#/', '#/tonight', 4)).toBeNull();
    expect(partShown(moveAt('#/', '#/tonight', 4), on('#/tonight'))).toBe(1);
  });

  it('place to place (9.3): the numbers cross-fade in beat 2, the old going as the new come, on the screens that are the place\'s', () => {
    const [a, b] = ['#/?place=denver-co', '#/?place=nampa-id'];
    const swipe = (beats: number) => moveAt(a, b, beats);
    expect(partShown(swipe(0.5), on(a))).toBe(1);
    expect(partShown(swipe(0.5), on(b))).toBe(0);
    for (const beats of [1.25, 1.5, 1.75]) {
      near(partShown(swipe(beats), on(a)), 2 - beats);
      near(partShown(swipe(beats), on(b)), beats - 1);
      // The two at once: what one side has lost the other has gained.
      near(partShown(swipe(beats), on(a)) + partShown(swipe(beats), on(b)), 1);
    }
    // From beat 3 the new numbers stand whole; they do not wait for the glass.
    expect(partShown(swipe(2.25), on(a))).toBe(0);
    expect(partShown(swipe(2.25), on(b))).toBe(1);
    expect(partShown(swipe(3.5), on(b))).toBe(1);
    // On the Map the chips and the headline stay.
    expect(partShown(moveAt('#/map?place=denver-co', '#/map?place=nampa-id', 1.5), on('#/map?place=denver-co'))).toBe(1);
  });

  // Restated Dec 11, 2026: asked with a part's name the hero and its like dip (tests/screens-ring-dip.test.ts); this is the ask without one.
  it('kind to kind, asked without a part\'s name (the frame\'s cross, the shade, the icons): the cross through the beat the vapour moves, so none steps', () => {
    const [a, b] = ['#/?kind=rain', '#/?kind=snow'];
    const turn = (beats: number) => moveAt(a, b, beats);
    expect(partShown(turn(0.5), on(a))).toBe(1);
    expect(partShown(turn(0.5), on(b))).toBe(0);
    for (const beats of [1.25, 1.5, 1.75]) {
      near(partShown(turn(beats), on(a)), 2 - beats);
      near(partShown(turn(beats), on(b)), beats - 1);
    }
    expect(partShown(turn(2.5), on(a))).toBe(0);
    expect(partShown(turn(2.5), on(b))).toBe(1);
    // With no address told, the side is the one arrived at.
    near(partShown(turn(1.5)), 0.5);
    // On the reading pages too; on the Map the parts stay.
    near(partShown(moveAt('#/wind?kind=rain', '#/wind?kind=snow', 1.5), on('#/wind?kind=rain')), 0.5);
    expect(partShown(moveAt('#/map?kind=rain', '#/map?kind=snow', 1.5), on('#/map?kind=rain'))).toBe(1);
  });

  it('instrument to instrument, 2 beats: the old page goes through beat 1 and the new comes through beat 2', () => {
    near(partShown(moveAt('#/wind', '#/humidity', 0.5), on('#/wind')), 0.5);
    near(partShown(moveAt('#/wind', '#/humidity', 1.5), on('#/humidity')), 0.5);
    expect(partShown(moveAt('#/wind', '#/humidity', 0.5), on('#/humidity'))).toBe(0);
  });

  it('Search and the Warning sheet: the type comes up over the second of 2 beats and goes over the first; what is under stays', () => {
    expect(partShown(moveAt('#/', '#/search', 0.5), on('#/search'))).toBe(0);
    near(partShown(moveAt('#/', '#/search', 1.5), on('#/search')), 0.5);
    expect(partShown(moveAt('#/', '#/search', 0.5), on('#/'))).toBe(1);
    near(partShown(moveAt('#/search', '#/', 0.5), on('#/search')), 0.5);
    expect(partShown(moveAt('#/search', '#/', 1.5), on('#/'))).toBe(1);
    expect(partShown(moveAt('#/storm', '#/warning', 0.9), on('#/warning'))).toBe(0);
    near(partShown(moveAt('#/storm', '#/warning', 1.5), on('#/warning')), 0.5);
    near(partShown(moveAt('#/warning', '#/storm', 0.5), on('#/warning')), 0.5);
    expect(partShown(moveAt('#/warning', '#/storm', 1.5), on('#/storm'))).toBe(1);
    expect(partShown(moveAt('#/storm', '#/warning', 0.5), on('#/storm'))).toBe(1);
  });

  it('a change of hour or of the Map\'s layer hides nothing', () => {
    expect(partShown(moveAt('#/?time=19:42', '#/?time=23:00', 1), on('#/?time=23:00'))).toBe(1);
    expect(partShown(moveAt('#/map?layer=rain', '#/map?layer=wind', 1), on('#/map?layer=wind'))).toBe(1);
  });

  it('reduced motion: a 1-beat fade with no order, out over the first half and in over the second; a kind fades the same way', () => {
    near(partShown(moveAt('#/', '#/tonight', 0.25, true), on('#/')), 0.5);
    expect(partShown(moveAt('#/', '#/tonight', 0.25, true), on('#/tonight'))).toBe(0);
    near(partShown(moveAt('#/', '#/tonight', 0.75, true), on('#/tonight')), 0.5);
    // Restated Dec 14, 2026 (D1826, term 3): between two places the dip is asked by a part's name; with none it is 1, as a screen handed no move reads (tests/screens-place-dip.test.ts).
    near(partShown(moveAt('#/?place=denver-co', '#/?place=nampa-id', 0.875, true), on('#/?place=nampa-id'), 'hero'), 0.75);
    expect(partShown(moveAt('#/?place=denver-co', '#/?place=nampa-id', 0.875, true), on('#/?place=nampa-id'))).toBe(1);
    near(partShown(moveAt('#/?kind=rain', '#/?kind=snow', 0.25, true), on('#/?kind=rain')), 0.5);
    expect(partShown(moveAt('#/?kind=rain', '#/?kind=snow', 0.5, true), on('#/?kind=snow'))).toBe(0);
    near(partShown(moveAt('#/?kind=rain', '#/?kind=snow', 0.75, true), on('#/?kind=snow')), 0.5);
    expect(partShown(moveAt('#/map?kind=rain', '#/map?kind=snow', 0.5, true), on('#/map?kind=snow'))).toBe(1);
  });

  it('every part keeps one box, so nothing in it is made again when a move starts or ends', () => {
    const part: ScreenPart = { name: 'title', at: { x: 0, y: 0 }, content: createElement('b', null, 'Tonight') };
    const draw = (move: MoveNow | null) => renderToStaticMarkup(createElement(Fragment, null, inMove({ move, address: on('#/tonight') } as unknown as ScreenProps, [part])[0]!.content));
    expect(draw(null)).toBe('<div style="display:block;width:100%;height:100%"><b>Tonight</b></div>');
    expect(draw(moveAt('#/', '#/tonight', 3))).toBe('<div data-shown="0.5" style="display:block;width:100%;height:100%;opacity:0.5"><b>Tonight</b></div>');
    // The near ground (src/ui/type/settings.ts, NEAR_ROUTES and NEAR_KINDS): on Now under fog the same one box wears the type's class, by the kind the address names or the kind the place's values hold; none on another screen or in another kind.
    const under = (address: string, kind: string | null) => renderToStaticMarkup(createElement(Fragment, null, inMove({ move: null, address: on(address), values: { get: (name: string) => (name === 'now.kind' && kind !== null ? { text: kind, spoken: kind, raw: kind } : undefined) } } as unknown as ScreenProps, [part])[0]!.content));
    expect(under('#/?kind=fog', null)).toMatch(/^<div class="[^"]*near[^"]*" style="display:block;width:100%;height:100%"><b>Tonight<\/b><\/div>$/);
    expect(under('#/', 'fog')).toBe(under('#/?kind=fog', null));
    expect(under('#/?kind=sunny', 'fog')).toBe(draw(null));
    expect(under('#/', 'smoke')).toBe(draw(null));
    expect(under('#/tonight?kind=fog', 'fog')).toBe(draw(null));
    expect(under('#/map?kind=fog', 'fog')).toBe(draw(null));
    // The week row's days under a rough sea wear the row's class; no other part does, and no day does in a calm kind.
    const day = (address: string, name: string) => renderToStaticMarkup(createElement(Fragment, null, inMove({ move: null, address: on(address), values: { get: () => undefined } } as unknown as ScreenProps, [{ ...part, name: name as ScreenPart['name'] }])[0]!.content));
    for (const kind of ['hurricane', 'windy', 'blizzard', 'tornado']) {
      expect(day(`#/?kind=${kind}`, 'day:2')).toMatch(/^<div class="[^"]*nearRow[^"]*" style=/);
      expect(day(`#/?kind=${kind}`, 'hero')).toBe(draw(null));
      expect(day(`#/week?kind=${kind}`, 'day:2')).toBe(draw(null));
    }
    expect(day('#/?kind=sunny', 'day:2')).toBe(draw(null));
    // An hour and a reading under northern lights wear the patch's class; the hero, the place and a day do not, and no part does in another kind or on another screen.
    for (const name of ['hour:4', 'reading:wind', 'own:now-mark']) {
      expect(day('#/?kind=northern_lights', name)).toMatch(/^<div class="[^"]*nearPatch[^"]*" style=/);
      expect(day('#/?kind=stars', name)).toBe(draw(null));
      expect(day('#/week?kind=northern_lights', name)).toBe(draw(null));
    }
    for (const name of ['hero', 'place', 'day:2']) expect(day('#/?kind=northern_lights', name)).toBe(draw(null));
    // An hour under cloudy wears the light patch's class; a reading, NOW, the hero and a day do not, and no hour does in another kind or on another screen.
    expect(day('#/?kind=cloudy', 'hour:8')).toMatch(/^<div class="[^"]*nearPatchLight[^"]*" style=/);
    expect(day('#/?kind=ice', 'hour:2')).toMatch(/^<div class="[^"]*nearPatchLight[^"]*" style=/);
    expect(day('#/?kind=ice', 'reading:wind')).toBe(draw(null));
    for (const name of ['reading:wind', 'own:now-mark', 'hero', 'place', 'day:2']) expect(day('#/?kind=cloudy', name)).toBe(draw(null));
    expect(day('#/?kind=partly_cloudy', 'hour:8')).toBe(draw(null));
    expect(day('#/week?kind=cloudy', 'hour:8')).toBe(draw(null));
    expect(day('#/?kind=fog', 'day:2')).toBe(under('#/?kind=fog', null));
    const pressed = inMove({ move: null, address: on('#/') } as unknown as ScreenProps, [{ ...part, press: () => undefined, spoken: 'Tonight' }])[0]!;
    expect(renderToStaticMarkup(createElement(Fragment, null, pressed.content))).toMatch(/^<span /);
    const screen = moved({ route: 'tonight', parts: (_: ScreenProps) => [part] });
    expect(screen.parts({ move: null, frame: frameLayout(1194, 834) } as unknown as ScreenProps)).toHaveLength(1);
    expect(screen.route).toBe('tonight');
  });
});
