// The tab pill's lit inner pill in a move between two tabs (the lead's ruling D197, Dec 5, 2026; MOTION 6's ease
// for the underline; law M11): it travels from the old word to the new over 1 beat from the move's start, fast at
// first and slow to stop, its width going with it; under reduced motion it does not travel and goes with the
// 1-beat fade. The lit word, white and heavier, turns with the pill at the half of its travel, and under reduced
// motion at the fade's half (D214). Formed from the move alone (`litMove`, src/ui/frame/face.ts), for the canvas
// (`interfacePanels`) and for the page (`litNow`, src/ui/frame/panels.ts).
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { moveNow, moverOfMove, settle, type MoveNow } from '../src/motion';
import { faceOf, litMove, screenPropsOf } from '../src/ui/frame/face';
import { interfacePanels, litNow, tabPillBoxes, type PanelRect, type WordWidth } from '../src/ui/frame/panels';
import { LIT_PILL_BEATS, LIT_WORD_TURNS_AT } from '../src/ui/frame/settings';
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

describe('the tab pill\'s lit inner pill in a move between two tabs (D197, D214)', () => {
  for (const [name, frame] of [['Desktop', desktop], ['iPhone', iphone]] as const) {
    it(`${name}, Map to Places: at 0, 0.25, 0.5 and 1 of the beat it stands 0, 7/16, 3/4 and all of the way from the old word to the new, its width with it`, () => {
      const place = controlPlaces(frame, 'map', false).tabPill!;
      // The pill as laid out with "Map" the heavier word, and with "Places": the travel goes from the Map word's box
      // in the first to the Places word's box in the second, so it starts and stops on a word as drawn.
      const old = tabPillBoxes(place, frame.s, 'map', wide);
      const next = tabPillBoxes(place, frame.s, 'places', wide);
      expect(next.inner.places.x).toBeGreaterThan(old.inner.map.x);
      expect(next.inner.places.width).not.toBe(old.inner.map.width);
      const rest = lit(interfacePanels(at('#/map'), frame, null, wide).panels);
      expect(rest).toHaveLength(1);
      near(rest[0]!.rect, old.inner.map);
      for (const [share, way, word] of [[0, 0, 'map'], [0.25, 7 / 16, 'map'], [0.5, 3 / 4, 'places'], [1, 1, 'places']] as const) {
        const move = moveAt('#/map', '#/places', share * LIT_PILL_BEATS);
        expect(move, `a move runs at ${share} of the beat`).not.toBeNull();
        // The rest of the interface still stands on the Map (D120).
        expect(move!.state.share).toBeLessThan(0.5);
        const travel = litMove(move);
        expect(travel).toEqual({ from: 'map', to: 'places', way: settle(share), fade: false, lit: word });
        expect(travel!.way).toBeCloseTo(way, 12);
        const all = interfacePanels(at('#/map'), frame, null, wide, travel).panels;
        const panels = lit(all);
        // One lit pill, by the id of the tab the address lights, chosen, where the travel has it.
        expect(panels.map((panel) => [panel.id, panel.state])).toEqual([['tab-pill:map', 'chosen']]);
        near(panels[0]!.rect, mix(old.inner.map, next.inner.places, way));
        // The page: the same rectangle, whole; the lit word is the travel's, and the pill is laid out with it the heavier.
        const now = litNow(place, frame.s, 'map', wide, travel);
        expect(now.lit).toBe(word);
        expect(now.fills).toEqual([{ rect: panels[0]!.rect, shown: 1 }]);
        expect(now.boxes).toEqual(word === 'map' ? old : next);
        expect(all.find((panel) => panel.id === 'tab-pill')!.rect).toEqual(now.boxes.pill);
      }
    });
  }

  it('the lit word turns with the pill, at the half of its beat, not with the rest of the interface (D214)', () => {
    const word = (beats: number) => litMove(moveAt('#/map', '#/places', beats))!.lit;
    expect(LIT_WORD_TURNS_AT).toBe(0.5);
    expect([0, 0.25, 0.49].map(word)).toEqual(['map', 'map', 'map']);
    expect([0.5, 0.75, 1, 1.5, 1.99, 2, 3.9].map(word)).toEqual(['places', 'places', 'places', 'places', 'places', 'places', 'places']);
    // At rest, and with no move, the lit word is the standing address's.
    const place = controlPlaces(desktop, 'map', false).tabPill!;
    expect(litNow(place, desktop.s, 'map', wide, null)).toEqual({ lit: 'map', boxes: tabPillBoxes(place, desktop.s, 'map', wide), fills: [{ rect: tabPillBoxes(place, desktop.s, 'map', wide).inner.map, shown: 1 }] });
    expect(litNow(place, desktop.s, null, wide, null)).toEqual({ lit: null, boxes: tabPillBoxes(place, desktop.s, null, wide), fills: [] });
  });

  it('from the half of the move on the interface stands on Places and the pill is at rest on its word; the move over, there is no travel', () => {
    const boxes = tabPillBoxes(controlPlaces(desktop, 'places', false).tabPill!, desktop.s, 'places', wide);
    for (const beats of [2, 3, 3.9]) {
      const travel = litMove(moveAt('#/map', '#/places', beats));
      expect(travel).toEqual({ from: 'map', to: 'places', way: 1, fade: false, lit: 'places' });
      const panels = lit(interfacePanels(at('#/places'), desktop, null, wide, travel).panels);
      expect(panels.map((panel) => panel.id)).toEqual(['tab-pill:places']);
      near(panels[0]!.rect, boxes.inner.places);
      // And it is what the address alone gives.
      expect(interfacePanels(at('#/places'), desktop, null, wide, travel)).toEqual(interfacePanels(at('#/places'), desktop, null, wide));
    }
    expect(litMove(moveAt('#/map', '#/places', 40))).toBeNull();
    expect(litMove(null)).toBeNull();
  });

  it('never jumps: from frame to frame of the travel it goes on, through the turn of the lit word, and ends where the rest stands', () => {
    const place = controlPlaces(desktop, 'map', false).tabPill!;
    const from = tabPillBoxes(place, desktop.s, 'map', wide).inner.map;
    const to = tabPillBoxes(place, desktop.s, 'places', wide).inner.places;
    let before = from.x;
    for (let beats = 0; beats <= 1; beats += 1 / 64) {
      const x = lit(interfacePanels(at('#/map'), desktop, null, wide, litMove(moveAt('#/map', '#/places', beats))).panels)[0]!.rect.x;
      expect(x).toBeGreaterThanOrEqual(before);
      // Fast at first: the largest step is the first, a sixty-fourth of a beat at twice the mean speed.
      expect(x - before).toBeLessThanOrEqual(((to.x - from.x) * 2) / 64 + 1e-9);
      before = x;
    }
    expect(before).toBeCloseTo(to.x, 9);
  });

  it('travels the other way too, and from a reading page of Now to the Map', () => {
    expect(litMove(moveAt('#/places', '#/', 0.5))).toEqual({ from: 'places', to: 'now', way: 0.75, fade: false, lit: 'now' });
    expect(litMove(moveAt('#/wind', '#/map', 0.25))).toEqual({ from: 'now', to: 'map', way: 7 / 16, fade: false, lit: 'now' });
  });

  it('does not travel inside one tab, nor to or from Search', () => {
    for (const [from, to] of [['#/', '#/wind'], ['#/wind', '#/humidity'], ['#/map', '#/storm?storm=s1'], ['#/map', '#/search'], ['#/search', '#/places']] as const) {
      expect(litMove(moveAt(from, to, 0.5)), `${from} to ${to}`).toBeNull();
    }
  });

  it('under reduced motion it does not travel: the old one goes and the new one comes with the 1-beat fade, the lit word turning at its half', () => {
    const place = controlPlaces(desktop, 'map', false).tabPill!;
    for (const share of [0, 0.25, 0.5, 0.75]) {
      const move = moveAt('#/map', '#/places', share, true);
      expect(move!.move.name).toBe('reduced-fade');
      const fade = litMove(move);
      const word = share < 0.5 ? 'map' : 'places';
      expect(fade).toEqual({ from: 'map', to: 'places', way: share, fade: true, lit: word });
      const boxes = tabPillBoxes(place, desktop.s, word, wide);
      // The page: two fills on the two words as laid out at that instant, neither moved.
      expect(litNow(place, desktop.s, 'map', wide, fade)).toEqual({ lit: word, boxes, fills: [{ rect: boxes.inner.map, shown: 1 - share }, { rect: boxes.inner.places, shown: share }] });
      // The canvas: each of the fade's two pictures is asked with its own address and wears the lit pill of its own
      // word, on that word's box as the page lays the pill out at that instant.
      for (const own of ['map', 'places'] as const) {
        const all = interfacePanels(at(`#/${own}`), desktop, null, wide, fade).panels;
        expect(lit(all).map((panel) => [panel.id, panel.state])).toEqual([[`tab-pill:${own}`, 'chosen']]);
        near(lit(all)[0]!.rect, boxes.inner[own]);
        expect(all.find((panel) => panel.id === 'tab-pill')!.rect).toEqual(boxes.pill);
        if (own === word) expect(all).toEqual(interfacePanels(at(`#/${own}`), desktop, null, wide).panels);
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

describe('the type the pill\'s words are measured in', () => {
  it('the tab pill\'s words in the tab word\'s (src/ui/type/tabWord.ts), the Back pill\'s word in the row word\'s', () => {
    const asked: string[] = [];
    const told: WordWidth = (word, isLit, role = 'rowWord') => {
      asked.push(`${word} ${isLit} ${role}`);
      return 40;
    };
    tabPillBoxes({ x: 0, y: 0, height: 44 }, 1, 'map', told);
    expect(asked).toEqual(['Now false tabWord', 'Map true tabWord', 'Places false tabWord']);
    asked.length = 0;
    interfacePanels(at('#/wind'), desktop, null, told);
    expect(asked.filter((one) => one.endsWith('rowWord'))).toEqual(['Now true rowWord']);
    expect(asked.filter((one) => one.endsWith('tabWord')).length).toBe(asked.length - 1);
  });
});
