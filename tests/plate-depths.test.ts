// The plates' places, handed on (the lead's rulings D88 and D94): `plateDepths` reads the staged frame alone and says, for each plate,
// its middle on the water, its radius, its draught, its top face's height and how far it lies from the camera along the view.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { CameraConfig } from '../src/scenes/camera';
import { PLATE_DRAUGHT_SHARE, PLATE_THICK_SHARES } from '../src/scenes/now/settings';
import { DOME_PLATE_DRAUGHT_SHARE, PLATE_THICK_M } from '../src/scenes/places/settings';
import { PLATE_PART_DRAUGHT_SHARE, plateDepths } from '../src/scenes/plates';
import { plateAt } from '../src/world/family';
import { plateTop } from '../src/world/family/geometry';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = config.camera as unknown as CameraConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const RAD = Math.PI / 180;
/** CSS px: the rows of the plates' top faces as `kit/spec/MOTION.md` 2.5 reads them on the three Now pictures, and how near the handed top face is seen to them. */
const PLATE_ROWS_SEEN: Readonly<Record<Layout, number>> = { desktop: 643, ipad: 715, iphone: 698 };
const PLATE_ROW_PX = 1;
/** How many plates each screen stages. */
const NOW_PLATES = 7;
const PLACES_PLATES: Readonly<Record<Layout, number>> = { desktop: 5, ipad: 5, iphone: 2 };
/** A view tilted down, to try the depth along a view that is not level. */
const TRIAL_PITCH_DEG = 30;

function frameOf(route: string, layout: Layout, motionBars = 0): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(route, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

describe('the plates handed on from the staged frame', () => {
  it.each(LAYOUTS)('Now on %s: seven plates, each at the place, size and depth the staging gave it', (layout) => {
    const frame = frameOf('/now', layout);
    const handed = plateDepths(frame);
    expect(handed).not.toBeNull();
    if (!handed) return;
    expect(handed.plates.map((plate) => plate.id)).toEqual(Array.from({ length: NOW_PLATES }, (_, index) => `now.plate.${index}`));
    const plates = camera.plates[layout];
    // The camera's height over the resting water is the rest value's (`at rest [0, heightM, distanceM]`).
    const heightM = frame.camera.position[1];
    const nearer = heightM / (heightM + PLATE_THICK_SHARES[layout] * (1 - PLATE_DRAUGHT_SHARE) * plates.widthM);
    for (const plate of handed.plates) {
      expect(plate.depthM).toBeCloseTo(plates.distanceM * nearer, 9);
      expect(plate.radiusM).toBeCloseTo((plates.widthM * nearer) / 2, 9);
      expect(plate.thickM).toBeCloseTo(plate.radiusM * 2 * PLATE_THICK_SHARES[layout], 9);
      expect(plate.draughtM).toBeCloseTo(plate.thickM * PLATE_DRAUGHT_SHARE, 9);
      expect(plate.topM).toBeCloseTo(plate.thickM - plate.draughtM, 9);
      expect(plate.nearM).toBeCloseTo(plate.depthM - plate.radiusM, 9);
      expect(plate.farM).toBeCloseTo(plate.depthM + plate.radiusM, 9);
      // The top face is seen on the picture's row (MOTION 2.5).
      const row = (frame.camera.horizonY ?? 0) + (frame.camera.focalPx * (frame.camera.position[1] - plate.topM)) / plate.depthM;
      expect(Math.abs(row - PLATE_ROWS_SEEN[layout])).toBeLessThan(PLATE_ROW_PX);
    }
    expect(handed.nearM).toBeCloseTo(handed.plates[0].nearM, 9);
    expect(handed.farM).toBeCloseTo(handed.plates[0].farM, 9);
    // The sculpture stands on the axis at the stage's origin: the camera's whole distance away, behind every plate.
    expect(handed.sculptureM).toBeCloseTo(frame.camera.position[2], 9);
    expect(handed.sculptureM ?? 0).toBeGreaterThan(handed.farM);
  });

  it.each(LAYOUTS)('Now on %s: the built plate of the family rests where the handed place says', (layout) => {
    for (const motionBars of [0, 3.25]) {
      const frame = frameOf('/now', layout, motionBars);
      const handed = plateDepths(frame);
      for (const place of handed?.plates ?? []) {
        const object = frame.objects.find((one) => one.id === place.id);
        expect(object).toBeDefined();
        if (!object) continue;
        const built = plateAt(object, frame, NOW_PLATES);
        expect(place.x).toBe(built.x);
        expect(place.z).toBe(built.z);
        expect(place.radiusM).toBeCloseTo(built.widthM / 2, 12);
        expect(place.thickM).toBeCloseTo(built.thickM, 12);
        // The family's resting middle is the box's middle less the draught; its top face is half the thickness over that.
        const restMiddle = built.restTopY - plateTop(built.widthM, built.thickM).dish;
        expect(place.topM).toBeCloseTo(restMiddle + built.thickM / 2, 12);
      }
    }
  });

  it.each(LAYOUTS)('Places on %s: the dome plates, foot on the water, and no sculpture', (layout) => {
    const frame = frameOf('/places', layout);
    const handed = plateDepths(frame);
    expect(handed?.plates.length).toBe(PLACES_PLATES[layout]);
    expect(handed?.sculptureM).toBeNull();
    for (const plate of handed?.plates ?? []) {
      expect(plate.part).toBe('dome-plates');
      expect(plate.radiusM).toBeCloseTo(camera.heroes.domes.plateWidthM / 2, 9);
      expect(plate.draughtM).toBe(PLATE_THICK_M * DOME_PLATE_DRAUGHT_SHARE);
      expect(plate.topM).toBeCloseTo(PLATE_THICK_M, 9);
      expect(plate.depthM).toBeCloseTo(frame.camera.position[2] - plate.z, 9);
    }
  });

  it.each(LAYOUTS)('the Map on %s has no plate: nothing is handed', (layout) => {
    expect(plateDepths(frameOf('/map', layout))).toBeNull();
  });

  it('is pure: the same frame gives the same answer and is left as it was', () => {
    const frame = frameOf('/now', 'ipad', 1.5);
    const before = JSON.stringify(frame);
    const one = plateDepths(frame);
    const two = plateDepths(frame);
    expect(two).toEqual(one);
    expect(JSON.stringify(frame)).toBe(before);
  });

  it('measures along the view: a camera tilted down reads the depth the projection divides by', () => {
    const level = frameOf('/now', 'desktop');
    const tilted: WorldFrame = { ...level, camera: { ...level.camera, pitchDeg: TRIAL_PITCH_DEG } };
    const handed = plateDepths(tilted);
    const sin = Math.sin(TRIAL_PITCH_DEG * RAD);
    const cos = Math.cos(TRIAL_PITCH_DEG * RAD);
    for (const plate of handed?.plates ?? []) {
      const dy = 0 - tilted.camera.position[1];
      const dz = plate.z - tilted.camera.position[2];
      expect(plate.depthM).toBeCloseTo(-(dy * sin + dz * cos), 9);
      expect(plate.farM - plate.nearM).toBeCloseTo(2 * plate.radiusM * cos, 9);
    }
  });

  it('every part it calls a plate is in the register', () => {
    const parts = readJson<{ parts: { name: string }[] }>('parts/PARTS.json').parts.map((part) => part.name);
    for (const part of Object.keys(PLATE_PART_DRAUGHT_SHARE)) expect(parts).toContain(part);
  });
});

describe('the plates\' shear handed on (D111)', () => {
  it('a plate of Now carries the shear its staged object carries, and a plate that is not sheared carries 0', async () => {
    const { PLATE_SHEAR_SHARE } = await import('../src/scenes/now/settings');
    const sheared = [{ id: 'now.plate.0', part: 'platforms', unit: 'now', at: { position: [-0.3, 0.005, 0.7], rotationDeg: [0, 0, 0], scale: [1, 1, 1] }, box: [0.086, 0.01, 0.086], values: { index: 0, shear: -0.42 * PLATE_SHEAR_SHARE } }, { id: 'places.dome.0.plate', part: 'dome-plates', unit: 'places', at: { position: [0.1, 0.005, 0.2], rotationDeg: [0, 0, 0], scale: [1, 1, 1] }, box: [0.2, 0.01, 0.2], values: {} }];
    const frame = { camera: { position: [0, 0.098, 1.41], pitchDeg: 0, yawDeg: 0 }, objects: sheared } as never;
    const { plateDepths } = await import('../src/scenes/plates');
    const read = plateDepths(frame);
    expect(read!.plates.map((plate) => plate.shear)).toEqual([-0.42 * PLATE_SHEAR_SHARE, 0]);
  });
});
