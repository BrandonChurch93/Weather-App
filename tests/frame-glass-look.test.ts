// Who lifts a glass control under the pointer (D24; src/ui/frame/Frame.tsx, src/ui/controls/controls.module.css):
// where the canvas draws the glass it draws the glass's hover and pressed looks too, so the page lays no lift of its
// own over it; on the named fallback, where the page lays the glass, the page's white lift stays.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { Frame } from '../src/ui/frame/Frame';
import { freeRow } from '../src/ui/frame/noPicture';
import { PHONE_SEARCH_PILL } from '../src/ui/frame/panels';
import { GLASS_HOVER_WHITE, GLASS_PRESSED_WHITE } from '../src/ui/frame/settings';
import type { Values } from '../src/ui/screens/contract';
import { GLASS_LOOK_HOVER_VARIABLE, GLASS_LOOK_PRESS_VARIABLE, glassLookOf, HOVER_GLASS_LOOK, PRESSED_GLASS_LOOK } from '../src/ui/controls/look';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const values = { get: () => undefined, count: () => 0, ids: () => [], of: () => undefined, updated: () => undefined, mode: 'showcase', state: null, instantMs: 1 } as unknown as Values;
const drawn = (hash: string, canvasGlass: boolean, W = 1408, H = 792): string => {
  const host: StoreHost = { href: () => `http://host.test/${hash}`, push: () => undefined, replace: () => undefined, listen: () => () => undefined };
  return renderToStaticMarkup(createElement(Frame, { W, H, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values, worldMinutes: 600, motionBars: 0, reducedMotion: false, canvasGlass }));
};
const readText = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
const root = (html: string): string => html.slice(0, html.indexOf('>') + 1);

describe('no picture can be drawn (no WebGL2)', () => {
  const said = (hash: string, noPicture: string | null, W = 1408, H = 792): string => {
    const host: StoreHost = { href: () => `http://host.test/${hash}`, push: () => undefined, replace: () => undefined, listen: () => () => undefined };
    return renderToStaticMarkup(createElement(Frame, { W, H, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values, worldMinutes: 600, motionBars: 0, reducedMotion: false, canvasGlass: false, noPicture }));
  };
  it('the frame says the line once, in the page\'s type, at every size; nothing is said when a picture can be drawn', () => {
    for (const [W, H] of [[1408, 792], [1194, 834], [393, 852]] as const) {
      const html = said('#/now', 'The line.', W, H);
      expect(html.split('data-no-picture').length - 1, `${W}`).toBe(1);
      expect(html, `${W}`).toMatch(/<p class="[^"]*type[^"]*body[^"]*noPicture[^"]*"[^>]*data-no-picture="" role="status">The line\.<\/p>/);
      expect(said('#/now', null, W, H), `${W}`).not.toContain('data-no-picture');
    }
    expect(drawn('#/now', false)).not.toContain('data-no-picture');
  });
  it('the nearest free row to the middle: the middle where nothing stands, else the nearest above or below, else none', () => {
    expect(freeRow([], 20, 400, 30, 770)).toBe(400);
    // Words from 380 to 420 at the middle: the line's middle goes to 370 (its foot at 380) before it goes to 430.
    expect(freeRow([[380, 420]], 20, 400, 30, 770)).toBe(370);
    // The upper side is taken to the top: the nearest free row is below.
    expect(freeRow([[0, 420]], 20, 400, 30, 770)).toBe(430);
    // A panel of text over the whole frame: no row.
    expect(freeRow([[0, 800]], 20, 400, 30, 770)).toBeNull();
    // Never outside the frame's margins.
    expect(freeRow([[40, 760]], 20, 400, 30, 770)).toBe(30);
    expect(freeRow([[20, 760]], 20, 400, 30, 770)).toBe(770);
    const part = readText('src/ui/frame/noPicture.tsx');
    expect(part).toMatch(/line\.style\.visibility = y === null \? 'hidden' : '';/);
    expect(readText('src/ui/frame/Frame.tsx')).toMatch(/\{!visitorBody && noPicture !== null \? \(\s*<NoPicture words=\{noPicture\} /);
  });
  it('the line stands at the middle of the frame, on nothing, and the page hands it to the frame', () => {
    const css = readText('src/ui/frame/Frame.module.css');
    const rule = css.slice(css.indexOf('.noPicture {'), css.indexOf('}', css.indexOf('.noPicture {')));
    expect(rule).toMatch(/top: 50%;/);
    expect(rule).toMatch(/text-align: center;/);
    expect(rule).not.toMatch(/background/);
    const main = readText('src/app/main.tsx');
    expect(main).toMatch(/if \(visitor && error instanceof NoWebGL2Error\) \{\s*visitorFallback\(\);\s*return;\s*\} else if \(error instanceof NoWebGL2Error\) \{\s*noPicture = '[^']+';/);
    expect(main).toMatch(/noPicture = '[^']+';[^]*?source\.load\(store\.address\(\)\)[^]*?\}\s*else note = String\(\(error as Error\)\.message\);/);
    expect(main).toMatch(/noPicture=\{noPicture\}/);
  });
});

describe('the lift of a glass control under the pointer', () => {
  it('the canvas draws the glass: the page\'s lift is set to nothing with its fills', () => {
    const head = root(drawn('#/wind', true));
    expect(head).toContain('data-panels="canvas"');
    expect(head).toContain('--glass-hover:0;');
    expect(head).toContain('--glass-pressed:0;');
    expect(head).toContain('--page-glass:transparent');
  });
  it('the page lays the glass (the named fallback): its own lift, as before', () => {
    const head = root(drawn('#/wind', false));
    expect(head).toContain('data-panels="page"');
    expect(head).toContain(`--glass-hover:${GLASS_HOVER_WHITE}`);
    expect(head).toContain(`--glass-pressed:${GLASS_PRESSED_WHITE}`);
    expect(head).not.toContain('--page-glass:transparent');
  });
  it('iPhone Search is the canvas\'s glass where the canvas was asked, and the fallback where it was not', () => {
    // Restated Dec 11, 2026 (was: the fallback whoever was asked): the canvas draws that screen's ground and its field's glass now.
    expect(root(drawn('#/search', true, 393, 852))).toContain('data-panels="canvas"');
    const head = root(drawn('#/search', false, 393, 852));
    expect(head).toContain('data-panels="page"');
    expect(head).toContain(`--glass-hover:${GLASS_HOVER_WHITE}`);
    expect(head).toContain(`--glass-pressed:${GLASS_PRESSED_WHITE}`);
  });
  it('iPhone Search lays its pill by the fill fitted to the approved picture where the canvas draws no panels, on that screen alone', () => {
    // The fill, the edge and the lit line along the top, as measured on approved iPhone 15 (src/ui/frame/panels.ts).
    expect(PHONE_SEARCH_PILL).toEqual({ glass: 'linear-gradient(180deg, rgb(36 41 64) 0%, rgb(20 25 50) 45%, rgb(26 30 55) 100%)', edge: 'rgb(255 255 255 / 0.47)', rim: 'rgb(255 255 255 / 0.72)' });
    // Restated Dec 11, 2026 (was: whoever was asked): where the canvas draws, the pill is its glass and the page names no fill.
    expect(root(drawn('#/search', true, 393, 852))).not.toContain('--page-rim');
    expect(root(drawn('#/search', true, 393, 852))).not.toContain(PHONE_SEARCH_PILL.glass);
    for (const asked of [false]) {
      const page = drawn('#/search', asked, 393, 852);
      const head = root(page);
      expect(head).toContain(`--page-glass:${PHONE_SEARCH_PILL.glass}`);
      expect(head).toContain(`--page-edge:${PHONE_SEARCH_PILL.edge}`);
      expect(head).toContain(`--page-rim:${PHONE_SEARCH_PILL.rim}`);
      // The field's pill reads the three: its fill, its edge all round and the lit line one px down from its top.
      const field = /<label[^>]*data-control="search-field"[^>]*>/.exec(page)?.[0] ?? '';
      expect(field).toContain('background:var(--page-glass, rgba(255, 255, 255, 0.16))');
      expect(field).toContain('inset 0 0 0 1px var(--page-edge, rgba(255, 255, 255, 0.30)), inset 0 1px 0 0 var(--page-rim, transparent)');
    }
    // No other screen of the phone names them, and no screen of Desktop or iPad: there the pill is the canvas's glass or the flat fill.
    for (const [hash, W, H] of [['#/now', 393, 852], ['#/map', 393, 852], ['#/search', 1408, 792], ['#/search', 1194, 834]] as const) {
      for (const asked of [true, false]) {
        const head = root(drawn(hash, asked, W, H));
        expect(head, `${hash} ${W}`).not.toContain('--page-rim');
        expect(head, `${hash} ${W}`).not.toContain('linear-gradient');
      }
    }
  });
  it('a glass control brightens by one share under the pointer and by another while pressed', () => {
    const css = readText('src/ui/controls/controls.module.css');
    expect(css).toContain('calc(var(--glass-hover, 0.03) * var(--look-glass-hover, 0) + var(--glass-pressed, 0.06) * var(--look-glass-press, 0))');
    expect(GLASS_LOOK_HOVER_VARIABLE).toBe('--look-glass-hover');
    expect(GLASS_LOOK_PRESS_VARIABLE).toBe('--look-glass-press');
    // Under the pointer the hover's share alone; pressed, the press's alone, whether or not the pointer was on it.
    expect(glassLookOf({ hover: 1, dim: 0 })).toEqual({ hover: 1, press: 0 });
    expect(glassLookOf({ hover: 1, dim: 0.2 })).toEqual({ hover: 0, press: 1 });
    expect(glassLookOf({ hover: 0, dim: 0.2 })).toEqual({ hover: 0, press: 1 });
    expect(HOVER_GLASS_LOOK).toEqual({ hover: 1, press: 0 });
    expect(PRESSED_GLASS_LOOK).toEqual({ hover: 0, press: 1 });
    // A press let go over the control: half way back the glass is half its pressed look and half its hover.
    const half = glassLookOf({ hover: 1, dim: 0.1 });
    expect(half.press).toBeCloseTo(0.5, 9);
    expect(half.hover).toBeCloseTo(0.5, 9);
    // A spring that passes its mark never takes the glass under rest.
    expect(glassLookOf({ hover: -0.04, dim: -0.01 })).toEqual({ hover: 0, press: 0 });
    expect(GLASS_PRESSED_WHITE).toBeGreaterThan(GLASS_HOVER_WHITE);
  });
});
