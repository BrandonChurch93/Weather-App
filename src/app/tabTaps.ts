// A VISITOR'S TAPS ON THE TABS (the lead's order of Dec 28, 2026, 6:18 PM MST: "hold the previous view until the next
// is ready; the tab highlight never runs ahead of the page; rapid taps settle on the LAST tap").
//
// A tap does not move the page at once: the readings of the page in sight leave first (`leave`), and the page moves
// once they are out (`outMs`). Between the two the tab tapped is only WAITED for (`waiting`): the address has not
// moved, so nothing that is laid by the address (the page, its artwork, the tab lit) has either. A tap in that wait
// takes the one before's place, so however fast the taps come one move is made, to the tab tapped last; a tap on the
// tab of the page in sight calls the move off.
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
}

export interface TabTaps {
  /** The tab a tap waits to move to; null when none does. */
  waiting: () => VisitorTab | null;
  tap: (tab: VisitorTab) => void;
}

export function createTabTaps(options: TabTapsOptions): TabTaps {
  let waiting: VisitorTab | null = null;
  return {
    waiting: () => waiting,
    tap: (tab) => {
      if (!options.alive()) return;
      const page = pageOfTab(tab, options.route());
      // The page in sight is the one asked for: a move that waited is called off, and its readings come back.
      if (options.route() === page) { if (waiting !== null) { waiting = null; options.render(); } return; }
      if (!options.shown()) { waiting = null; options.go(page); return; }
      const first = waiting === null;
      waiting = tab;
      // The readings are already on their way out for the tap before: this one only takes its place.
      if (!first) return;
      options.leave();
      options.render();
      options.after(options.outMs, () => {
        const to = waiting;
        if (to === null || !options.alive()) return;
        waiting = null;
        // Read again here: the address may have moved in the wait (the browser's Back, a place chosen).
        const next = pageOfTab(to, options.route());
        if (options.route() !== next) options.go(next); else options.render();
      });
    },
  };
}
