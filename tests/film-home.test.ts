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
  it("through the swell the icon's sky and bow fade and are gone before the end; the cloud holds to the last frame, with the pane's own corner", () => {
    let last = 2;
    for (let swell = 0; swell <= 1.0001; swell += 0.05) {
      const one = icon({ swell: Math.min(swell, 1) });
      const sky = named(one, 'icon-sky');
      const shown = sky.length === 0 ? 0 : Number(/opacity:([0-9.e-]+)/.exec(sky[0].style.cssText)?.[1]);
      expect(shown).toBeLessThan(last === 0 ? 1e-12 : last);
      const arts = all(one).filter((part) => part.tag === 'svg');
      expect(arts.filter((part) => part.attributes['data-film'] === 'icon-cloud')).toHaveLength(1);
      expect(arts.filter((part) => part.attributes['data-film'] === 'icon-bow')).toHaveLength(shown > 0 ? 1 : 0);
      last = shown;
    }
    expect(last).toBe(0);
    expect(home.HOME_LOOK.skyGone).toBeLessThan(1);
    expect(named(icon({ swell: 1 }), 'icon-app')[0].style.cssText).toContain('border-radius:40px');
    expect(named(icon({ swell: 0 }), 'icon-app')[0].style.cssText).toContain(`border-radius:${RECT.width * 0.24}px`);
  });
  it("the icon's cloud goes to where the app's own cloud stands: the icon's middle at rest, the place handed in at the end of the swell", () => {
    const rect = { x: 100, y: 200, width: 300, height: 650 };
    const cloud = { x: 160, y: 480, width: 150, height: 90 };
    const box = home.APP_ICON_CLOUD_BOX;
    const placed = (swell: number, to: typeof cloud | null) => {
      const root = make('div');
      home.drawAppIcon(root as unknown as HTMLElement, rect, { blue: settings.HOME_SCREEN.appBlue, glint: 0, swell, opacity: 1, frame: 900, corner: 40, cloud: to });
      const art = all(root).filter((part) => part.attributes['data-film'] === 'icon-cloud')[0]!;
      const read = (key: string) => Number(new RegExp(`${key}:(-?[0-9.]+)px`).exec(art.attributes.style!)![1]);
      const side = read('width');
      return { side, middleX: rect.x + read('left') + (side * (box.x + box.width / 2)) / 100, middleY: rect.y + read('top') + (side * (box.y + box.height / 2)) / 100, width: (side * box.width) / 100 };
    };
    const rest = placed(0, cloud);
    expect(rest.side).toBeCloseTo(300, 2);
    expect(rest.middleX).toBeCloseTo(rect.x + 150 - 150 + (300 * (box.x + box.width / 2)) / 100, 2);
    const end = placed(1, cloud);
    expect(end.width).toBeCloseTo(cloud.width, 1);
    expect(end.middleX).toBeCloseTo(cloud.x + cloud.width / 2, 1);
    expect(end.middleY).toBeCloseTo(cloud.y + cloud.height / 2, 1);
    const half = placed(0.5, cloud);
    expect(half.side).toBeGreaterThan(Math.min(rest.side, end.side));
    expect(half.side).toBeLessThan(Math.max(rest.side, end.side));
    // The breath: larger by its share about the cloud's own middle, which does not move.
    const breathing = (() => {
      const root = make('div');
      home.drawAppIcon(root as unknown as HTMLElement, rect, { blue: settings.HOME_SCREEN.appBlue, glint: 0, swell: 1, opacity: 1, frame: 900, corner: 40, cloud, cloudBreath: 0.08 });
      const art = all(root).filter((part) => part.attributes['data-film'] === 'icon-cloud')[0]!;
      const read = (key: string) => Number(new RegExp(`${key}:(-?[0-9.]+)px`).exec(art.attributes.style!)![1]);
      const side = read('width');
      return { side, middleX: rect.x + read('left') + (side * (box.x + box.width / 2)) / 100, middleY: rect.y + read('top') + (side * (box.y + box.height / 2)) / 100 };
    })();
    expect(breathing.side).toBeCloseTo(end.side * 1.08, 1);
    expect(breathing.middleX).toBeCloseTo(end.middleX, 1);
    expect(breathing.middleY).toBeCloseTo(end.middleY, 1);
    // With no place handed in it keeps the icon's middle.
    expect(placed(1, null).side).toBeCloseTo(300, 2);
    // The place is the app's own: inside the pane, as shares of it.
    const { appCloud } = settings.HOME_SCREEN;
    for (const share of [appCloud.x - appCloud.width / 2, appCloud.x + appCloud.width / 2, appCloud.y - appCloud.height / 2, appCloud.y + appCloud.height / 2]) {
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThan(1);
    }
  });
  it('while it swells the icon has a lit rim and a soft light round it, none at rest and none where it is the pane', () => {
    const style = (swell: number) => named(icon({ swell }), 'icon-app')[0].style.cssText;
    expect(style(0)).not.toContain('box-shadow');
    expect(style(1)).not.toContain('box-shadow');
    expect(style(0.5)).toContain('box-shadow:0 0 0 ');
    const strength = (swell: number) => Number(/rgba\([0-9,]+,([0-9.]+)\)/.exec(style(swell))![1]);
    expect(strength(0.5)).toBeCloseTo(home.HOME_LOOK.iconRim.strength, 3);
    expect(strength(0.9)).toBeLessThan(strength(0.5));
    expect(strength(0.9)).toBeGreaterThan(0);
  });
  // Dec 12, 2026 (the lead's row 2, 4:55 PM MT): on frames 1104 to 1116, where the icon lies over the app and clears,
  // two cloud outlines stood at once: the icon's three lobes on a flat foot and the glass cloud's own.
  it("the cloud's outline goes from the icon's own to the app's glass cloud's through the swell: one outline, drawn three times", () => {
    const box = home.APP_ICON_CLOUD_BOX;
    const points = (d: string) => d.slice(1, -1).split('L').map((pair) => pair.split(' ').map(Number) as [number, number]);
    expect(home.cloudOutline(0)).toBe(home.APP_ICON_CLOUD);
    expect(home.cloudOutline(-1)).toBe(home.APP_ICON_CLOUD);
    const glass = points(home.cloudOutline(1));
    expect(glass.length).toBeGreaterThanOrEqual(120);
    expect(home.cloudOutline(2)).toBe(home.cloudOutline(1));
    // It fills the icon's cloud's box across and stands about the same middle; it is as high as the glass cloud is.
    const xs = glass.map(([x]) => x);
    const ys = glass.map(([, y]) => y);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(box.width, 0);
    expect((Math.max(...xs) + Math.min(...xs)) / 2).toBeCloseTo(box.x + box.width / 2, 0);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(home.GLASS_CLOUD.height * box.width, 0);
    expect((Math.max(...ys) + Math.min(...ys)) / 2).toBeCloseTo(box.y + box.height / 2, 0);
    // Every point of it lies on the edge of the glass cloud's circles: on one, inside none.
    const top = box.y + box.height / 2 - (home.GLASS_CLOUD.height * box.width) / 2;
    for (const [x, y] of glass) {
      const over = Math.max(...home.GLASS_CLOUD.circles.map(([cx, cy, r]) => r * box.width - Math.hypot(x - (box.x + cx * box.width), y - (top + cy * box.width))));
      expect(Math.abs(over)).toBeLessThan(0.02);
    }
    // Halfway each point is halfway, and no step: a twentieth of the way moves no point by over a twentieth of the whole way.
    const near = points(home.cloudOutline(1e-9));
    const half = points(home.cloudOutline(0.5));
    const way = glass.map(([x, y], i) => Math.hypot(x - near[i]![0], y - near[i]![1]));
    expect(Math.max(...way)).toBeGreaterThan(2);
    half.forEach(([x, y], i) => expect(Math.hypot(x - near[i]![0], y - near[i]![1])).toBeCloseTo(way[i]! / 2, 1));
    const step = points(home.cloudOutline(0.55));
    step.forEach(([x, y], i) => expect(Math.hypot(x - half[i]![0], y - half[i]![1])).toBeLessThanOrEqual(way[i]! / 20 + 0.02));
    // At rest it is the page's own icon; the icon's first points lie on that outline's arcs (its right lobe's edge).
    expect(Math.hypot(near[0]![0] - 66.7, near[0]![1] - 53.8)).toBeCloseTo(14.835, 1);
    // On the page: with a place handed in the three paths are the one outline of the swell's share; with none, the icon's.
    const paths = (swell: number, cloud: { x: number; y: number; width: number; height: number } | null) => {
      const root = make('div');
      home.drawAppIcon(root as unknown as HTMLElement, RECT, { blue: settings.HOME_SCREEN.appBlue, glint: 0, swell, opacity: 1, frame: 900, corner: 40, cloud });
      const art = all(root).filter((part) => part.attributes['data-film'] === 'icon-cloud')[0]!;
      return all(art).filter((part) => part.tag === 'path').map((part) => part.attributes.d);
    };
    const place = { x: 20, y: 40, width: 30, height: 18 };
    expect(paths(0, place)).toEqual([home.APP_ICON_CLOUD, home.APP_ICON_CLOUD, home.APP_ICON_CLOUD]);
    expect(paths(1, place)).toEqual([home.cloudOutline(1), home.cloudOutline(1), home.cloudOutline(1)]);
    expect(paths(0.4, place)).toEqual([home.cloudOutline(0.4), home.cloudOutline(0.4), home.cloudOutline(0.4)]);
    expect(paths(1, null)).toEqual([home.APP_ICON_CLOUD, home.APP_ICON_CLOUD, home.APP_ICON_CLOUD]);
    // The place the cloud goes to is the glass cloud's own box: as high to its width as the seven circles are, in the pane's shape.
    const { appCloud } = settings.HOME_SCREEN;
    const paneShape = settings.APP_FRAMES.iphone.width / settings.APP_FRAMES.iphone.height;
    expect((appCloud.height / appCloud.width) / paneShape).toBeCloseTo(home.GLASS_CLOUD.height, 1);
  });
  it("with the app's own picture handed in the icon is that picture: its cloud is the icon's cloud at rest, and by the end of the swell it lies on the pane point for point", () => {
    const pane = { x: 100, y: 200, width: 300, height: 650 };
    const { appCloud } = settings.HOME_SCREEN;
    const cloud = { x: pane.x + (appCloud.x - appCloud.width / 2) * pane.width, y: pane.y + (appCloud.y - appCloud.height / 2) * pane.height, width: appCloud.width * pane.width, height: appCloud.height * pane.height };
    const box = home.APP_ICON_CLOUD_BOX;
    const canvas = () => make('canvas') as unknown as HTMLCanvasElement;
    const drawn = (rect: typeof pane, swell: number, more: { cloudBreath?: number; glint?: number } = {}) => {
      const root = make('div');
      home.drawAppIcon(root as unknown as HTMLElement, rect, { blue: settings.HOME_SCREEN.appBlue, glint: 0, swell, opacity: 1, frame: 900, corner: 40, cloud, picture: { canvas: canvas(), pane }, ...more });
      const picture = named(root, 'icon-picture')[0]!;
      const read = (key: string) => Number(new RegExp(`${key}:(-?[0-9.]+)px`).exec(picture.style.cssText)![1]);
      return { root, left: read('left'), top: read('top'), width: read('width'), height: read('height') };
    };
    // At the end of the swell the icon is the pane and the picture lies on it whole.
    const end = drawn(pane, 1);
    expect(end.left).toBeCloseTo(0, 1);
    expect(end.top).toBeCloseTo(0, 1);
    expect(end.width).toBeCloseTo(pane.width, 1);
    expect(end.height).toBeCloseTo(pane.height, 1);
    // No sky, bow or cloud of the icon's own with it; one picture, inside the icon.
    for (const name of ['icon-sky', 'icon-bow']) expect(named(end.root, name)).toHaveLength(0);
    expect(all(end.root).filter((part) => part.attributes['data-film'] === 'icon-bow' || part.attributes['data-film'] === 'icon-cloud')).toHaveLength(0);
    expect(named(end.root, 'icon-picture')).toHaveLength(1);
    expect(named(end.root, 'icon-app')[0]!.children).toContain(named(end.root, 'icon-picture')[0]);
    // At rest: the picture covers the whole icon, and its glass cloud is as wide as the icon's cloud, about the same middle.
    const rest = { x: 160, y: 420, width: 48, height: 48 };
    const at = drawn(rest, 0);
    expect(at.left).toBeLessThanOrEqual(0);
    expect(at.top).toBeLessThanOrEqual(0);
    expect(at.left + at.width).toBeGreaterThanOrEqual(rest.width);
    expect(at.top + at.height).toBeGreaterThanOrEqual(rest.height);
    const k = at.width / pane.width;
    expect(at.height / pane.height).toBeCloseTo(k, 4);
    expect(k * cloud.width).toBeCloseTo((rest.width * box.width) / 100, 1);
    expect(at.left + k * (cloud.x + cloud.width / 2 - pane.x)).toBeCloseTo((rest.width * (box.x + box.width / 2)) / 100, 1);
    expect(at.top + k * (cloud.y + cloud.height / 2 - pane.y)).toBeCloseTo((rest.height * (box.y + box.height / 2)) / 100, 1);
    // The drawn vapour still drifts, faint, inside the glass cloud's own outline at rest; a glint still crosses.
    const vapour = all(at.root).filter((part) => part.attributes['data-film'] === 'icon-cloud');
    expect(vapour).toHaveLength(1);
    expect(all(vapour[0]!).filter((part) => part.tag === 'ellipse')).toHaveLength(2);
    expect(all(vapour[0]!).filter((part) => part.tag === 'path').map((part) => part.attributes.d)).toEqual([home.cloudOutline(1)]);
    expect(named(drawn(rest, 0, { glint: 0.4 }).root, 'icon-glint')).toHaveLength(1);
    // Dark blue on a dark wallpaper: a thin edge and a little top light at rest, gone where the icon is the pane.
    expect(named(at.root, 'icon-edge')).toHaveLength(1);
    expect(named(at.root, 'icon-edge')[0]!.style.cssText).toContain(`rgba(${home.HOME_LOOK.pictureEdge.colour},${home.HOME_LOOK.pictureEdge.strength.toFixed(4)})`);
    expect(named(end.root, 'icon-edge')).toHaveLength(0);
    // Halfway the picture is between the two sizes; the breath makes it larger about the cloud's middle.
    const midRect = { x: 130, y: 310, width: 174, height: 349 };
    const half = drawn(midRect, 0.5);
    expect(half.width).toBeGreaterThan(at.width);
    expect(half.width).toBeLessThan(end.width);
    const breath = drawn(pane, 1, { cloudBreath: 0.08 });
    expect(breath.width).toBeCloseTo(pane.width * 1.08, 1);
    expect(breath.left + 1.08 * (cloud.x + cloud.width / 2 - pane.x)).toBeCloseTo(cloud.x + cloud.width / 2 - pane.x, 1);
    // With no picture, or no place for the cloud, the icon is the drawn one.
    const plain = make('div');
    home.drawAppIcon(plain as unknown as HTMLElement, rest, { blue: settings.HOME_SCREEN.appBlue, glint: 0, swell: 0, opacity: 1, frame: 900, corner: 40, cloud, picture: null });
    expect(named(plain, 'icon-picture')).toHaveLength(0);
    expect(named(plain, 'icon-sky')).toHaveLength(1);
    const placeless = make('div');
    home.drawAppIcon(placeless as unknown as HTMLElement, rest, { blue: settings.HOME_SCREEN.appBlue, glint: 0, swell: 0, opacity: 1, frame: 900, corner: 40, picture: { canvas: canvas(), pane } });
    expect(named(placeless, 'icon-picture')).toHaveLength(0);
  });
  it("the film's page takes the icon's picture from the app once, on the cue's frame, before the frame's own draw", () => {
    const main = readFileSync('src/film/main.ts', 'utf8');
    const layer = readFileSync('src/film/layer.ts', 'utf8');
    expect(settings.HOME_SCREEN.iconPicture).toEqual({ on: true, cue: 'opens:arrive' });
    expect(main).toContain('if (iconPicture) return iconPicture;');
    expect(main).toContain('const at = cueFrame(HOME_SCREEN.iconPicture.cue);');
    expect(main).toContain('await showApp(shotState(at), at);');
    const take = main.indexOf("const icon = state.part === 'home' || state.layer.icon ? await takeIcon() : null;");
    const show = main.indexOf('await showApp(state, n);', take);
    expect(take).toBeGreaterThan(0);
    expect(show).toBeGreaterThan(take);
    expect(main.slice(take, show).split('\n')).toHaveLength(2);
    expect(main).toContain('pane: paneShown } : undefined, icon);');
    expect(layer).toContain('picture: icon && layer.phone ? { canvas: icon, pane: layer.phone.pane } : null });');
  });
});
