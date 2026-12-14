// The camera's rest values as scenes read them from `config.camera`
// (kit/spec/MOTION.md 12). The config types that block loosely; this is the
// one place a scene reads it by name.

import type { AppConfig, Layout } from '../core/config';
import type { WorldCamera, WorldFormat } from '../core/frame';
import { CAMERA_FAR_M, CAMERA_NEAR_M, GLANCE_ROOM, NARROW_PHONE, SHORT_REACH, SHORT_ROOM } from './settings';

export interface RestValue {
  /** The hero's box on the reference frame, CSS px. */
  box?: { x0: number; x1: number; y0: number; y1: number };
  horizonY: number;
  axisX: number;
  heightM: number;
  distanceM: number;
}

export interface PxBox {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** One screen's rest value on one layout as the config holds it (kit/spec/MOTION.md 12.6): what is seen, and the camera solved from it. */
export interface ScreenRest {
  /** A soft horizon is given as the two rows it lies between. */
  horizonY: number | [number, number] | null;
  box: PxBox | null;
  boxWithPoints?: PxBox;
  rodBox?: PxBox;
  contactY: number | [number, number] | null;
  distanceM: number | null;
  heightM: number | null;
}

type PerLayout<T> = T | Record<Layout, T>;

export interface HeroesConfig {
  hourSculpture: { widthM: number };
  ribbon: { tubeM: number; hoverM: Record<Layout, number> };
  pillars: { widthM: number; tallestM: number };
  instrumentRing: { widthM: number; heightM: number; hoverM: number };
  drop: { widthM: number; heightM: number; hoverM: Record<Layout, number> };
  archWide: { widthM: number; heightM: number; layouts: Layout[] };
  archNarrow: { widthM: number; heightM: number; layouts: Layout[] };
  ball: { widthM: number; hoverM: Record<Layout, number> };
  domes: { widthM: number; plateWidthM: number };
  storm: { widthM: PerLayout<number>; heightM: number; hoverM: number };
  rod: { heightM: number };
}

export interface CameraConfig {
  screens: Record<string, Record<Layout, ScreenRest>>;
  heroes: HeroesConfig;
  map: { pitchDeg: number; slabWidthM: number } & Record<Layout, { sightM: number }>;
  focalPx: Record<Layout, number>;
  farSoftPx: Record<Layout, number>;
  now: Record<Layout, RestValue & { box: { x0: number; x1: number; y0: number; y1: number } }>;
  ring: { radiusM: number } & Record<Layout, { seen: { x: number; y: number; radiusPx: number } | null }>;
  plates: Record<Layout, { distanceM: number; widthM: number; pitchM: number }>;
}

export function cameraConfig(config: AppConfig): CameraConfig {
  return config.camera as unknown as CameraConfig;
}

/** What the fitted scale reads of a frame: the layout it is staged as and its own size in CSS px. */
export type FitFrame = Pick<WorldFormat, 'layout' | 'width' | 'height'>;

/** The hold of the iPhone layout's scale (kit/spec/SCREENS.md R03, line 48: "held between 1.00 and 1.60"; the interface's own pair is `LAYOUT_RULES.iphone`). */
export const IPHONE_SCALE_HELD = { low: 1, high: 1.6 };

/**
 * The scale s the camera follows (kit/spec/MOTION.md 12.11): the lesser of the frame's width and height over the layout's
 * reference frame's, the iPhone layout's held. The interface lays its type by the same number (SCREENS R03).
 */
export function fitScale(config: AppConfig, format: FitFrame): number {
  const size = config.sizes[format.layout];
  const s = Math.min(format.width / size.width, format.height / size.height);
  return format.layout === 'iphone' ? Math.min(IPHONE_SCALE_HELD.high, Math.max(IPHONE_SCALE_HELD.low, s)) : s;
}

/**
 * How the reference frame's px lie on this frame: a px of the frame is a px of the reference frame times `scale`, plus
 * the shift. With no word of a ring it is the fitted framing (`fitFraming`).
 */
export interface Framing {
  scale: number;
  shiftX: number;
  shiftY: number;
}

/** A half: the share of the extra room that stands on each side of the scaled reference. */
const HALF = 0.5;

/**
 * The fitted framing on this frame (MOTION 12.11): the lens follows s, and the scaled reference stands in the frame's middle, so
 * the room the frame has over it lies half on each side. SCREENS R03 (line 53): "Each block stays fixed to the corner or edge it is
 * nearest in the reference ... The 3D objects stay centred in the room left between the blocks": that room's middle moves by half
 * the extra room, and the horizon's row and the axis's column keep their places about it. More sky and water are seen and nothing
 * is stretched. On a reference frame the scale is 1 and both shifts are nothing.
 */
export function fitFraming(config: AppConfig, format: FitFrame): Framing {
  const size = config.sizes[format.layout];
  const scale = fitScale(config, format);
  return { scale, shiftX: (format.width - size.width * scale) * HALF, shiftY: (format.height - size.height * scale) * HALF };
}

/**
 * The framing of a short phone for a screen whose objects stand over type at the frame's foot (This week's pillars over the days'
 * words): on an iPhone frame lower than its scaled reference the reference picture lies with its foot on the frame's foot, the whole
 * of the missing height taken at the top, as the tab pill and the type over it keep their distance from the foot (SCREENS R03, line
 * 53: "Each block stays fixed to the corner or edge it is nearest in the reference"). The fitted framing would take half at the foot
 * and the objects would stand in the type (MEASURED Dec 11, 2026, at 360 x 640: the days' words under the tab pill and under the
 * frame's foot). Null on every other frame: the caller keeps the fitted framing, to the bit.
 */
export function footFraming(config: AppConfig, format: FitFrame): Framing | null {
  if (format.layout !== 'iphone') return null;
  const fit = fitFraming(config, format);
  const lack = format.height - config.sizes.iphone.height * fit.scale;
  return lack < 0 ? { scale: fit.scale, shiftX: fit.shiftX, shiftY: lack } : null;
}

/**
 * How much smaller a row of objects is laid on a narrow phone: 1 where the row's box of the reference picture (`box`, the config's
 * rest value) stands inside the frame with `NARROW_PHONE.marginPx` to spare on each side at the fitted scale, else the share at
 * which it does, never under `NARROW_PHONE.leastShare`. 1 on every layout but the iPhone's. The screens read it too
 * (src/ui/screens/week.tsx), so the type that names a thing of the world closes up by the same number.
 */
export function narrowShare(config: AppConfig, format: FitFrame, box: PxBox | null | undefined): number {
  if (format.layout !== 'iphone' || !box) return 1;
  const half = (box.x1 - box.x0) * HALF * fitScale(config, format);
  return Math.min(1, Math.max(NARROW_PHONE.leastShare, (format.width * HALF - NARROW_PHONE.marginPx) / half));
}

/**
 * THE FRAMING OF A NARROW PHONE for a screen whose objects span the frame's width (This week's seven pillars). The iPhone layout's
 * scale is held at 1.00 and over (SCREENS R03, line 48), so on a frame narrower than the reference frame (kit/sheets/stage.md,
 * "Which layout a frame gets": the layout goes down to 320 px) the fitted picture was cut by both edges (READ Dec 12, 2026, on a
 * Live page of main d881decf at 320 x 640: the first and the last pillar and their days' words cut, "ODAY" at the left edge and
 * "FR" at the right). The reference picture is laid smaller by `narrowShare` about the frame's middle column and the row `footY`
 * of the reference frame (the row the objects stand on), so that row keeps its place over the frame's foot, as `footFraming` lays
 * it, and the whole row of objects stands inside the frame. Null where the share is 1: the caller keeps what it had, to the bit.
 */
export function narrowFraming(config: AppConfig, format: FitFrame, box: PxBox | null | undefined, footY: number): Framing | null {
  const share = narrowShare(config, format, box);
  if (!(share < 1)) return null;
  const fit = fitFraming(config, format);
  const base = footFraming(config, format) ?? fit;
  return { scale: fit.scale * share, shiftX: format.width * HALF - (format.width * HALF - base.shiftX) * share, shiftY: base.shiftY + footY * fit.scale * (1 - share) };
}

/**
 * The room a page's figure has on a phone lower than the reference frame, rows of the iPhone reference frame: the room between
 * the type that keeps its distance from the top and the type that keeps its distance from the foot (`topPx` to `footPx`), the
 * band of rows the figure and its marks take (`bandTopPx` to `bandFootPx`), and the least share of its reference size the picture
 * is laid at (`leastShare`).
 */
export interface PhoneRoom {
  topPx: number;
  footPx: number;
  bandTopPx: number;
  bandFootPx: number;
  leastShare: number;
}

/**
 * A figure's framing on a phone lower than the reference frame (SCREENS R03, line 53: "Each block stays fixed to the corner or edge
 * it is nearest in the reference ... The 3D objects stay centred in the room left between the blocks"). On an iPhone frame lower
 * than its scaled reference the type at the top keeps its distance from the top and the type at the foot its distance from the
 * foot, so the room between them is lower by the whole missing height. The band stays where the fitted framing lays it while it
 * stands in that room; where it does not, it is moved into the room, and where the room is lower than the band the picture is laid
 * smaller by that share, about the frame's middle column. Null on every other frame: the caller keeps Short's framing or the fitted
 * one, to the bit. It was the instruments' own (./instruments.ts, `instrumentFraming`, Dec 12, 2026) and is here for the Storm page
 * too (./storm/framing.ts); the sums are the same, line for line.
 */
export function roomFraming(config: AppConfig, format: FitFrame, room: PhoneRoom): Framing | null {
  if (format.layout !== 'iphone') return null;
  const fit = fitFraming(config, format);
  const size = config.sizes.iphone;
  const lack = format.height - size.height * fit.scale;
  if (!(lack < 0)) return null;
  const between = { top: room.topPx * fit.scale, foot: room.footPx * fit.scale + lack };
  const band = (room.bandFootPx - room.bandTopPx) * fit.scale;
  const share = Math.min(1, Math.max((between.foot - between.top) / band, room.leastShare));
  const scale = fit.scale * share;
  // The band's middle row: where the fitted framing has it, held inside the room.
  const middle = (room.bandTopPx + room.bandFootPx) * HALF;
  const half = band * share * HALF;
  const at = Math.min(Math.max(middle * fit.scale + fit.shiftY, between.top + half), Math.max(between.foot - half, between.top + half));
  return { scale, shiftX: format.width * HALF - size.width * HALF * scale, shiftY: at - middle * scale };
}

/**
 * Short's own framing (settings.ts, `SHORT_ROOM`): the reference picture laid so the hero's box stands in the middle of the
 * room right of the text column, as large as the room takes and no larger than `mostOverFit` times the fitted scale. Null
 * where the page does not say the frame is Short (`format.short`), where the rest value names no box, and where the box is wider
 * than `wideShare` of its reference frame (a hero as wide as the picture has no room to stand in): the caller keeps the fitted framing.
 */
export function shortFraming(config: AppConfig, format: FitFrame & Pick<WorldFormat, 'short'>, box: PxBox | undefined, now = false): Framing | null {
  if (!box || format.short !== true) return null;
  if (box.x1 - box.x0 > config.sizes[format.layout].width * SHORT_ROOM.wideShare) return null;
  const room = { x0: SHORT_ROOM.columnPx + SHORT_ROOM.marginPx, x1: format.width - SHORT_ROOM.marginPx, y0: now ? SHORT_ROOM.nowTopPx : SHORT_ROOM.topPx, y1: format.height - (now ? SHORT_ROOM.nowFootPx : SHORT_ROOM.footPx) };
  if (room.x1 <= room.x0 || room.y1 <= room.y0) return null;
  const laid = (foot: number): Framing => {
    const scale = Math.min(Math.min((room.x1 - room.x0) / (box.x1 - box.x0), (foot - room.y0) / (box.y1 - box.y0)) * SHORT_ROOM.fill, fitScale(config, format) * SHORT_ROOM.mostOverFit);
    return { scale, shiftX: (room.x0 + room.x1) * HALF - (box.x0 + box.x1) * HALF * scale, shiftY: (room.y0 + foot) * HALF - (box.y0 + box.y1) * HALF * scale };
  };
  const whole = laid(room.y1);
  if (!now) return whole;
  // Now: what falls from the showcase ends over the days (`nowFallY`; lines written by the screens' builder, Dec 12, 2026).
  // Where the whole room's picture lets it fall into the days, the picture is laid with that row on its limit and no larger than
  // keeps the box under the hours row; where the days stand in one line the horizon is kept under the readings too, as far as
  // the showcase keeps `nowLeastShare` of its size (settings.ts, `SHORT_ROOM`).
  const rest = cameraConfig(config).now[format.layout];
  const fall = nowFallY(config, format.layout);
  const line = format.height >= SHORT_ROOM.nowLineFromPx;
  const most = format.height - (line ? SHORT_ROOM.nowLinePx : SHORT_ROOM.nowDaysPx) - SHORT_ROOM.nowFallClearPx;
  if (fall * whole.scale + whole.shiftY <= most) return whole;
  const underHours = (most - room.y0 - SHORT_ROOM.nowFallClearPx) / (fall - box.y0);
  const underReadings = line ? Math.max((most - SHORT_ROOM.nowSkyPx) / (fall - rest.horizonY), whole.scale * SHORT_ROOM.nowLeastShare) : whole.scale;
  const scale = Math.min(whole.scale, underHours, underReadings);
  // A frame so low that nothing clears the days keeps the whole room: the showcase is not laid at nothing.
  if (!(scale > 0)) return whole;
  return { scale, shiftX: (room.x0 + room.x1) * HALF - (box.x0 + box.x1) * HALF * scale, shiftY: most - fall * scale };
}

/**
 * A reading page's own framing on Short (settings.ts, `SHORT_REACH`; row 648, the lead's D1730): for a page named there (`own`),
 * on a Short frame where the shared camera's framing leaves the page's seen box left of the room, the picture is moved right by
 * what is wanting and, where the page's reach (its own box and the shared camera's) is wider than the room, laid smaller so the
 * reach takes the room's whole width; the shared box's middle row stays in the room's. Null for every other page, on every frame
 * that is not Short, and where the page's box stands in the room: the caller keeps the shared camera's framing, to the bit.
 */
export function shortOwnFraming(config: AppConfig, format: FitFrame & Pick<WorldFormat, 'short'>, screen: string): Framing | null {
  if (!(SHORT_REACH.own as readonly string[]).includes(screen)) return null;
  const screens = cameraConfig(config).screens;
  const box = screens[SHORT_REACH.camera]?.[format.layout]?.box, own = screens[screen]?.[format.layout]?.box;
  const whole = box ? shortFraming(config, format, box) : null;
  if (!box || !own || !whole) return null;
  const room = { x0: SHORT_ROOM.columnPx + SHORT_ROOM.marginPx, x1: format.width - SHORT_ROOM.marginPx, y0: SHORT_ROOM.topPx, y1: format.height - SHORT_ROOM.footPx };
  const x0 = Math.min(box.x0, own.x0), x1 = Math.max(box.x1, own.x1);
  if (x0 * whole.scale + whole.shiftX >= room.x0) return null;
  // The page's own room begins `clearPx` right of the shared one (settings.ts, `SHORT_REACH`: the post's image in the sea keeps the room's edge too).
  const left = room.x0 + SHORT_REACH.clearPx;
  const scale = Math.min(whole.scale, (room.x1 - left) / (x1 - x0));
  const middle = (left + room.x1) * HALF - (box.x0 + box.x1) * HALF * scale;
  // The reach is no wider than the room now, so one of the two is 0: it stands at the room's left edge or at its right one, or between them where the box's middle puts it.
  const shiftX = middle + Math.max(0, left - (x0 * scale + middle)) - Math.max(0, x1 * scale + middle - room.x1);
  return { scale, shiftX, shiftY: (room.y0 + room.y1) * HALF - (box.y0 + box.y1) * HALF * scale };
}

/**
 * Where what falls from Now's showcase meets the sea, a row of the reference frame, CSS px: the sea's point right under the
 * showcase, which stands `distanceM` before the level camera, the camera `heightM` over the sea (`restCamera`). Desktop: row
 * 564.7. MEASURED on a still of main b85928e4 at 852 by 393 under Showers (Dec 12, 2026): the rain's splashes lie from y 349 to
 * y 360 of the frame, rows 544 to 567 of the reference; this row is their near end.
 */
export function nowFallY(config: AppConfig, layout: Layout): number {
  const camera = cameraConfig(config);
  const rest = camera.now[layout];
  return rest.horizonY + (camera.focalPx[layout] * rest.heightM) / rest.distanceM;
}

/**
 * Glance's own framing (settings.ts, `GLANCE_ROOM`): the reference picture laid so the showcase's box, with the rows under it
 * down to the horizon, stands in the middle of the room the temperature and the condition leave, as large as the room takes
 * and no larger than `most`. Of the room under the type and the room right of it, the one that takes the picture larger.
 * Null where the page does not say the frame is Glance (`format.glance`), where no box is named and where neither room is
 * `leastPx` wide and high: the caller keeps the fitted framing.
 */
export function glanceFraming(format: FitFrame & Pick<WorldFormat, 'glance'>, box: PxBox | undefined, horizonY: number): Framing | null {
  if (!box || format.glance !== true) return null;
  const { marginPx, typeFootPx, typeWidePx, leastPx } = GLANCE_ROOM;
  const foot = format.height - Math.max(marginPx, format.height * GLANCE_ROOM.waterShare);
  const wide = box.x1 - box.x0, high = Math.max(box.y1, horizonY) - box.y0;
  if (!(wide > 0) || !(high > 0)) return null;
  const rooms = [
    { x0: marginPx, x1: format.width - marginPx, y0: typeFootPx, y1: foot },
    { x0: typeWidePx, x1: format.width - marginPx, y0: marginPx, y1: foot },
  ].filter((room) => room.x1 - room.x0 >= leastPx && room.y1 - room.y0 >= leastPx);
  let best: { room: (typeof rooms)[number]; scale: number } | null = null;
  for (const room of rooms) {
    const scale = Math.min(Math.min((room.x1 - room.x0) / wide, (room.y1 - room.y0) / high) * GLANCE_ROOM.fill, GLANCE_ROOM.most);
    if (best === null || scale > best.scale) best = { room, scale };
  }
  if (best === null) return null;
  const { room, scale } = best;
  return { scale, shiftX: (room.x0 + room.x1) * HALF - (box.x0 + box.x1) * HALF * scale, shiftY: (room.y0 + room.y1) * HALF - (box.y0 + box.y0 + high) * HALF * scale };
}

/** The ring's circle on this frame, CSS px of the frame, and whether the frame said it itself. Null on a layout with no ring. */
export function ringOnFrame(config: AppConfig, format: WorldFormat): { x: number; y: number; radiusPx: number; given: boolean } | null {
  const seen = cameraConfig(config).ring[format.layout].seen;
  if (!seen) return null;
  const fit = fitFraming(config, format);
  const own = { x: seen.x * fit.scale + fit.shiftX, y: seen.y * fit.scale + fit.shiftY, radiusPx: seen.radiusPx * fit.scale, given: false };
  const ring = format.ring ?? null;
  if (ring === null || !(Number.isFinite(ring.x) && Number.isFinite(ring.y) && Number.isFinite(ring.radiusPx) && ring.radiusPx > 0)) return own;
  // The same circle as the config's own: nothing to move, and not one bit of the frame changes.
  if (ring.x === own.x && ring.y === own.y && ring.radiusPx === own.radiusPx) return own;
  return { x: ring.x, y: ring.y, radiusPx: ring.radiusPx, given: true };
}

/**
 * The framing of a screen that holds the hour ring (O13, D153): where the frame says the interface's ring stands
 * (`format.ring`), the reference picture is laid on the frame so the world's ring is that circle, its middle on the
 * ring's middle and its radius the ring's. Nothing staged moves: the ring, the sculpture and the plates keep their
 * metres, and the camera's lens and axis take the framing. Without that word, or on a layout with no ring, it is the
 * fitted framing, as on the three reference frames.
 */
export function ringFraming(config: AppConfig, format: WorldFormat): Framing {
  const on = ringOnFrame(config, format);
  const seen = cameraConfig(config).ring[format.layout].seen;
  if (!on || !on.given || !seen) return fitFraming(config, format);
  const scale = on.radiusPx / seen.radiusPx;
  return { scale, shiftX: on.x - seen.x * scale, shiftY: on.y - seen.y * scale };
}

/** The level camera at a rest value, standing on +z and looking along -z. A screen with the hour ring hands its `ringFraming`; every other takes the fitted framing, or Short's own on a Short frame (`shortFraming`). */
export function restCamera(config: AppConfig, format: WorldFormat, rest: RestValue, headingDeg: number, framing: Framing | null = null): WorldCamera {
  const camera = cameraConfig(config);
  const { scale: k, shiftX, shiftY } = framing ?? shortFraming(config, format, rest.box) ?? fitFraming(config, format);
  return {
    position: [0, rest.heightM, rest.distanceM],
    yawDeg: 0,
    pitchDeg: 0,
    headingDeg,
    focalPx: camera.focalPx[format.layout] * k,
    axisX: rest.axisX * k + shiftX,
    horizonY: rest.horizonY * k + shiftY,
    near: CAMERA_NEAR_M,
    far: CAMERA_FAR_M,
    farSoftPx: camera.farSoftPx[format.layout] * k,
  };
}

/** A figure the config gives once, or once a layout. */
export function onLayout<T extends number>(value: T | Record<Layout, T>, layout: Layout): T {
  return typeof value === 'number' ? value : value[layout];
}

const middle = (value: number | [number, number]): number => (typeof value === 'number' ? value : (value[0] + value[1]) / 2);

/**
 * A level screen's rest value (MOTION 12.6): the horizon's row, the camera's
 * height and distance from the config, and the axis at the centre column of
 * the hero's box, or the frame's centre column where the hero is cut by both
 * side edges.
 */
export function screenRest(config: AppConfig, screen: string, layout: Layout): RestValue & { box: PxBox; seen: ScreenRest } {
  const seen = cameraConfig(config).screens[screen][layout];
  if (seen.horizonY === null || seen.box === null || seen.distanceM === null || seen.heightM === null) throw new Error(`The screen ${screen} has no level rest value on ${layout}.`);
  const width = config.sizes[layout].width;
  const cut = seen.box.x0 <= 0 && seen.box.x1 >= width;
  return { horizonY: middle(seen.horizonY), axisX: cut ? width / 2 : (seen.box.x0 + seen.box.x1) / 2, heightM: seen.heightM, distanceM: seen.distanceM, box: seen.box, seen };
}

/** Metres to a CSS px of the reference frame, at a distance from the camera. */
export function metresPerPx(config: AppConfig, layout: Layout, distanceM: number): number {
  return distanceM / cameraConfig(config).focalPx[layout];
}
