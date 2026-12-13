// Where a city stands on the Map's frame (kit/spec/SCREENS.md, The Map, Chips, R24; kit/spec/MOTION.md 12.7, SP34): the projection from
// a latitude and a longitude to CSS px of the frame, a pure function of the Map's one camera, the layout and the view. The interface
// draws the dot and the label by it; the world draws nothing for a city. The camera here is the very one the Map's stage hands the
// world (`mapCamera`, called by `./index.ts`), so a dot stands where the land is drawn, and the layer is never read: the four layers
// give the same points.
//
// The projection is the fields' own, Lambert's conformal conic, laid on the slab by a turn, a squash and a turn fitted to the chips'
// dots on the three approved rain maps (`./settings.ts`, `LAND_LAY`): one function for the land, the fields, the dots and the cells.
// The land is drawn by the country's builder through `mapGround` (src/world/land/), its lit towns with it. The eleven anchors' points
// are the stage's own table (`ANCHOR_POINTS_DEG`): the data keeps an anchor on it and gives every other city its latitude and
// longitude (src/data/load.ts: the place list's point for a city is the middle of its land and water, and the anchors' dots are
// fitted to the approved maps). It was a named stand-in (`map-points`) until Dec 6, 2026, while the land was a plain box.

import type { Address } from '../../app/address';
import type { AppConfig, Layout } from '../../core/config';
import { cameraConfig, fitFraming } from '../camera';
import { stagingOf } from '../staging';
import { PLACE_AT_VALUES, SHORT_ROOM } from '../settings';
import { ANCHOR_POINTS_DEG, DENVER_DEG, DENVER_ON_SLAB, DENVER_SEEN_X, LAND_COASTS_DEG, LAND_LAY, LAND_ON_STAGE, LAND_RIM_DEG, LEAST_DEPTH_M, REST_VIEW_WIDTH_DEG, SEAT_NARROW, SHORT_FRAME_LAND, SHORT_PHONE_LAND, SHORT_PHONE_WHOLE, SEAT_SAME_DEG, SEAT_WIDE_SHARE, SLAB_BOX_DEG, SLAB_THICK_M, SLAB_TURN_DEG, STORM_PLACE_VALUES, VIEW_WIDTH_DEG, VIEW_TEXT_STEPS } from './settings';

const RAD = Math.PI / 180;
const HALF = 0.5;
const VIEW_FORM = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(\d+(?:\.\d+)?)$/;

/** The interface's five layouts; the stage has three. */
export type MapFrameLayout = Layout | 'short' | 'glance';

/** The frame the points are for: the layout and the frame's own size in CSS px. */
export interface MapFrame {
  layout: MapFrameLayout;
  width: number;
  height: number;
  /** True where the frame's own layout is Short and `layout` names the staging it is drawn by (the world's format, src/core/frame.ts). */
  short?: boolean;
}

/** A view: its middle in degrees (east and north positive) and its width in degrees of longitude. */
export interface MapViewDeg {
  latDeg: number;
  lonDeg: number;
  widthDeg: number;
}

/** The values, as far as the points read them: the cities' ids in order, and a city's `lat` and `lon` where they exist. */
export interface MapCityValues {
  ids(of: 'city'): readonly string[];
  get(name: string): { raw?: unknown } | undefined;
}

export interface MapPointsInput {
  config: AppConfig;
  format: MapFrame;
  /** Read for `view`, and for `place` where one is given (the opening view's seat, `mapViewAsked`). The layer is not read. */
  address: Readonly<Pick<Address, 'view'> & Partial<Pick<Address, 'place'>>>;
  values: MapCityValues | null;
}

/** A point on the frame: CSS px from its top left, y down, not rounded and never clamped. */
export interface MapPoint {
  x: number;
  y: number;
  /** The point lies on the frame. */
  inFrame: boolean;
  /** The city lies inside the slab's box in degrees. */
  onSlab: boolean;
}

export interface MapCityPoint extends MapPoint {
  id: string;
  /** The point's own place in degrees: the city's, or its storm's when `storm` is true. */
  latDeg: number;
  lonDeg: number;
  /** The chip is anchored on the city's storm, not on the city (the lilac dot on its leader). */
  storm: boolean;
}

/** The Map's camera, as far as a projection needs it. `./index.ts` builds the world's camera from the same. */
export interface MapCamera {
  position: [number, number, number];
  pitchDeg: number;
  focalPx: number;
  axisX: number;
  /** The row of the camera's axis: the frame's middle row (no horizon is in frame). */
  axisY: number;
}

/**
 * The staging a frame uses: the layout the interface names when it is one of the three, else the reference frame nearest in shape
 * (`stagingOf` of `src/scenes/staging.ts`, the rule the frame is drawn by), so the points and the picture are staged alike.
 */
export function mapStagingOf(format: MapFrame, config: AppConfig): Layout {
  return stagingOf(format.layout, format.width, format.height, config);
}

const clamp = (value: number, least: number, most: number): number => Math.min(most, Math.max(least, value));

const QUARTER_TURN = Math.PI / 4;
/** The cone's constant of a conformal conic with one standard parallel: the sine of that parallel. */
const CONE = Math.sin(LAND_LAY.standardParallelDeg * RAD);
/** The cone's scale on a sphere of radius 1: the distance from the cone's tip is this over tan(45 degrees + half the latitude) to the power of the cone's constant. */
const CONE_F = (Math.cos(LAND_LAY.standardParallelDeg * RAD) * Math.tan(QUARTER_TURN + (LAND_LAY.standardParallelDeg * RAD) / 2) ** CONE) / CONE;

/** The distance from the cone's tip to the standard parallel, on a sphere of radius 1. */
const CONE_REST = CONE_F / Math.tan(QUARTER_TURN + (LAND_LAY.standardParallelDeg * RAD) / 2) ** CONE;

/**
 * The fields' projection, Lambert's conformal conic on a sphere of radius 1: a point of the earth in THE GRID'S PLANE, east and north
 * of the point where the standard parallel crosses the central meridian (38.5 N, 97.5 W). Metres of the fields' grid are these times
 * the fields' `earthRadiusMetres`.
 */
export function gridPlane(latDeg: number, lonDeg: number): { east: number; north: number } {
  const rho = CONE_F / Math.tan(QUARTER_TURN + (latDeg * RAD) / 2) ** CONE;
  const theta = CONE * (lonDeg - LAND_LAY.centralLongitudeDeg) * RAD;
  return { east: rho * Math.sin(theta), north: CONE_REST - rho * Math.cos(theta) };
}

const DENVER_PROJECTED = gridPlane(DENVER_DEG.lat, DENVER_DEG.lon);
const COASTS_PROJECTED = gridPlane(LAND_COASTS_DEG.east.lat, LAND_COASTS_DEG.east.lon).east - gridPlane(LAND_COASTS_DEG.west.lat, LAND_COASTS_DEG.west.lon).east;

/**
 * Metres of the stage for one unit of the projection: the land is the slab, whole and rigid, `camera.map.slabWidthM` coast to coast on
 * every layout (SP35; the second reading of D149 and D150). What a layout's picture draws smaller is the camera standing farther off
 * (`landSight`), not a smaller land.
 */
function landScale(config: AppConfig): number {
  return cameraConfig(config).map.slabWidthM / COASTS_PROJECTED;
}

/**
 * How far the rest camera stands from Denver's spot on the land along its line of sight, metres: `camera.map.<layout>.sightM` over the
 * layout's share (`LAND_ON_STAGE`). `sightM` itself is the distance at which a sculpture of its own size is drawn as wide as the
 * pictures draw Denver's cloud (MOTION 12.7). The cloud itself hangs at its own seat (`CLOUD_MID_OVER_LAND_M`, ./settings.ts), its own size.
 */
function landSight(config: AppConfig, layout: Layout): number {
  return cameraConfig(config).map[layout].sightM / LAND_ON_STAGE[layout].widthShare;
}

/** Where Denver stands on a layout's stage, metres east and toward the camera of the origin: the fit's place at the land's whole size. */
function denverOnStage(layout: Layout): { x: number; z: number } {
  const place = LAND_ON_STAGE[layout];
  return { x: place.denverX / place.widthShare, z: place.denverZ / place.widthShare };
}

/**
 * A point of THE GRID'S PLANE (`gridPlane`: east and north of 38.5 N, 97.5 W, on a sphere of radius 1) on the slab's top face, in metres
 * of a layout's stage (the origin is on the water under Denver's cloud). THE ONE FUNCTION that lays the land, the fields, the dots and
 * the cells (`LAND_LAY` says the five steps): the land's builder hands it its baked grid's points, plain.
 */
export function mapGroundOfPlane(config: AppConfig, layout: Layout, planeEast: number, planeNorth: number): [number, number, number] {
  const scale = landScale(config);
  // In the grid's plane, from Denver: east, and south (toward the camera).
  const gridEast = (planeEast - DENVER_PROJECTED.east) * scale;
  const gridSouth = -(planeNorth - DENVER_PROJECTED.north) * scale;
  const gridTurn = LAND_LAY.gridTurnDeg * RAD;
  const east = gridEast * Math.cos(gridTurn) + gridSouth * Math.sin(gridTurn);
  const south = (gridSouth * Math.cos(gridTurn) - gridEast * Math.sin(gridTurn)) * LAND_LAY.depthShare;
  const turn = LAND_LAY.stageTurnDeg * RAD;
  const place = denverOnStage(layout);
  return [east * Math.cos(turn) + south * Math.sin(turn) + place.x, SLAB_THICK_M, south * Math.cos(turn) - east * Math.sin(turn) + place.z];
}

/** A point of the earth on the slab's top face, in metres of a layout's stage: the fields' projection, then `mapGroundOfPlane`. */
export function mapGround(config: AppConfig, layout: Layout, latDeg: number, lonDeg: number): [number, number, number] {
  const at = gridPlane(latDeg, lonDeg);
  return mapGroundOfPlane(config, layout, at.east, at.north);
}

/** The stand-in slab's box on a layout's stage: its middle on the ground (x, z), its width and its depth, metres; turned `SLAB_TURN_DEG` about y. */
export interface MapSlabBox {
  x: number;
  z: number;
  widthM: number;
  depthM: number;
}

/** A ground point in the slab's own turned frame: along its width (east) and across its depth (toward the camera). */
function inSlabFrame(x: number, z: number): { along: number; across: number } {
  const turn = SLAB_TURN_DEG * RAD;
  return { along: x * Math.cos(turn) - z * Math.sin(turn), across: x * Math.sin(turn) + z * Math.cos(turn) };
}

/**
 * The stand-in slab's box (`LAND_RIM_DEG` says the rule): the rectangle that holds the land's rim in the slab's own turned frame. The
 * land is `camera.map.slabWidthM` coast to coast on every layout, so the box is one size on the three (3.213 by 1.401 m); a layout
 * only places it, where its land stands.
 */
export function mapSlabBox(config: AppConfig, layout: Layout): MapSlabBox {
  const rim = LAND_RIM_DEG.map((point) => {
    const [x, , z] = mapGround(config, layout, point.lat, point.lon);
    return inSlabFrame(x, z);
  });
  const alongs = rim.map((point) => point.along);
  const acrosses = rim.map((point) => point.across);
  const [west, east, north, south] = [Math.min(...alongs), Math.max(...alongs), Math.min(...acrosses), Math.max(...acrosses)];
  const [widthM, depthM] = [east - west, south - north];
  const [along, across] = [(west + east) / 2, (north + south) / 2];
  const turn = SLAB_TURN_DEG * RAD;
  return { x: along * Math.cos(turn) + across * Math.sin(turn), z: across * Math.cos(turn) - along * Math.sin(turn), widthM, depthM };
}

/**
 * The Map's slab as the scene stages it on a layout: its middle, its box and its turn. The one place for them: the
 * scene stages by it (./index.ts) and the land's laying by the layout alone reads its top (./land.ts, `layingOf`).
 */
export function mapSlabStaged(config: AppConfig, layout: Layout): { position: [number, number, number]; box: [number, number, number]; rotation: [number, number, number] } {
  const slab = mapSlabBox(config, layout);
  return { position: [slab.x, SLAB_THICK_M / 2, slab.z], box: [slab.widthM, SLAB_THICK_M, slab.depthM], rotation: [0, SLAB_TURN_DEG, 0] };
}

/** The other way: the point of the earth under a point of the slab's top face (`mapGround` undone, step by step). */
function groundToDeg(config: AppConfig, layout: Layout, x: number, z: number): { latDeg: number; lonDeg: number } {
  const scale = landScale(config);
  const turn = LAND_LAY.stageTurnDeg * RAD;
  const place = denverOnStage(layout);
  const [dx, dz] = [x - place.x, z - place.z];
  const east = dx * Math.cos(turn) - dz * Math.sin(turn);
  const south = (dz * Math.cos(turn) + dx * Math.sin(turn)) / LAND_LAY.depthShare;
  const gridTurn = LAND_LAY.gridTurnDeg * RAD;
  const gridEast = east * Math.cos(gridTurn) - south * Math.sin(gridTurn);
  const gridSouth = south * Math.cos(gridTurn) + east * Math.sin(gridTurn);
  const planeEast = gridEast / scale + DENVER_PROJECTED.east;
  const planeNorth = -gridSouth / scale + DENVER_PROJECTED.north;
  // From the cone's tip: the distance, and the angle off the central meridian.
  const rho = Math.hypot(planeEast, CONE_REST - planeNorth);
  return { latDeg: (2 * Math.atan((CONE_F / rho) ** (1 / CONE)) - 2 * QUARTER_TURN) / RAD, lonDeg: LAND_LAY.centralLongitudeDeg + Math.atan2(planeEast, CONE_REST - planeNorth) / (CONE * RAD) };
}

/**
 * The Map's camera at rest on a frame. It follows the fitted scale of kit/spec/MOTION.md 12.11 as every screen's camera does
 * (`fitFraming`, ../camera.ts): the lens is the staging's times s, and Denver's column stands in the scaled reference frame, the extra
 * width half on each side. The axis row is the frame's middle row, which is the scaled reference's middle row moved by half the extra
 * height. It followed the frame's width alone: at 3440 by 1440 the land stood at 2.443 of the reference's size where every other
 * screen stood at 1.818 (the lead's order of Dec 8, 2026, 1:11 PM MT).
 */
function rest(config: AppConfig, format: MapFrame): { layout: Layout; sight: number; focalPx: number; axisX: number; axisY: number; pitchDeg: number; widthDeg: number; middleX: number; eastM: number; whole: number } {
  const layout = mapStagingOf(format, config);
  const camera = cameraConfig(config);
  const fit = fitFraming(config, { layout, width: format.width, height: format.height });
  const seen = camera.screens.map[layout];
  const denverX = DENVER_SEEN_X[layout] ?? (seen.box ? seen.box.x0 + DENVER_ON_SLAB.east * (seen.box.x1 - seen.box.x0) : config.sizes[layout].width * HALF);
  const short = shortPhone(config, layout, format.height, fit.scale);
  const side = shortFrame(config, format, layout, fit.scale, denverX);
  const focalPx = camera.focalPx[layout] * fit.scale;
  const axisX = side.axisX ?? denverX * fit.scale + fit.shiftX;
  const land = wholeLand(config, layout, format.width, fit.scale, short, { sight: landSight(config, layout), focalPx, axisX, pitchDeg: camera.map.pitchDeg });
  return {
    layout,
    sight: landSight(config, layout) / (land.share * side.share),
    focalPx,
    axisX,
    axisY: side.axisY ?? land.axisY ?? format.height * HALF,
    pitchDeg: camera.map.pitchDeg,
    widthDeg: REST_VIEW_WIDTH_DEG[layout] / (land.share * side.share),
    // The column a view's middle is seen at: the frame's middle; on a Short frame the middle of the land's room (`shortFrame`).
    middleX: side.middleX ?? format.width * HALF,
    // Where the rest camera stands east of Denver's spot, metres (0 but on a short phone that shows the whole land, `wholeLand`).
    eastM: land.eastM,
    whole: land.whole,
  };
}

/**
 * THE MAP ON A SHORT FRAME (a phone on its side, a wide low window; the keeper's line in the stage's file, Dec 12, 2026). SCREENS line
 * 57: Short has the screen's text in a left column 300 px wide and "the screen's 3D object fills the rest". The fitted framing stood
 * the land about the frame's middle, under the column (MEASURED on main 85379150 at 852 x 393 and at 667 x 375: the headline
 * "Storms over Atlanta." and the line under it lay on the land's west coast, at 667 x 375 the layer row's word "Cloud" too; SCREENS
 * 8: "Type never touches a bright edge of an object"). So on a Short frame the land's box of the staging's reference picture
 * (`camera.screens.map.<layout>.box`) stands in the middle of the room right of the column (`SHORT_ROOM`, ../settings.ts, the room
 * every Short hero has; its rows `SHORT_FRAME_LAND`), no wider than `fill` of that room and no higher than it, never larger than
 * fitted and never smaller than `leastShare` of it. The camera stands farther along its line of sight by that share, as on a short
 * phone (`shortPhone`), so the land is that much smaller about Denver's spot and the opening view is wider by as much (`widthDeg`).
 * On every other frame: share 1 and the fitted axis, to the bit.
 */
function shortFrame(config: AppConfig, format: MapFrame, layout: Layout, scale: number, denverX: number): { share: number; axisX: number | null; axisY: number | null; middleX: number | null } {
  const box = cameraConfig(config).screens.map[layout].box;
  if (!(format.layout === 'short' || format.short === true) || !box) return { share: 1, axisX: null, axisY: null, middleX: null };
  const room = { x0: SHORT_ROOM.columnPx + SHORT_ROOM.marginPx, x1: format.width - SHORT_ROOM.marginPx, y0: SHORT_FRAME_LAND.topPx, y1: format.height - SHORT_FRAME_LAND.footPx };
  const wide = (box.x1 - box.x0) * scale;
  const high = (box.y1 - box.y0) * scale;
  const share = clamp(Math.min(((room.x1 - room.x0) * SHORT_FRAME_LAND.fill) / wide, (room.y1 - room.y0) / high), SHORT_FRAME_LAND.leastShare, 1);
  return {
    share,
    axisX: (room.x0 + room.x1) * HALF - ((box.x0 + box.x1) * HALF - denverX) * scale * share,
    axisY: (room.y0 + room.y1) * HALF - ((box.y0 + box.y1) * HALF - config.sizes[layout].height * HALF) * scale * share,
    // A view's middle is seen at the middle of the room, not of the frame: a view named by its degrees (the seat of a place that
    // is not Denver, a view the hand left) stood the land about the frame's middle column, its west under the text column again
    // (MEASURED on 537978fe at 852 x 393 under `hurricane`, whose place is Miami).
    middleX: (room.x0 + room.x1) * HALF,
  };
}

/**
 * THE MAP ON A SHORT PHONE (the keeper's line in the stage's file, Dec 12, 2026). On an iPhone frame lower than its scaled reference the
 * page's stamp, headline and legend keep their distance from the top and its layer row, hour bar and tab pill theirs from the foot
 * (SCREENS R03, line 53: "Each block stays fixed to the corner or edge it is nearest in the reference"), so the room between them is
 * lower by the whole missing height, and the land has that room alone. The camera stands farther along its line of sight by the
 * share the room lost (`share`, held to `SHORT_PHONE_LAND.leastShare`), so the land is that much smaller and more of it is seen, and
 * the axis row goes down so that the land's far edge keeps its row under the legend. A view of so many degrees is the same land on
 * every frame: the opening view is wider by the same share (`widthDeg`). MEASURED on main 85379150 at 393 x 660 and at 360 x 640: the
 * axis row was the frame's middle row and the land as large as on the reference frame, its far edge on the legend's words LIGHT
 * and HEAVY and its near part under the layer row's words. On every other frame: share 1 and the frame's middle row, to the bit.
 */
function shortPhone(config: AppConfig, layout: Layout, height: number, scale: number): { share: number; axisY: number | null } {
  if (layout !== 'iphone') return { share: 1, axisY: null };
  const lack = height - config.sizes.iphone.height * scale;
  if (!(lack < 0)) return { share: 1, axisY: null };
  const room = (SHORT_PHONE_LAND.footPx - SHORT_PHONE_LAND.topPx) * scale;
  const share = Math.max((room + lack) / room, SHORT_PHONE_LAND.leastShare);
  return { share, axisY: shortPhoneAxisRow(config, share, scale) };
}

/** The axis row that keeps the land's far edge on its reference row under the legend, the land at a share of its reference size (`shortPhone`). */
function shortPhoneAxisRow(config: AppConfig, share: number, scale: number): number {
  return (SHORT_PHONE_LAND.topPx + (config.sizes.iphone.height * HALF - SHORT_PHONE_LAND.topPx) * share) * scale;
}

/**
 * THE WHOLE LAND ON A SHORT PHONE (the stage's line, Dec 12, 2026; the lead's yes of 5:27 PM MT as a first form). `shortPhone` stands
 * the camera farther by the share of the room that is left, about Denver. MEASURED on main 08267f0e, the opening view: at 393 x 660
 * (what a phone's browser shows with its bars), 375 x 667 and 360 x 640 the west coast stood 64 to 77 px INSIDE the frame, open water
 * left of it, and Maine, New York and Miami 49 to 121 px outside its right side; the title said United States over a land without
 * its east. So where the land has shrunk that far it stands whole and centred: the camera stands farther until the land's rim
 * (`LAND_RIM_DEG`) is no wider than the frame less a margin on each side, and east of Denver's spot until the rim's two sides stand
 * as far from the frame's two sides. Between `fromShare` and `atShare` the view turns from the one to the other, so no frame's
 * height is a step. The land's far edge keeps its row; the room the smaller land leaves is shared above and under it.
 * `whole` (0 to 1) is how far the view has turned: the opening view's seat reads it (`mapViewAsked`). On the reference frame, on a
 * taller one, on every other layout and at a share over `fromShare`: KEEPER's numbers, to the bit, and 0 metres east.
 */
function wholeLand(
  config: AppConfig,
  layout: Layout,
  width: number,
  scale: number,
  short: { share: number; axisY: number | null },
  seen: { sight: number; focalPx: number; axisX: number; pitchDeg: number },
): { share: number; axisY: number | null; eastM: number; whole: number } {
  const whole = clamp((SHORT_PHONE_WHOLE.fromShare - short.share) / (SHORT_PHONE_WHOLE.fromShare - SHORT_PHONE_WHOLE.atShare), 0, 1);
  if (layout !== 'iphone' || short.axisY === null || !(whole > 0)) return { share: short.share, axisY: short.axisY, eastM: 0, whole: 0 };
  const rim = LAND_RIM_DEG.map((point) => mapGround(config, layout, point.lat, point.lon));
  const along = Math.cos(seen.pitchDeg * RAD);
  const room = width - 2 * SHORT_PHONE_WHOLE.marginPx * scale;
  // The rim's two sides on the frame, the camera `sight` from Denver's row and `east` of Denver's spot: columns, and the depths there.
  const sides = (sight: number, east: number): { left: number; right: number; depth: number } => {
    const at = rim.map(([x, , z]) => ({ depth: sight - z * along, x: seen.axisX + (seen.focalPx * (x - east)) / (sight - z * along) }));
    const left = at.reduce((a, b) => (b.x < a.x ? b : a)), right = at.reduce((a, b) => (b.x > a.x ? b : a));
    return { left: left.x, right: right.x, depth: (left.depth + right.depth) * HALF };
  };
  // The whole land's own distance and place: each turn sets the distance by the rim's width and the place by the rim's middle.
  let [sight, east] = [seen.sight / short.share, 0];
  for (let turn = 0; turn < SHORT_PHONE_WHOLE.turns; turn += 1) {
    const wide = sides(sight, east);
    sight = clamp((sight * (wide.right - wide.left)) / room, seen.sight / short.share, seen.sight / SHORT_PHONE_WHOLE.leastShare);
    const now = sides(sight, east);
    east += (((now.left + now.right) * HALF - width * HALF) * now.depth) / seen.focalPx;
  }
  // Part of the way: the share between the short phone's and the whole land's, the place by as much of the place that centres the
  // land at that share (found as above, the distance held).
  const share = short.share + (Math.min(seen.sight / sight, short.share) - short.share) * whole;
  let centred = east;
  for (let turn = 0; turn < SHORT_PHONE_WHOLE.turns && whole < 1; turn += 1) {
    const now = sides(seen.sight / share, centred);
    centred += (((now.left + now.right) * HALF - width * HALF) * now.depth) / seen.focalPx;
  }
  // The far edge keeps its row; half of the room the smaller land leaves goes above it.
  const spare = (short.share - share) * (SHORT_PHONE_LAND.footPx - SHORT_PHONE_LAND.topPx) * scale * HALF;
  return { share, axisY: shortPhoneAxisRow(config, share, scale) + spare, eastM: centred * whole, whole };
}

/** The opening view of a frame: what the rest camera of MOTION 12.7 shows, its middle the point seen at the frame's middle (Short: the room's, `shortFrame`). */
export function mapRestView(config: AppConfig, format: MapFrame): MapViewDeg {
  const r = rest(config, format);
  const middle = groundToDeg(config, r.layout, ((r.middleX - r.axisX) * r.sight) / r.focalPx + r.eastM, 0);
  return { ...middle, widthDeg: r.widthDeg };
}

/**
 * The view an address names (`lat,lon,span` in degrees: the view's middle and its width in degrees of longitude), held to R23: 3 to 62
 * degrees wide, its middle over the lower 48. Null, or a text of another form, is the opening view of the frame.
 */
export function mapViewOf(view: string | null, format: MapFrame, config: AppConfig): MapViewDeg {
  const found = view === null ? null : VIEW_FORM.exec(view);
  if (!found) return mapRestView(config, format);
  return {
    latDeg: clamp(Number(found[1]), SLAB_BOX_DEG.south, SLAB_BOX_DEG.north),
    lonDeg: clamp(Number(found[2]), SLAB_BOX_DEG.west, SLAB_BOX_DEG.east),
    // Never wider than R23's 62 degrees, but as wide as the frame's own opening view where that is wider (a Short frame, a short
    // phone: the land stands smaller there, `rest`): held to 62, the seat of a place stood the land larger than its room.
    widthDeg: clamp(Number(found[3]), VIEW_WIDTH_DEG.least, Math.max(VIEW_WIDTH_DEG.most, rest(config, format).widthDeg)),
  };
}

/**
 * THE OPENING VIEW'S SEAT, a first form (Dec 11, 2026; the lead's order of 3:03 PM MT: "the camera's seat follows the story's place
 * on the three sizes"). With no view written the camera looked down at Denver whatever place was in view: under `hurricane`, whose
 * place is Miami, iPhone's title said Southeast over a frame of the Mountain West, the storm out of sight. The rule, one for every
 * layout: where the opening view is narrower than the land (`REST_VIEW_WIDTH_DEG` under the slab's own width: iPhone), it is the
 * view of that width whose middle is the place in view; where the opening view holds the whole land (Desktop, iPad) the place is
 * in sight already but may stand at the frame's edge (Miami under the hour bar's right end), so the seat goes `SEAT_WIDE_SHARE` of
 * the way from Denver to the place, from the opening view's own middle: the place comes inward and the land stays on the frame. The place in view: the values' own
 * `place.lat` and `place.lon` (`PLACE_AT_VALUES`, the numbers the sky's sun is worked from); with no values, the address's place on
 * the anchors' table; a place with neither, and Denver itself (within `SEAT_SAME_DEG`), is the rest camera as it was. The text is
 * the form an address holds (`lat,lon,span`, hundredths), so the camera, the seen box, the cities' points and the hand all read it
 * as they read a written view. NOT YET: the seat is the place's own point, not the middle of its region, so a place on a coast
 * shows the sea beside it.
 * THE TYPE STANDS CLEAR OF THE LAND ON iPHONE (the lead's order of 4:04 PM MT, Dec 11, 2026: "the headline clear of the land on
 * iPhone"): with the place at the frame's middle the land north of a southern place (Miami: 23.6 degrees of it) ran up under the
 * headline and the rain legend. The narrow view's seat now goes north of the place by `SEAT_NARROW.northShare` of the land that
 * lies north of it, and the view is `SEAT_NARROW.widerPerDeg` degrees wider for each degree it went: the place stands under the
 * frame's middle, the land's far edge under the type's foot, as approved iPhone 09 holds Denver's land under its legend.
 */
export function mapViewAsked(address: Readonly<Pick<Address, 'view'> & Partial<Pick<Address, 'place'>>>, values: MapCityValues | null, format: MapFrame, config: AppConfig): string | null {
  if (address.view !== null && VIEW_FORM.test(address.view)) return address.view;
  const layout = mapStagingOf(format, config);
  const wide = !(REST_VIEW_WIDTH_DEG[layout] < SLAB_BOX_DEG.east - SLAB_BOX_DEG.west);
  const lat = values?.get(PLACE_AT_VALUES.lat)?.raw, lon = values?.get(PLACE_AT_VALUES.lon)?.raw;
  const anchor = address.place === undefined ? undefined : ANCHOR_POINTS_DEG[address.place];
  const at = typeof lat === 'number' && typeof lon === 'number' && Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : anchor;
  if (!at || (Math.abs(at.lat - DENVER_DEG.lat) < SEAT_SAME_DEG && Math.abs(at.lon - DENVER_DEG.lon) < SEAT_SAME_DEG)) return null;
  if (at.lat < SLAB_BOX_DEG.south || at.lat > SLAB_BOX_DEG.north || at.lon < SLAB_BOX_DEG.west || at.lon > SLAB_BOX_DEG.east) return null;
  // Where the opening view holds the whole land the seat goes part of the way only, from the opening view's own middle. A short
  // phone's opening view holds it too, by `whole` of the way (`wholeLand`).
  const r = rest(config, format);
  const held = wide ? 1 : r.whole;
  const open = held > 0 ? mapRestView(config, format) : null;
  // Where the view is narrower than the land: the land north of the place stands ABOVE it on the frame, under the page's type. The
  // seat goes north by a share of that land, so the place stands lower and the land's far edge comes down, and the view is wider by
  // that much, so the land above is shorter on the frame (`SEAT_NARROW`).
  const northDeg = Math.max(SLAB_BOX_DEG.north - at.lat, 0) * SEAT_NARROW.northShare * (1 - held);
  const near = { lat: at.lat + northDeg, lon: at.lon };
  const far = open ? { lat: open.latDeg + (at.lat - DENVER_DEG.lat) * SEAT_WIDE_SHARE, lon: open.lonDeg + (at.lon - DENVER_DEG.lon) * SEAT_WIDE_SHARE } : near;
  const seat = held < 1 ? { lat: near.lat + (far.lat - near.lat) * held, lon: near.lon + (far.lon - near.lon) * held } : far;
  // The opening view's own width on this frame: wider on a short phone, where the land has less room (`shortPhone`).
  const span = r.widthDeg + northDeg * SEAT_NARROW.widerPerDeg;
  return [seat.lat, seat.lon, span].map((one) => (Math.round(one * VIEW_TEXT_STEPS) / VIEW_TEXT_STEPS).toString()).join(',');
}

/**
 * The Map's one camera for a frame and a view. With no view it is the rest camera of MOTION 12.7, looking down at Denver's spot on the
 * slab's top face from `landSight` (`sightM` over the layout's share). With a view it keeps its pitch and its lens, stands nearer or farther along its line of sight as the
 * view is narrower or wider than the opening one, and moves over the slab so that the view's middle is seen at the frame's middle.
 */
export function mapCamera(config: AppConfig, format: MapFrame, view: string | null): MapCamera {
  const r = rest(config, format);
  const pitch = r.pitchDeg * RAD;
  const named = view !== null && VIEW_FORM.test(view) ? mapViewOf(view, format, config) : null;
  const sight = named ? (r.sight * named.widthDeg) / r.widthDeg : r.sight;
  const middle = named ? mapGround(config, r.layout, named.latDeg, named.lonDeg) : null;
  const lookX = middle ? middle[0] - ((r.middleX - r.axisX) * sight) / r.focalPx : r.eastM;
  const lookZ = middle ? middle[2] : 0;
  return { position: [lookX, SLAB_THICK_M + sight * Math.sin(pitch), lookZ + sight * Math.cos(pitch)], pitchDeg: r.pitchDeg, focalPx: r.focalPx, axisX: r.axisX, axisY: r.axisY };
}

/**
 * The box of the earth a visitor reads on the slab's top face, degrees: west, south, east, north (`SLAB_BOX_ORDER`), held to the slab's
 * own box (fault 129; the lead's order of Dec 6, 2026, 1:32 PM MT). The rule: west and east are where the frame's middle row meets its
 * left and right sides, south and north where its middle column meets its bottom and top, each cast along the camera's sight onto the
 * top face. A side whose sight never meets the face (at or over the level), or meets it off the slab, is the slab's own.
 *
 * Why not the box of the whole edge, as it was: the camera is pitched, so the frame's shape on the slab is wide at its far side and
 * narrow at its near side, and the box round it holds land no visitor sees. On iPhone the two top corners look past the slab's north
 * edge (72.8 and 78.3 degrees north, at 158.6 and 86.7 degrees west): held to the slab that was 38 degrees wide, where the middle row
 * shows 23.4, and it named cities off the frame (Los Angeles, Minneapolis). On Desktop and iPad every side lies off the slab on both
 * rules, so the box there is the slab's own, as it was.
 */
export function mapSeenBox(config: AppConfig, format: MapFrame, view: string | null): [number, number, number, number] {
  const camera = mapCamera(config, format, view);
  const layout = mapStagingOf(format, config);
  const pitch = camera.pitchDeg * RAD;
  const cast = (x: number, y: number): { latDeg: number; lonDeg: number } | null => {
    // The sight through a point of the frame: one unit along the axis, and its shares to the right and up.
    const right = (x - camera.axisX) / camera.focalPx;
    const up = (camera.axisY - y) / camera.focalPx;
    const fall = -Math.sin(pitch) + up * Math.cos(pitch);
    if (!(fall < 0)) return null;
    const depth = (SLAB_THICK_M - camera.position[1]) / fall;
    const at = groundToDeg(config, layout, camera.position[0] + right * depth, camera.position[2] + (-Math.cos(pitch) - up * Math.sin(pitch)) * depth);
    return Number.isFinite(at.latDeg) && Number.isFinite(at.lonDeg) ? at : null;
  };
  const [middleX, middleY] = [format.width * HALF, format.height * HALF];
  return [
    clamp(cast(0, middleY)?.lonDeg ?? SLAB_BOX_DEG.west, SLAB_BOX_DEG.west, SLAB_BOX_DEG.east),
    clamp(cast(middleX, format.height)?.latDeg ?? SLAB_BOX_DEG.south, SLAB_BOX_DEG.south, SLAB_BOX_DEG.north),
    clamp(cast(format.width, middleY)?.lonDeg ?? SLAB_BOX_DEG.east, SLAB_BOX_DEG.west, SLAB_BOX_DEG.east),
    clamp(cast(middleX, 0)?.latDeg ?? SLAB_BOX_DEG.north, SLAB_BOX_DEG.south, SLAB_BOX_DEG.north),
  ];
}

/** Where a point of the earth is seen on the frame; null when it cannot be projected at all (at or behind the camera's own plane). */
export function mapPointOf(input: Omit<MapPointsInput, 'values'>, latDeg: number, lonDeg: number): MapPoint | null {
  const { config, format } = input;
  const camera = mapCamera(config, format, mapViewAsked(input.address, null, format, config));
  const pitch = camera.pitchDeg * RAD;
  const [gx, gy, gz] = mapGround(config, mapStagingOf(format, config), latDeg, lonDeg);
  const [dx, dy, dz] = [gx - camera.position[0], gy - camera.position[1], gz - camera.position[2]];
  const depth = -(dy * Math.sin(pitch) + dz * Math.cos(pitch));
  if (!(depth > LEAST_DEPTH_M)) return null;
  const up = dy * Math.cos(pitch) - dz * Math.sin(pitch);
  const x = camera.axisX + (camera.focalPx * dx) / depth;
  const y = camera.axisY - (camera.focalPx * up) / depth;
  return {
    x,
    y,
    inFrame: x >= 0 && x <= format.width && y >= 0 && y <= format.height,
    onSlab: lonDeg >= SLAB_BOX_DEG.west && lonDeg <= SLAB_BOX_DEG.east && latDeg >= SLAB_BOX_DEG.south && latDeg <= SLAB_BOX_DEG.north,
  };
}

/** The place of the storm in view as the values tell it (`storm.lat`, `storm.lon`), degrees; null where they tell none or no finite number. */
export function mapStormDeg(values: MapCityValues | null | undefined): { lat: number; lon: number } | null {
  const lat = values?.get(`storm.${STORM_PLACE_VALUES.lat}`)?.raw;
  const lon = values?.get(`storm.${STORM_PLACE_VALUES.lon}`)?.raw;
  return typeof lat === 'number' && Number.isFinite(lat) && typeof lon === 'number' && Number.isFinite(lon) ? { lat, lon } : null;
}

/**
 * Where a city's chip is anchored: the city that carries the storm in view on the storm's point (the lilac dot on its leader): the
 * values' `storm.city`, `storm.lat` and `storm.lon`, and no table in their place; every other city on its own point: the values'
 * `city[<id>].lat` and `city[<id>].lon` when both are numbers, else the anchors' table, else unknown.
 */
export function mapCityDeg(values: MapCityValues | null, id: string): { latDeg: number; lonDeg: number; storm: boolean } | null {
  // The storm in view, where the values tell its city and its place (the lead's ruling B): that city's chip stands on the storm's point,
  // and no other city's does. Where the values tell no storm's city, every city stands on its own point.
  if (values?.get(`storm.${STORM_PLACE_VALUES.city}`)?.raw === id) {
    const storm = mapStormDeg(values);
    if (storm) return { latDeg: storm.lat, lonDeg: storm.lon, storm: true };
  }
  const lat = values?.get(`city[${id}].lat`)?.raw;
  const lon = values?.get(`city[${id}].lon`)?.raw;
  if (typeof lat === 'number' && Number.isFinite(lat) && typeof lon === 'number' && Number.isFinite(lon)) return { latDeg: lat, lonDeg: lon, storm: false };
  const anchor = ANCHOR_POINTS_DEG[id];
  return anchor ? { latDeg: anchor.lat, lonDeg: anchor.lon, storm: false } : null;
}

/**
 * The cities' points, in the order of the values' `ids('city')` (kit/spec/DATA.md 7.6); with no values, the eleven anchors in the
 * table's order. A city whose point is unknown, or that cannot be projected, is left out. The cap and the overlap rule are the interface's.
 */
export function mapCityPoints(input: MapPointsInput): readonly MapCityPoint[] {
  const ids = input.values ? input.values.ids('city') : Object.keys(ANCHOR_POINTS_DEG);
  const points: MapCityPoint[] = [];
  // The view the stage's camera has: the written one, or the opening view's seat by the place in view (`mapViewAsked`).
  const asked = { config: input.config, format: input.format, address: { view: mapViewAsked(input.address, input.values, input.format, input.config) } };
  for (const id of ids) {
    const at = mapCityDeg(input.values, id);
    const point = at ? mapPointOf(asked, at.latDeg, at.lonDeg) : null;
    if (at && point) points.push({ id, ...point, latDeg: at.latDeg, lonDeg: at.lonDeg, storm: at.storm });
  }
  return points;
}
