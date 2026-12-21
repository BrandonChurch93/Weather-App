import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { controlPlaces } from '../src/ui/controls/places';
import { Frame, type VisitorNavigation } from '../src/ui/frame/Frame';
import { visitorPillBox } from '../src/ui/frame/VisitorNavigation';
import { frameLayout, NO_INSETS } from '../src/ui/layout/layout';
import type { Values } from '../src/ui/screens/contract';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const values = {
  get: () => undefined, count: () => 0, ids: () => [], of: () => undefined,
  updated: () => undefined, mode: 'live', state: null, instantMs: 1,
} as unknown as Values;

function page(W: number, H: number, route: string, visitorNavigation?: VisitorNavigation) {
  const host: StoreHost = {
    href: () => `http://host.test/${visitorNavigation ? '' : '?mode=capture'}#/${route}`,
    push: () => undefined, replace: () => undefined, listen: () => () => undefined,
  };
  return renderToStaticMarkup(createElement(Frame, {
    W, H, insets: NO_INSETS, store: createStore(config, host, 'hash', '/'), values,
    worldMinutes: 600, motionBars: 0, reducedMotion: true, visitorNavigation,
    sizeFade: 0, canvasGlass: true,
    opening: { state: 'opening', parts: { condition: 0, readings: 0, hours: 0, week: 0, 'tab-pill': 0 }, numbers: true, words: false },
  }));
}

describe('visitor navigation independent of the staged scene', () => {
  const forecast = { selected: 'forecast', forecast: true, onTab: () => undefined } as const;
  for (const [W, H] of [[320, 640], [393, 852], [560, 320], [852, 393], [931, 651], [1194, 834], [1408, 792]]) {
    it(`${W}×${H}: four targets clear Search and safe areas`, () => {
      const frame = frameLayout(W, H, { top: 24, bottom: 34, left: 0, right: 0 });
      const places = controlPlaces(frame, 'now', false);
      const pill = visitorPillBox(frame, places.tabPill!);
      expect(pill.height).toBeGreaterThanOrEqual(44);
      expect((pill.width - 8 * frame.s) * .2).toBeGreaterThanOrEqual(44);
      expect(pill.left).toBeGreaterThan(0);
      expect(pill.top + pill.height).toBeLessThan(H - frame.insets.bottom);
      if (frame.layout !== 'iphone') expect(pill.left + pill.width).toBeLessThan((places.searchField ?? places.searchButton)!.x);
      const html = page(W, H, 'week', forecast);
      expect(html).toContain('data-visitor-body="forecast"');
      expect(html.match(/data-part="[^"]+"/g)).toEqual(['data-part="tab-pill"', 'data-part="search-field"']);
      expect(html).toContain('data-reduced="true"');
      expect(html).not.toContain('data-title=');
      expect(html).not.toContain('data-control="back"');
      if (frame.layout === 'iphone' || frame.layout === 'short') expect(html).toMatch(/<input[^>]*hidden=""[^>]*data-early-keys/);
    });
  }
  it('a light map mounted during a transition has one shared set of controls and no legacy map targets', () => {
    const html = page(1194, 834, 'map', { selected: 'map', lightMap: true, onTab: () => undefined });
    expect(html).toContain('data-visitor-body="map"');
    expect(html).toContain('data-panels="page"');
    expect(html.match(/data-part="[^"]+"/g)).toEqual(['data-part="tab-pill"', 'data-part="search-field"']);
    expect(html.match(/data-control="tab:/g)).toHaveLength(4);
    expect(html.split('data-interface=')[0]).not.toContain('opacity:0');
  });
  it('one active word and one Tab stop follow the request, not the underlying page', () => {
    for (const selected of ['now', 'map', 'places', 'forecast', 'now'] as const) {
      const html = page(393, 852, '', { selected, onTab: () => undefined });
      const buttons = html.match(/<button[^>]*data-control="tab:[^"]+"[^>]*>/g) ?? [];
      expect(buttons.map(button => button.match(/tab:(\w+)/)?.[1])).toEqual(['now', 'forecast', 'map', 'places']);
      const current = buttons.filter(button => button.includes('aria-current="page"'));
      expect(current).toHaveLength(1);
      expect(current[0]).toContain(`data-control="tab:${selected}"`);
      expect(buttons.filter(button => button.includes('tabindex="0"'))).toEqual(current);
      expect(html.match(/data-lit-pill=/g)).toHaveLength(1);
    }
  });
  it('phone search covers the pill; capture keeps the original three cells', () => {
    expect(page(393, 852, 'search', forecast)).not.toContain('data-visitor-nav');
    const capture = page(1408, 792, '');
    expect(capture.match(/data-control="tab:/g)).toHaveLength(3);
    expect(capture).not.toContain('data-visitor-nav');
  });
});
