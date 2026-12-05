// The tab pill's lit inner pill in a move between two tabs (the lead's ruling D197, Dec 5, 2026; MOTION 6's ease
// for the underline; law M11): it travels from the old word to the new over 1 beat from the move's start, fast at
// first and slow to stop, its width going with it; under reduced motion it does not travel and goes with the
// 1-beat fade. Formed from the move alone (`litMove`, src/ui/frame/face.ts), for the canvas (`interfacePanels`)
// and for the page (`litFills`, src/ui/frame/panels.ts).
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { moveNow, moverOfMove, settle, type MoveNow } from '../src/motion';
import { faceOf, litMove, screenPropsOf } from '../src/ui/frame/face';
import { interfacePanels, litFills, tabPillBoxes, type PanelRect, type WordWidth } from '../src/ui/frame/panels';
import { LIT_PILL_BEATS } from '../src/ui/frame/settings';
import { controlPlaces } from '../src/ui/controls/places';
import { frameLayout } from '../src/ui/layout/layout';
import type { Navigation, Values } from '../src/ui/screens/contract';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const desktop = frameLayout(1408, 792);
const iphone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
// A lit word is wider, as the heavier weight is.
const wide: WordWidth = (word, lit) => word.length * (lit ? 9 : 8);
const at = (hash: string): Address => parseAddress(`http://app.invalid/index.html${hash}`, config);
const values = { get: () => undefined, count: () => 0, ids: () => [], state: null, instantMs: 0 } as unknown as Values;
/** A bar is four beats; the move starts on bar 8. */
const BEAT = 0.25;
const STARTS = 8;
const side = (hash: string, frame = desktop) => ({ address: at(hash), layout: frame.layout as 'desktop' });
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null => moveNow(moverOfMove(side(from), side(to), STARTS, { reducedMotion }), STARTS + beats * BEAT);
const lit = (panels: { id: string; rect: PanelRect; state: string }[]) => panels.filter((panel) => panel.id.startsWith('tab-pill:'));
const mix = (a: PanelRect, b: PanelRect, way: number): PanelRect => ({ x: a.x + (b.x - a.x) * way, y: a.y + (b.y - a.y) * way, width: a.width + (b.width - a.width) * way, height: a.height + (b.height - a.height) * way });
const near = (got: PanelRect, want: PanelRect) => {
  for (const key of ['x', 'y', 'width', 'height'] as const) expect(got[key], key).toBeCloseTo(want[key], 9);
};

describe('the tab pill\'s lit inner pill in a move between two tabs (D197)', () => {
  for (const [name, frame] of [['Desktop', desktop], ['iPhone', iphone]] as const) {
    it(`${name}, Map to Places: at 0, 0.25, 0.5 and 1 of the beat it stands 0, 7/16, 3/4 and all of the way from the old word to the new, its width with it`, () => {
      const place = controlPlaces(frame, 'map', false).tabPill!;
      // Through the first half of the move the interface stands on the Map (D120): the pill is laid out with "Map" the heavier word.
      const boxes = tabPillBoxes(place, frame.s, 'map', wide);
      expect(boxes.inner.places.x).toBeGreaterThan(boxes.inner.map.x);
      expect(boxes.inner.places.width).not.toBe(boxes.inner.map.width);
      const rest = lit(interfacePanels(at('#/map'), frame, null, wide).panels);
      expect(rest).toHaveLength(1);
      near(rest[0]!.rect, boxes.inner.map);
      for (const [share, way] of [[0, 0], [0.25, 7 / 16], [0.5, 3 / 4], [1, 1]] as const) {
        const move = moveAt('#/map', '#/places', share * LIT_PILL_BEATS);
        expect(move, `a move runs at ${share} of the beat`).not.toBeNull();
        expect(move!.state.share).toBeLessThan(0.5);
        const travel = litMove(move);
        expect(travel).toEqual({ from: 'map', to: 'places', way: settle(share), fade: false });
        expect(travel!.way).toBeCloseTo(way, 12);
        const panels = lit(interfacePanels(at('#/map'), frame, null, wide, travel).panels);
        // One lit pill, by the id of the tab the address lights, chosen, where the travel has it.
        expect(panels.map((panel) => [panel.id, panel.state])).toEqual([['tab-pill:map', 'chosen']]);
        near(panels[0]!.rect, mix(boxes.inner.map, boxes.inner.places, way));
        // The page's fill is the same rectangle, whole.
        expect(litFills(boxes, 'map', travel)).toEqual([{ rect: panels[0]!.rect, shown: 1 }]);
      }
      // The outer pill does not move with it.
      const outer = (travel: ReturnType<typeof litMove>) => interfacePanels(at('#/map'), frame, null, wide, travel).panels.find((panel) => panel.id === 'tab-pill')!.rect;
      expect(outer(litMove(moveAt('#/map', '#/places', 0.5)))).toEqual(outer(null));
    });
  }

  it('from the half of the move on the interface stands on Places and the pill is at rest on its word; the move over, there is no travel', () => {
    const boxes = tabPillBoxes(controlPlaces(desktop, 'places', false).tabPill!, desktop.s, 'places', wide);
    for (const beats of [2, 3, 3.9]) {
      const travel = litMove(moveAt('#/map', '#/places', beats));
      expect(travel).toEqual({ from: 'map', to: 'places', way: 1, fade: false });
      const panels = lit(interfacePanels(at('#/places'), desktop, null, wide, travel).panels);
      expect(panels.map((panel) => panel.id)).toEqual(['tab-pill:places']);
      near(panels[0]!.rect, boxes.inner.places);
    }
    expect(litMove(moveAt('#/map', '#/places', 40))).toBeNull();
    expect(litMove(null)).toBeNull();
  });

  it('never jumps: from frame to frame of the travel it goes on, and ends where the rest stands', () => {
    const boxes = tabPillBoxes(controlPlaces(desktop, 'map', false).tabPill!, desktop.s, 'map', wide);
    let before = boxes.inner.map.x;
    for (let beats = 0; beats <= 1; beats += 1 / 64) {
      const x = lit(interfacePanels(at('#/map'), desktop, null, wide, litMove(moveAt('#/map', '#/places', beats))).panels)[0]!.rect.x;
      expect(x).toBeGreaterThanOrEqual(before);
      // Fast at first: the largest step is the first, a sixty-fourth of a beat at twice the mean speed.
      expect(x - before).toBeLessThanOrEqual(((boxes.inner.places.x - boxes.inner.map.x) * 2) / 64 + 1e-9);
      before = x;
    }
    expect(before).toBeCloseTo(boxes.inner.places.x, 9);
  });

  it('travels the other way too, and from a reading page of Now to the Map', () => {
    expect(litMove(moveAt('#/places', '#/', 0.5))).toEqual({ from: 'places', to: 'now', way: 0.75, fade: false });
    expect(litMove(moveAt('#/wind', '#/map', 0.5))).toEqual({ from: 'now', to: 'map', way: 0.75, fade: false });
  });

  it('does not travel inside one tab, nor to or from Search', () => {
    for (const [from, to] of [['#/', '#/wind'], ['#/wind', '#/humidity'], ['#/map', '#/storm?storm=s1'], ['#/map', '#/search'], ['#/search', '#/places']] as const) {
      expect(litMove(moveAt(from, to, 0.5)), `${from} to ${to}`).toBeNull();
    }
  });

  it('under reduced motion it does not travel: the old one goes and the new one comes with the 1-beat fade', () => {
    const boxes = tabPillBoxes(controlPlaces(desktop, 'map', false).tabPill!, desktop.s, 'map', wide);
    for (const share of [0, 0.25, 0.5, 0.75]) {
      const move = moveAt('#/map', '#/places', share, true);
      expect(move!.move.name).toBe('reduced-fade');
      const fade = litMove(move);
      expect(fade).toEqual({ from: 'map', to: 'places', way: share, fade: true });
      // The page: two fills on the two words, neither moved.
      expect(litFills(boxes, 'map', fade)).toEqual([{ rect: boxes.inner.map, shown: 1 - share }, { rect: boxes.inner.places, shown: share }]);
      // The canvas: each of the fade's two pictures is asked with its own address and wears its own lit pill, at rest.
      for (const hash of ['#/map', '#/places'] as const) {
        expect(interfacePanels(at(hash), desktop, null, wide, fade)).toEqual(interfacePanels(at(hash), desktop, null, wide));
      }
    }
  });

  it('the face for the canvas forms it from the move it is handed', () => {
    const props = (moving: MoveNow | null) => screenPropsOf({ frame: desktop, address: at('#/map'), nav: {} as Navigation, values, motionBars: STARTS, worldMinutes: 600, reducedMotion: false, moving, opening: null, hours: null, timeBar: null, touch: null, scroll: null });
    const move = moveAt('#/map', '#/places', 0.25);
    expect(lit(faceOf(props(move), null, wide, null).panels)).toEqual(lit(interfacePanels(at('#/map'), desktop, null, wide, litMove(move)).panels));
    expect(lit(faceOf(props(null), null, wide, null).panels)).toEqual(lit(interfacePanels(at('#/map'), desktop, null, wide).panels));
    expect(lit(faceOf(props(move), null, wide, null).panels)).not.toEqual(lit(faceOf(props(null), null, wide, null).panels));
  });
});
