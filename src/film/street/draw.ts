// The street on the film page: the plate (and the bow over it) on one canvas
// under the app, and what lies on the phone's glass (the screen's light, the
// drops, the light sliding on the wet glass) over it. Drawn whole from
// `streetFrame`'s answer; nothing is kept between frames but the loaded plate.

import { FILM_PAGE } from '../settings';
import { plateMeans, type PlateMeans } from '../phone/solid';
import type { StreetFrame, StreetRect } from './index';
import { BOW, DROPS, GROUND_RINGS, SCREEN_LIGHT, SHEEN, SKY, STREET, SUNBREAK } from './settings';

const found = import.meta.glob('../../../assets-src/street/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

let plate: HTMLImageElement | null = null;
let plateFile: string | null = null;
/** The size the plate is read at for its light: the frame's shape, 96 by 54. */
const PLATE_READ = { width: 96, height: 54 } as const;
let platePixels: Uint8ClampedArray | null = null;

/** The plate's sky as a picture of its own size: white where the sky is, clear elsewhere. The bow is laid through it. */
let plateSky: HTMLCanvasElement | null = null;
/** The plate's own pixels where its ground is wet, at the plate's own size: alpha is the wetness (GROUND_RINGS.wet). The rings are made of it. */
let plateWet: HTMLCanvasElement | null = null;

/**
 * How wet the ground is, 0 to 255, for every pixel of a picture: 0 outside `ground` (shares of the picture), and
 * inside it from 0 at the luminance `fromShare` of the ground's pixels lie under to 255 at the one `toShare` lie under.
 */
export function wetOf(
  pixels: ArrayLike<number>,
  width: number,
  height: number,
  ground: { left: number; right: number; top: number; bottom: number } = GROUND_RINGS.ground,
  fromShare: number = GROUND_RINGS.wet.fromShare,
  toShare: number = GROUND_RINGS.wet.toShare,
): Uint8Array {
  const wet = new Uint8Array(width * height);
  const x0 = Math.floor(ground.left * width);
  const x1 = Math.ceil(ground.right * width);
  const y0 = Math.floor(ground.top * height);
  const y1 = Math.ceil(ground.bottom * height);
  const lum = (i: number) => Math.round(0.2126 * pixels[4 * i]! + 0.7152 * pixels[4 * i + 1]! + 0.0722 * pixels[4 * i + 2]!);
  const counts = new Uint32Array(256);
  let all = 0;
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { counts[lum(y * width + x)]! += 1; all += 1; }
  const under = (share: number) => {
    let seen = 0;
    for (let v = 0; v < 256; v += 1) { seen += counts[v]!; if (seen >= share * all) return v; }
    return 255;
  };
  const from = under(fromShare);
  const to = Math.max(under(toShare), from + 1);
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const i = y * width + x;
      wet[i] = Math.round(255 * Math.min(Math.max((lum(i) - from) / (to - from), 0), 1));
    }
  }
  return wet;
}

/**
 * Where a picture is sky (SKY): 255 where a pixel is blue enough and joined to the top edge through such pixels, 0
 * elsewhere, then softened over `edgePx`. From the picture's own numbers alone; `pixels` is RGBA, row by row.
 */
export function skyOf(pixels: ArrayLike<number>, width: number, height: number, blueOverRed: number = SKY.blueOverRed, edgePx: number = SKY.edgePx): Uint8Array {
  const blue = (i: number) => pixels[4 * i + 2]! > pixels[4 * i]! * blueOverRed && pixels[4 * i + 2]! >= pixels[4 * i + 1]!;
  const sky = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;
  for (let x = 0; x < width; x += 1) if (blue(x)) { sky[x] = 255; queue[tail++] = x; }
  while (head < tail) {
    const i = queue[head++]!;
    const x = i % width;
    for (const j of [i - width, i + width, x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1]) {
      if (j >= 0 && j < sky.length && sky[j] === 0 && blue(j)) { sky[j] = 255; queue[tail++] = j; }
    }
  }
  // The edge softened: the mean over `edgePx` to each side, along the rows and then down the columns.
  const r = Math.max(Math.round(edgePx), 0);
  if (r === 0) return sky;
  const pass = (from: Uint8Array, step: number, count: number, lines: number, lineStep: number): Uint8Array => {
    const to = new Uint8Array(from.length);
    for (let line = 0; line < lines; line += 1) {
      for (let k = 0; k < count; k += 1) {
        let sum = 0;
        for (let d = -r; d <= r; d += 1) sum += from[line * lineStep + Math.min(Math.max(k + d, 0), count - 1) * step]!;
        to[line * lineStep + k * step] = Math.round(sum / (2 * r + 1));
      }
    }
    return to;
  };
  return pass(pass(sky, 1, width, height, width), width, height, width, 1);
}

/** The plate's light on this frame round a phone whose middle is `phoneX` film px across: its own pixels' means. */
export function plateLight(street: StreetFrame, phoneX: number): PlateMeans {
  if (!platePixels) throw new Error('The street\'s light was asked for before its plate was loaded.');
  return plateMeans(platePixels, PLATE_READ.width, PLATE_READ.height, street.plate.scale, phoneX / FILM_PAGE.width);
}

/** Loads the plate once, before the first frame. If the kept plate is not in the clone yet, the plate of the walk stands in and is named. */
export async function loadStreet(): Promise<{ file: string; standsInForThePlate: boolean }> {
  const urlOf = (file: string) => Object.entries(found).find(([path]) => path.endsWith(file.slice(file.lastIndexOf('/') + 1)))?.[1] ?? null;
  const file = urlOf(STREET.plate) ? STREET.plate : STREET.plateUntilMerged;
  const url = urlOf(file);
  if (!url) throw new Error(`The street has no plate: neither ${STREET.plate} nor ${STREET.plateUntilMerged} is in the clone.`);
  const image = new Image();
  image.src = url;
  await image.decode();
  plate = image;
  plateFile = file;
  // The plate's own pixels, small, as the frame's shape covers it at no push: the light the phone's body stands in.
  const small = document.createElement('canvas');
  small.width = PLATE_READ.width;
  small.height = PLATE_READ.height;
  const k = Math.max(small.width / image.naturalWidth, small.height / image.naturalHeight);
  const read = small.getContext('2d', { willReadFrequently: true })!;
  read.drawImage(image, (small.width - image.naturalWidth * k) / 2, (small.height - image.naturalHeight * k) / 2, image.naturalWidth * k, image.naturalHeight * k);
  platePixels = read.getImageData(0, 0, small.width, small.height).data;
  // The plate's sky, once, at the plate's own size: the bow is light in it and nowhere else.
  const whole = document.createElement('canvas');
  whole.width = image.naturalWidth;
  whole.height = image.naturalHeight;
  const wholeCtx = whole.getContext('2d', { willReadFrequently: true })!;
  wholeCtx.drawImage(image, 0, 0);
  const seen = wholeCtx.getImageData(0, 0, whole.width, whole.height);
  // The plate's wet ground, once: the plate's own pixels with their wetness as alpha.
  const wetCanvas = document.createElement('canvas');
  wetCanvas.width = whole.width;
  wetCanvas.height = whole.height;
  const wetPixels = new ImageData(new Uint8ClampedArray(seen.data), whole.width, whole.height);
  const wet = wetOf(seen.data, whole.width, whole.height);
  for (let i = 0; i < wet.length; i += 1) wetPixels.data[4 * i + 3] = wet[i]!;
  wetCanvas.getContext('2d')!.putImageData(wetPixels, 0, 0);
  plateWet = wetCanvas;
  const sky = skyOf(seen.data, whole.width, whole.height);
  for (let i = 0; i < sky.length; i += 1) {
    seen.data[4 * i] = 255;
    seen.data[4 * i + 1] = 255;
    seen.data[4 * i + 2] = 255;
    seen.data[4 * i + 3] = sky[i]!;
  }
  wholeCtx.putImageData(seen, 0, 0);
  plateSky = whole;
  return { file, standsInForThePlate: file !== STREET.plate };
}

export const streetPlate = () => (plateFile === null ? null : { file: plateFile, standsInForThePlate: plateFile !== STREET.plate });

/** A colour written `#rrggbb` as `rgba(r,g,b,alpha)`. */
function withAlpha(hex: string, alpha: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/**
 * The bow as light, on a canvas of the frame's own size: the whole half circle, with no head and no end that travels
 * (kit/spec/FILM.md line 215: the real bow does not shoot; it comes up). Its colours run into each other across its
 * width and its two edges fade over `BOW.soft` px, so it has no drawn line in it at any size. `light` (0 to 1) is
 * the brightness of the whole of it.
 */
function bowPicture(light: number): HTMLCanvasElement {
  const picture = document.createElement('canvas');
  picture.width = FILM_PAGE.width;
  picture.height = FILM_PAGE.height;
  const ctx = picture.getContext('2d')!;
  const cx = BOW.centre.x * FILM_PAGE.width;
  const cy = BOW.centre.y * FILM_PAGE.height;
  const bands = BOW.colours.length;
  // The first colour's band is centred on the radius, as it was drawn before; the others lie inside it.
  const outer = BOW.radius * FILM_PAGE.width + BOW.bandPx / 2 + BOW.soft;
  const inner = outer - bands * BOW.bandPx - 2 * BOW.soft;
  const across = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
  const at = (r: number) => (r - inner) / (outer - inner);
  across.addColorStop(0, withAlpha(BOW.colours[bands - 1]!, 0));
  BOW.colours.forEach((colour, i) => across.addColorStop(at(BOW.radius * FILM_PAGE.width - i * BOW.bandPx), withAlpha(colour, BOW.strength * light)));
  across.addColorStop(1, withAlpha(BOW.colours[0]!, 0));
  ctx.strokeStyle = across;
  ctx.lineWidth = outer - inner;
  ctx.beginPath();
  ctx.arc(cx, cy, (outer + inner) / 2, Math.PI, 2 * Math.PI);
  ctx.stroke();
  return picture;
}

/** The plate, covering the frame, pushed in by `scale`; then the bow over it, as light. */
export function drawPlate(parent: HTMLElement, street: StreetFrame): void {
  if (!plate) throw new Error('The street was asked for before its plate was loaded.');
  const canvas = document.createElement('canvas');
  canvas.dataset.film = 'street';
  canvas.width = FILM_PAGE.width;
  canvas.height = FILM_PAGE.height;
  canvas.style.cssText = 'position:absolute;left:0;top:0;';
  let ctx = canvas.getContext('2d')!;
  // A soft plate is drawn a little over the frame so the blur never shows the frame's edge.
  // How soft is a number (0 to 1): the blur, the dimming and the over-draw all go with it, so the street comes sharp by degrees.
  const blurPx = STREET.softBlurPx * street.plate.softness;
  const over = street.plate.soft ? 1 + (4 * blurPx) / FILM_PAGE.height : 1;
  const k = Math.max(FILM_PAGE.width / plate.naturalWidth, FILM_PAGE.height / plate.naturalHeight) * street.plate.scale * over;
  const width = plate.naturalWidth * k;
  const height = plate.naturalHeight * k;
  // A soft plate and its rings are drawn sharp on a canvas of their own, a margin wider than the frame, and laid
  // on the frame through the blur once. (A filter on the frame's own context blurs every ring's stroke as a
  // whole-frame picture of its own: measured Dec 5, 2026, about 5 s a frame in software drawing.)
  const margin = street.plate.soft ? Math.ceil(2 * blurPx) : 0;
  const sharp = street.plate.soft ? document.createElement('canvas') : null;
  if (sharp) {
    sharp.width = FILM_PAGE.width + 2 * margin;
    sharp.height = FILM_PAGE.height + 2 * margin;
  }
  const frameCtx = ctx;
  ctx = sharp ? sharp.getContext('2d')! : frameCtx;
  const left = (FILM_PAGE.width - width) / 2 + margin;
  const top = (FILM_PAGE.height - height) / 2 + margin;
  ctx.drawImage(plate, left, top, width, height);
  if (street.sun > 0) {
    // The sunbreak: the plate's own numbers again, added at `SUNBREAK.gain` of themselves. No colour of ours.
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = SUNBREAK.gain * street.sun;
    ctx.drawImage(plate, left, top, width, height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // The rings on the wet ground lie in the plate's own space, so they ride its push and take its softness. A ring
  // has no colour: its line is a mask, and through it the plate's own wet pixels are laid again, moved and brighter.
  if (street.rings.length > 0) {
    const bent = document.createElement('canvas');
    bent.width = ctx.canvas.width;
    bent.height = ctx.canvas.height;
    const bentCtx = bent.getContext('2d')!;
    for (const ring of street.rings) {
      const grown = 0.25 + 0.75 * ring.spread;
      const rx = ring.r * width * grown;
      const cx = left + ring.x * width;
      const cy = top + ring.y * height;
      bentCtx.strokeStyle = `rgba(255,255,255,${1 - ring.spread})`;
      bentCtx.lineWidth = Math.max(GROUND_RINGS.linePx, rx * 0.1);
      bentCtx.beginPath();
      bentCtx.ellipse(cx, cy, rx, rx * ring.flat, 0, 0, 2 * Math.PI);
      bentCtx.stroke();
      if (ring.spread < GROUND_RINGS.splashShare) {
        const dot = ring.r * width * 0.22;
        bentCtx.fillStyle = `rgba(255,255,255,${1 - ring.spread / GROUND_RINGS.splashShare})`;
        bentCtx.beginPath();
        bentCtx.ellipse(cx, cy, dot, dot * ring.flat, 0, 0, 2 * Math.PI);
        bentCtx.fill();
      }
    }
    // Through the rings' lines: the wet of the plate, moved down the frame by the bend.
    bentCtx.globalCompositeOperation = 'source-in';
    bentCtx.drawImage(plateWet!, left, top + GROUND_RINGS.bendPx, width, height);
    ctx.drawImage(bent, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = GROUND_RINGS.gain;
    ctx.drawImage(bent, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // The bow is light in the plate's sky, and only there (SKY): roofs, walls, trees and the lamp stand in front of it.
  // It lies in the plate's own softness while the plate is soft, so it is never sharper than the street behind it
  // (Preview 03, frame 6180: its first piece stood sharp on the blurred street and read as a sticker). The whole arc
  // comes up together, with the light: nothing travels along it. The bow keeps its place on the frame (it is at the sky's distance,
  // so the slow push does not enlarge it); the sky it shows through rides the plate.
  if (street.bow && street.bow.light > 0) {
    const light = document.createElement('canvas');
    light.width = ctx.canvas.width;
    light.height = ctx.canvas.height;
    const lightCtx = light.getContext('2d')!;
    lightCtx.imageSmoothingEnabled = true;
    lightCtx.drawImage(bowPicture(street.bow.light), margin, margin, FILM_PAGE.width, FILM_PAGE.height);
    lightCtx.globalCompositeOperation = 'destination-in';
    lightCtx.drawImage(plateSky!, left, top, width, height);
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(light, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (sharp) {
    frameCtx.filter = `blur(${blurPx}px) brightness(${1 - (1 - STREET.softBrightness) * street.plate.softness})`;
    frameCtx.drawImage(sharp, -margin, -margin);
    frameCtx.filter = 'none';
  }
  parent.appendChild(canvas);
}

/** What lies on the phone's glass: the screen's light through bar 5, the drops, the plate's light on the wet glass. */
/** A hue of the plate (greatest channel 1, linear) as the three numbers of a CSS colour. */
function cssHue(mean: { r: number; g: number; b: number }): string {
  const top = Math.max(mean.r, mean.g, mean.b) || 1;
  const out = (v: number) => { const c = v / top; return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)); };
  return `${out(mean.r)},${out(mean.g)},${out(mean.b)}`;
}

/**
 * The paint of one bead and of its ring, from the plate's means: no colour of its own. The glint sits on the side
 * the plate is brighter, in that side's hue; the crescent on the far rim and the ring are in the hue round the phone.
 */
export function dropPaint(plate: PlateMeans, r: number): { bead: string; ring: string } {
  const sum = (m: { r: number; g: number; b: number }) => m.r + m.g + m.b;
  const fromRight = sum(plate.right) >= sum(plate.left);
  const lamp = cssHue(fromRight ? plate.right : plate.left);
  const around = cssHue(plate.around);
  const look = DROPS.look;
  const gx = (fromRight ? 1 - look.glintAcross : look.glintAcross) * 100;
  const gy = look.glintDown * 100;
  const reach = r * (1 + Math.hypot(2 * look.glintAcross - 1, 2 * look.glintDown - 1));
  return {
    bead:
      `radial-gradient(circle ${2 * r * look.glintSize}px at ${gx}% ${gy}%,rgba(${lamp},${look.glint}) 45%,rgba(${lamp},0) 100%),` +
      `radial-gradient(circle ${reach}px at ${gx}% ${gy}%,rgba(${around},0) ${look.crescentFrom * 100}%,rgba(${around},${look.crescent}) 100%),` +
      `rgba(${around},${look.body})`,
    ring: around,
  };
}

export function drawGlass(parent: HTMLElement, street: StreetFrame, pane: StreetRect, corner = 0, plate: PlateMeans | null = null): void {
  const lit = street.screenLight > 0 && street.screenLight < 1;
  if (!lit && street.drops.length === 0 && street.sheen === null) return;
  const glass = document.createElement('div');
  glass.dataset.film = 'street-glass';
  glass.style.cssText = `position:absolute;left:${pane.x}px;top:${pane.y}px;width:${pane.width}px;height:${pane.height}px;overflow:hidden;border-radius:${corner}px;`;
  if (lit) {
    const light = document.createElement('div');
    light.dataset.film = 'screen-light';
    light.style.cssText = `position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,${SCREEN_LIGHT.colour},transparent 85%);opacity:${street.screenLight};`;
    glass.appendChild(light);
  }
  if (street.sheen !== null) {
    const band = document.createElement('div');
    band.dataset.film = 'sheen';
    const at = street.sheen * 100;
    band.style.cssText = `position:absolute;inset:0;background:linear-gradient(100deg,transparent ${at - SHEEN.width * 50}%,rgba(255,214,150,${SHEEN.strength}) ${at}%,transparent ${at + SHEEN.width * 50}%);`;
    glass.appendChild(band);
  }
  for (const drop of street.drops) {
    const r = drop.r * pane.width;
    const bead = document.createElement('div');
    bead.dataset.film = 'drop';
    const paint = dropPaint(plate ?? plateLight(street, pane.x + pane.width / 2), r);
    bead.style.cssText = `position:absolute;left:${drop.x * pane.width - r}px;top:${drop.y * pane.height - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:${paint.bead};`;
    glass.appendChild(bead);
    if (drop.ring < 1) {
      const ringR = r * (1 + 2.5 * drop.ring);
      const ring = document.createElement('div');
      ring.dataset.film = 'drop-ring';
      ring.style.cssText = `position:absolute;left:${drop.x * pane.width - ringR}px;top:${drop.y * pane.height - ringR}px;width:${2 * ringR}px;height:${2 * ringR}px;border-radius:50%;border:1.5px solid rgba(${paint.ring},${DROPS.look.ring * (1 - drop.ring)});box-sizing:border-box;`;
      glass.appendChild(ring);
    }
  }
  parent.appendChild(glass);
}
