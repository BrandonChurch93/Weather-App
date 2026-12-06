// Hover, pressed and scroll as the runtime holds them (kit/spec/MOTION.md, 9.6, 9.7): the app's own
// state on a staged object and on the frame behind the panels.

import { describe, expect, it } from 'vitest';
import * as motion from '../src/motion';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const stagedAt = (path: string, values: Parameters<typeof stageFrame>[0]['values'] = null) => {
  const size = config.sizes.desktop;
  return stageFrame({
    address: parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config), format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0, worldMs: 0, place: { id: parseAddress('/now?mode=capture', config).place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 }, values, config,
  });
};

const BEAT = motion.barsOfBeats(1);
const FRAME = BEAT / 30;
const plate = { id: 'now.plate.3', part: 'plate', at: { position: [0.2, 0.5, -1] as const, rotation: [0, 0, 0] as const, scale: [1, 1, 1] as const }, box: [0.086, 0.01032, 0.086] as const, values: { phase: 0.4 } };
const icon = { ...plate, id: 'now.plate.3.icon', box: [0.0585, 0.0585, 0.0585] as const };
const hero = { ...plate, id: 'now.sculpture', box: [0.6, 0.37, 0.3] as const };

describe('hover and pressed on a staged object (9.6)', () => {
  it('hover: half a beat later a plate has risen 3% of its own height as a rigid whole and its rim is 15% brighter; nothing else of it changes', () => {
    const hovered = motion.touchHover(null, plate.id, 2);
    expect(motion.touchedAt(hovered, 2)).toBeNull();
    const there = motion.touchedAt(hovered, 2 + BEAT / 2)!;
    expect(there.rise).toBeCloseTo(0.03, 9);
    expect(there.rimBrightness).toBeCloseTo(1.15, 9);
    const drawn = motion.objectTouched(plate, there);
    expect(drawn.at.position[1] - plate.at.position[1]).toBeCloseTo(0.03 * plate.box[1], 12);
    expect([drawn.at.position[0], drawn.at.position[2]]).toEqual([plate.at.position[0], plate.at.position[2]]);
    expect(drawn.box).toBe(plate.box);
    expect(drawn.values).toBe(plate.values);
    expect((drawn as typeof drawn & { touch: motion.ObjectTouch }).touch.rimBrightness).toBeCloseTo(1.15, 9);
    // It only rises on the way: never past 3%, never back.
    let last = 0;
    for (let b = 2; b <= 2 + BEAT; b += FRAME) {
      const rise = motion.touchedAt(hovered, b)?.rise ?? 0;
      expect(rise).toBeGreaterThanOrEqual(last - 1e-12);
      expect(rise).toBeLessThanOrEqual(0.03 + 1e-12);
      last = rise;
    }
  });

  it('a small icon and the large sculpture brighten and do not rise', () => {
    for (const one of [icon, hero]) {
      const there = motion.touchedAt(motion.touchHover(null, one.id, 0), BEAT)!;
      expect(there.rise).toBe(0);
      expect(there.rimBrightness).toBeCloseTo(1.15, 9);
      expect(motion.objectTouched(one, there).at.position).toEqual(one.at.position);
    }
    expect([plate.id, 'now.ring.hour.5', icon.id, hero.id].map(motion.touchScaleOf)).toEqual(['medium', 'medium', 'small', 'large']);
  });

  it('pressed: on the very frame the plate has sunk 2% and the ring of light starts from the point touched, over 1 beat', () => {
    const pressed = motion.touchPress(null, plate.id, [640, 500], 3);
    const first = motion.touchedAt(pressed, 3)!;
    expect(first.rise).toBeCloseTo(-0.02, 9);
    expect(first.ringOfLight).toBe(0);
    expect(first.atPx).toEqual([640, 500]);
    expect(motion.touchedAt(pressed, 3 + BEAT / 2)!.ringOfLight).toBeCloseTo(0.5, 9);
    expect(motion.touchedAt(pressed, 3 + BEAT)!.ringOfLight).toBeNull();
    expect(motion.touchedAt(pressed, 3 + BEAT)!.rise).toBeCloseTo(-0.02, 9);
    // A press that has not come yet (a bar named ahead) changes nothing.
    expect(motion.touchedAt(pressed, 2.9)).toBeNull();
  });

  it('a finger lifted: from where it stood back to rest in 1 beat, with no step on the frame it lifts', () => {
    const pressed = motion.touchPress(null, plate.id, [10, 10], 1);
    const lifted = motion.touchRelease(pressed, 1.5);
    expect(motion.touchedAt(lifted, 1.5)!.rise).toBeCloseTo(motion.touchedAt(pressed, 1.5)!.rise, 9);
    expect(motion.touchedAt(lifted, 1.5 + BEAT)).toBeNull();
    expect(motion.touchedAt(lifted, 1.5 + BEAT * 3)).toBeNull();
  });

  it('a pointer: the press lifted over the thing goes back to its hover; the pointer gone, to rest from where it stood', () => {
    const hovered = motion.touchHover(null, plate.id, 0);
    const pressed = motion.touchPress(hovered, plate.id, [10, 10], 1);
    expect(motion.touchedAt(pressed, 1)!.rise).toBeCloseTo(0.03 - 0.02, 9);
    const lifted = motion.touchRelease(pressed, 1.25);
    expect(motion.touchedAt(lifted, 1.25)!.rise).toBeCloseTo(0.03, 9);
    expect(motion.touchHover(lifted, plate.id, 1.3)).toBe(lifted);
    const left = motion.touchLeave(lifted, 1.5);
    expect(motion.touchedAt(left, 1.5)!.rise).toBeCloseTo(0.03, 9);
    expect(motion.touchedAt(left, 1.5 + BEAT)).toBeNull();
  });

  it('a mouse pressed with no hover told, lifted while still over the thing: it goes to its hover within the frame, not to rest', () => {
    const pressed = motion.touchPress(null, plate.id, [10, 10], 1);
    // Held for a beat, longer than a hover takes: on the frame it lifts it stands at the full hover, and stays there.
    const lifted = motion.touchRelease(pressed, 1 + BEAT, true);
    expect(lifted.input.pressedSinceBars).toBeNull();
    expect(lifted.input.hoverSinceBars).toBe(1);
    expect(motion.touchedAt(lifted, 1 + BEAT)!.rise).toBeCloseTo(0.03, 9);
    expect(motion.touchedAt(lifted, 1 + BEAT * 4)!.rise).toBeCloseTo(0.03, 9);
    // The pointer then leaves: back to rest in 1 beat from there.
    const left = motion.touchLeave(lifted, 2);
    expect(motion.touchedAt(left, 2 + BEAT)).toBeNull();
    // Not said to be over it (a finger): to rest, as before.
    expect(motion.touchedAt(motion.touchRelease(pressed, 1 + BEAT), 1 + BEAT * 2)).toBeNull();
    // A thing not pressed is not touched by a lift.
    const hovered = motion.touchHover(null, plate.id, 0);
    expect(motion.touchRelease(hovered, 1, true)).toBe(hovered);
  });
});

describe('scroll on the frame (9.7)', () => {
  const camera = { horizonY: 418, focalPx: 900 };
  it('under the finger the panels follow one for one and the frame behind shifts by 30%, the camera level; reduced: the frame does not move', () => {
    const under: motion.Scroll = { under: -200, minPx: -600, maxPx: 0 };
    expect(motion.scrollAt(under, 4)).toEqual({ panel: -200, scene: -60 });
    expect(motion.cameraScrolled(camera, -60)).toEqual({ horizonY: 358, focalPx: 900 });
    expect(motion.scrollAt(under, 4, true)).toEqual({ panel: -200, scene: 0 });
    expect(motion.cameraScrolled(camera, 0)).toBe(camera);
    expect(motion.scrollAt(null, 4)).toEqual({ panel: 0, scene: 0 });
    // A view with no horizon (the Map) is not shifted.
    const map = { horizonY: null, focalPx: 900 };
    expect(motion.cameraScrolled(map, -60)).toBe(map);
  });

  it('let go: the glide starts where the finger left it, stops inside 2 beats, and past an edge goes no further than 5% and comes back in 1 beat', () => {
    const inside: motion.Scroll = { stop: motion.scrollStop(-200, -120, -600, 0, 5) };
    expect(motion.scrollAt(inside, 5).panel).toBe(-200);
    expect(motion.scrollAt(inside, 5 + BEAT * 2).panel).toBeCloseTo(-320, 9);
    expect(motion.scrollAt(inside, 5 + BEAT * 9).panel).toBeCloseTo(-320, 9);
    const past: motion.Scroll = { stop: motion.scrollStop(-550, -400, -600, 0, 5) };
    let furthest = 0;
    for (let b = 5; b <= 5 + BEAT * 3; b += FRAME) furthest = Math.min(furthest, motion.scrollAt(past, b).panel);
    expect(furthest).toBeLessThan(-600);
    expect(furthest).toBeGreaterThanOrEqual(-600 - 0.05 * 600 - 1e-9);
    expect(motion.scrollAt(past, 5 + BEAT * 3).panel).toBeCloseTo(-600, 6);
    expect(motion.scrollAt(past, 5 + BEAT * 3).scene).toBeCloseTo(-180, 6);
  });
});

describe('the staged object under a point of the frame (9.6, for the frame\'s pointer)', () => {
  const height = config.sizes.desktop.height;
  it('on Now: a plate under its own middle, its icon above it, the sculpture behind them, and nothing on the sky or the water', () => {
    const frame = stagedAt('/now?kind=rainbow');
    const at = (id: string) => motion.pointOnFrame(frame.objects.find((one) => one.id === id)!.at.position, frame.camera, height)!;
    for (const id of ['now.plate.0', 'now.plate.3', 'now.plate.6', 'now.plate.3.icon', 'now.sculpture']) {
      const point = at(id);
      expect(motion.objectUnder(frame.objects, frame.camera, height, point.xPx, point.yPx), id).toBe(id);
    }
    // The projection is the world's own: a point on the camera's axis at the camera's height stands at the axis column on the horizon row.
    const ahead = motion.pointOnFrame([frame.camera.position[0], frame.camera.position[1], 0], frame.camera, height)!;
    expect([ahead.xPx, ahead.yPx]).toEqual([frame.camera.axisX, frame.camera.horizonY]);
    expect(motion.objectUnder(frame.objects, frame.camera, height, 4, 4)).toBeNull();
    expect(motion.objectUnder(frame.objects, frame.camera, height, 4, height - 4)).toBeNull();
    // Between two plates there is the water, not a plate.
    const gap = (at('now.plate.2').xPx + at('now.plate.3').xPx) / 2;
    expect(motion.objectUnder(frame.objects, frame.camera, height, gap, at('now.plate.3').yPx)).toBeNull();
  });
  it('on the Map: a cell or a cloud, never the slab, which a drag turns', () => {
    const frame = stagedAt('/map', { get: (name) => (name === 'storm[one].lat' ? { raw: 33.77 } : name === 'storm[one].lon' ? { raw: -84.3 } : undefined), count: () => 0, ids: (of) => (of === 'storm' ? ['one'] : []) });
    const slab = motion.pointOnFrame(frame.objects.find((one) => one.id === 'map.slab')!.at.position, frame.camera, height)!;
    const found = motion.objectUnder(frame.objects, frame.camera, height, slab.xPx, slab.yPx);
    expect(found === null || found.startsWith('map.c')).toBe(true);
    const cell = frame.objects.find((one) => one.id.startsWith('map.cell.'))!;
    const point = motion.pointOnFrame(cell.at.position, frame.camera, height)!;
    expect(motion.objectUnder(frame.objects, frame.camera, height, point.xPx, point.yPx)).toBe(cell.id);
  });
});
