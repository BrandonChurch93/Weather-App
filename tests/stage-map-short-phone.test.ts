// The Map on a phone lower than the reference frame (the keeper's find of Dec 12, 2026, from FRAME's stills of 1:35 and 1:42 AM MT).
//
// SCREENS R03 (line 53): "Each block stays fixed to the corner or edge it is nearest in the reference ... The 3D objects stay centred in
// the room left between the blocks". On an iPhone frame lower than 852 px times s the Map's stamp, headline and legend keep their
// distance from the top, and its layer row, hour bar and tab pill theirs from the foot: the room between them is lower by the whole
// missing height. MEASURED on main 85379150 at 393 x 660 and 360 x 640: the land stood as large as on the reference frame about the
// frame's middle row, its far edge on the legend's words LIGHT and HEAVY and its near part under the layer row's words.
//
// What is held here (src/scenes/map/chips.ts, `shortPhone`): the camera stands farther by the share of the room that is left, the
// opening view is wider by the same share, the axis row keeps the land's far edge on its reference row, a view of so many degrees
// is the same land on every frame, and the page's title says the lower 48 where the opening view is that wide.
import { describe, expect, it } from 'vitest';
import { mapCamera, mapCityPoints, mapRestView } from '../src/scenes/map/chips';
import { REST_VIEW_WIDTH_DEG, SHORT_PHONE_LAND, SHORT_PHONE_WHOLE } from '../src/scenes/map/settings';
import { copy } from '../src/ui/copy';
import { frameLayout } from '../src/ui/layout/layout';
import { titleView } from '../src/ui/screens/map';
import { mapTitle } from '../src/ui/screens/group3/map';
import { VIEW_WIDE } from '../src/ui/screens/group3/mapPlaces';
import { config } from './camera-shared';

const REFERENCE = config.sizes.iphone;
const frame = (width: number, height: number) => ({ layout: 'iphone' as const, width, height });
/** Short phones a visitor holds: an Android of 360 by 640, an iPhone SE, the reference phone with the browser's bars shown and folded. */
const SHORT: readonly (readonly [number, number])[] = [[360, 640], [375, 667], [393, 660], [393, 745], [393, 760], [360, 780]];
const ROOM = SHORT_PHONE_LAND.footPx - SHORT_PHONE_LAND.topPx;
const shareAt = (height: number) => (ROOM + height - REFERENCE.height) / ROOM;
const far = (camera: { position: readonly number[] }, other: { position: readonly number[] }) => (camera.position[1]! - 0) / (other.position[1]! - 0);

describe('the Map on a phone lower than the reference frame', () => {
  const reference = mapCamera(config, frame(REFERENCE.width, REFERENCE.height), null);

  it('on the reference frame and on a taller one nothing changes: the middle row, the opening view of 23.41 degrees', () => {
    expect(reference.axisY).toBe(REFERENCE.height / 2);
    expect(mapRestView(config, frame(REFERENCE.width, REFERENCE.height)).widthDeg).toBe(REST_VIEW_WIDTH_DEG.iphone);
    expect(mapCamera(config, frame(393, 900), null).axisY).toBe(450);
    expect(mapRestView(config, frame(393, 900)).widthDeg).toBe(REST_VIEW_WIDTH_DEG.iphone);
  });

  for (const [width, height] of SHORT) {
    const at = `${width} x ${height}`;
    // RESTATED Dec 12, 2026 (the stage's whole land on a short phone, `wholeLand`; tests/stage-map-short-whole.test.ts): it was
    // "the land is smaller by the share of its room that is left", the view 23.41 over that share and the axis row the far
    // edge's row plus the reference's distance times the share. Under a share of `SHORT_PHONE_WHOLE.fromShare` the land is
    // smaller still, so that it stands whole between the frame's sides, and the room it leaves is shared above and under it;
    // at and over that share the keeper's numbers stand to the bit (the two frames added: 393 x 760, 360 x 780).
    it(`${at}: the land is no larger than the share of its room that is left, and its far edge is no higher than its reference row`, () => {
      const share = shareAt(height);
      expect(share).toBeGreaterThan(SHORT_PHONE_LAND.leastShare);
      expect(share).toBeLessThan(1);
      const here = mapCamera(config, frame(width, height), null);
      // The lens is the reference's (the iPhone's s is held at 1 under 393 px); the camera stands farther along its line of sight.
      expect(here.focalPx).toBeCloseTo(reference.focalPx, 9);
      expect(far(here, reference)).toBeGreaterThan(1);
      const seen = REST_VIEW_WIDTH_DEG.iphone / mapRestView(config, frame(width, height)).widthDeg;
      if (share < SHORT_PHONE_WHOLE.fromShare) expect(seen).toBeLessThan(share);
      else expect(seen).toBeCloseTo(share, 9);
      // The axis row: the far edge's row, under it the reference's distance from that row to its middle times the land's share,
      // and half of the room the smaller land leaves.
      expect(here.axisY).toBeCloseTo(SHORT_PHONE_LAND.topPx + (REFERENCE.height / 2 - SHORT_PHONE_LAND.topPx) * seen + ((share - seen) * ROOM) / 2, 9);
    });
    it(`${at}: Denver's dot stands in the room between the legend and the layer row`, () => {
      const denver = mapCityPoints({ config, format: frame(width, height), address: { view: null }, values: null }).find((point) => point.id === 'denver-co');
      expect(denver).toBeDefined();
      expect(denver!.y).toBeGreaterThan(SHORT_PHONE_LAND.topPx);
      expect(denver!.y).toBeLessThan(height - (REFERENCE.height - SHORT_PHONE_LAND.footPx));
      expect(denver!.x).toBeGreaterThan(0);
      expect(denver!.x).toBeLessThan(width);
    });
    it(`${at}: a view of so many degrees is the same stand of the camera as on the reference frame`, () => {
      const view = '39.74,-104.99,20';
      const here = mapCamera(config, frame(REFERENCE.width, height), view), there = mapCamera(config, frame(REFERENCE.width, REFERENCE.height), view);
      for (const i of [0, 1, 2]) expect(here.position[i]).toBeCloseTo(there.position[i]!, 9);
    });
  }

  it('the land is never smaller than the least share', () => {
    const here = mapRestView(config, frame(393, 300));
    expect(here.widthDeg).toBeCloseTo(REST_VIEW_WIDTH_DEG.iphone / SHORT_PHONE_LAND.leastShare, 9);
  });

  it('the title follows the view: the lower 48 where the opening view is that wide, the region where it is not', () => {
    const state = { raw: 'CO' } as never;
    const title = (width: number, height: number) => mapTitle(titleView(null, true, frameLayout(width, height)), true, state);
    expect(title(393, 852)).toBe(copy.mapTitle.region.mountainWest);
    expect(REST_VIEW_WIDTH_DEG.iphone / shareAt(745)).toBeLessThan(VIEW_WIDE);
    expect(title(393, 745)).toBe(title(393, 852));
    expect(REST_VIEW_WIDTH_DEG.iphone / shareAt(660)).toBeGreaterThan(VIEW_WIDE);
    expect(title(393, 660)).toBe(copy.mapTitle.wide);
    expect(title(360, 640)).toBe(copy.mapTitle.wide);
    // A written view is the visitor's own and is read as it was.
    expect(titleView('39.74,-104.99,20', true, frameLayout(393, 660))).toBe('39.74,-104.99,20');
    expect(titleView(null, false, frameLayout(1408, 792))).toBeNull();
  });
});
