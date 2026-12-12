// The keys typed while Search opens from the round button (src/ui/frame/Frame.tsx, `early`). A layout with the
// button has no field until Search is in view; a field that is not seen stands in the page there and takes the
// focus with the press, so the letters typed in between are the address's text. SEEN on a live iPhone-size page,
// Dec 12, 2026: a click on the button and "Reno" typed at once left the field empty when Search came.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { Frame } from '../src/ui/frame/Frame';
import type { Values } from '../src/ui/screens/contract';
import { diskSet, SHOWCASE } from './dataSet';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const SIZES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], short: [852, 393] } as const;

describe('the field that is not seen, on the layouts with the round button', () => {
  let values: Values;
  beforeAll(async () => {
    values = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  const drawn = (layout: keyof typeof SIZES, hash = '#/'): string => {
    const host: StoreHost = { href: () => `http://host.test/${hash}`, push: () => undefined, replace: () => undefined, listen: () => () => undefined };
    const [W, H] = SIZES[layout];
    return renderToStaticMarkup(createElement(Frame, { W, H, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values, worldMinutes: 1182, motionBars: 9, reducedMotion: false }));
  };
  const early = (html: string): string | null => {
    const at = html.indexOf('data-early-keys');
    return at < 0 ? null : html.slice(html.lastIndexOf('<input', at), html.indexOf('>', at) + 1);
  };

  it('iPhone and Short: one stands in the page, out of the Tab order, named as the field, empty, and not seen', () => {
    for (const layout of ['iphone', 'short'] as const) {
      const tag = early(drawn(layout));
      expect(tag, layout).not.toBeNull();
      expect(tag).toContain('tabindex="-1"');
      expect(tag).toContain('aria-label="Search a city"');
      expect(tag).toContain('value=""');
      expect(tag).toContain('opacity:0');
      expect(tag).toContain('pointer-events:none');
      expect(tag).not.toContain('data-control');
      expect(drawn(layout).split('data-early-keys').length).toBe(2);
    }
  });
  it('Desktop and iPad have the field itself and no other', () => {
    for (const layout of ['desktop', 'ipad'] as const) expect(early(drawn(layout)), layout).toBeNull();
  });
  it('it holds the address\'s text while Search is the address, and none on any other', () => {
    expect(early(drawn('iphone', '#/search?q=Reno'))).toContain('value="Reno"');
    expect(early(drawn('iphone', '#/places'))).toContain('value=""');
  });
});
