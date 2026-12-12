// The Glance layout (kit/spec/SCREENS.md line 58: "smaller than any phone: the showcase, the temperature and the condition,
// nothing else, no controls"). Before this file a Glance frame was staged as the nearest reference frame's whole picture at
// a quarter of its size: at 300 x 300 the showcase stood 60 px wide against the temperature, and on every route but Now the
// route's own world stood behind Now's two lines. Held here: the showcase stands in the room the two lines leave, clear of
// them and inside the frame, larger than the fitted framing has it; a Glance frame is staged as Now on every route; the
// room the stage reckons with is the room the page's type leaves; every other frame is as it was.
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldFrame } from '../src/core/frame';
import { screenValues, setValues } from '../src/data/load';
import { stageFrame, stagingOf } from '../src/scenes';
import { cameraConfig, fitFraming, glanceFraming } from '../src/scenes/camera';
import { FIRST_PLACE_AT, GLANCE_ROOM } from '../src/scenes/settings';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

/** Glance frames: a square, a wide low one, a narrow tall one, a small upright one. */
const SIZES: readonly (readonly [number, number])[] = [[300, 300], [500, 300], [300, 600], [250, 400], [319, 639], [559, 319]];
const never = () => undefined;

const staged = (size: readonly [number, number], route: string, glance = true, values: Values | null = null): WorldFrame => {
  const layout = stagingOf('glance', size[0], size[1], config);
  return stageFrame({
    address: parseAddress(`${route}?data=showcase`, config),
    format: { layout, width: size[0], height: size[1], pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, ...(glance ? { glance: true } : {}) },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: values as never,
    config,
  });
};

/** The showcase's box and the horizon's row as the staged camera lays them, px of the frame. */
const seenOn = (frame: WorldFrame) => {
  const layout = frame.format.layout;
  const rest = cameraConfig(config).now[layout];
  const scale = frame.camera.focalPx / cameraConfig(config).focalPx[layout];
  const horizon = frame.camera.horizonY ?? Number.NaN;
  const shiftX = frame.camera.axisX - rest.axisX * scale, shiftY = horizon - rest.horizonY * scale;
  return { scale, x0: rest.box.x0 * scale + shiftX, x1: rest.box.x1 * scale + shiftX, y0: rest.box.y0 * scale + shiftY, y1: rest.box.y1 * scale + shiftY, horizon };
};

describe('Glance: the showcase stands in the room the two lines leave', () => {
  for (const size of SIZES) {
    it(`${size[0]} x ${size[1]}: clear of the type's room, inside the frame, the horizon in sight, larger than fitted`, () => {
      const frame = staged(size, '/now');
      const seen = seenOn(frame);
      const fit = fitFraming(config, { layout: frame.format.layout, width: size[0], height: size[1] });
      expect(seen.x0).toBeGreaterThanOrEqual(GLANCE_ROOM.marginPx);
      expect(seen.x1).toBeLessThanOrEqual(size[0] - GLANCE_ROOM.marginPx);
      expect(seen.y0).toBeGreaterThanOrEqual(GLANCE_ROOM.marginPx);
      expect(seen.horizon).toBeLessThanOrEqual(size[1] - GLANCE_ROOM.marginPx);
      expect(seen.horizon).toBeGreaterThanOrEqual(seen.y1 - 1e-9);
      // Under the two lines, or right of them.
      expect(seen.y0 >= GLANCE_ROOM.typeFootPx || seen.x0 >= GLANCE_ROOM.typeWidePx).toBe(true);
      expect(seen.scale).toBeLessThanOrEqual(GLANCE_ROOM.most);
      if (frame.format.layout !== 'iphone') expect(seen.scale).toBeGreaterThan(fit.scale);
      // The box is seen at least a fifth of the frame's lesser side wide.
      expect(seen.x1 - seen.x0).toBeGreaterThan(Math.min(size[0], size[1]) / 5);
    });
  }

  it('a frame with no room keeps the fitted framing; a frame that is not Glance has none of this', () => {
    const rest = cameraConfig(config).now.ipad;
    expect(glanceFraming({ layout: 'ipad', width: 150, height: 150, glance: true }, rest.box, rest.horizonY)).toBeNull();
    expect(glanceFraming({ layout: 'ipad', width: 300, height: 300 }, rest.box, rest.horizonY)).toBeNull();
    expect(glanceFraming({ layout: 'ipad', width: 300, height: 300, glance: false }, rest.box, rest.horizonY)).toBeNull();
    expect(glanceFraming({ layout: 'ipad', width: 300, height: 300, glance: true }, undefined, rest.horizonY)).toBeNull();
  });
});

describe('Glance: Now is staged on every route', () => {
  const ROUTES = ['/tonight', '/week', '/wind', '/moon', '/map', '/storm', '/warning', '/search', '/places', '/sources'];
  for (const route of ROUTES) {
    it(`${route}: the same camera, unit and objects as Now's`, () => {
      const now = staged([300, 300], '/now'), there = staged([300, 300], route);
      expect(there.unit).toBe(now.unit);
      expect(there.camera).toEqual(now.camera);
      expect(there.objects).toEqual(now.objects);
    });
  }
  it('off Glance a route keeps its own world', () => {
    const now = staged([300, 300], '/now', false), map = staged([300, 300], '/map', false);
    expect(map.unit).not.toBe(now.unit);
    expect(map.camera).not.toEqual(now.camera);
  });
});

describe('Glance: the room the stage reckons with is the room the page leaves', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  for (const size of SIZES) {
    it(`${size[0]} x ${size[1]}: Now's two lines end over the room's top and left of its side`, () => {
      const frame = frameLayout(size[0], size[1]);
      expect(frame.layout).toBe('glance');
      const props = { frame, address: { ...parseAddress('#/', config), mode: 'live' }, nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' }, values: showcase, state: { name: null, words: [], slot: null, note: null, bare: false }, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false } as unknown as ScreenProps;
      const parts: ScreenPart[] = (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props);
      expect(parts.length).toBeGreaterThan(0);
      for (const part of parts) {
        const at = part.at as { x: number; y: number; space?: string };
        expect(at.space).toBe('frame');
        const block = part.block;
        if (!block) continue;
        expect(at.y + (block.y ?? 0) + (block.height ?? 0), part.name).toBeLessThanOrEqual(GLANCE_ROOM.typeFootPx);
        expect(at.x + (block.x ?? 0) + (block.width ?? 0), part.name).toBeLessThanOrEqual(GLANCE_ROOM.typeWidePx);
      }
    });
  }
});
