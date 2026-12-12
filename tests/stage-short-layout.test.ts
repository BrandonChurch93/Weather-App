// The Map and Places on a Short frame: a phone on its side, a wide low window (the keeper's find of Dec 12, 2026).
//
// SCREENS line 57: Short has the screen's text in a left column 300 px wide and "the screen's 3D object fills the rest". SCREENS 8:
// "Type never touches a bright edge of an object". MEASURED on main 85379150 at 852 x 393 and at 667 x 375: the Map's headline and
// the line under it lay on the land's west coast (the fitted framing stood the land about the frame's middle), and the Places'
// names lay on the jars' plates (the stage was handed the staging's cells, not Short's own, and the fitted picture's bases stood in
// Short's cells).
//
// What is held here: on a Short frame the land stands in the room right of the column, smaller by the share that room asks, with
// the opening view wider by as much (src/scenes/map/chips.ts, `shortFrame`); the jars' bases stand clear over Short's own cells and
// their tops under the page's title block (src/scenes/places/index.ts, `shortPlacesFraming`); and a frame that is not Short is as it
// was, to the bit.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import type { SceneValues } from '../src/scenes/contract';
import { stageFrame } from '../src/scenes';
import { cameraConfig, fitFraming } from '../src/scenes/camera';
import { mapCamera, mapCityPoints, mapPointOf, mapRestView, mapViewAsked } from '../src/scenes/map/chips';
import { LAND_RIM_DEG, REST_VIEW_WIDTH_DEG, SHORT_FRAME_LAND } from '../src/scenes/map/settings';
import { shortPlacesFraming } from '../src/scenes/places';
import { BASE_OVER_CELL_PX, SHORT_PLACES_TOP_PX } from '../src/scenes/places/settings';
import { FIRST_PLACE_AT, SHORT_ROOM } from '../src/scenes/settings';
import { config } from './camera-shared';

/** Short frames a visitor holds: two phones on their side, a low window, a narrow low window. Each is staged by the Desktop staging. */
const SHORT: readonly (readonly [number, number])[] = [[852, 393], [667, 375], [1000, 500], [560, 400]];
const short = (width: number, height: number) => ({ layout: 'desktop' as const, width, height, short: true });
const plain = (width: number, height: number) => ({ layout: 'desktop' as const, width, height });
const REFERENCE = config.sizes.desktop;
const BOX = cameraConfig(config).screens.map.desktop.box!;

/** The share of its fitted size the land keeps on a Short frame, as `shortFrame` reckons it. */
const shareAt = (width: number, height: number): number => {
  const scale = fitFraming(config, plain(width, height)).scale;
  const roomWide = width - SHORT_ROOM.marginPx - SHORT_ROOM.columnPx - SHORT_ROOM.marginPx;
  const roomHigh = height - SHORT_FRAME_LAND.footPx - SHORT_FRAME_LAND.topPx;
  return Math.min(1, Math.max(SHORT_FRAME_LAND.leastShare, Math.min((roomWide * SHORT_FRAME_LAND.fill) / ((BOX.x1 - BOX.x0) * scale), roomHigh / ((BOX.y1 - BOX.y0) * scale))));
};

describe('the Map on a Short frame', () => {
  it('a frame that is not Short is as it was: the fitted axis, the opening view of 62 degrees', () => {
    for (const [width, height] of [[REFERENCE.width, REFERENCE.height], ...SHORT] as const) {
      const here = mapCamera(config, plain(width, height), null);
      expect(here.axisY).toBe(height / 2);
      expect(mapRestView(config, plain(width, height)).widthDeg).toBe(REST_VIEW_WIDTH_DEG.desktop);
    }
  });

  for (const [width, height] of SHORT) {
    const at = `${width} x ${height}`;
    it(`${at}: the whole land stands right of the text's column and inside the frame`, () => {
      const points = LAND_RIM_DEG.map((one) => mapPointOf({ config, format: short(width, height), address: { view: null } }, one.lat, one.lon));
      for (const point of points) {
        expect(point).not.toBeNull();
        expect(point!.x).toBeGreaterThan(SHORT_ROOM.columnPx);
        expect(point!.x).toBeLessThan(width);
        expect(point!.y).toBeGreaterThan(SHORT_ROOM.topPx);
        expect(point!.y).toBeLessThan(height);
      }
      // On the fitted framing the land's west reached under the column: the fault.
      const before = LAND_RIM_DEG.map((one) => mapPointOf({ config, format: plain(width, height), address: { view: null } }, one.lat, one.lon)!);
      expect(Math.min(...before.map((point) => point.x))).toBeLessThan(SHORT_ROOM.columnPx);
    });
    it(`${at}: the land is smaller by the share its room asks, the camera farther, the lens the fitted one, the opening view wider`, () => {
      const share = shareAt(width, height);
      const here = mapCamera(config, short(width, height), null), fitted = mapCamera(config, plain(width, height), null);
      expect(here.focalPx).toBeCloseTo(fitted.focalPx, 9);
      expect(here.pitchDeg).toBe(fitted.pitchDeg);
      if (share < 1) expect(here.position[1]).toBeGreaterThan(fitted.position[1]);
      expect(mapRestView(config, short(width, height)).widthDeg).toBeCloseTo(REST_VIEW_WIDTH_DEG.desktop / share, 9);
    });
    it(`${at}: Denver's dot stands in the room right of the column`, () => {
      const denver = mapCityPoints({ config, format: short(width, height), address: { view: null }, values: null }).find((point) => point.id === 'denver-co');
      expect(denver).toBeDefined();
      expect(denver!.x).toBeGreaterThan(SHORT_ROOM.columnPx + SHORT_ROOM.marginPx);
      expect(denver!.x).toBeLessThan(width - SHORT_ROOM.marginPx);
      expect(denver!.y).toBeGreaterThan(SHORT_FRAME_LAND.topPx);
      expect(denver!.y).toBeLessThan(height - SHORT_FRAME_LAND.footPx);
    });
    it(`${at}: a view of so many degrees is as far from the land as on the fitted frame, its middle on the middle column of the land's room`, () => {
      const view = '39.74,-104.99,20';
      const here = mapCamera(config, short(width, height), view), there = mapCamera(config, plain(width, height), view);
      for (const i of [1, 2]) expect(here.position[i]).toBeCloseTo(there.position[i]!, 9);
      const middle = mapPointOf({ config, format: short(width, height), address: { view } }, 39.74, -104.99)!;
      expect(middle.x).toBeCloseTo((SHORT_ROOM.columnPx + SHORT_ROOM.marginPx + width - SHORT_ROOM.marginPx) / 2, 6);
      // The opening view written as degrees is the opening camera: a place's seat is worked from it.
      const open = mapRestView(config, short(width, height));
      const named = mapCamera(config, short(width, height), [open.latDeg, open.lonDeg, open.widthDeg].join(','));
      const rest = mapCamera(config, short(width, height), null);
      for (const i of [0, 1, 2]) expect(named.position[i]).toBeCloseTo(rest.position[i]!, 6);
      // A place that is not Denver (Miami, the seat part of the way): the land's west keeps right of the text column.
      const asked = mapViewAsked({ view: null, place: 'miami-fl' }, null, short(width, height), config);
      expect(asked).not.toBeNull();
      const rim = LAND_RIM_DEG.map((one) => mapPointOf({ config, format: short(width, height), address: { view: asked } }, one.lat, one.lon)!);
      expect(Math.min(...rim.map((point) => point.x))).toBeGreaterThan(SHORT_ROOM.columnPx);
    });
  }

  it('the land is never smaller than the least share', () => {
    expect(mapRestView(config, short(420, 300)).widthDeg).toBeCloseTo(REST_VIEW_WIDTH_DEG.desktop / SHORT_FRAME_LAND.leastShare, 9);
  });
});

const IDS = ['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny'];
/** Short's own cells as the page lays them: five in a row from the left margin, their top row 100 px over the frame's foot. */
const cellsAt = (height: number) => IDS.map((id, i) => ({ id, x: 12 + i * 139, y: height - 100, width: 127, height: 64 }));
const placesOf = (format: Partial<WorldFormat> & Pick<WorldFormat, 'layout' | 'width' | 'height'>): WorldFrame =>
  stageFrame({
    address: parseAddress('/places', config),
    format: { pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, ...format },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    // The five places of the list, with no value of their own: the stage asks for their ids and stands each jar on its cell.
    values: { get: () => undefined, count: () => IDS.length, ids: () => IDS, state: null, instantMs: 0 } as unknown as SceneValues,
    config,
  });
/** The lowest row a plate is seen on: its near lower edge, under the level camera. */
const footRow = (frame: WorldFrame, id: string): number => {
  const plate = frame.objects.find((one) => one.id === id)!;
  const near = plate.at.position[2] + plate.box[2] / 2;
  const low = plate.at.position[1] - plate.box[1] / 2;
  return frame.camera.horizonY! + (frame.camera.focalPx * (frame.camera.position[1] - low)) / (frame.camera.position[2] - near);
};
/** The row a jar's top is seen on, at the jar's own depth. */
const topRow = (frame: WorldFrame, id: string): number => {
  const dome = frame.objects.find((one) => one.id === id)!;
  const high = dome.at.position[1] + dome.box[1] / 2;
  return frame.camera.horizonY! + (frame.camera.focalPx * (frame.camera.position[1] - high)) / (frame.camera.position[2] - dome.at.position[2]);
};
const middleColumn = (frame: WorldFrame, id: string): number => {
  const one = frame.objects.find((object) => object.id === id)!;
  return frame.camera.axisX + (frame.camera.focalPx * one.at.position[0]) / (frame.camera.position[2] - one.at.position[2]);
};

describe('Places on a Short frame', () => {
  for (const [width, height] of [[852, 393], [667, 375], [1000, 500], [720, 320]] as const) {
    const at = `${width} x ${height}`;
    it(`${at}: each base stands clear over Short's cells, each jar on its cell's middle, the jars' tops under the title block`, () => {
      const cells = cellsAt(height);
      const frame = placesOf({ layout: 'desktop', width, height, short: true, places: { cells } });
      cells.forEach((cell, i) => {
        expect(footRow(frame, `places.plate.${i}`)).toBeCloseTo(height - 100 - BASE_OVER_CELL_PX, 6);
        expect(middleColumn(frame, `places.plate.${i}`)).toBeCloseTo(cell.x + cell.width / 2, 6);
        expect(topRow(frame, `places.dome.${i}`)).toBeGreaterThan(SHORT_PLACES_TOP_PX - 1);
      });
      // The fitted picture's bases stood under the cells' top row: the fault.
      const before = placesOf({ layout: 'desktop', width, height, short: true });
      expect(footRow(before, 'places.plate.0')).toBeGreaterThan(height - 100);
    });
  }

  it('no framing of its own on a frame that is not Short or with no cells; with them, never larger than fitted and about the middle column', () => {
    const rest = { horizonY: 492, distanceM: 4.05, heightM: 0.578 };
    const fit = { scale: 0.5, shiftX: 0, shiftY: 0 };
    const cells = cellsAt(393);
    expect(shortPlacesFraming({ width: 852 }, fit, 1408, rest, cells, 1046, 0.9, 1.4)).toBeNull();
    expect(shortPlacesFraming({ short: true, width: 852 }, fit, 1408, rest, null, 1046, 0.9, 1.4)).toBeNull();
    expect(shortPlacesFraming({ short: true, width: 852 }, fit, 1408, { ...rest, horizonY: null }, cells, 1046, 0.9, 1.4)).toBeNull();
    const own = shortPlacesFraming({ short: true, width: 852 }, fit, 1408, rest, cells, 1046, 0.9, 1.4)!;
    expect(own.scale).toBeLessThanOrEqual(fit.scale);
    expect(own.shiftX).toBeCloseTo((852 - 1408 * own.scale) / 2, 9);
  });

  it('on the reference Desktop frame with its own cells nothing changes', () => {
    const cells = IDS.map((id, i) => ({ id, x: 100 + i * 250, y: 670, width: 166, height: 64 }));
    const own = placesOf({ layout: 'desktop', width: REFERENCE.width, height: REFERENCE.height, places: { cells } });
    const again = placesOf({ layout: 'desktop', width: REFERENCE.width, height: REFERENCE.height, places: { cells }, short: false });
    expect(again.camera).toEqual(own.camera);
    expect(again.objects).toEqual(own.objects);
  });
});
