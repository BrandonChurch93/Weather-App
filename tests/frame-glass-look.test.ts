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
  it('iPhone Search is the fallback whoever was asked', () => {
    const head = root(drawn('#/search', true, 393, 852));
    expect(head).toContain('data-panels="page"');
    expect(head).toContain(`--glass-hover:${GLASS_HOVER_WHITE}`);
    expect(head).toContain(`--glass-pressed:${GLASS_PRESSED_WHITE}`);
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
