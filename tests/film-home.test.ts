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
let OPENING_BLUE: readonly number[];
beforeAll(async () => {
  home = await import('../src/film/home/draw');
  settings = await import('../src/film/settings');
  OPENING_BLUE = (await import('../src/motion/settings')).OPENING_BLUE;
});

const RECT = { x: 10, y: 20, width: 52, height: 52 };
const icon = (look: Partial<{ glint: number; swell: number; opacity: number; frame: number; corner: number }> = {}) => {
  const root = make('div');
  home.drawAppIcon(root as unknown as HTMLElement, RECT, { blue: settings.HOME_SCREEN.appBlue, glint: 0, swell: 0, opacity: 1, frame: 900, corner: 40, ...look });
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
      home.drawAppIcon(root as unknown as HTMLElement, RECT, { blue: settings.HOME_SCREEN.appBlue, glint: 0.4, swell: 0.2, opacity: 1, frame: 880, corner: 40 });
      return root;
    };
    expect(written(screen())).toBe(written(screen()));
    for (const one of all(screen())) expect(one.textContent).toBe('');
    expect(named(screen(), 'home-wallpaper')[0].style.cssText).toContain('opacity:0.5');
  });
  it('the foot: a search pill and a dock of four icons with glyphs no icon of the grid has, inside the pane, sinking and gone with the dark icons', () => {
    const pane = { x: 700, y: 100, width: 330, height: 715 };
    const k = pane.height / 852;
    const foot = (opacity: number, grow: number) => {
      const root = make('div');
      home.drawHomeFoot(root as unknown as HTMLElement, pane, k, opacity, grow);
      return root;
    };
    const rest = foot(1, 0);
    expect(named(rest, 'home-search')).toHaveLength(1);
    expect(named(rest, 'home-dock')).toHaveLength(1);
    expect(named(rest, 'icon-dock')).toHaveLength(home.DOCK_GLYPHS.length);
    for (const glyph of home.DOCK_GLYPHS) expect(home.GLYPHS).not.toContain(glyph);
    for (const one of all(rest)) expect(one.textContent).toBe('');
    // Every box of the foot stands inside the pane and under the grid's last row.
    const lastRowFoot = (settings.HOME_SCREEN.top + (settings.HOME_SCREEN.rows - 1) * (settings.HOME_SCREEN.iconSize + settings.HOME_SCREEN.gapY) + settings.HOME_SCREEN.iconSize) * k;
    const boxOf = (one: Made) => Object.fromEntries(['left', 'top', 'width', 'height'].map((key) => [key, Number(new RegExp(`${key}:([0-9.e-]+)px`).exec(one.style.cssText)?.[1])]));
    for (const one of [...named(rest, 'home-search'), ...named(rest, 'home-dock'), ...named(rest, 'icon-dock')]) {
      const box = boxOf(one);
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.left + box.width).toBeLessThanOrEqual(pane.width);
      expect(box.top).toBeGreaterThan(lastRowFoot);
      expect(box.top + box.height).toBeLessThan(pane.height);
    }
    expect(boxOf(named(foot(1, 0.5), 'home-dock')[0]).top).toBeGreaterThan(boxOf(named(rest, 'home-dock')[0]).top);
    expect(all(foot(0, 1))).toHaveLength(1);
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
  it("the blue the swelling icon fills the pane with is the app's own opening blue, so the join to the app's first frame is no cut", () => {
    expect(settings.HOME_SCREEN.appBlue).toBe(`#${OPENING_BLUE.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`);
    expect(settings.HOME_SCREEN.appBlue).toMatch(/^#[0-9a-f]{6}$/);
  });
  it("through the swell the cloud and its sky fade and are gone before the end: the icon is then the one blue of the pane, with the pane's own corner", () => {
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
    expect(named(icon({ swell: 1 }), 'icon-app')[0].style.cssText).toContain('border-radius:40px');
    expect(named(icon({ swell: 0 }), 'icon-app')[0].style.cssText).toContain(`border-radius:${RECT.width * 0.24}px`);
  });
});
