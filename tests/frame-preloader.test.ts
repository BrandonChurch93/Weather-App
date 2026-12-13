// The preloader, the page's half (fault 154; src/app/preloader.ts, src/app/ground.ts, the cover and its one inline
// line in index.html; the lead's rulings of Dec 6, 2026, 10:48 PM MT). The bar never moves back, a list that is
// empty and a time that is spent do not hold the page, the cover goes once; the hour's sky is a formula of the sun's
// height; and index.html's line, which runs before any script of the program, picks the ground the app's own rules
// pick (`openingFor`, `parseAddress`), by the app's own keys and numbers. The page with the card: tests/preloader-page.mjs.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { GROUND_OPENING, KEPT_GROUND, groundOfWorld, isSkyGround, skyGround, skyStops } from '../src/app/ground';
import { OPENING_AWAY_MS, openingFor } from '../src/app/pointer';
import { PRELOADER_FADE_BEATS, PRELOADER_ID, PRELOADER_LEFT_ALONE_SECONDS, PRELOADER_MOST_SECONDS, barFill, coverWithPage, createPreloader, type PreloaderCover } from '../src/app/preloader';
import { loadConfig } from '../src/core/config';
import { OPENING_BLUE } from '../src/motion/settings';

const config = loadConfig();
const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');

/** A cover that writes down what it is told. */
function cover() {
  const told: string[] = [];
  const own: PreloaderCover = { fill: (share) => told.push(`fill ${share.toFixed(3)}`), shade: (left) => told.push(`shade ${left.toFixed(3)}`), away: () => told.push('away') };
  return { told, own };
}

describe('the bar', () => {
  it('is parts met over parts listed, and never moves back', () => {
    expect(barFill(0, 4, 0)).toBe(0);
    expect(barFill(2, 4, 0)).toBe(0.5);
    expect(barFill(1, 4, 0.5)).toBe(0.5);
    expect(barFill(9, 4, 0)).toBe(1);
    expect(barFill(0, 0, 0)).toBe(0);
  });
  it('a part is met once, only where it is listed, and a longer list given later does not take the fill back', () => {
    const { told, own } = cover();
    const pre = createPreloader(own, () => 0);
    pre.list(['a', 'b']);
    pre.meet('a');
    pre.meet('a');
    pre.meet('z');
    expect(pre.read()).toMatchObject({ met: ['a'], unmet: ['b'], fill: 0.5, ended: false });
    pre.list(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(pre.read().fill).toBe(0.5);
    pre.meet('b');
    pre.meet('c');
    pre.meet('d');
    expect(pre.read().fill).toBeCloseTo(4 / 6, 9);
    const fills = told.filter((line) => line.startsWith('fill')).map((line) => Number(line.slice(5)));
    expect(fills).toEqual([...fills].sort((x, y) => x - y));
  });
});

describe('the page is never held', () => {
  it('an empty list stands at 0 and ends full', () => {
    const { told, own } = cover();
    const pre = createPreloader(own, () => 0);
    pre.list([]);
    expect(pre.read()).toMatchObject({ fill: 0, unmet: [] });
    pre.end(0);
    expect(pre.read()).toMatchObject({ fill: 1, ended: true, fadeSeconds: 0 });
    expect(told.at(-1)).toBe('away');
  });
  it('PRELOADER_MOST_SECONDS is what the hold is judged by and cuts nothing: `late` says it was passed, and the parts not met are named', () => {
    let now = 0;
    const pre = createPreloader(null, () => now);
    pre.list(['a', 'b', 'c']);
    pre.meet('a');
    now = PRELOADER_MOST_SECONDS;
    expect(pre.read().late).toBe(false);
    now = PRELOADER_MOST_SECONDS + 0.01;
    expect(pre.read()).toMatchObject({ late: true, ended: false, unmet: ['b', 'c'] });
    // The list goes on being met past it: the cover's end is its list met, not the clock.
    pre.meet('b');
    pre.meet('c');
    expect(pre.read()).toMatchObject({ fill: 1, unmet: [], ended: false });
    pre.end(0);
    expect(pre.read()).toMatchObject({ late: true, stoodSeconds: PRELOADER_MOST_SECONDS + 0.01 });
  });
  it('says once that the bar\'s word moved, so the page paints it before its next slice; never where there is no cover', () => {
    const { own } = cover();
    const pre = createPreloader(own, () => 0);
    pre.list(['a', 'b']);
    expect(pre.moved()).toBe(false);
    pre.meet('a');
    expect(pre.moved()).toBe(true);
    expect(pre.moved()).toBe(false);
    // Met twice, or not of the list: the word did not move.
    pre.meet('a');
    pre.meet('z');
    expect(pre.moved()).toBe(false);
    pre.meet('b');
    expect(pre.moved()).toBe(true);
    pre.end(0);
    expect(pre.moved()).toBe(false);
    const none = createPreloader(null, () => 0);
    none.list(['a']);
    none.meet('a');
    expect(none.moved()).toBe(false);
  });
  it('the cover goes once: at once over an opening, by a fade the frames carry where none plays', () => {
    const at = cover();
    const once = createPreloader(at.own, () => 0);
    once.end(0);
    once.end(0.5);
    once.frame();
    expect(at.told.filter((line) => line === 'away')).toHaveLength(1);
    expect(once.read().fadeSeconds).toBe(0);

    let now = 3;
    const by = cover();
    const fade = createPreloader(by.own, () => now);
    fade.end(0.5);
    expect(by.told.at(-1)).toBe('shade 1.000');
    now = 3.25;
    fade.frame();
    expect(by.told.at(-1)).toBe('shade 0.500');
    now = 3.5;
    fade.frame();
    fade.frame();
    expect(by.told.filter((line) => line === 'away')).toHaveLength(1);
    // After the end nothing is met and the list is not taken again.
    fade.list(['x']);
    fade.meet('x');
    expect(fade.read()).toMatchObject({ listed: [], met: [], fill: 1 });
  });
  it('a page that takes the fade keeps the cover whole and is told the share left, then that it is gone (row 498)', () => {
    // MEASURED Dec 12, 2026, LIVE WINDOW 1408x792, a return visit: the type that stood over the cover went under it
    // the instant it began to fade and was nearly unseen for a frame. The page now brings its world in over the cover.
    let now = 3;
    const by = cover();
    const page: string[] = [];
    let takes: ((left: number | null) => void) | null = null;
    const fade = createPreloader(coverWithPage(by.own, () => takes), () => now);
    fade.meet('x');
    takes = (left) => page.push(left === null ? 'gone' : left.toFixed(3));
    fade.end(0.5);
    now = 3.25;
    fade.frame();
    now = 3.5;
    fade.frame();
    fade.frame();
    expect(page).toEqual(['1.000', '0.500', 'gone']);
    expect(by.told.filter((line) => line.startsWith('shade'))).toEqual([]);
    expect(by.told.filter((line) => line === 'away')).toHaveLength(1);
    // No page yet (an error before the page is held): the cover fades itself, as it always did.
    const plain = cover();
    const alone = createPreloader(coverWithPage(plain.own, () => null), () => now);
    alone.end(0.5);
    expect(plain.told.at(-1)).toBe('shade 1.000');
  });
  it('the fade is no longer than one beat', () => {
    expect(PRELOADER_FADE_BEATS).toBeGreaterThan(0);
    expect(PRELOADER_FADE_BEATS).toBeLessThanOrEqual(1);
  });
});

describe('the hour\'s sky', () => {
  it('is two stops in the form the page reads back, at every height of the sun', () => {
    for (let altitude = -90; altitude <= 90; altitude += 1.5) {
      const ground = skyGround(altitude, 1609, 0.6);
      expect(isSkyGround(ground), ground).toBe(true);
    }
    expect(skyGround(30, 1609, null)).toMatch(/ 50%\)$/);
    expect(skyGround(30, 1609, 0.704)).toMatch(/ 70%\)$/);
  });
  it('by day is blue above and brighter at the horizon; by night is dark', () => {
    const noon = skyStops(60, 1609);
    expect(noon.top[2]).toBeGreaterThan(noon.top[0]);
    expect(noon.foot[0] + noon.foot[1] + noon.foot[2]).toBeGreaterThan(noon.top[0] + noon.top[1] + noon.top[2]);
    const night = skyStops(-40, 1609);
    expect(Math.max(...night.top, ...night.foot)).toBeLessThan(40);
  });
  it('takes nothing but its own form from what a device keeps', () => {
    for (const text of [null, '', 'red', 'url(https://example.invalid/x)', 'linear-gradient(rgb(1, 2, 3), rgb(4, 5, 6) 50%); x', 'linear-gradient(rgb(256, 2, 3), rgb(4, 5, 6) 50%)']) expect(isSkyGround(text)).toBe(false);
  });
  it('is read off the world\'s own readout, and is nothing before a frame was drawn', () => {
    expect(groundOfWorld(null, 1609)).toBeNull();
    expect(groundOfWorld({ pipeline: null }, 1609)).toBeNull();
    expect(groundOfWorld({ warmReady: false, pipeline: { sun: { altitudeDeg: 0 }, horizonRowShare: { middle: 0.6 } } }, 1609)).toBeNull();
    expect(groundOfWorld({ warmReady: true, pipeline: { sun: { altitudeDeg: 30 }, horizonRowShare: { middle: 0.6 } } }, 1609)).toBe(skyGround(30, 1609, 0.6));
    expect(groundOfWorld({ warmReady: true, pipeline: { sun: { altitudeDeg: 30 }, horizonRowShare: { middle: null } } }, 1609)).toBe(skyGround(30, 1609, null));
  });
});

/** index.html's one inline line, run with a device and an address of the test's own. Gives what it left on the cover. */
function firstPaint(href: string, store: Record<string, string> | null, nowMs: number) {
  const line = /<script>([\s\S]+?)<\/script>/.exec(page)![1]!;
  const state = { removed: false, background: null as string | null, timers: [] as number[], barRemoved: false };
  const element = { remove: () => { state.removed = true; }, style: { set background(value: string) { state.background = value; } }, firstChild: { remove: () => { state.barRemoved = true; } } };
  const run = new Function('document', 'location', 'localStorage', 'Date', 'setTimeout', line);
  const kept = store === null ? { getItem: () => { throw new Error('refused'); } } : { getItem: (key: string) => (key in store ? store[key] : null) };
  const timers: (() => void)[] = [];
  run({ getElementById: (id: string) => (id === PRELOADER_ID ? element : null) }, { href }, kept, { now: () => nowMs }, (step: () => void, ms: number) => { state.timers.push(ms); timers.push(step); });
  return { ...state, fire: () => { timers.forEach((step) => step()); return state.barRemoved; } };
}

describe('index.html\'s first paint', () => {
  const NOW = 1_800_000_000_000;
  const sky = skyGround(20, 1609, 0.6);
  it('the cover is painted the opening\'s blue, with the app\'s own digits', () => {
    expect(GROUND_OPENING).toBe(`#${OPENING_BLUE.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`);
    expect(page).toContain(`<div id="${PRELOADER_ID}" style="position:fixed;inset:0;z-index:99999;background:${GROUND_OPENING}">`);
    expect(page.indexOf(`id="${PRELOADER_ID}"`)).toBeLessThan(page.indexOf('<script>'));
    expect(page.indexOf('<script>')).toBeLessThan(page.indexOf('<script type="module"'));
  });
  it('the bar\'s fill is set outright: no transition, which has no painted frame to run in while a slice holds the page', () => {
    const cover = new RegExp(`<div id="${PRELOADER_ID}"[\\s\\S]+?</div>`).exec(page)![0];
    expect(cover).toContain('<b style="');
    expect(cover).not.toContain('transition');
    expect(cover).not.toContain('animation');
  });
  it('reads the app\'s own keys and numbers', () => {
    const line = /<script>([\s\S]+?)<\/script>/.exec(page)![1]!;
    expect(main).toContain("const KEPT_VISITED = 'visited';");
    expect(line).toContain('getItem("visited")');
    expect(line).toContain(`getItem("${KEPT_GROUND}")`);
    expect(OPENING_AWAY_MS).toBe(18e5);
    expect(line).toContain('n-v<=18e5');
    expect(PRELOADER_LEFT_ALONE_SECONDS * 1000).toBe(3e4);
    expect(line).toContain('},3e4)');
  });
  it('the ground is the hour\'s sky exactly where the app plays no opening', () => {
    const cases: [string | null, number][] = [[null, NOW], ['', NOW], ['abc', NOW], [String(NOW), NOW], [String(NOW - 1), NOW], [String(NOW - OPENING_AWAY_MS), NOW], [String(NOW - OPENING_AWAY_MS - 1), NOW], [String(NOW + 1), NOW], ['0', NOW], [' 1799999999000 ', NOW], ['Infinity', NOW]];
    for (const [visited, now] of cases) {
      const store: Record<string, string> = { [KEPT_GROUND]: sky };
      if (visited !== null) store.visited = visited;
      const painted = firstPaint('https://app.invalid/', store, now);
      const plays = openingFor(visited === null ? null : Number(visited), now) !== null;
      expect(painted.background, `visited ${JSON.stringify(visited)}`).toBe(plays ? null : sky);
      expect(painted.removed).toBe(false);
    }
  });
  it('a return with no sky kept, or with something else kept, is painted the page\'s own dark; a device that keeps nothing is a first launch', () => {
    expect(firstPaint('https://app.invalid/', { visited: String(NOW) }, NOW).background).toBe('#0b1626');
    expect(firstPaint('https://app.invalid/', { visited: String(NOW), [KEPT_GROUND]: 'url(https://example.invalid/x)' }, NOW).background).toBe('#0b1626');
    const refused = firstPaint('https://app.invalid/', null, NOW);
    expect(refused.background).toBeNull();
    expect(refused.timers).toEqual([3e4]);
  });
  it('the cover is taken out exactly where the app is not a visitor\'s page', () => {
    for (const href of ['https://app.invalid/', 'https://app.invalid/map', 'https://app.invalid/?mode=live', 'https://app.invalid/?mode=capture', 'https://app.invalid/?kind=rain&mode=capture&time=12:00', 'https://app.invalid/?mode=probe', 'https://app.invalid/?mode=autopilot', 'https://app.invalid/?mode=captured', 'https://app.invalid/?xmode=capture', 'https://app.invalid/?mode=capture#/now?mode=live', 'https://app.invalid/#/storm?kind=rain&mode=capture', 'https://app.invalid/?gate=off&level=high']) {
      const painted = firstPaint(href, {}, NOW);
      expect(painted.removed, href).toBe(parseAddress(href, config).mode !== 'live');
    }
  });
  it('the hairline is taken away by the page itself after PRELOADER_LEFT_ALONE_SECONDS', () => {
    const painted = firstPaint('https://app.invalid/', {}, NOW);
    expect(painted.barRemoved).toBe(false);
    expect(painted.fire()).toBe(true);
    expect(painted.removed).toBe(false);
  });
});
