// Who lifts a glass control under the pointer (D24; src/ui/frame/Frame.tsx, src/ui/controls/controls.module.css):
// where the canvas draws the glass it draws the glass's hover and pressed looks too, so the page lays no lift of its
// own over it; on the named fallback, where the page lays the glass, the page's white lift stays.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { Frame } from '../src/ui/frame/Frame';
import { GLASS_HOVER_WHITE } from '../src/ui/frame/settings';
import type { Values } from '../src/ui/screens/contract';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const values = { get: () => undefined, count: () => 0, ids: () => [], of: () => undefined, updated: () => undefined, mode: 'showcase', state: null, instantMs: 1 } as unknown as Values;
const drawn = (hash: string, canvasGlass: boolean, W = 1408, H = 792): string => {
  const host: StoreHost = { href: () => `http://host.test/${hash}`, push: () => undefined, replace: () => undefined, listen: () => () => undefined };
  return renderToStaticMarkup(createElement(Frame, { W, H, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values, worldMinutes: 600, motionBars: 0, reducedMotion: false, canvasGlass }));
};
const root = (html: string): string => html.slice(0, html.indexOf('>') + 1);

describe('the lift of a glass control under the pointer', () => {
  it('the canvas draws the glass: the page\'s lift is set to nothing with its fills', () => {
    const head = root(drawn('#/wind', true));
    expect(head).toContain('data-panels="canvas"');
    expect(head).toContain('--glass-hover:0;');
    expect(head).toContain('--page-glass:transparent');
  });
  it('the page lays the glass (the named fallback): its own lift, as before', () => {
    const head = root(drawn('#/wind', false));
    expect(head).toContain('data-panels="page"');
    expect(head).toContain(`--glass-hover:${GLASS_HOVER_WHITE}`);
    expect(head).not.toContain('--page-glass:transparent');
  });
  it('iPhone Search is the fallback whoever was asked', () => {
    const head = root(drawn('#/search', true, 393, 852));
    expect(head).toContain('data-panels="page"');
    expect(head).toContain(`--glass-hover:${GLASS_HOVER_WHITE}`);
  });
});
