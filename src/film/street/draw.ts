// The street on the film page: the plate (and the bow over it) on one canvas
// under the app, and what lies on the phone's glass (the screen's light, the
// drops, the light sliding on the wet glass) over it. Drawn whole from
// `streetFrame`'s answer; nothing is kept between frames but the loaded plate.

import { FILM_PAGE } from '../settings';
import { plateMeans, type PlateMeans } from '../phone/solid';
import type { StreetFrame, StreetRect } from './index';
import { BOW, DROPS, GROUND_RINGS, SCREEN_LIGHT, SHEEN, STREET } from './settings';

const found = import.meta.glob('../../../assets-src/street/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

let plate: HTMLImageElement | null = null;
let plateFile: string | null = null;
/** The size the plate is read at for its light: the frame's shape, 96 by 54. */
const PLATE_READ = { width: 96, height: 54 } as const;
let platePixels: Uint8ClampedArray | null = null;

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
  return { file, standsInForThePlate: file !== STREET.plate };
}

export const streetPlate = () => (plateFile === null ? null : { file: plateFile, standsInForThePlate: plateFile !== STREET.plate });

/** How far round the half circle the bow's solid part and its fading head reach, as shares: the head runs `BOW.headShare` ahead. */
export function bowReach(drawn: number): { solid: number; head: number } {
  const head = Math.min(drawn * (1 + BOW.headShare), 1);
  return { solid: Math.min(Math.max(drawn * (1 + BOW.headShare) - BOW.headShare, 0), 1), head };
}

/** The bow's arcs on a canvas of their own, `BOW.soft` times smaller than the frame: solid to `solid`, then fading to nothing at `head`. */
function bowPicture(drawn: number): HTMLCanvasElement {
  const picture = document.createElement('canvas');
  // Drawn small and laid at the frame's size: the bow's own softness, with no filter (a filter is a whole-frame blur).
  picture.width = Math.ceil(FILM_PAGE.width / BOW.soft);
  picture.height = Math.ceil(FILM_PAGE.height / BOW.soft);
  const ctx = picture.getContext('2d')!;
  ctx.scale(picture.width / FILM_PAGE.width, picture.height / FILM_PAGE.height);
  const cx = BOW.centre.x * FILM_PAGE.width;
  const cy = BOW.centre.y * FILM_PAGE.height;
  const { solid, head } = bowReach(drawn);
  ctx.lineWidth = BOW.bandPx;
  BOW.colours.forEach((colour, i) => {
    const r = BOW.radius * FILM_PAGE.width - i * BOW.bandPx;
    ctx.strokeStyle = colour;
    if (solid > 0) {
      ctx.globalAlpha = BOW.strength;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI, Math.PI * (1 + solid));
      ctx.stroke();
    }
    for (let k = 0; k < BOW.headSteps && head > solid; k += 1) {
      const from = solid + ((head - solid) * k) / BOW.headSteps;
      const to = solid + ((head - solid) * (k + 1)) / BOW.headSteps;
      // The head's own place along its whole length, so a head cut short by the bow's end keeps its slope.
      const along = (from + to) / 2 - solid;
      ctx.globalAlpha = BOW.strength * Math.max(1 - along / BOW.headShare, 0);
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * (1 + from), Math.PI * (1 + to));
      ctx.stroke();
    }
  });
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
  // The rings on the wet ground lie in the plate's own space, so they ride its push and take its softness.
  for (const ring of street.rings) {
    const grown = 0.25 + 0.75 * ring.spread;
    const rx = ring.r * width * grown;
    const cx = left + ring.x * width;
    const cy = top + ring.y * height;
    ctx.strokeStyle = `rgba(${GROUND_RINGS.colour},${GROUND_RINGS.strength * (1 - ring.spread)})`;
    ctx.lineWidth = Math.max(GROUND_RINGS.linePx, rx * 0.1);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, rx * ring.flat, 0, 0, 2 * Math.PI);
    ctx.stroke();
    if (ring.spread < GROUND_RINGS.splashShare) {
      const dot = ring.r * width * 0.22;
      ctx.fillStyle = `rgba(${GROUND_RINGS.colour},${GROUND_RINGS.strength * (1 - ring.spread / GROUND_RINGS.splashShare)})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, dot, dot * ring.flat, 0, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  // The bow is light in the plate's sky: it lies in the plate's own softness while the plate is soft, so it is never
  // sharper than the street behind it (Preview 03, frame 6180: its first piece stood sharp on the blurred street and
  // read as a sticker), and its leading end fades instead of ending in a cut.
  let bow: HTMLCanvasElement | null = null;
  if (street.bow && street.bow.drawn > 0) {
    bow = bowPicture(street.bow.drawn);
    if (sharp) {
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(bow, margin, margin, FILM_PAGE.width, FILM_PAGE.height);
      ctx.globalCompositeOperation = 'source-over';
      bow = null;
    }
  }
  if (sharp) {
    frameCtx.filter = `blur(${blurPx}px) brightness(${1 - (1 - STREET.softBrightness) * street.plate.softness})`;
    frameCtx.drawImage(sharp, -margin, -margin);
    frameCtx.filter = 'none';
  }
  ctx = frameCtx;
  if (bow) {
    // On a sharp plate the bow keeps a softness of its own: light in the sky, with no drawn edge.
    frameCtx.globalCompositeOperation = 'screen';
    frameCtx.imageSmoothingEnabled = true;
    frameCtx.drawImage(bow, 0, 0, FILM_PAGE.width, FILM_PAGE.height);
    frameCtx.globalCompositeOperation = 'source-over';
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
