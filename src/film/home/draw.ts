// The home screen's first form (kit/spec/MOTION.md, 10, The home screen): on the phone's pane a dusk
// wallpaper, dark glass icons each with a plain glyph of our own (no company's mark), the status marks,
// a search pill and a dock at the foot,
// and the app's icon the one in colour: a glass cloud with a bow on the deep sky, vapour drifting in it.
// A first form, well below the bar. The app's icon is the build's own render of its glass cloud where the
// film's page hands that picture in (Dec 12, 2026: the app's own picture of the frame it arrives on); the
// icon drawn here, with its sky and bow, stands where no picture is handed in (the tests, and
// `HOME_SCREEN.iconPicture.on` false). No approved picture exists for the home screen; the working picture is
// `references/drafts/pictures/Weather App - Home Screen iPhone - 1179x2556.png`, not a target.
// Drawn whole from what it is handed; it keeps nothing between frames and puts no word on the page.

import type { Rect } from '../shots/common';

const SVG = 'http://www.w3.org/2000/svg';
const px = (n: number) => `${Math.round(n * 1000) / 1000}px`;

/** The colours of the first form. Chosen by eye from the working picture; none is ruled. */
export const HOME_LOOK = {
  /** The wallpaper, top to bottom: night blue down to the dusk's rose. */
  wallpaper: 'linear-gradient(180deg,#0a0f24 0%,#121a3c 42%,#241f4a 68%,#4a3156 88%,#5e3f5c 100%)',
  /** A dark icon's glass: light from the upper left, dark at the foot. */
  glass: 'linear-gradient(155deg,rgba(255,255,255,0.17) 0%,rgba(255,255,255,0.05) 38%,rgba(0,0,0,0.22) 100%),rgba(30,37,56,0.78)',
  rim: 'rgba(255,255,255,0.2)',
  glyph: '#a9b0bd',
  marks: '#e8ebf2',
  /** The app's icon at rest: the deep sky going to rose. Under it stands the blue the swell fills the pane with. */
  sky: 'linear-gradient(180deg,#16277a 0%,#3a3696 46%,#8f5ea8 80%,#dc8ea2 100%)',
  bow: ['#ff5a5a', '#ffa64d', '#ffe066', '#6fdc8c', '#5ab0ff', '#9a7bff'],
  /** The sky and the bow of the icon are gone by this share of the swell: the pane is then the one blue with the cloud on it. */
  skyGone: 0.85,
  /**
   * The swelling icon's rim and the soft light round it (film px, colours as red, green, blue): none at rest and none
   * where the icon is the pane, most halfway; `hold` under 1 keeps them up for more of the swell. Dec 12, 2026: with
   * the app's own opening blue the swell was dark on dark. The same day, on the strip at 960x540: the rim was thin
   * (1.5 film px at 0.5); it is 3 at 0.75.
   */
  iconRim: { width: 3, colour: '196,210,255', strength: 0.75, glow: '96,128,232', glowStrength: 0.55, glowBlur: 44, hold: 0.6 },
  /** The vapour in the cloud drifts this far each way (of the icon's 100 units), once in this many frames. */
  drift: 3,
  driftFrames: 548,
  /**
   * Where the icon is the app's own picture (`look.picture`): how much of the drawn drifting vapour still lies over
   * the picture's glass cloud at rest (of its own strength; gone by the end of the swell). The picture is one still
   * of the app, so without it nothing in the icon's cloud would drift.
   */
  pictureVapour: 0.5,
  /**
   * Where the icon is the app's own picture: the app's deep blue is nearly the wallpaper's, so at rest the tile has
   * a thin lit edge (film px wide) and a little light from above, as the dark tiles round it have. Both are gone by
   * the end of the swell, where the icon is the pane.
   */
  pictureEdge: { width: 2, colour: '196,210,255', strength: 0.42, top: 0.2 },
} as const;

/** The dark icons' glyphs, counted along the rows: plain shapes on a 24 by 24 field. `ring`: a toothed ring (the gear), `globe`: lines. */
export const GLYPHS: readonly string[] = [
  'M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm8 2.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 5v8h12v-8zM7 3h2v3H7zM15 3h2v3h-2zM8 12h2v2H8zM11 12h2v2h-2zM14 12h2v2h-2zM8 15h2v2H8zM11 15h2v2h-2z',
  'M3 7.5l9 6.5 9-6.5V18H3zM3.5 6h17L12 12z',
  'M9 5l10-2v12.5a2.5 2.5 0 1 1-2-2.45V6.4L11 7.6v9.9a2.5 2.5 0 1 1-2-2.45z',
  'M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm-.8 4h1.6v4.6l3.4 2-.8 1.4-4.2-2.5z',
  'ring',
  'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z',
  'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 12h14l-4.5-6-3.5 4.5-2-2.5zM8 8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z',
  'M3 5c3-1 6-1 8.2.8V20C9 18.4 6 18.4 3 19.2zM21 5c-3-1-6-1-8.2.8V20c2.2-1.6 5.2-1.6 8.2-.8z',
  'M4 6h14a2 2 0 0 1 2 2v1h-5a3 3 0 0 0 0 6h5v1a2 2 0 0 1-2 2H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm11 5h6v2h-6a1 1 0 0 1 0-2z',
  'M12 20S4 14.5 4 9a4.2 4.2 0 0 1 8-1.8A4.2 4.2 0 0 1 20 9c0 5.5-8 11-8 11z',
  'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm4 5l-2.2 5.8L8 16l2.2-5.8z',
  'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1.5 2.5v4h9v-4zM7.5 12h2v2h-2zM11 12h2v2h-2zM14.5 12h2v2h-2zM7.5 15.5h2v2h-2zM11 15.5h2v2h-2zM14.5 15.5h2v2h-2z',
  'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6.5 11H8a4 4 0 0 0 8 0h1.5a5.5 5.5 0 0 1-4.75 5.45V19H15v1.5H9V19h2.25v-2.55A5.5 5.5 0 0 1 6.5 11z',
  'M8 5l11 7-11 7z',
  'M5 8h14l1 12H4zM9 8V7a3 3 0 0 1 6 0v1h-1.5V7a1.5 1.5 0 0 0-3 0v1z',
  'M12 3l9 8h-2.5v9H14v-6h-4v6H5.5v-9H3z',
  'M6 4h3a3 3 0 0 1 6 0h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm2 6v1.5h8V10zm0 3.5V15h8v-1.5zM8 17v1.5h5V17z',
  'globe',
  'M12 3a6 6 0 0 1 6 6v4l2 3.5H4L6 13V9a6 6 0 0 1 6-6zM10 18.5h4a2 2 0 0 1-4 0z',
  'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8z',
];

function div(parent: Element, rect: Rect, css: string, name: string): HTMLDivElement {
  const element = document.createElement('div');
  element.dataset.film = name;
  element.style.cssText = `position:absolute;left:${px(rect.x)};top:${px(rect.y)};width:${px(rect.width)};height:${px(rect.height)};box-sizing:border-box;${css}`;
  parent.appendChild(element);
  return element;
}

function shape(parent: Element, tag: string, attributes: Record<string, string | number>): SVGElement {
  const element = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  parent.appendChild(element);
  return element;
}

function picture(parent: Element, viewBox: string, css: string): SVGElement {
  const element = shape(parent, 'svg', { viewBox, preserveAspectRatio: 'xMidYMid meet' });
  element.setAttribute('style', `position:absolute;${css}`);
  return element;
}

/** The wallpaper and the status marks, on the pane's own box. `k`: film px to a CSS px of the iPhone frame. */
export function drawHomeWallpaper(screen: HTMLElement, pane: Rect, k: number, wake: number): void {
  div(screen, { x: 0, y: 0, width: pane.width, height: pane.height }, `background:${HOME_LOOK.wallpaper};opacity:${wake};`, 'home-wallpaper');
  // The status marks, with no word and no clock: four bars of signal and a battery, at the upper right.
  const marks = div(screen, { x: pane.width - 96 * k, y: 20 * k, width: 72 * k, height: 14 * k }, `opacity:${wake};`, 'home-marks');
  const art = picture(marks, '0 0 72 14', 'left:0;top:0;width:100%;height:100%;');
  [0, 1, 2, 3].forEach((i) => shape(art, 'rect', { x: 2 + i * 5.5, y: 10 - i * 2.6, width: 3.6, height: 3 + i * 2.6, rx: 1, fill: HOME_LOOK.marks }));
  shape(art, 'rect', { x: 36, y: 1.5, width: 26, height: 11.5, rx: 3.6, fill: 'none', stroke: HOME_LOOK.marks, 'stroke-width': 1.2, opacity: 0.6 });
  shape(art, 'rect', { x: 38, y: 3.5, width: 19, height: 7.5, rx: 2, fill: HOME_LOOK.marks });
  shape(art, 'rect', { x: 63.4, y: 5, width: 2, height: 4.5, rx: 1, fill: HOME_LOOK.marks, opacity: 0.6 });
}

/** One dark glass icon: `index` counts the dark icons along the rows; `sheen` is how far the slow sheen is across it, or null. */
export function drawDarkIcon(screen: HTMLElement, rect: Rect, index: number, opacity: number, sheen: number | null): void {
  drawGlassIcon(screen, rect, GLYPHS[index % GLYPHS.length], opacity, sheen, 'icon-dark');
}

function drawGlassIcon(screen: HTMLElement, rect: Rect, glyph: string, opacity: number, sheen: number | null, name: string): void {
  const lit = sheen === null ? '' : `linear-gradient(115deg,transparent ${sheen * 140 - 40}%,rgba(255,255,255,0.22) ${sheen * 140 - 20}%,transparent ${sheen * 140}%),`;
  const edge = Math.max(rect.width / 64, 0.5);
  const tile = div(
    screen,
    rect,
    `background:${lit}${HOME_LOOK.glass};border:${px(edge)} solid ${HOME_LOOK.rim};border-radius:${px(rect.width * 0.24)};` +
      `box-shadow:inset 0 ${px(edge * 1.5)} 0 rgba(255,255,255,0.22),inset 0 ${px(-edge * 8)} ${px(edge * 12)} rgba(0,0,0,0.3),0 ${px(edge * 5)} ${px(edge * 12)} rgba(0,0,0,0.35);opacity:${opacity};`,
    name,
  );
  const art = picture(tile, '0 0 24 24', 'left:22%;top:22%;width:56%;height:56%;');
  if (glyph === 'ring') {
    shape(art, 'circle', { cx: 12, cy: 12, r: 8.5, fill: 'none', stroke: HOME_LOOK.glyph, 'stroke-width': 3, 'stroke-dasharray': '3.3 3.376' });
    shape(art, 'circle', { cx: 12, cy: 12, r: 5, fill: 'none', stroke: HOME_LOOK.glyph, 'stroke-width': 3.2 });
  } else if (glyph === 'globe') {
    for (const rx of [8.4, 3.6]) shape(art, 'ellipse', { cx: 12, cy: 12, rx, ry: 8.4, fill: 'none', stroke: HOME_LOOK.glyph, 'stroke-width': 1.7 });
    shape(art, 'path', { d: 'M3.6 12h16.8M5 7.6h14M5 16.4h14', fill: 'none', stroke: HOME_LOOK.glyph, 'stroke-width': 1.5 });
  } else shape(art, 'path', { d: glyph, fill: HOME_LOOK.glyph, 'fill-rule': 'evenodd' });
}

/** The dock's four glyphs, of its own: none stands in the grid above. */
export const DOCK_GLYPHS: readonly string[] = [
  'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z',
  'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  'M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z',
  'M5 3h2v18H5zM8 4h11l-2.5 4 2.5 4H8z',
];

/** The foot of the home screen, in CSS px of the iPhone frame: the search pill, then the dock's plate with four icons. Chosen by eye. */
export const HOME_FOOT = {
  pill: { y: 704, width: 78, height: 30 },
  dock: { y: 750, height: 86, side: 14, icon: 60 },
  /** As the app's icon swells the foot sinks by this share of the pane's height, fading with the dark icons. */
  sink: 0.12,
} as const;

/**
 * The search pill and the dock under the grid. `k`: film px to a CSS px of the iPhone frame; `opacity`: the dark icons' own
 * (the wake times their fade); `grow`: the swell of the app's icon, 0 to 1, by which the foot sinks.
 */
export function drawHomeFoot(screen: HTMLElement, pane: Rect, k: number, opacity: number, grow: number): void {
  if (opacity <= 0) return;
  const { pill, dock, sink } = HOME_FOOT;
  const down = grow * sink * pane.height;
  const edge = Math.max(k, 0.5);
  const glassy = `background:${HOME_LOOK.glass};border:${px(edge)} solid ${HOME_LOOK.rim};box-shadow:inset 0 ${px(edge * 1.5)} 0 rgba(255,255,255,0.2),0 ${px(edge * 5)} ${px(edge * 12)} rgba(0,0,0,0.3);`;
  const search = div(screen, { x: (pane.width - pill.width * k) / 2, y: pill.y * k + down, width: pill.width * k, height: pill.height * k }, `${glassy}border-radius:${px((pill.height * k) / 2)};opacity:${opacity};`, 'home-search');
  const lens = picture(search, '0 0 24 24', 'left:50%;top:50%;width:56%;height:56%;transform:translate(-50%,-50%);');
  shape(lens, 'circle', { cx: 10.5, cy: 10.5, r: 5.5, fill: 'none', stroke: HOME_LOOK.marks, 'stroke-width': 2 });
  shape(lens, 'path', { d: 'M14.6 14.6L20 20', fill: 'none', stroke: HOME_LOOK.marks, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
  const plate = { x: dock.side * k, y: dock.y * k + down, width: pane.width - 2 * dock.side * k, height: dock.height * k };
  div(screen, plate, `background:rgba(255,255,255,0.07);border:${px(edge)} solid rgba(255,255,255,0.14);border-radius:${px(plate.height * 0.34)};opacity:${opacity};`, 'home-dock');
  const size = dock.icon * k;
  const gap = (plate.width - DOCK_GLYPHS.length * size) / (DOCK_GLYPHS.length + 1);
  DOCK_GLYPHS.forEach((glyph, i) => {
    const rect = { x: plate.x + gap + i * (size + gap), y: plate.y + (plate.height - size) / 2, width: size, height: size };
    drawGlassIcon(screen, rect, glyph, opacity, null, 'icon-dock');
  });
}

/** The cloud's outline on the icon's 100 by 100 field: three lobes on a flat foot. The page's own icon (index.html) draws the same one. */
export const APP_ICON_CLOUD = 'M30 68a12.5 12.5 0 0 1-1.6-24.9A17.5 17.5 0 0 1 62.4 39.6 14.3 14.3 0 0 1 71 68z';
/** The box the cloud's outline fills in its 100 units (MEASURED from the path's three arcs, Dec 12, 2026). */
export const APP_ICON_CLOUD_BOX = { x: 17.48, y: 27.6, width: 64.06, height: 40.4 } as const;
/**
 * The same outline as its parts, for the outline's way to the glass cloud's: the three arcs' circles (middle x,
 * middle y, radius; the third arc's chord is longer than twice its 14.3, so the path's own rule makes it 14.835) and
 * the body under them down to the flat foot.
 */
const ICON_CLOUD_PARTS = {
  circles: [[30, 55.5, 12.5], [45.79, 45.1, 17.5], [66.7, 53.8, 14.835]],
  body: [[30, 68], [71, 68], [66.7, 53.8], [45.79, 45.1], [30, 55.5]],
} as const;
/**
 * The app's own glass cloud's outline on the app's first frames: seven circles (middle x, middle y, radius), as
 * shares of the outline's width, from its box's left top; the box is `height` of its width high. FITTED Dec 12,
 * 2026 to a still of frame 1124 at 1920x1080 (main 08267f0e; the glass alone, its warm rim light left out): the
 * seven circles and the glass have 95.1% of their area in common.
 */
export const GLASS_CLOUD = {
  circles: [[0.4109, 0.2157, 0.2157], [0.6696, 0.29, 0.1801], [0.1413, 0.4246, 0.1413], [0.3116, 0.4311, 0.1882], [0.8663, 0.4377, 0.1337], [0.6942, 0.4128, 0.2011], [0.5047, 0.3439, 0.258]],
  height: 0.6193,
} as const;
/** The outline on its way is drawn as this many points round the cloud's middle. */
const CLOUD_POINTS = 180;

/** How far from `from` a ray at `angle` leaves the last of the circles and of the body's sides it meets (100 units). */
function reach(circles: readonly (readonly number[])[], body: readonly (readonly number[])[], from: { x: number; y: number }, angle: number): number {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let far = 0;
  for (const [cx, cy, r] of circles) {
    const fx = from.x - cx!;
    const fy = from.y - cy!;
    const b = fx * dx + fy * dy;
    const inside = b * b - (fx * fx + fy * fy - r! * r!);
    if (inside >= 0) far = Math.max(far, -b + Math.sqrt(inside));
  }
  for (let i = 0; i < body.length; i += 1) {
    const [x1, y1] = body[i]!;
    const [x2, y2] = body[(i + 1) % body.length]!;
    const ex = x2! - x1!;
    const ey = y2! - y1!;
    const cross = dx * ey - dy * ex;
    if (Math.abs(cross) < 1e-12) continue;
    const along = ((x1! - from.x) * ey - (y1! - from.y) * ex) / cross;
    const on = ((x1! - from.x) * dy - (y1! - from.y) * dx) / cross;
    if (along > 0 && on >= -1e-9 && on <= 1 + 1e-9) far = Math.max(far, along);
  }
  return far;
}

/**
 * The cloud's outline on the icon's 100 by 100 field, `share` of the way from the icon's own (0: the page's icon,
 * to the letter) to the app's glass cloud's (1), which lies in the same box: as wide, about the same middle. Both
 * are met once by every ray from that middle (MEASURED: the areas inside differ by under 0.2%), so the way between
 * is one outline, each point going straight out or in.
 */
export function cloudOutline(share: number): string {
  if (share <= 0) return APP_ICON_CLOUD;
  const box = APP_ICON_CLOUD_BOX;
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const top = middle.y - (GLASS_CLOUD.height * box.width) / 2;
  const glass = GLASS_CLOUD.circles.map(([x, y, r]) => [box.x + x * box.width, top + y * box.width, r * box.width]);
  const to = Math.min(1, share);
  const points: string[] = [];
  for (let i = 0; i < CLOUD_POINTS; i += 1) {
    const angle = (2 * Math.PI * i) / CLOUD_POINTS;
    const r = (1 - to) * reach(ICON_CLOUD_PARTS.circles, ICON_CLOUD_PARTS.body, middle, angle) + to * reach(glass, [], middle, angle);
    points.push(`${(middle.x + r * Math.cos(angle)).toFixed(2)} ${(middle.y + r * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${points.join('L')}z`;
}

/**
 * The app's icon, the one in colour. `blue` is the colour its swell fills the pane with; `glint` 0 to 1 across it
 * (0: none); `swell` 0 at rest to 1 where it is the pane; `corner`: the pane's own corner in film px, which the icon's
 * corner goes to as it swells, so that the blue never stands outside the glass; `frame` drifts the vapour; `cloudBreath`
 * makes the cloud that share larger about its own middle. With a place handed in (`cloud`) the cloud's outline goes
 * to the glass cloud's own through the swell (`cloudOutline`), so that the two are one outline where the icon lies
 * over the app. With the app's own picture of its first frame handed in too (`picture`: the canvas, and the pane it
 * is a picture of, film px) the icon is that picture (kit/spec/MOTION.md, 10: "The app's icon is the build's own
 * render of its glass cloud on the deep sky"): no drawn sky, bow or cloud. The label is the layer's.
 */
export function drawAppIcon(
  parent: HTMLElement,
  rect: Rect,
  look: { blue: string; glint: number; swell: number; opacity: number; frame: number; corner: number; cloud?: Rect | null; cloudBreath?: number; picture?: { canvas: HTMLCanvasElement; pane: Rect } | null },
): void {
  const { blue, glint, swell, opacity, frame, corner } = look;
  const round = rect.width * 0.24 * (1 - swell) + corner * swell;
  // While it swells the icon is dark blue on a dark wallpaper: a thin lit rim and a soft light round it, none at rest
  // and none where it is the pane.
  const lit = Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, swell)))) ** HOME_LOOK.iconRim.hold;
  const rim = lit > 0.001 ? `box-shadow:0 0 0 ${px(HOME_LOOK.iconRim.width)} rgba(${HOME_LOOK.iconRim.colour},${(HOME_LOOK.iconRim.strength * lit).toFixed(4)}),0 0 ${px(HOME_LOOK.iconRim.glowBlur)} rgba(${HOME_LOOK.iconRim.glow},${(HOME_LOOK.iconRim.glowStrength * lit).toFixed(4)});` : '';
  const icon = div(parent, rect, `background:${blue};border-radius:${px(round)};overflow:hidden;opacity:${opacity};${rim}`, 'icon-app');
  const whole = { x: 0, y: 0, width: rect.width, height: rect.height };
  const shown = Math.max(0, 1 - swell / HOME_LOOK.skyGone);
  // The app's own picture of its first frame, where the film hands it in with the cloud's place: the icon is then a
  // window on that picture and draws no sky, bow or cloud of its own.
  const own = look.picture && look.cloud ? look.picture : null;
  if (shown > 0 && !own) div(icon, whole, `background:${HOME_LOOK.sky};opacity:${shown};`, 'icon-sky');
  // The cloud's own square (100 units a side): at rest the icon's middle, as large as the icon is wide; by the end
  // of the swell where the app's glass cloud stands on its first frame (`look.cloud`, film px), so the cloud holds
  // through the join. With no place handed in it keeps the middle and grows with the icon.
  const side = Math.min(rect.width, rect.height);
  const rest = { x: (rect.width - side) / 2, y: (rect.height - side) / 2, side };
  const box = APP_ICON_CLOUD_BOX;
  const toSide = look.cloud ? (look.cloud.width * 100) / box.width : side;
  const to = look.cloud
    ? { x: look.cloud.x + look.cloud.width / 2 - rect.x - (toSide * (box.x + box.width / 2)) / 100, y: look.cloud.y + look.cloud.height / 2 - rect.y - (toSide * (box.y + box.height / 2)) / 100, side: toSide }
    : rest;
  const led = { x: rest.x + (to.x - rest.x) * swell, y: rest.y + (to.y - rest.y) * swell, side: rest.side + (to.side - rest.side) * swell };
  // The breath: the cloud is larger about its own middle by `cloudBreath` (a share of its size; 0: none), so that it
  // still moves while the icon's growth comes to rest and before the app shows under it.
  const larger = 1 + (look.cloudBreath ?? 0);
  const middle = { x: (box.x + box.width / 2) / 100, y: (box.y + box.height / 2) / 100 };
  const at = { x: led.x - (larger - 1) * led.side * middle.x, y: led.y - (larger - 1) * led.side * middle.y, side: led.side * larger };
  const place = `left:${px(at.x)};top:${px(at.y)};width:${px(at.side)};height:${px(at.side)};`;
  if (own && look.cloud) {
    // The picture lies so that its glass cloud is the icon's cloud: as wide as the icon's cloud is at this instant,
    // about the same middle. At rest the cloud fills the icon as the drawn one did; by the end of the swell the
    // picture lies on the pane, point for point on the app under it, so the join is the same picture twice.
    const k = (at.side * box.width) / 100 / look.cloud.width;
    const centre = { x: at.x + at.side * middle.x, y: at.y + at.side * middle.y };
    const from = { x: look.cloud.x + look.cloud.width / 2 - own.pane.x, y: look.cloud.y + look.cloud.height / 2 - own.pane.y };
    own.canvas.dataset.film = 'icon-picture';
    own.canvas.style.cssText = `position:absolute;left:${px(centre.x - k * from.x)};top:${px(centre.y - k * from.y)};width:${px(k * own.pane.width)};height:${px(k * own.pane.height)};`;
    icon.appendChild(own.canvas);
    const edge = 1 - Math.min(1, swell);
    if (edge > 0.001) {
      const { width, colour, strength, top } = HOME_LOOK.pictureEdge;
      div(icon, whole, `border-radius:${px(round)};background:linear-gradient(180deg,rgba(${colour},${(top * edge).toFixed(4)}),rgba(${colour},0) 62%);box-shadow:inset 0 0 0 ${px(width)} rgba(${colour},${(strength * edge).toFixed(4)});`, 'icon-edge');
    }
    const faint = HOME_LOOK.pictureVapour * (1 - Math.min(1, swell));
    if (faint > 0) {
      // The drawn vapour, faint, inside the glass cloud's own outline: it drifts while the picture stands still.
      const art = picture(icon, '0 0 100 100', place);
      art.setAttribute('data-film', 'icon-cloud');
      shape(shape(shape(art, 'defs', {}), 'clipPath', { id: 'home-cloud-clip' }), 'path', { d: cloudOutline(1) });
      const drift = HOME_LOOK.drift * Math.sin((frame / HOME_LOOK.driftFrames) * 2 * Math.PI);
      const inside = shape(art, 'g', { 'clip-path': 'url(#home-cloud-clip)' });
      shape(inside, 'ellipse', { cx: 44 + drift, cy: 58, rx: 15, ry: 8, fill: '#5d6dbb', opacity: 0.34 * faint });
      shape(inside, 'ellipse', { cx: 58 - drift, cy: 50, rx: 11, ry: 7, fill: '#c98bb0', opacity: 0.3 * faint });
    }
    if (glint > 0) div(icon, whole, `background:linear-gradient(115deg,transparent ${glint * 100 - 18}%,rgba(255,255,255,0.75) ${glint * 100}%,transparent ${glint * 100 + 18}%);`, 'icon-glint');
    return;
  }
  if (shown > 0) {
    // The bow, behind the cloud: six bands falling from under its right lobe. It goes with the icon's sky.
    const bow = picture(icon, '0 0 100 100', `${place}opacity:${shown};`);
    bow.setAttribute('data-film', 'icon-bow');
    HOME_LOOK.bow.forEach((colour, i) => {
      const r = 28 - i * 1.6;
      const from = { x: 54 + r * Math.cos((80 * Math.PI) / 180), y: 92 - r * Math.sin((80 * Math.PI) / 180) };
      shape(bow, 'path', { d: `M${from.x.toFixed(2)} ${from.y.toFixed(2)}A${r} ${r} 0 0 1 ${54 + r} 92`, fill: 'none', stroke: colour, 'stroke-width': 1.7, opacity: 0.9 });
    });
  }
  // The cloud holds through the whole swell (kit/spec/SCREENS.md line 897, R47: "the glass cloud holds where the icon was").
  const art = picture(icon, '0 0 100 100', place);
  art.setAttribute('data-film', 'icon-cloud');
  const defs = shape(art, 'defs', {});
  const glass = shape(defs, 'radialGradient', { id: 'home-cloud-glass', cx: 0.34, cy: 0.26, r: 0.9 });
  shape(glass, 'stop', { offset: 0, 'stop-color': '#ffffff', 'stop-opacity': 0.95 });
  shape(glass, 'stop', { offset: 0.5, 'stop-color': '#d5e2ff', 'stop-opacity': 0.62 });
  shape(glass, 'stop', { offset: 1, 'stop-color': '#8ea6e6', 'stop-opacity': 0.4 });
  const outline = cloudOutline(look.cloud ? swell : 0);
  shape(shape(defs, 'clipPath', { id: 'home-cloud-clip' }), 'path', { d: outline });
  shape(art, 'path', { d: outline, fill: 'url(#home-cloud-glass)' });
  // The vapour inside: two soft bodies that drift, one each way, and never leave the glass.
  const drift = HOME_LOOK.drift * Math.sin((frame / HOME_LOOK.driftFrames) * 2 * Math.PI);
  const inside = shape(art, 'g', { 'clip-path': 'url(#home-cloud-clip)' });
  shape(inside, 'ellipse', { cx: 44 + drift, cy: 58, rx: 15, ry: 8, fill: '#5d6dbb', opacity: 0.34 });
  shape(inside, 'ellipse', { cx: 58 - drift, cy: 50, rx: 11, ry: 7, fill: '#c98bb0', opacity: 0.3 });
  shape(inside, 'ellipse', { cx: 40, cy: 44, rx: 8, ry: 4, fill: '#ffffff', opacity: 0.55, transform: 'rotate(-28 40 44)' });
  shape(art, 'path', { d: outline, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.4, opacity: 0.85 });
  if (glint > 0) div(icon, whole, `background:linear-gradient(115deg,transparent ${glint * 100 - 18}%,rgba(255,255,255,0.75) ${glint * 100}%,transparent ${glint * 100 + 18}%);`, 'icon-glint');
}
