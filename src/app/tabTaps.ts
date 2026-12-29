// A VISITOR'S TAPS ON THE TABS (the lead's orders of Dec 28, 2026: 6:18 PM MST, "hold the previous view until the next
// is ready; rapid taps settle on the LAST tap"; 7:53 PM MST, a rented Tesla T4, "the tapped tab lights at the tap
// (within one frame), and the old page's picture stays until the new one can be shown, so there is never an empty
// sea/sky page").
//
// THE TAB TAPPED IS LIT AT THE TAP (`lit`): it is the visitor's own word, and it answers in the frame of the tap. The
// page does not move at the tap; between the two the tab tapped is WAITED for (`waiting`), and the address has not
// moved, so nothing laid by the address (the page, its artwork) has either. One of two waits, by what draws the page:
//  - the page asked for is made ready BEHIND the one in sight (`ahead`: the 3D picture, whose programs the card must
//    build first). The page in sight stays whole, picture and readings, until the one asked for can be shown, and at
//    most `mostMs`; then the address moves and the two change places by the view's own move.
//  - nothing is made ahead (the simple pictures; `ahead` gives null): the readings of the page in sight leave first
//    (`leave`), and the page moves once they are out (`outMs`).
// A tap in the wait takes the one before's place, so however fast the taps come one move is made, to the tab tapped
// last; a tap on the tab of the page in sight calls the move off.
import type { VisitorTab } from '../ui/frame/VisitorNavigation';

/** The routes a tab stands for; Forecast keeps the one of its two the visitor left it on. */
export type TabPage = 'now' | 'tonight' | 'week' | 'map' | 'places';

/** The tab a route is under: what the bar lights for the page laid by that route. */
export function tabOfRoute(route: string): VisitorTab {
  return route === 'tonight' || route === 'week' ? 'forecast' : route === 'map' ? 'map' : route === 'places' ? 'places' : 'now';
}

/** The page a tap on `tab` asks for, from the route the address stands on. */
export function pageOfTab(tab: VisitorTab, route: string): TabPage {
  return tab === 'forecast' ? (route === 'week' ? 'week' : 'tonight') : tab;
}

/** The page of the tab after the one `route` is under, in the bar's order (Now, Forecast, Map, Places; Now after Places). */
export function nextTabPage(route: string): TabPage {
  const order: readonly VisitorTab[] = ['now', 'forecast', 'map', 'places'];
  return pageOfTab(order[(order.indexOf(tabOfRoute(route)) + 1) % order.length], route);
}

export interface TabTapsOptions {
  /** The route the address stands on. */
  route: () => string;
  /** Moves the address. */
  go: (page: TabPage) => void;
  /** Whether a scene of the place is in sight: before it there are no readings to wait for and the address moves at once. */
  shown: () => boolean;
  /** Whether the page still stands (not disposed, a place chosen). */
  alive: () => boolean;
  /** The readings of the page in sight leave. */
  leave: () => void;
  /** The interface is drawn again. */
  render: () => void;
  /** `step` after `ms` of the page's one clock. */
  after: (ms: number, step: () => void) => void;
  /** How long the readings take to leave. */
  outMs: number;
  /**
   * The page asked for is made ready behind the one in sight, which stays whole meanwhile: begins making `page`
   * ready and gives the question whether it is. Null (or not given): nothing is made ahead, the readings leave.
   */
  ahead?: (page: TabPage) => (() => boolean) | null;
  /** The page's one clock, ms: what `mostMs` is counted against. */
  now?: () => number;
  /** The longest a page made ahead is waited for before the address moves all the same. */
  mostMs?: number;
  /**
   * With pages made ahead: the address does not move sooner than this after the LAST tap, ready or not. A page ready at
   * the tap (the next tab is made ahead at rest) moved the address at once, and the taps after it began further moves
   * one after another, each the view's own move of some seconds with the readings out (the lead's run of Dec 28,
   * 2026, 9:16 PM MST, a rented Tesla T4: six taps 150 ms apart, the readings out in all 45 samples of the 4.5 s
   * after). The page in sight stays whole meanwhile and the tab tapped is lit, as in every wait here.
   */
  settleMs?: number;
}

export interface TabTaps {
  /** The tab a tap waits to move to; null when none does. */
  waiting: () => VisitorTab | null;
  /** The tab the bar lights for the address on `route`: the tab tapped from the tap on, else the tab of the route. */
  lit: (route: string) => VisitorTab;
  tap: (tab: VisitorTab) => void;
}

export function createTabTaps(options: TabTapsOptions): TabTaps {
  let waiting: VisitorTab | null = null;
  /** Whether the page waited for is ready (`ahead`); null where the readings left and the page moves after `outMs`. */
  let ready: (() => boolean) | null = null;
  let from = 0;
  /** When the last tap of the wait came. */
  let last = 0;
  const now = options.now ?? (() => 0);
  /** The wait is over: the address moves to the tab tapped last. */
  const move = (): void => {
    const to = waiting;
    if (to === null || !options.alive()) return;
    waiting = null;
    ready = null;
    // Read again here: the address may have moved in the wait (the browser's Back, a place chosen).
    const next = pageOfTab(to, options.route());
    if (options.route() !== next) options.go(next); else options.render();
  };
  /** Asked again each turn of the display while the page asked for is made ready. */
  const look = (): void => {
    if (waiting === null || !options.alive()) return;
    if (ready !== null && (now() - last < (options.settleMs ?? 0) || (!ready() && now() - from < (options.mostMs ?? 0)))) { options.after(0, look); return; }
    move();
  };
  return {
    waiting: () => waiting,
    lit: (route) => waiting ?? tabOfRoute(route),
    tap: (tab) => {
      if (!options.alive()) return;
      const page = pageOfTab(tab, options.route());
      // The page in sight is the one asked for: a move that waited is called off (readings that left come back), and its tab is lit again.
      if (options.route() === page) { if (waiting !== null) { waiting = null; ready = null; options.render(); } return; }
      if (!options.shown()) { waiting = null; ready = null; options.go(page); return; }
      const first = waiting === null;
      waiting = tab;
      last = now();
      if (!first) {
        // A wait is in hand for the tap before: this one takes its place, and where pages are made ahead its page is the one made.
        if (ready !== null) ready = options.ahead?.(page) ?? (() => true);
        options.render();
        return;
      }
      from = now();
      ready = options.ahead?.(page) ?? null;
      if (ready !== null) {
        // The page in sight stays whole; only the tab answers, at once.
        options.render();
        options.after(0, look);
        return;
      }
      options.leave();
      options.render();
      options.after(options.outMs, move);
    },
  };
}
