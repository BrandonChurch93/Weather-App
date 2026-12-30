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
import { createTabTaps, nextTabPage, pageOfTab, tabOfRoute, type TabPage } from '../src/app/tabTaps';
import type { VisitorTab } from '../src/ui/frame/VisitorNavigation';

const OUT_MS = 170;

const MOST_MS = 5000;

/**
 * A page of one address, one clock and the readings' curtain: what the taps are given by src/app/main.tsx.
 * `madeAhead`: the 3D picture is the one in sight, so the page tapped is made ready behind it; `made` says which are.
 */
function page(shown = true, madeAhead: { made: Set<TabPage>; asked: TabPage[] } | null = null, settleMs = 0) {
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
    after: (ms, step) => { waits.push({ at: nowMs + Math.max(ms, 1), step }); },
    outMs: OUT_MS,
    ahead: (to) => { if (madeAhead === null) return null; madeAhead.asked.push(to); return () => madeAhead.made.has(to); },
    now: () => nowMs,
    mostMs: MOST_MS,
    settleMs,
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
    /** The tab the bar lights: the tab tapped from the tap on, else the tab of the address. */
    lit: () => taps.lit(route),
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

  it('names the page of the next tab in the bar\'s order, Now after Places: the one view made behind the page at rest', () => {
    expect(['now', 'tonight', 'week', 'map', 'places', 'search'].map(nextTabPage)).toEqual(['tonight', 'map', 'map', 'places', 'now', 'tonight']);
    const main = readFileSync('src/app/main.tsx', 'utf8');
    // In sight: the next tab alone. Behind the simple picture: every other tab, in the bar's order, before the 3D picture is shown.
    expect(main).toContain('const tabs = visitor && sceneShown && !visitorFrameReady ? 3 : 1;');
    expect(main).toContain('for (let at = 0; at < tabs; at += 1, route = nextTabPage(route)) {');
    expect(main).not.toContain("for (const route of ['tonight', 'week', 'map', 'places', 'now'] as const)");
  });

  it('lights the tab tapped at the tap, and holds the page until the readings have left', () => {
    const p = page();
    p.taps.tap('map');
    expect(p.left()).toBe(1);
    expect([p.route(), p.lit(), p.taps.waiting()]).toEqual(['now', 'map', 'map']);
    expect(p.drawn()).toBe(1); // drawn again in the tap's own turn: the pill moves in the frame of the tap
    p.pass(OUT_MS - 1);
    expect([p.route(), p.lit()]).toEqual(['now', 'map']);
    p.pass(1);
    expect([p.route(), p.lit(), p.taps.waiting()]).toEqual(['map', 'map', null]);
    expect(p.went).toEqual(['map']);
  });

  it('settles on Now after Forecast, Map, Places, Now, Map, Now, however fast or slow the taps come', () => {
    for (const ahead of [false, true]) for (const gapMs of [0, 1, 16, 60, 169, 170, 171, 240, 400, 2500]) {
      const p = page(true, ahead ? { made: new Set<TabPage>(['now', 'tonight', 'map', 'places']), asked: [] } : null);
      for (const tab of SIX) {
        p.taps.tap(tab);
        // At every instant the tab lit is the tab tapped last.
        expect(p.lit()).toBe(tab);
        p.pass(gapMs);
        expect(p.lit()).toBe(tab);
      }
      p.pass(10_000);
      expect([gapMs, p.route(), p.lit(), p.taps.waiting()]).toEqual([gapMs, 'now', 'now', null]);
    }
  });

  it('where pages are made ahead (the 3D picture in sight): the page in sight stays whole, readings and all, until the one tapped is ready', () => {
    const made = new Set<TabPage>(), asked: TabPage[] = [];
    const p = page(true, { made, asked });
    p.taps.tap('map');
    expect([p.route(), p.lit(), p.left(), asked]).toEqual(['now', 'map', 0, ['map']]); // the tab at once; the readings do not leave
    p.pass(1200);
    expect([p.route(), p.left(), p.taps.waiting()]).toEqual(['now', 0, 'map']); // however long the card takes, short of `mostMs`
    made.add('map');
    p.pass(2);
    expect([p.route(), p.lit(), p.left(), p.taps.waiting()]).toEqual(['map', 'map', 0, null]);
    expect(p.went).toEqual(['map']);
  });

  it('where pages are made ahead: a tap in the wait has ITS page made, one move is made, and a page never ready is gone to after the longest wait', () => {
    const made = new Set<TabPage>(), asked: TabPage[] = [];
    const p = page(true, { made, asked });
    p.taps.tap('forecast'); p.pass(100);
    p.taps.tap('map'); p.pass(100);
    p.taps.tap('places');
    expect([p.route(), p.lit(), asked]).toEqual(['now', 'places', ['tonight', 'map', 'places']]);
    made.add('tonight'); made.add('map'); // the pages tapped before are ready: not what is waited for
    p.pass(500);
    expect(p.went).toEqual([]);
    made.add('places');
    p.pass(2);
    expect(p.went).toEqual(['places']);
    // Never ready (a card that does not answer): the address moves after `mostMs`, counted from the first tap of the wait.
    const q = page(true, { made: new Set<TabPage>(), asked: [] });
    q.taps.tap('map');
    q.pass(MOST_MS - 5);
    expect(q.route()).toBe('now');
    q.pass(10);
    expect([q.route(), q.lit(), q.left()]).toEqual(['map', 'map', 0]);
    // Called off: the tab of the page in sight is lit again and nothing moves.
    const r = page(true, { made: new Set<TabPage>(), asked: [] });
    r.taps.tap('map'); r.pass(50); r.taps.tap('now');
    expect([r.lit(), r.taps.waiting()]).toEqual(['now', null]);
    r.pass(10_000);
    expect(r.went).toEqual([]);
  });

  it('where pages are made ahead and every page is ready at its tap: the taps of a fast hand make one move, or none', () => {
    const ALL = new Set<TabPage>(['now', 'tonight', 'week', 'map', 'places']);
    // Without the wait after a tap a page ready at its tap moves the address at once: six taps, a move begun at nearly each.
    const before = page(true, { made: ALL, asked: [] });
    for (const tab of SIX) { before.taps.tap(tab); before.pass(150); }
    expect(before.went.length).toBeGreaterThan(3);
    // With it (the lead's check: 150 ms between taps) the last tap is the page in sight: nothing moves, its tab is lit.
    const p = page(true, { made: ALL, asked: [] }, 220);
    for (const tab of SIX) { p.taps.tap(tab); p.pass(150); }
    p.pass(2000);
    expect([p.went, p.route(), p.lit(), p.left(), p.taps.waiting()]).toEqual([[], 'now', 'now', 0, null]);
    // Ending on another tab: one move, to it, 220 ms after the last tap and not before.
    const q = page(true, { made: ALL, asked: [] }, 220);
    for (const tab of ['forecast', 'map', 'places'] as const) { q.taps.tap(tab); q.pass(150); }
    expect([q.went, q.lit()]).toEqual([[], 'places']);
    q.pass(60);
    expect(q.went).toEqual([]);
    q.pass(15);
    expect([q.went, q.route(), q.lit()]).toEqual([['places'], 'places', 'places']);
    // One tap alone: the tab at once, the address after the wait; a page not ready by then is waited for as before.
    const one = page(true, { made: ALL, asked: [] }, 220);
    one.taps.tap('map');
    expect([one.lit(), one.route()]).toEqual(['map', 'now']);
    one.pass(215);
    expect(one.route()).toBe('now');
    one.pass(10);
    expect(one.route()).toBe('map');
    const made = new Set<TabPage>();
    const slow = page(true, { made, asked: [] }, 220);
    slow.taps.tap('map'); slow.pass(900);
    expect(slow.route()).toBe('now');
    made.add('map'); slow.pass(2);
    expect(slow.route()).toBe('map');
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
    expect(main).toContain('(readingsWait !== null || !visitorStill(QUIET_BEFORE_CARD_MS))');
    // Nor is the canvas, the program or the card asked for at all before the visitor has been that still.
    expect(main).toContain('wallMs() - restedFrom < REST_BEFORE_3D_MS || !visitorStill(QUIET_BEFORE_CARD_MS)');
    // A scroll or a drag is the visitor's too.
    expect(main).toContain("for (const kind of ['wheel', 'touchmove', 'scroll'] as const) document.addEventListener(kind, pressed");
    // The tries after a tap are not the card's rate at a level.
    expect(main).toContain('if ((walking || tryDue) && judgedFrom !== null) judgedFrom = wallMs();');
    // The two pictures change places once every tab's view is made behind the simple one, the visitor still.
    expect(main).toContain('readingsWait === null && tabsMade && visitorStill(STILL_BEFORE_HANDOVER_MS)');
    // A program the card has built is read with the card at rest, not behind a frame's draws.
    expect(main).toContain('if (visitor && fenced && !walking && !tryDue && !cardBuilds() && unreadAny() && !readBuilt())');
    // The tab lit is the tab tapped from the tap on (the lead's order of 7:53 PM MST), else the tab of the address.
    expect(main).toContain('const selected: VisitorTab = tabTaps.lit(at.route);');
    // Where the 3D picture is in sight the page tapped is made ready behind it, and the readings come from the half of the move.
    expect(main).toContain('ahead: (page) => visitorAhead?.(page) ?? null,');
    expect(main).toContain('settleMs: quickMoves ? 0 : TAP_SETTLE_MS,');
    // The quick moves are a visitor's own (Brandon's word, Dec 28, 2026); `moves=film` keeps the film's to compare.
    expect(main).toContain('const quickMoves = visitor && !/[?&]moves=film(?:&|#|$)/.test(window.location.search);');
    expect(main).toContain('visitorMotion: quickMoves,');
    expect(main).toContain('if (moving !== null && (whole || moving.state.share < MOVE_HALF)) return false;');
    // The Map's land stands by the address as its words do: not by the tab tapped.
    expect(main).not.toContain("selected === 'map' && !choosing");
    // Restated R37 (was: `!canvasGlass` for `mapIsPages()`): the flat map is the page's by one rule, which `?land=3d` adds to (tests/map-land-3d.test.ts).
    expect(main.split("at.route === 'map' && !choosing && mapIsPages()").length - 1).toBe(2);
    // A 3D picture out of sight does not lay the interface, and one let go leaves nothing of its last frame.
    expect(main).toContain('const unseenBehind = (): boolean => visitor && !visitorFrameReady;');
    expect(main).toContain('const shownAddress = (): Readonly<Address> => shownSeen() ?? store.address();');
    const release = main.slice(main.indexOf('function releaseVisitorGraphics()'), main.indexOf('function visitorRatio('));
    for (const line of ['shown = null;', 'shownView = null;', 'frameTime = null;', 'landNow = 0;']) expect(release).toContain(line);
  });
});
