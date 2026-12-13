// The Map on a short phone shows the whole land (the stage's line, Dec 12, 2026; the lead's yes of 5:27 PM MT as a first form).
//
// MEASURED on main 08267f0e, the opening view: at 393 x 660 (what a phone's browser shows with its bars), 375 x 667 and 360 x 640 the
// west coast stood 64 to 77 px inside the frame with open water left of it, and Maine, New York and Miami 49 to 121 px outside its
// right side, under a title that said United States. `shortPhone` (the keeper's) made the land smaller about Denver alone.
//
// What is held here (`wholeLand`, src/scenes/map/chips.ts): at and under `atShare` the land's rim stands whole between the two
// margins and as far from the left side as from the right; between `fromShare` and `atShare` the view turns from Denver's region to
// the whole land with no step; the reference frame, a taller one, a frame over `fromShare` and the two other layouts keep their
// camera to the bit; a view named by its degrees is the same stand of the camera on every frame; and the opening view's seat for a
// place that is not Denver goes part of the way only where the land is whole, as on Desktop and iPad.
import { describe, expect, it } from 'vitest';
import { mapCamera, mapCityPoints, mapPointOf, mapRestView, mapViewAsked } from '../src/scenes/map/chips';
import { LAND_RIM_DEG, REST_VIEW_WIDTH_DEG, SEAT_NARROW, SEAT_WIDE_SHARE, SHORT_PHONE_LAND, SHORT_PHONE_WHOLE, SLAB_BOX_DEG } from '../src/scenes/map/settings';
import { copy } from '../src/ui/copy';
import { frameLayout } from '../src/ui/layout/layout';
import { titleView } from '../src/ui/screens/map';
import { mapTitle } from '../src/ui/screens/group3/map';
import { config } from './camera-shared';

const REFERENCE = config.sizes.iphone;
const frame = (width: number, height: number) => ({ layout: 'iphone' as const, width, height });
const ROOM = SHORT_PHONE_LAND.footPx - SHORT_PHONE_LAND.topPx;
/** The short phone's share of its room (the keeper's rule), the frame no wider than the reference (s is 1). */
const shareAt = (height: number) => Math.max((ROOM + height - REFERENCE.height) / ROOM, SHORT_PHONE_LAND.leastShare);
const rim = (width: number, height: number, view: string | null = null) => LAND_RIM_DEG.map((point) => mapPointOf({ config, format: frame(width, height), address: { view } }, point.lat, point.lon)!);
const sides = (points: readonly { x: number; y: number }[]) => ({ left: Math.min(...points.map((p) => p.x)), right: Math.max(...points.map((p) => p.x)), top: Math.min(...points.map((p) => p.y)), foot: Math.max(...points.map((p) => p.y)) });
/** Phones whose share is at or under `atShare`: a browser with its bars on the reference phone and on a 390 px one, an iPhone SE, an Android of 360 by 640. */
const WHOLE: readonly (readonly [number, number])[] = [[393, 660], [390, 664], [375, 667], [360, 640]];
const MIAMI = { lat: 25.76, lon: -80.19 };

describe('the Map on a short phone: the whole land, centred', () => {
  it('the settings: the turn begins under the share that brings the west coast inside and ends over the share of a browser with its bars', () => {
    expect(SHORT_PHONE_WHOLE).toEqual({ fromShare: 0.75, atShare: 0.53, marginPx: 12, leastShare: 0.3, turns: 6 });
    expect(SHORT_PHONE_WHOLE.fromShare).toBeGreaterThan(SHORT_PHONE_WHOLE.atShare);
    expect(SHORT_PHONE_WHOLE.leastShare).toBeLessThan(SHORT_PHONE_LAND.leastShare);
    for (const [, height] of WHOLE) expect(shareAt(height)).toBeLessThanOrEqual(SHORT_PHONE_WHOLE.atShare);
  });

  for (const [width, height] of WHOLE) {
    const at = `${width} x ${height}`;
    it(`${at}: the land's rim stands between the two margins, as far from the left side as from the right`, () => {
      const seen = sides(rim(width, height));
      expect(seen.left).toBeCloseTo(SHORT_PHONE_WHOLE.marginPx, 1);
      expect(seen.right).toBeCloseTo(width - SHORT_PHONE_WHOLE.marginPx, 1);
      // Every city of the page is inside the frame's sides.
      for (const point of mapCityPoints({ config, format: frame(width, height), address: { view: null }, values: null })) {
        expect(point.x, point.id).toBeGreaterThan(SHORT_PHONE_WHOLE.marginPx);
        expect(point.x, point.id).toBeLessThan(width - SHORT_PHONE_WHOLE.marginPx);
      }
    });
    it(`${at}: the land stands in the room between the legend and the layer row, its far edge no higher than its reference row`, () => {
      const seen = sides(rim(width, height));
      expect(seen.top).toBeGreaterThan(SHORT_PHONE_LAND.topPx);
      expect(seen.foot).toBeLessThan(height - (REFERENCE.height - SHORT_PHONE_LAND.footPx));
      // The room the smaller land leaves is shared: the axis row stands lower than the keeper's row for the same share by half of it.
      const here = mapCamera(config, frame(width, height), null);
      const share = REST_VIEW_WIDTH_DEG.iphone / mapRestView(config, frame(width, height)).widthDeg;
      expect(share).toBeLessThan(shareAt(height));
      expect(share).toBeGreaterThanOrEqual(SHORT_PHONE_WHOLE.leastShare);
      expect(here.axisY).toBeCloseTo(SHORT_PHONE_LAND.topPx + (REFERENCE.height / 2 - SHORT_PHONE_LAND.topPx) * share + ((shareAt(height) - share) * ROOM) / 2, 9);
    });
    it(`${at}: the camera stands east of Denver's spot, its lens and its column unchanged, and the opening view is as wide as the land`, () => {
      const here = mapCamera(config, frame(width, height), null), reference = mapCamera(config, frame(REFERENCE.width, REFERENCE.height), null);
      expect(here.position[0]).toBeGreaterThan(0);
      expect(reference.position[0]).toBe(0);
      expect(here.focalPx).toBe(reference.focalPx);
      expect(here.axisX - width / 2).toBeCloseTo(reference.axisX - REFERENCE.width / 2, 9);
      const view = mapRestView(config, frame(width, height));
      expect(view.widthDeg).toBeGreaterThan(SLAB_BOX_DEG.east - SLAB_BOX_DEG.west - 1);
      expect(view.lonDeg).toBeGreaterThan(-100);
      expect(view.lonDeg).toBeLessThan(-93);
    });
    it(`${at}: the opening view, written as an address writes a view, is the same camera`, () => {
      const view = mapRestView(config, frame(width, height));
      const named = mapCamera(config, frame(width, height), `${view.latDeg},${view.lonDeg},${view.widthDeg}`), rest = mapCamera(config, frame(width, height), null);
      for (const i of [0, 1, 2]) expect(named.position[i]).toBeCloseTo(rest.position[i]!, 9);
    });
    it(`${at}: a place that is not Denver moves the seat part of the way only, and the land stays on the frame`, () => {
      const open = mapRestView(config, frame(width, height));
      const asked = mapViewAsked({ view: null, place: 'miami-fl' }, new Map([['place.lat', { raw: MIAMI.lat }], ['place.lon', { raw: MIAMI.lon }]]) as never, frame(width, height), config);
      expect(asked).not.toBeNull();
      const [lat, lon, span] = asked!.split(',').map(Number);
      expect(lat).toBeCloseTo(open.latDeg + (MIAMI.lat - 39.74) * SEAT_WIDE_SHARE, 1);
      expect(lon).toBeCloseTo(open.lonDeg + (MIAMI.lon + 104.99) * SEAT_WIDE_SHARE, 1);
      expect(span).toBeCloseTo(open.widthDeg, 1);
      const miami = mapPointOf({ config, format: frame(width, height), address: { view: asked } }, MIAMI.lat, MIAMI.lon)!;
      expect(miami.x).toBeGreaterThan(0);
      expect(miami.x).toBeLessThan(width);
    });
  }

  it('320 px wide: the land is whole there too, under the keeper\'s least share and over the whole land\'s own', () => {
    for (const height of [640, 568]) {
      const seen = sides(rim(320, height));
      expect(seen.left).toBeCloseTo(SHORT_PHONE_WHOLE.marginPx, 1);
      expect(seen.right).toBeCloseTo(320 - SHORT_PHONE_WHOLE.marginPx, 1);
      const share = REST_VIEW_WIDTH_DEG.iphone / mapRestView(config, frame(320, height)).widthDeg;
      expect(share).toBeLessThan(SHORT_PHONE_LAND.leastShare);
      expect(share).toBeGreaterThan(SHORT_PHONE_WHOLE.leastShare);
    }
  });

  it('the reference frame, a taller one and a frame over the first share keep the keeper\'s camera to the bit: 0 metres east, his row, his width', () => {
    for (const [width, height] of [[393, 852], [393, 900], [430, 932], [393, 760], [360, 780]] as const) {
      const share = height < REFERENCE.height ? shareAt(height) : 1;
      expect(share, `${width} x ${height}`).toBeGreaterThanOrEqual(SHORT_PHONE_WHOLE.fromShare);
      const here = mapCamera(config, frame(width, height), null);
      expect(here.position[0], `${width} x ${height}`).toBe(0);
      if (share < 1) expect(here.axisY).toBe(SHORT_PHONE_LAND.topPx + (REFERENCE.height / 2 - SHORT_PHONE_LAND.topPx) * share);
      else expect(here.axisY).toBe(height / 2);
      expect(mapRestView(config, frame(width, height)).widthDeg).toBe(REST_VIEW_WIDTH_DEG.iphone / share);
    }
    // The reference frame's own numbers, as the pictures hold them.
    const reference = mapRestView(config, frame(393, 852));
    expect([reference.latDeg.toFixed(2), reference.lonDeg.toFixed(2), reference.widthDeg]).toEqual(['40.68', '-105.56', 23.41]);
  });

  it('Desktop and iPad: the camera stands over Denver\'s row as it did', () => {
    for (const layout of ['desktop', 'ipad'] as const) {
      const size = config.sizes[layout];
      for (const height of [size.height, size.height * 0.7]) expect(mapCamera(config, { layout, width: size.width, height }, null).position[0]).toBe(0);
    }
  });

  it('between the two shares the view turns with no step: a px of height moves a coast by less than 6 px and the view by less than a degree', () => {
    let before = sides(rim(393, 770)), wide = mapRestView(config, frame(393, 770)).widthDeg, east = mapCamera(config, frame(393, 770), null).position[0];
    for (let height = 769; height >= 640; height -= 1) {
      const now = sides(rim(393, height)), view = mapRestView(config, frame(393, height)).widthDeg, at = mapCamera(config, frame(393, height), null).position[0];
      expect(Math.abs(now.left - before.left), `${height}`).toBeLessThan(6);
      expect(Math.abs(now.right - before.right), `${height}`).toBeLessThan(6);
      expect(view - wide, `${height}`).toBeGreaterThanOrEqual(0);
      expect(view - wide, `${height}`).toBeLessThan(1);
      expect(at, `${height}`).toBeGreaterThanOrEqual(east);
      [before, wide, east] = [now, view, at];
    }
  });

  it('a view of so many degrees is the same stand of the camera on a short phone as on the reference frame', () => {
    const view = '39.74,-104.99,20';
    for (const [, height] of WHOLE) {
      const here = mapCamera(config, frame(REFERENCE.width, height), view), there = mapCamera(config, frame(REFERENCE.width, REFERENCE.height), view);
      for (const i of [0, 1, 2]) expect(here.position[i]).toBeCloseTo(there.position[i]!, 9);
    }
  });

  it('part of the way (393 x 700): the seat of a place that is not Denver lies between the narrow view\'s seat and the whole land\'s', () => {
    const asked = mapViewAsked({ view: null, place: 'miami-fl' }, new Map([['place.lat', { raw: MIAMI.lat }], ['place.lon', { raw: MIAMI.lon }]]) as never, frame(393, 700), config)!;
    const [lat, lon] = asked.split(',').map(Number);
    const open = mapRestView(config, frame(393, 700));
    const narrow = MIAMI.lat + (SLAB_BOX_DEG.north - MIAMI.lat) * SEAT_NARROW.northShare;
    expect(lat).toBeGreaterThan(Math.min(narrow, open.latDeg + (MIAMI.lat - 39.74) * SEAT_WIDE_SHARE));
    expect(lat).toBeLessThan(Math.max(narrow, open.latDeg + (MIAMI.lat - 39.74) * SEAT_WIDE_SHARE));
    expect(lon).toBeGreaterThan(open.lonDeg);
    expect(lon).toBeLessThan(MIAMI.lon);
  });

  it('the title says the lower 48 where the land stands whole', () => {
    const state = { raw: 'CO' } as never;
    const title = (width: number, height: number) => mapTitle(titleView(null, true, frameLayout(width, height)), true, state);
    for (const [width, height] of WHOLE) expect(title(width, height)).toBe(copy.mapTitle.wide);
    expect(title(393, 852)).toBe(copy.mapTitle.region.mountainWest);
  });
});
