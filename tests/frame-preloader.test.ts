// Visitors get the forecast without a loading layer. Showcase alone mounts
// the cover, which follows the program clock through warm-up and fading.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { GROUND_OPENING, groundOfWorld, isSkyGround, skyGround, skyStops } from '../src/app/ground';
import { PRELOADER_FADE_BEATS, PRELOADER_ID, PRELOADER_MOST_SECONDS, barFill, coverWithPage, createPreloader, mountCover, type PreloaderCover } from '../src/app/preloader';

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

describe('forecast-first startup and the Showcase cover', () => {
  function open(opening: 'first' | 'later' | null, ground: string | null, early = false) {
    class Element {
      id = '';
      style = { cssText: '', background: '', opacity: '', transform: '', pointerEvents: '' };
      children: Element[] = [];
      remove = vi.fn();
      constructor(readonly tagName: string) {}
      appendChild(child: Element) {
        this.children.push(child);
        return child;
      }
      querySelector(tag: string) {
        return this.children.find(child => child.tagName === tag) ?? null;
      }
    }
    const body = new Element('body');
    const earlyLayer = early ? body.appendChild(new Element('div')) : null;
    if (earlyLayer) earlyLayer.id = PRELOADER_ID;
    const earlyLine = earlyLayer?.appendChild(new Element('b'));
    vi.stubGlobal('HTMLElement', Element);
    try {
      const document = {
        body, createElement: (tag: string) => new Element(tag),
        getElementById: (id: string) => body.children.find(child => child.id === id) ?? null,
      } as unknown as Document;
      const cover = mountCover(document, opening, ground);
      expect(body.children).toHaveLength(1);
      const [layer] = body.children;
      expect(layer.id).toBe(PRELOADER_ID);
      expect(layer.children).toHaveLength(1);
      expect(cover).not.toBeNull();
      return { cover: cover!, layer, line: layer.children[0], earlyLayer, earlyLine };
    } finally {
      vi.unstubAllGlobals();
    }
  }

  it('adopts the early Showcase layer and its progress line in place', () => {
    const { layer, line, earlyLayer, earlyLine } = open('first', null, true);
    expect(layer).toBe(earlyLayer);
    expect(line).toBe(earlyLine);
  });

  it('ships a root, a module and the visitor\'s own cover drawn by the document alone', () => {
    expect(page).toMatch(/<div id="root"><\/div>/);
    // Three inline scripts (which pages take the cover; the cover's hands; the Showcase layer) and the one module.
    expect(page.match(/<script\b/g)).toHaveLength(4);
    expect(page.match(/<script\b[^>]*\bsrc=/g)).toHaveLength(1);
    expect(page).toMatch(/<script>[\s\S]+?<\/script>\s*<script type="module" src="\.\/src\/app\/main\.tsx"/);
    expect(page).toMatch(/<script\b[^>]*type="module"[^>]*src="[^"]*main\.tsx"/);
    expect(page).toContain("layer.id = '" + PRELOADER_ID + "'");
    expect(page).not.toMatch(/<div\b[^>]*\bid=["']pre["']/);
    expect(page).not.toMatch(/localStorage|requestAnimationFrame/);
    // The visitor's cover is in the document before any file of the program: seen with the first paint, it asks for nothing.
    const cover = page.slice(page.indexOf('<div id="boot"'), page.indexOf('<script', page.indexOf('<div id="boot"')));
    expect(page.indexOf('<div id="boot"')).toBeGreaterThan(-1);
    expect(page.indexOf('<div id="boot"')).toBeLessThan(page.indexOf('<script type="module"'));
    expect(cover).toMatch(/<h1[^>]*>Weather<\/h1>/);
    expect(cover).toMatch(/role="status"[^>]*aria-live="polite"|aria-live="polite"[^>]*role="status"/);
    expect(cover).toContain('Trouble loading?');
    expect(cover).toContain('Reload Weather');
    expect(cover).not.toMatch(/\b(?:src|href)=|url\((?!#)/);
    expect(page).toMatch(/prefers-reduced-motion/);
    expect(page).toMatch(/env\(safe-area-inset-top\)/);
    // A page that is filmed, probed or run by the autopilot never shows it.
    expect(page).toContain("setAttribute('data-boot', 'off')");
    expect(page).toMatch(/\[data-boot=["']?off["']?\]\s*#boot\s*\{\s*display:\s*none/);
    expect(main).toMatch(/visitor\s*=\s*address\.mode === 'live' && address\.data === 'live' && frameGateOn/);
    expect(main).toMatch(/preloaderRuns\s*=\s*address\.mode === 'live' && frameGateOn && !visitor/);
    expect(main).toMatch(/preloaderRuns\s*\?\s*mountCover\(document,/);
  });

  it.each(['first', 'later'] as const)('opens %s Showcase visits on blue, not the saved return sky', opening => {
    const { layer } = open(opening, 'linear-gradient(rgb(0, 0, 0), rgb(255, 255, 255) 100%)');
    expect(layer.style.background).toBe(GROUND_OPENING);
  });

  it('reuses only a validated return sky, including boundary channel and horizon values', () => {
    const sky = 'linear-gradient(rgb(0, 1, 255), rgb(255, 254, 0) 100%)';
    expect(isSkyGround(sky)).toBe(true);
    expect(open(null, sky).layer.style.background).toBe(sky);
    for (const input of [null, '', 'red', 'url(https://example.invalid)', sky + ';color:red',
      sky.replace('100%', '101%'), ...[0, 1, 2, 3, 4, 5].map(index => {
        let i = 0;
        return sky.replace(/\d+/g, n => i++ === index ? '256' : n);
      })]) {
      expect(open(null, input).layer.style.background).toBe('#0b1626');
    }
  });

  it('places a single line and hands painting, fading and removal to the program clock', () => {
    const { cover, layer, line } = open(null, null);
    expect(layer.style.cssText).toContain('position:fixed;inset:0;z-index:99999');
    expect(line.tagName).toBe('b');
    for (const rule of ['position:absolute', 'left:50%', 'width:120px', 'height:1px',
      'margin-left:-60px', 'bottom:10%', 'background:white', 'transform-origin:left', 'transform:scaleX(0)']) {
      expect(line.style.cssText).toContain(rule);
    }
    expect(layer.style.cssText + line.style.cssText).not.toMatch(/transition|animation/);
    cover.fill(1 / 3);
    expect(line.style.transform).toBe('scaleX(0.3333)');
    cover.shade(2 / 3);
    expect(layer.style.opacity).toBe('0.6667');
    expect(layer.style.pointerEvents).toBe('none');
    expect(layer.remove).not.toHaveBeenCalled();
    cover.away();
    expect(layer.remove).toHaveBeenCalledOnce();
  });
});
