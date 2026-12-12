// The interface's whole answer for the canvas (src/ui/frame/face.ts): the shared controls' panels and icons with
// the icons of the screen in view beside them, and those of the screen under Search with ids that start `under:`.
// The screens' own function is stood in for here by one that says which props it was called with.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldIcon } from '../src/core/frame';
import { moveNow, moverOfMove, touchedAt, touchHover, touchPress, touchLeave, touchRelease, type MoveNow, type Touched } from '../src/motion';
import { controlShares, coverShare, dimShare, faceOf, fadePill, groundShare, onPanel, pressHeld, screenPropsOf, touchShares, underPropsOf, UNDER_ID, type IconsOf, type PanelsOf } from '../src/ui/frame/face';
import { interfacePanels, type InterfacePanel, type WordWidth } from '../src/ui/frame/panels';
import { addressDrawn } from '../src/ui/frame/states';
import { frameLayout } from '../src/ui/layout/layout';
import type { Navigation, ScreenProps, Values } from '../src/ui/screens/contract';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const desktop = frameLayout(1408, 792);
const iphone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
const wide: WordWidth = (word, lit) => word.length * (lit ? 9 : 8);
const at = (hash: string): Address => parseAddress(`http://app.invalid/index.html${hash}`, config);
const values = { get: () => undefined, count: () => 0, ids: () => [], state: null, instantMs: 0 } as unknown as Values;
/** The same values with one warned storm in them: a Storm or Warning address stands as asked (states.ts, `stormless`). */
const stormy = { ...values, count: (of: string) => (of === 'storm' ? 1 : 0) } as unknown as Values;
const shownOf = (address: Address, frame = desktop) => ({ frame, address, nav: {} as Navigation, values, motionBars: 3, worldMinutes: 600, reducedMotion: false, moving: null, opening: null, hours: null, timeBar: null, touch: null, scroll: { drag: () => undefined, letGo: () => undefined, read: () => null } as never });
const props = (address: Address, frame = desktop): ScreenProps => screenPropsOf(shownOf(address, frame));
/** One icon a call, named by the route its props stand on. */
const iconsOf: IconsOf = (given) => [{ id: `${given.address.route}:icon`, rect: { x: 1, y: 2, width: 3, height: 4 }, code: 'I01', state: 'rest', phase: 1 } satisfies WorldIcon];

describe('the interface for the canvas', () => {
  it('a screen is drawn with the frame, the address, the state read off the two, the time and the move as given', () => {
    const now = props(at('#/'));
    expect(now.address.route).toBe('now');
    expect(now.frame).toBe(desktop);
    expect(now.time).toEqual({ motionBars: 3, worldMinutes: 600 });
    expect(now.scroll).not.toBeNull();
    // The Warning sheet and the Search list scroll no scene (MOTION 9.7).
    expect(props(at('#/search')).scroll).toBeNull();
    expect(screenPropsOf({ ...shownOf(at('#/warning?storm=s1')), values: stormy }).scroll).toBeNull();
  });

  it('the screen under Search: the same frame and values on its own address, and no scroll', () => {
    const search = props(at('#/search'));
    const under = underPropsOf(search, at('#/wind'));
    expect(under.address.route).toBe('wind');
    expect(under.frame).toBe(search.frame);
    expect(under.values).toBe(search.values);
    expect(under.scroll).toBeNull();
  });

  it('the shared controls alone where no screen function is given: exactly what `interfacePanels` gives', () => {
    expect(faceOf(props(at('#/')), null, wide, null)).toEqual(interfacePanels(at('#/'), desktop, null, wide));
  });

  it('the icons of the screen in view stand after the shared ones, and the panels are untouched', () => {
    const shared = interfacePanels(at('#/wind'), desktop, null, wide);
    const face = faceOf(props(at('#/wind')), null, wide, iconsOf);
    expect(face.panels).toEqual(shared.panels);
    expect(face.icons.map((icon) => icon.id)).toEqual([...shared.icons.map((icon) => icon.id), 'wind:icon']);
  });

  it('behind Search on Desktop: the under screen is asked with its own props and its ids start `under:`', () => {
    const face = faceOf(props(at('#/search')), at('#/wind'), wide, iconsOf);
    const ids = face.icons.map((icon) => icon.id);
    expect(ids).toContain(`${UNDER_ID}wind:icon`);
    expect(ids.indexOf(`${UNDER_ID}wind:icon`)).toBeLessThan(ids.indexOf('search:icon'));
    expect(face.panels.map((panel) => panel.id)).toContain('search-dim');
  });

  it('Search on iPhone: the screen\'s ground is handed first and the field\'s glass after it, so the pill stands on the ground', () => {
    const ground: InterfacePanel = { id: 'search-ground', rect: { x: -8, y: -8, width: 409, height: 868 }, radius: 0, kind: 'glass', brightness: 1, state: 'rest', phase: 1 };
    const row: InterfacePanel = { ...ground, id: 'search-row-lit', rect: { x: 20, y: 200, width: 353, height: 54 } };
    const panelsOf: PanelsOf = () => [ground, row];
    const face = faceOf(props(at('#/search'), iphone), at('#/wind'), wide, iconsOf, panelsOf);
    expect(face.panels.map((panel) => `${panel.id} ${panel.state}`)).toEqual(['search-ground rest', 'search-field dark', 'search-row-lit rest']);
    // The glyph names the field's panel, so it is drawn over that glass.
    expect(face.icons.find((icon) => icon.id === 'search-field:glyph')?.panel).toBe('search-field');
  });

  it('behind Search on iPhone no screen lies under it: the under screen is not asked', () => {
    const ids = faceOf(props(at('#/search'), iphone), at('#/wind'), wide, iconsOf).icons.map((icon) => icon.id);
    expect(ids.some((id) => id.startsWith(UNDER_ID))).toBe(false);
    expect(ids).toContain('search:icon');
  });

  it('with the interface off nothing is given', () => {
    // `ui=0` is a capture address's word.
    const face = faceOf(props(at('?mode=capture&ui=0#/')), null, wide, iconsOf);
    expect(face.panels).toEqual([]);
    expect(face.icons).toEqual([]);
  });

  it('the Back pill and the bottom row go and come with their screen through a move (R05)', () => {
    const BEAT = 0.25;
    const side = (hash: string) => ({ address: at(hash), layout: 'desktop' as const });
    const moveAt = (from: string, to: string, beats: number): MoveNow | null => moveNow(moverOfMove(side(from), side(to), 8, { reducedMotion: false }), 8 + beats * BEAT);
    // No move: whole.
    expect(controlShares(null, at('#/wind'), desktop)).toEqual({ backPill: 1, bottomRow: 1 });
    // Now to Wind: Now has neither, so on Wind's side both are as much there as Wind's own parts, and never whole at the half.
    const arriving = controlShares(moveAt('#/', '#/wind', 2), at('#/wind'), desktop);
    expect(arriving.backPill).toBeLessThan(0.5);
    expect(arriving.bottomRow).toBe(arriving.backPill);
    const late = controlShares(moveAt('#/', '#/wind', 3.9), at('#/wind'), desktop);
    expect(late.backPill).toBeGreaterThan(arriving.backPill);
    // Wind to Now: on Wind's side they go with Wind's parts.
    const start = controlShares(moveAt('#/wind', '#/', 0.1), at('#/wind'), desktop);
    const leaving = controlShares(moveAt('#/wind', '#/', 1.9), at('#/wind'), desktop);
    expect(start.backPill).toBeGreaterThan(leaving.backPill);
    // Wind to Humidity: both sides have the same pill and the row: whole throughout.
    for (const beats of [0.1, 0.9, 1, 1.5]) {
      expect(controlShares(moveAt('#/wind', '#/humidity', beats), at('#/wind'), desktop)).toEqual({ backPill: 1, bottomRow: 1 });
      expect(controlShares(moveAt('#/wind', '#/humidity', beats), at('#/humidity'), desktop)).toEqual({ backPill: 1, bottomRow: 1 });
    }
    // The move over: whole.
    expect(controlShares(moveAt('#/', '#/wind', 40), at('#/wind'), desktop)).toEqual({ backPill: 1, bottomRow: 1 });
    // The panel for the canvas follows the pill.
    const face = faceOf({ ...props(at('#/wind')), move: moveAt('#/', '#/wind', 2) }, null, wide, null);
    expect(face.panels.find((panel) => panel.id === 'back-pill')?.phase).toBe(arriving.backPill);
  });

  it('to and from a Search that covers the canvas (a phone) each side goes and comes with its half of the move, and nothing is whole on either side of the half', () => {
    const BEAT = 0.25;
    const moveAt = (from: string, to: string, beats: number, layout: 'desktop' | 'iphone' = 'iphone', reducedMotion = false): MoveNow | null =>
      moveNow(moverOfMove({ address: at(from), layout }, { address: at(to), layout }, 8, { reducedMotion }), 8 + beats * BEAT);
    const open = (beats: number) => moveAt('#/', '#/search', beats)!, close = (beats: number) => moveAt('#/search', '#/', beats)!;
    const length = open(0.1).move.lengthBeats, half = length / 2;
    // No move, a move on Desktop, a move that does not touch Search, and the reduced fade: whole.
    expect(coverShare(null, at('#/'), iphone)).toBe(1);
    expect(coverShare(moveAt('#/', '#/search', half * 0.5, 'desktop'), at('#/'), desktop)).toBe(1);
    expect(coverShare(moveAt('#/', '#/wind', 1), at('#/'), iphone)).toBe(1);
    expect(coverShare(moveAt('#/', '#/search', 0.25, 'iphone', true), at('#/'), iphone)).toBe(1);
    // Opening: Now goes over the first half and is gone at it; Search comes over the second from nothing.
    expect(coverShare(open(half * 0.5), at('#/'), iphone)).toBeCloseTo(0.5, 6);
    expect(coverShare(open(half * 0.98), at('#/'), iphone)).toBeLessThan(0.05);
    expect(coverShare(open(half * 1.02), at('#/search'), iphone)).toBeLessThan(0.05);
    expect(coverShare(open(half * 1.5), at('#/search'), iphone)).toBeCloseTo(0.5, 6);
    // Closing: the same the other way.
    expect(coverShare(close(half * 0.5), at('#/search'), iphone)).toBeCloseTo(0.5, 6);
    expect(coverShare(close(half * 1.5), at('#/'), iphone)).toBeCloseTo(0.5, 6);
    // Step by step no side changes by more than its even share of the half: no cut.
    let before = 1;
    for (let k = 1; k < 8; k += 1) {
      const now = coverShare(open((half * k) / 8), at('#/'), iphone);
      expect(before - now).toBeCloseTo(1 / 8, 6);
      before = now;
    }
    // The canvas's panels and icons follow: the controls' glass of the side left, the ground and the field's pill of Search.
    const ground: PanelsOf = () => [{ id: 'search-ground', rect: { x: 0, y: 0, width: 393, height: 852 }, radius: 0, kind: 'glass', brightness: 1, state: 'rest', phase: 1 }];
    const leaving = faceOf({ ...props(at('#/'), iphone), move: open(half * 0.5) }, null, wide, iconsOf);
    for (const panel of leaving.panels) expect(panel.phase, panel.id).toBeCloseTo(0.5, 6);
    for (const icon of leaving.icons) expect(icon.phase, icon.id).toBeCloseTo(0.5, 6);
    const arriving = faceOf({ ...props(at('#/search'), iphone), move: open(half * 1.25) }, null, wide, iconsOf, ground);
    expect(arriving.panels[0]!.id).toBe('search-ground');
    // The ground rises over the whole move, not with Search's half: by the move's own share on both sides.
    for (const panel of arriving.panels) expect(panel.phase, panel.id).toBeCloseTo(panel.id === 'search-ground' ? 0.625 : 0.25, 6);
    const searchGround: PanelsOf = (of) => (of.address.route === 'search' ? ground(of) : []);
    const lent = faceOf({ ...props(at('#/'), iphone), move: open(half * 0.5) }, null, wide, iconsOf, searchGround);
    expect(lent.panels[0]!.id).toBe('search-ground');
    for (const panel of lent.panels) expect(panel.phase, panel.id).toBeCloseTo(panel.id === 'search-ground' ? 0.25 : 0.5, 6);
    for (const icon of lent.icons) expect(icon.panel, icon.id).not.toBe('search-ground');
    const going = faceOf({ ...props(at('#/'), iphone), move: close(half * 1.5) }, null, wide, iconsOf, searchGround);
    expect(going.panels[0]!.id).toBe('search-ground');
    expect(going.panels[0]!.phase).toBeCloseTo(0.25, 6);
    expect(groundShare(null, iphone)).toBeNull();
    expect(groundShare(open(half * 0.5), iphone)).toBeCloseTo(0.25, 6);
    expect(groundShare(close(half * 0.5), iphone)).toBeCloseTo(0.75, 6);
    expect(groundShare(moveAt('#/', '#/search', half * 0.5, 'desktop'), desktop)).toBeNull();
    expect(groundShare(moveAt('#/', '#/wind', 1), iphone)).toBeNull();
    expect(groundShare(moveAt('#/', '#/search', 0.25, 'iphone', true), iphone)).toBeNull();
    expect(faceOf(props(at('#/'), iphone), null, wide, iconsOf, searchGround).panels.some((panel) => panel.id === 'search-ground')).toBe(false);
    for (const icon of arriving.icons) expect(icon.phase, icon.id).toBeCloseTo(0.25, 6);
    // Desktop: Search's dim comes over the second half opening and goes over the first closing; the panels beside it stand whole.
    const openWide = (beats: number) => moveAt('#/', '#/search', beats, 'desktop')!, closeWide = (beats: number) => moveAt('#/search', '#/', beats, 'desktop')!;
    expect(dimShare(null, at('#/search'))).toBe(1);
    expect(dimShare(openWide(half * 0.5), at('#/'))).toBe(1);
    expect(dimShare(openWide(half * 1.02), at('#/search'))).toBeLessThan(0.05);
    expect(dimShare(openWide(half * 1.5), at('#/search'))).toBeCloseTo(0.5, 6);
    expect(dimShare(closeWide(half * 0.5), at('#/search'))).toBeCloseTo(0.5, 6);
    expect(dimShare(moveAt('#/', '#/search', 0.25, 'desktop', true), at('#/search'))).toBe(1);
    const dimmed = faceOf({ ...props(at('#/search')), move: openWide(half * 1.5) }, at('#/'), wide, iconsOf);
    expect(dimmed.panels.find((panel) => panel.id === 'search-dim')!.phase).toBeCloseTo(0.5, 6);
    for (const panel of dimmed.panels) if (panel.id !== 'search-dim') expect(panel.phase, panel.id).toBe(1);
    expect(faceOf(props(at('#/search')), at('#/'), wide, iconsOf).panels.find((panel) => panel.id === 'search-dim')!.phase).toBe(1);
    // At rest on Search: whole.
    for (const panel of faceOf(props(at('#/search'), iphone), null, wide, iconsOf, ground).panels) expect(panel.phase, panel.id).toBe(1);
  });
});

// An address that has nothing to show falls back whole, not half (the lead's line of 12:41 PM MT, Dec 5; SCREENS.md 5):
// under `no-storm` a Storm or Warning address is the Map's for the screen, the frame's controls and the canvas.
describe('a storm address with no storm', () => {
  const quiet = { ...values, state: 'no-storm' } as unknown as Values;
  const drawn = (address: Address, frame = desktop, given: Values = quiet): ScreenProps => screenPropsOf({ frame, address, nav: {} as Navigation, values: given, motionBars: 3, worldMinutes: 600, reducedMotion: false, moving: null, opening: null, hours: null, timeBar: null, touch: null, scroll: null });

  it('is drawn as the Map: the screen props stand on the Map and name no storm', () => {
    for (const hash of ['#/storm', '#/storm?storm=s1', '#/warning?storm=s1']) {
      const props = drawn(at(hash));
      expect(props.address.route).toBe('map');
      expect(props.address.storm).toBeNull();
      expect(props.state.name).toBe('no-storm');
    }
    expect(addressDrawn(at('#/storm'), quiet)).toMatchObject({ route: 'map', storm: null });
  });
  it('carries the Map\'s controls and no Back pill, on every layout, and the Map\'s icons', () => {
    for (const frame of [desktop, iphone]) {
      for (const hash of ['#/storm', '#/warning?storm=s1']) {
        const face = faceOf(drawn(at(hash), frame), null, wide, iconsOf);
        const map = faceOf(drawn(at('#/map'), frame), null, wide, iconsOf);
        expect(face).toEqual(map);
        expect(face.panels.map((panel) => panel.id)).not.toContain('back-pill');
        expect(face.panels.map((panel) => panel.id)).toContain('tab-pill');
        expect(face.icons.map((icon) => icon.id)).toContain('map:icon');
      }
    }
  });
  it('lies under Search as the Map', () => {
    const face = faceOf(drawn(at('#/search')), at('#/storm'), wide, iconsOf);
    expect(face.icons.map((icon) => icon.id)).toContain(`${UNDER_ID}map:icon`);
    expect(face.panels.map((panel) => panel.id).some((id) => id.includes('back-pill'))).toBe(false);
    expect(underPropsOf(drawn(at('#/search')), at('#/storm')).address.route).toBe('map');
  });
  it('leaves every other address, and a storm address with a storm, as given', () => {
    const storm = at('#/storm?storm=s1');
    expect(addressDrawn(storm, stormy)).toBe(storm);
    expect(drawn(storm, desktop, stormy).address).toBe(storm);
    expect(faceOf(drawn(storm, desktop, stormy), null, wide, null).panels.map((panel) => panel.id)).toContain('back-pill');
    // No storm in the values and no state named: the Map's all the same.
    expect(drawn(storm, desktop, values).address.route).toBe('map');
    for (const hash of ['#/', '#/map', '#/places', '#/wind', '#/search']) {
      const address = at(hash);
      expect(addressDrawn(address, quiet)).toBe(address);
    }
  });
});

// A screen's own glass (D214): Search's list and its lit row come from the screens' function and lie over the
// shared controls' panels, the dim among them.
describe('a screen\'s own panels for the canvas', () => {
  const panelsOf: PanelsOf = (given) => (given.address.route === 'search' ? [{ id: 'search-list', rect: { x: 10, y: 20, width: 300, height: 200 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1 }] : []);

  it('follow the shared controls\' panels, and change none of them', () => {
    const shared = faceOf(props(at('#/search')), at('#/wind'), wide, iconsOf);
    const face = faceOf(props(at('#/search')), at('#/wind'), wide, iconsOf, panelsOf);
    expect(face.panels.slice(0, shared.panels.length)).toEqual(shared.panels);
    expect(face.panels.slice(shared.panels.length).map((panel) => panel.id)).toEqual(['search-list']);
    expect(face.panels.findIndex((panel) => panel.id === 'search-list')).toBeGreaterThan(face.panels.findIndex((panel) => panel.kind === 'dim'));
    expect(face.icons).toEqual(shared.icons);
  });
  it('the screen underneath is cut away under the list: an icon of it whose centre stands there is not handed and any other is; the list\'s own are handed, and another glass panel\'s with them', () => {
    // Two icons a screen: one whose centre stands inside the list (10, 20, 300 by 200), one beside it.
    const two: IconsOf = (given) => [
      { id: `${given.address.route}:inside`, rect: { x: 100, y: 100, width: 24, height: 24 }, code: 'I01', state: 'rest', phase: 1 },
      { id: `${given.address.route}:beside`, rect: { x: 400, y: 100, width: 24, height: 24 }, code: 'I01', state: 'rest', phase: 1 },
    ];
    const ids = faceOf(props(at('#/search')), at('#/wind'), wide, two, panelsOf).icons.map((icon) => icon.id);
    expect(ids).not.toContain(`${UNDER_ID}wind:inside`);
    expect(ids).toContain(`${UNDER_ID}wind:beside`);
    // Restated Dec 11, 2026 (the stand-in `icons-on-panels` ended). Old: `STAND_IN_ICONS_ON_PANELS` true,
    // `ICONS_DRAWN_OVER` Search's list, lit row and ground, and an icon on any other glass panel of its screen not
    // handed. New: every icon of the screen in view is handed, named with the panel it stands on.
    expect(ids).toContain('search:inside');
    expect(ids).toContain('search:beside');
    expect(faceOf(props(at('#/search')), at('#/wind'), wide, two, panelsOf).icons.find((icon) => icon.id === 'search:inside')?.panel).toBe('search-list');
    const other: PanelsOf = (given) => (given.address.route === 'search' ? [{ id: 'another-glass', rect: { x: 10, y: 20, width: 300, height: 200 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1 }] : []);
    const handed = faceOf(props(at('#/search')), at('#/wind'), wide, two, other).icons;
    expect(handed.find((icon) => icon.id === 'search:inside')?.panel).toBe('another-glass');
    expect(handed.map((icon) => icon.id)).toContain('search:beside');
    // With no panels of the screen handed, every icon of the screen in view is.
    expect(faceOf(props(at('#/search')), at('#/wind'), wide, two, null).icons.map((icon) => icon.id)).toContain('search:inside');
    // With no list handed, nothing of the screen underneath is cut.
    expect(faceOf(props(at('#/search')), at('#/wind'), wide, two, null).icons.map((icon) => icon.id)).toContain(`${UNDER_ID}wind:inside`);
  });
  it('every icon names the glass panel its centre stands on, the last of those handed, and none where it stands on none (the stage\'s `WorldIcon.panel`)', () => {
    const panels = [
      { id: 'a', kind: 'glass', rect: { x: 0, y: 0, width: 200, height: 100 } },
      { id: 'a:lit', kind: 'glass', rect: { x: 10, y: 10, width: 50, height: 50 } },
      { id: 'dim', kind: 'dim', rect: { x: 0, y: 0, width: 1000, height: 1000 } },
    ] as unknown as Parameters<typeof onPanel>[1];
    expect(onPanel({ rect: { x: 20, y: 20, width: 10, height: 10 } }, panels).panel).toBe('a:lit');
    expect(onPanel({ rect: { x: 120, y: 20, width: 10, height: 10 } }, panels).panel).toBe('a');
    expect('panel' in onPanel({ rect: { x: 500, y: 500, width: 10, height: 10 } }, panels)).toBe(false);
    // On the page: the field's magnifier stands on the field's panel, and so it is handed.
    const face = faceOf(props(at('#/')), null, wide, () => [], null);
    expect(face.icons.find((icon) => icon.id === 'search-field:glyph')?.panel).toBe('search-field');
    // An icon of the screen that stands on no panel names none.
    const beside: IconsOf = () => [{ id: 'now:beside', rect: { x: 400, y: 400, width: 24, height: 24 }, code: 'I01', state: 'rest', phase: 1 }];
    expect(faceOf(props(at('#/')), null, wide, beside, null).icons.find((icon) => icon.id === 'now:beside')).not.toHaveProperty('panel');
  });
  it('are none off the screen that has them, with no interface, and with no function given', () => {
    expect(faceOf(props(at('#/wind')), null, wide, iconsOf, panelsOf)).toEqual(faceOf(props(at('#/wind')), null, wide, iconsOf));
    expect(faceOf(props(at('?mode=capture&ui=0#/search')), null, wide, iconsOf, panelsOf).panels).toEqual([]);
    expect(faceOf(props(at('#/search')), at('#/wind'), wide, iconsOf, null)).toEqual(faceOf(props(at('#/search')), at('#/wind'), wide, iconsOf));
  });
});

describe('a pressed panel on the canvas (D24, MOTION 9.6)', () => {
  /** The runtime's touch at a motion time, from the motion's own functions, as `runtime.drawn.touch` reads it. */
  const reading = (touched: Touched | null, bars: number) => ({ read: (id: string) => (touched !== null && touched.id === id ? touchedAt(touched, bars) : null) });
  const face = (hash: string, touched: Touched | null, bars: number, frame = desktop) =>
    faceOf({ ...props(at(hash), frame), touch: reading(touched, bars) }, null, wide, null, null);
  const state = (panels: { id: string; state: string }[], id: string) => panels.find((panel) => panel.id === id)?.state;

  it('the tab pill held pressed takes `pressed` within the frame and for as long as it is held; its lit pill keeps `chosen` and every other panel rests', () => {
    const held = touchPress(null, 'tab-pill', [704, 40], 2);
    expect(state(face('#/', held, 1.99).panels, 'tab-pill')).toBe('rest');
    for (const bars of [2, 2.01, 2.25, 9]) {
      const panels = face('#/', held, bars).panels;
      expect(state(panels, 'tab-pill'), `bar ${bars}`).toBe('pressed');
      expect(state(panels, 'tab-pill:now'), `bar ${bars}`).toBe('chosen');
      expect(state(panels, 'search-field'), `bar ${bars}`).toBe('rest');
    }
    // Nothing else of the answer changes: the same panels in the same places.
    const rest = face('#/', null, 2).panels;
    const bare = (panels: InterfacePanel[]) => panels.map(({ touch: _touch, ...panel }) => ({ ...panel, state: '' }));
    expect(bare(face('#/', held, 2).panels)).toEqual(bare(rest));
  });

  it('pressed under a hover is pressed; a hover alone and the release back to rest are not', () => {
    const hovered = touchHover(null, 'tab-pill', 1);
    expect(state(face('#/', hovered, 1.5).panels, 'tab-pill')).toBe('rest');
    const both = touchPress(hovered, 'tab-pill', [704, 40], 2);
    expect(state(face('#/', both, 2.05).panels, 'tab-pill')).toBe('pressed');
    const lifted = touchRelease(touchPress(null, 'tab-pill', [704, 40], 2), 3);
    expect(state(face('#/', lifted, 3.1).panels, 'tab-pill')).toBe('rest');
    expect(state(face('#/', lifted, 5).panels, 'tab-pill')).toBe('rest');
    expect(pressHeld('tab-pill', null)).toBe(false);
  });

  it('the shares of a touch ride on the panel: the hover over half a beat, the press whole at once, both back in a beat (MOTION 9.6)', () => {
    const touch = (touched: Touched | null, bars: number, id = 'back-pill') => face('#/wind', touched, bars).panels.find((panel) => panel.id === id)?.touch;
    const BEAT = 1 / 4;
    const at: [number, number] = [60, 40];
    // At rest nothing is handed, and no other panel ever carries a touch.
    expect(touch(null, 1)).toBeUndefined();
    const hovered = touchHover(null, 'back-pill', 1);
    expect(touch(hovered, 1)).toBeUndefined();
    const part = touch(hovered, 1 + BEAT / 8)!;
    expect(part.press).toBe(0);
    expect(part.hover).toBeGreaterThan(0.25);
    expect(part.hover).toBeLessThan(1);
    expect(touch(hovered, 1 + BEAT / 2)).toEqual({ hover: 1, press: 0 });
    expect(face('#/wind', hovered, 1 + BEAT / 8).panels.filter((panel) => panel.touch !== undefined).map((panel) => panel.id)).toEqual(['back-pill']);
    // Pressed from rest and from under a hover: the press is whole in the frame it is set in.
    // Restated Dec 11, 2026 (the stand-in `ring-of-light` ended). Old: `{ hover, press }` alone. New: the ring of light
    // of the press rides with them, at share 0 from the point pressed, in the frame the press is set in.
    expect(touch(touchPress(null, 'back-pill', at, 2), 2)).toEqual({ hover: 0, press: 1, ring: { share: 0, atPx: at } });
    expect(touch(touchPress(hovered, 'back-pill', at, 2), 2)).toEqual({ hover: 1, press: 1, ring: { share: 0, atPx: at } });
    // A finger lifted: the press goes back with `spring`, a hair past rest on the way, and is gone on the beat.
    const lifted = touchRelease(touchPress(null, 'back-pill', at, 2), 3);
    const first = touch(lifted, 3 + BEAT / 10)!;
    expect(first.hover).toBe(0);
    expect(first.press).toBeGreaterThan(0);
    expect(first.press).toBeLessThan(1);
    let least = 1;
    for (let i = 1; i < 100; i += 1) least = Math.min(least, touch(lifted, 3 + (BEAT * i) / 100)?.press ?? 0);
    expect(least).toBeLessThan(0);
    expect(least).toBeGreaterThanOrEqual(-0.05 - 1e-9);
    expect(touch(lifted, 3 + BEAT)).toBeUndefined();
    // A pointer that leaves while it presses: the hover and the press go back together.
    const left = touch(touchLeave(touchPress(hovered, 'back-pill', at, 2), 3), 3 + BEAT / 10)!;
    expect(left.hover).toBeCloseTo(left.press, 9);
    expect(left.hover).toBeLessThan(1);
    // A mouse lifted over the panel: the motion's own `touchRelease` stands it on its hover within the frame.
    expect(touch(touchRelease(touchPress(hovered, 'back-pill', at, 2), 3), 3)).toEqual({ hover: 1, press: 0 });
    expect(touchShares('back-pill', null)).toBeNull();
  });

  it('the tab pill only holds controls: it is pressed with them and has no hover of its own', () => {
    const touch = (touched: Touched | null, bars: number) => face('#/', touched, bars).panels.find((panel) => panel.id === 'tab-pill')?.touch;
    const hovered = touchHover(null, 'tab-pill', 1);
    expect(touch(hovered, 1.125)).toBeUndefined();
    // Restated Dec 11, 2026 (the stand-in `ring-of-light` ended). Old: `{ hover: 0, press: 1 }` alone. New: with the ring.
    expect(touch(touchPress(hovered, 'tab-pill', [704, 40], 2), 2)).toEqual({ hover: 0, press: 1, ring: { share: 0, atPx: [704, 40] } });
    expect(touch(touchPress(null, 'tab-pill', [704, 40], 2), 2)).toEqual({ hover: 0, press: 1, ring: { share: 0, atPx: [704, 40] } });
  });

  it('the Back pill by its own part, and the iPhone search button by the field\'s part it stands in', () => {
    expect(state(face('#/wind', touchPress(null, 'back-pill', [60, 40], 0), 0).panels, 'back-pill')).toBe('pressed');
    const button = face('#/', touchPress(null, 'search-field', [350, 80], 0), 0, iphone).panels;
    expect(state(button, 'search-button')).toBe('pressed');
    expect(state(button, 'tab-pill')).toBe('rest');
  });

  it('a capture frame\'s `look` gives a glass control\'s panel its hover or pressed state, and no other panel', () => {
    const capture = (query: string, frame = desktop) => faceOf(props(at(`?mode=capture&${query}`), frame), null, wide, null).panels;
    expect(state(capture('look=back,hover#/wind'), 'back-pill')).toBe('hover');
    expect(state(capture('look=back,pressed#/wind'), 'back-pill')).toBe('pressed');
    expect(state(capture('look=search-button,hover#/', iphone), 'search-button')).toBe('hover');
    // A tab word is type on the pill, not a glass control: its look is the type's alone, and the lit pill keeps `chosen`.
    const tab = capture('look=tab:map,hover#/');
    expect(state(tab, 'tab-pill')).toBe('rest');
    expect(state(tab, 'tab-pill:now')).toBe('chosen');
    // Pressed, the word's pill is pressed with it; the lit fill keeps `chosen`.
    const held = capture('look=tab:map,pressed#/');
    expect(state(held, 'tab-pill')).toBe('pressed');
    expect(state(held, 'tab-pill:now')).toBe('chosen');
    // Live the address holds no look.
    expect(state(faceOf(props(at('?look=back,hover#/wind')), null, wide, null).panels, 'back-pill')).toBe('rest');
  });
});

// The opening on the canvas's glass (MOTION 9.3: "beats 5 to 8 the interface arrives, a quarter beat apart", the tab
// pill last). MEASURED Dec 11, 2026 (CAPTURE, Desktop 1408): the tab pill's and the search field's glass stood whole
// from the first frame, so the blue opened onto bare glass three beats before the words on it.
describe('the shared controls\' glass in the opening', () => {
  const opening = (pill: number) => ({ state: 'opening' as const, parts: { condition: 1, readings: 1, hours: 1, week: 1, 'tab-pill': pill }, numbers: true, words: false });
  const during = (pill: number | null, frame = desktop): ScreenProps => ({ ...props(at('#/'), frame), opening: pill === null ? null : opening(pill) });
  const phases = (given: ScreenProps) => faceOf(given, null, wide, null).panels.map((panel) => panel.phase);
  it('is whole with no opening', () => {
    const face = faceOf(during(null), null, wide, null);
    expect(face.panels.length).toBeGreaterThan(0);
    expect(face.panels.every((panel) => panel.phase === 1)).toBe(true);
    expect(face.icons.every((icon) => icon.phase === 1)).toBe(true);
  });
  it('is not there until the controls arrive, and arrives with them: every panel and every icon on it by the tab pill\'s share', () => {
    expect(phases(during(0)).every((phase) => phase === 0)).toBe(true);
    expect(phases(during(0.25)).every((phase) => phase === 0.25)).toBe(true);
    expect(phases(during(1)).every((phase) => phase === 1)).toBe(true);
    expect(faceOf(during(0.25), null, wide, null).icons.every((icon) => icon.phase === 0.25)).toBe(true);
    expect(faceOf(during(0.5), null, wide, null).panels.map((panel) => panel.id)).toEqual(faceOf(during(null), null, wide, null).panels.map((panel) => panel.id));
  });
  it('holds on iPhone as on Desktop', () => {
    expect(phases(during(0, iphone)).every((phase) => phase === 0)).toBe(true);
    expect(phases(during(null, iphone)).every((phase) => phase === 1)).toBe(true);
  });
});

describe('the tab pill in a reduced fade between a screen that has it and one that has not', () => {
  it('goes with the side that has it and is drawn with the other side where only that one has it', () => {
    // The page stands on Storm (it has the pill), the Warning's side has none: the pill is there as much as Storm's side is.
    expect(fadePill({ own: 0.7, otherShare: 0.3 }, true, false)).toEqual({ own: 0.7, other: null });
    // Past the half the page stands on the Warning: Storm's pill is drawn with Storm's side, at that side's share.
    expect(fadePill({ own: 0.6, otherShare: 0.4 }, false, true)).toEqual({ own: 1, other: 0.4 });
    // At the turn the two readings meet: nothing is whole on one frame and gone on the next.
    expect(fadePill({ own: 0.5, otherShare: 0.5 }, true, false).own).toBe(fadePill({ own: 0.5, otherShare: 0.5 }, false, true).other);
  });
  it('stays whole, once, where both sides have it, neither has, or nothing fades', () => {
    expect(fadePill({ own: 0.3, otherShare: 0.7 }, true, true)).toEqual({ own: 1, other: null });
    expect(fadePill({ own: 0.3, otherShare: 0.7 }, false, false)).toEqual({ own: 1, other: null });
    expect(fadePill(null, true, false)).toEqual({ own: 1, other: null });
  });
});
