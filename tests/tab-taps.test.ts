// A VISITOR'S TAPS ON THE TABS SETTLE ON THE LAST ONE (src/app/tabTaps.ts; the lead's review of Dec 28, 2026, 6:18 PM
// MST, on a rented Tesla T4: after the taps Forecast, Map, Places, Now, Map, Now "tab Now is lit but the Map page is
// on screen ... with NO land drawn", on the phone and on the desktop). Two faults made that picture, both MEASURED on
// this sandbox with software drawing named as a card (820 by 1180, the same six taps): the interface was laid by the
// frames of a 3D picture still out of sight, which stood still while the card was asked for programs (the Places page
// under a lit Now tab four seconds after the tap), and once that card was let go what its last frame stood on was
// kept for good (the Map's headline, layers, legend, time bar and chips under a lit Now tab). Here: the taps' own rule,
// and that the page lays the tab, the page and the Map's land by one address.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createTabTaps, pageOfTab, tabOfRoute, type TabPage } from '../src/app/tabTaps';
import type { VisitorTab } from '../src/ui/frame/VisitorNavigation';

const OUT_MS = 170;

/** A page of one address, one clock and the readings' curtain: what the taps are given by src/app/main.tsx. */
function page(shown = true) {
  let route = 'now', nowMs = 0, alive = true;
  const went: TabPage[] = [], waits: { at: number; step: () => void }[] = [];
  let left = 0, drawn = 0;
  const taps = createTabTaps({
    route: () => route,
    go: (to) => { route = to; went.push(to); },
    shown: () => shown,
    alive: () => alive,
    leave: () => { left += 1; },
    render: () => { drawn += 1; },
    after: (ms, step) => { waits.push({ at: nowMs + ms, step }); },
    outMs: OUT_MS,
  });
  /** The clock goes on `ms`: the waits that fall due are run, in order. */
  const pass = (ms: number): void => {
    nowMs += ms;
    for (;;) {
      const due = waits.filter((wait) => wait.at <= nowMs).sort((a, b) => a.at - b.at)[0];
      if (!due) return;
      waits.splice(waits.indexOf(due), 1);
      due.step();
    }
  };
  return {
    taps, pass, went,
    route: () => route,
    /** The tab the bar lights: the page laid by the address, never the tab tapped. */
    lit: () => tabOfRoute(route),
    left: () => left, drawn: () => drawn,
    move: (to: string) => { route = to; },
    end: () => { alive = false; },
  };
}

const SIX: VisitorTab[] = ['forecast', 'map', 'places', 'now', 'map', 'now'];

describe('a visitor\'s taps on the tabs', () => {
  it('names the tab of every route and the page of every tab', () => {
    expect(['now', 'tonight', 'week', 'map', 'places', 'search', 'wind'].map(tabOfRoute)).toEqual(['now', 'forecast', 'forecast', 'map', 'places', 'now', 'now']);
    expect(pageOfTab('forecast', 'now')).toBe('tonight');
    expect(pageOfTab('forecast', 'week')).toBe('week'); // the one of its two the visitor left it on
    expect((['now', 'map', 'places'] as const).map((tab) => pageOfTab(tab, 'tonight'))).toEqual(['now', 'map', 'places']);
  });

  it('holds the page, and the tab lit with it, until the readings have left; then moves both in one step', () => {
    const p = page();
    p.taps.tap('map');
    expect(p.left()).toBe(1);
    expect([p.route(), p.lit(), p.taps.waiting()]).toEqual(['now', 'now', 'map']);
    p.pass(OUT_MS - 1);
    expect([p.route(), p.lit()]).toEqual(['now', 'now']);
    p.pass(1);
    expect([p.route(), p.lit(), p.taps.waiting()]).toEqual(['map', 'map', null]);
    expect(p.went).toEqual(['map']);
  });

  it('settles on Now after Forecast, Map, Places, Now, Map, Now, however fast or slow the taps come', () => {
    for (const gapMs of [0, 1, 16, 60, 169, 170, 171, 240, 400, 2500]) {
      const p = page();
      for (const tab of SIX) {
        p.taps.tap(tab);
        // At every instant the tab lit is the tab of the page the address stands on.
        expect(p.lit()).toBe(tabOfRoute(p.route()));
        p.pass(gapMs);
        expect(p.lit()).toBe(tabOfRoute(p.route()));
      }
      p.pass(10_000);
      expect([gapMs, p.route(), p.lit(), p.taps.waiting()]).toEqual([gapMs, 'now', 'now', null]);
    }
  });

  it('makes one move for taps that come inside one wait: to the tab tapped last', () => {
    const p = page();
    for (const tab of ['forecast', 'map', 'places'] as const) { p.taps.tap(tab); p.pass(40); }
    expect([p.route(), p.left()]).toEqual(['now', 1]); // the readings left once
    p.pass(OUT_MS);
    expect(p.went).toEqual(['places']);
  });

  it('calls the move off where the last tap is the tab of the page in sight: the address never moves', () => {
    const p = page();
    for (const tab of SIX) p.taps.tap(tab); // all inside one wait, from Now and back to Now
    expect(p.taps.waiting()).toBeNull();
    p.pass(10_000);
    expect(p.went).toEqual([]);
    expect(p.route()).toBe('now');
  });

  it('reads the address again when the wait is over (the browser\'s Back, a place chosen in the wait)', () => {
    const p = page();
    p.taps.tap('map');
    p.move('map');
    p.pass(OUT_MS);
    expect(p.went).toEqual([]); // already there: drawn again, not moved
    expect(p.taps.waiting()).toBeNull();
    const q = page();
    q.move('week');
    q.taps.tap('now'); q.taps.tap('forecast');
    expect(q.taps.waiting()).toBeNull(); // Forecast is where the page stands
  });

  it('moves at once before a scene is in sight, and not at all on a page that has ended', () => {
    const early = page(false);
    early.taps.tap('places');
    expect([early.route(), early.left()]).toEqual(['places', 0]);
    const ended = page();
    ended.taps.tap('map');
    ended.end();
    ended.pass(OUT_MS);
    ended.taps.tap('places');
    expect(ended.went).toEqual([]);
  });

  it('is what the page uses, and the tab, the page and the Map\'s land are laid by one address', () => {
    const main = readFileSync('src/app/main.tsx', 'utf8');
    expect(main).toContain('const tabTaps = createTabTaps({');
    expect(main).toContain('const onTab = (tab: VisitorTab): void => { pressed(); tabTaps.tap(tab); };');
    // Behind the simple picture the 3D picture is made, and takes its place, only while the visitor is still.
    expect(main).toContain('(readingsWait !== null || !visitorStill(REST_BEFORE_3D_MS))');
    expect(main).toContain('readingsWait === null && visitorStill(STILL_BEFORE_HANDOVER_MS)');
    // The tab lit follows the page laid, not the tap.
    expect(main).toContain('const selected: VisitorTab = tabOfRoute(shownAddress().route);');
    expect(main).not.toMatch(/selected: VisitorTab = (?:pendingTab|tabTaps\.waiting\(\))/);
    // The Map's land stands by the address as its words do: not by the tab tapped.
    expect(main).not.toContain("selected === 'map' && !choosing");
    expect(main.split("at.route === 'map' && !choosing && !canvasGlass").length - 1).toBe(2);
    // A 3D picture out of sight does not lay the interface, and one let go leaves nothing of its last frame.
    expect(main).toContain('const unseenBehind = (): boolean => visitor && !visitorFrameReady;');
    expect(main).toContain('const shownAddress = (): Readonly<Address> => shownSeen() ?? store.address();');
    const release = main.slice(main.indexOf('function releaseVisitorGraphics()'), main.indexOf('function visitorRatio('));
    for (const line of ['shown = null;', 'shownView = null;', 'frameTime = null;', 'landNow = 0;']) expect(release).toContain(line);
  });
});
