// The home screen's first form (src/film/home/draw.ts), on a made-up page: what it draws is a function of
// what it is handed, it puts no word on the page, every dark icon has a glyph of its own, and the app's icon
// is the one blue of the pane by the end of its swell.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

interface Made { tag: string; dataset: Record<string, string>; style: { cssText: string }; attributes: Record<string, string>; children: Made[]; textContent: string; setAttribute(key: string, value: string): void; appendChild(child: Made): Made }
const make = (tag: string): Made => ({
  tag, dataset: {}, style: { cssText: '' }, attributes: {}, children: [], textContent: '',
  setAttribute(key, value) { this.attributes[key] = value; },
  appendChild(child) { this.children.push(child); return child; },
});
const g = globalThis as Record<string, unknown>;
g.document = { createElement: make, createElementNS: (_space: string, tag: string) => make(tag) };
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

const all = (one: Made): Made[] => [one, ...one.children.flatMap(all)];
const named = (root: Made, name: string) => all(root).filter((one) => one.dataset.film === name);
const written = (root: Made) => JSON.stringify(root, (_key, value) => (typeof value === 'function' ? undefined : value));

let home: typeof import('../src/film/home/draw');
let settings: typeof import('../src/film/settings');
beforeAll(async () => {
  home = await import('../src/film/home/draw');
  settings = await import('../src/film/settings');
});

const RECT = { x: 10, y: 20, width: 52, height: 52 };
const icon = (look: Partial<{ glint: number; swell: number; opacity: number; frame: number }> = {}) => {
  const root = make('div');
  home.drawAppIcon(root as unknown as HTMLElement, RECT, { blue: settings.HOME_SCREEN.appBlue, glint: 0, swell: 0, opacity: 1, frame: 900, ...look });
  return root;
};

describe('film-home', () => {
  it('every dark icon of the grid has a glyph of its own', () => {
    const dark = settings.HOME_SCREEN.columns * settings.HOME_SCREEN.rows - 1;
    expect(home.GLYPHS.length).toBeGreaterThanOrEqual(dark);
    expect(new Set(home.GLYPHS).size).toBe(home.GLYPHS.length);
    const seen = new Set<string>();
    for (let i = 0; i < dark; i += 1) {
      const root = make('div');
      home.drawDarkIcon(root as unknown as HTMLElement, RECT, i, 1, null);
      const tiles = named(root, 'icon-dark');
      expect(tiles).toHaveLength(1);
      const shapes = all(tiles[0]).filter((one) => ['path', 'circle', 'ellipse'].includes(one.tag));
      expect(shapes.length).toBeGreaterThan(0);
      seen.add(written(tiles[0].children[0]));
    }
    expect(seen.size).toBe(dark);
  });
  it('the same handed in draws the same, and no word is put on the page', () => {
    const screen = () => {
      const root = make('div');
      home.drawHomeWallpaper(root as unknown as HTMLElement, { x: 700, y: 100, width: 330, height: 715 }, 715 / 852, 0.5);
      home.drawDarkIcon(root as unknown as HTMLElement, RECT, 3, 0.5, 0.25);
      home.drawAppIcon(root as unknown as HTMLElement, RECT, { blue: settings.HOME_SCREEN.appBlue, glint: 0.4, swell: 0.2, opacity: 1, frame: 880 });
      return root;
    };
    expect(written(screen())).toBe(written(screen()));
    for (const one of all(screen())) expect(one.textContent).toBe('');
    expect(named(screen(), 'home-wallpaper')[0].style.cssText).toContain('opacity:0.5');
  });
  it('the sheen is on the one icon it is handed to, and nowhere else', () => {
    const tile = (sheen: number | null) => {
      const root = make('div');
      home.drawDarkIcon(root as unknown as HTMLElement, RECT, 0, 1, sheen);
      return named(root, 'icon-dark')[0].style.cssText;
    };
    expect(tile(null)).not.toContain('115deg');
    expect(tile(0.5)).toContain('115deg');
    expect(tile(0.5)).not.toBe(tile(0.6));
  });
  it("the app's icon: the cloud on its sky at rest, the vapour drifting with the frame, a glint only when handed one", () => {
    const rest = icon();
    expect(named(rest, 'icon-app')).toHaveLength(1);
    expect(named(rest, 'icon-app')[0].style.cssText).toContain(`background:${settings.HOME_SCREEN.appBlue}`);
    expect(named(rest, 'icon-sky')).toHaveLength(1);
    expect(named(rest, 'icon-glint')).toHaveLength(0);
    expect(named(icon({ glint: 0.5 }), 'icon-glint')).toHaveLength(1);
    expect(all(rest).filter((one) => one.tag === 'path' && one.attributes.stroke !== undefined && one.attributes.fill === 'none').length).toBe(home.HOME_LOOK.bow.length + 1);
    expect(written(icon({ frame: 900 }))).not.toBe(written(icon({ frame: 960 })));
  });
  it('through the swell the cloud and its sky fade and are gone before the end: the icon is then the one blue of the pane, square-cornered', () => {
    let last = 2;
    for (let swell = 0; swell <= 1.0001; swell += 0.05) {
      const one = icon({ swell: Math.min(swell, 1) });
      const sky = named(one, 'icon-sky');
      const shown = sky.length === 0 ? 0 : Number(/opacity:([0-9.e-]+)/.exec(sky[0].style.cssText)?.[1]);
      expect(shown).toBeLessThan(last === 0 ? 1e-12 : last);
      if (swell >= home.HOME_LOOK.cloudGone) expect(named(one, 'icon-app')[0].children).toHaveLength(0);
      last = shown;
    }
    expect(home.HOME_LOOK.cloudGone).toBeLessThan(1);
    expect(named(icon({ swell: 1 }), 'icon-app')[0].style.cssText).toContain('border-radius:0px');
  });
});
