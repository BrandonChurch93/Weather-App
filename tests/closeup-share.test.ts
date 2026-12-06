// The travelling close view (Q47; the lead's order of Dec 6, 2026, 12:44 AM MT): `diag=closeup` on Desktop in capture takes a share,
// `format.closeup`. Share 0 is the screen's own staging and share 1 the close-up as it was before the share; between, the camera
// alone travels, nearer at every step, with the subject uncut, and on Now the platforms and their icons arrive by `form`.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { Vec3, WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { closeupSubject, seenBox, seenBy } from '../src/scenes/closeup';
import { grownOf, smallBodyAt, travelOf } from '../src/scenes/closeup.share';
import { CLOSEUP_BODIES, CLOSEUP_PROVED_SHARES, CLOSEUP_SUBJECTS, CLOSEUP_VIEW, MAP_UNIT } from '../src/scenes/closeup.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const ROUTE_OF: Record<string, string> = { tonight: '/tonight', week: '/week', wind: '/wind', humidity: '/humidity', pressure: '/pressure', sun: '/sun', moon: '/moon', map: '/map?layer=cloud', storm: '/storm', places: '/places' };
const UNITS = [...Object.keys(CLOSEUP_SUBJECTS), MAP_UNIT];
const KINDS = Object.keys(config.kinds);
const { width, height } = config.sizes.desktop;
/** A px of slack for the solver's last pass. */
const SLACK_PX = 1;
const SHARES = CLOSEUP_PROVED_SHARES;

const frameOf = (address: string, diagnostic: string | null, closeup?: number | null): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout: 'desktop', width, height, pixelRatio: 1, tier: 'final', capture: true, diagnostic, ...(closeup === undefined ? {} : { closeup }) },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
};
/** What is staged, without the frame's own words of the view asked for. */
const stagedOf = (frame: WorldFrame) => ({ ...frame, format: { ...frame.format, diagnostic: null, closeup: undefined } });
const middleOf = (points: readonly Vec3[]): Vec3 => [0, 1, 2].map((axis) => (Math.min(...points.map((p) => p[axis])) + Math.max(...points.map((p) => p[axis]))) / 2) as unknown as Vec3;
const HALF = 0.5;
const cornersOf = (object: WorldObject): Vec3[] => {
  const out: Vec3[] = [];
  for (const sx of [-HALF, HALF]) for (const sy of [-HALF, HALF]) for (const sz of [-HALF, HALF]) out.push([object.at.position[0] + sx * object.box[0], object.at.position[1] + sy * object.box[1], object.at.position[2] + sz * object.box[2]]);
  return out;
};
const nowOf = (kind: string) => `/now?kind=${kind}`;
const sculptureOf = (frame: WorldFrame): WorldObject => frame.objects.find((object) => /\.sculpture$/.test(object.id) || object.id === 'now.sculpture') ?? frame.objects[2];
const plates = (frame: WorldFrame) => frame.objects.filter((object) => /^now\.plate\.\d+(\.icon)?$/.test(object.id));

describe('the travelling close view', () => {
  it('is proved at eleven shares, from the screen\'s frame to the close-up', () => {
    expect(SHARES.length).toBe(11);
    expect(SHARES[0]).toBe(0);
    expect(SHARES[SHARES.length - 1]).toBe(1);
  });

  it('at share 0 stages the screen\'s own frame, to the last figure: every screen unit and every kind\'s Now', () => {
    for (const address of [...UNITS.map((unit) => ROUTE_OF[unit]), ...KINDS.map(nowOf)]) {
      expect(JSON.stringify(stagedOf(frameOf(address, CLOSEUP_VIEW, 0))), address).toBe(JSON.stringify(stagedOf(frameOf(address, null))));
    }
  });

  it('at share 1, and with no share named, stages the close-up as it was before the share', () => {
    for (const address of [...UNITS.map((unit) => ROUTE_OF[unit]), ...KINDS.map(nowOf)]) {
      const before = JSON.stringify(stagedOf(frameOf(address, CLOSEUP_VIEW)));
      expect(JSON.stringify(stagedOf(frameOf(address, CLOSEUP_VIEW, 1))), address).toBe(before);
      expect(JSON.stringify(stagedOf(frameOf(address, CLOSEUP_VIEW, null))), address).toBe(before);
      // A share out of range is the nearer end; one that is no number is whole.
      expect(JSON.stringify(stagedOf(frameOf(address, CLOSEUP_VIEW, 2))), address).toBe(before);
      expect(JSON.stringify(stagedOf(frameOf(address, CLOSEUP_VIEW, Number.NaN))), address).toBe(before);
      expect(JSON.stringify(stagedOf(frameOf(address, CLOSEUP_VIEW, -1))), address).toBe(JSON.stringify(stagedOf(frameOf(address, null))));
    }
  });

  it('the share is read only by the close view: without it, and off Desktop, a frame is as it was', () => {
    for (const address of ['/now?kind=thunderstorm', '/week', '/map?layer=cloud']) {
      const plain = frameOf(address, null);
      const shared = frameOf(address, null, 0.5);
      expect(JSON.stringify({ ...shared, format: { ...shared.format, closeup: undefined } }), address).toBe(JSON.stringify(plain));
    }
  });

  it('a screen unit: the camera alone travels, nearer at every share by one ratio, lens, tilt, axis and horizon\'s row unchanged, the subject uncut', () => {
    for (const unit of UNITS) {
      const rest = frameOf(ROUTE_OF[unit], null);
      const points = closeupSubject({ format: rest.format, config }, unit, rest);
      const middle = middleOf(points);
      const depths: number[] = [];
      for (const share of SHARES) {
        const frame = frameOf(ROUTE_OF[unit], CLOSEUP_VIEW, share);
        const label = `${unit} at ${share}`;
        expect(frame.objects, label).toEqual(rest.objects);
        expect(frame.air, label).toEqual(rest.air);
        expect({ ...frame.camera, position: null }, label).toEqual({ ...rest.camera, position: null });
        const box = seenBox(frame.camera, frame.format, points);
        expect(box.x0, label).toBeGreaterThanOrEqual(-SLACK_PX);
        expect(box.x1, label).toBeLessThanOrEqual(width + SLACK_PX);
        expect(box.y0, label).toBeGreaterThanOrEqual(-SLACK_PX);
        expect(box.y1, label).toBeLessThanOrEqual(height + SLACK_PX);
        depths.push(seenBy(frame.camera, frame.format, middle).depth);
      }
      const ratio = depths[1] / depths[0];
      expect(ratio, unit).toBeLessThan(1);
      for (let n = 1; n < depths.length; n += 1) {
        expect(depths[n], `${unit} at ${SHARES[n]}`).toBeLessThan(depths[n - 1]);
        expect(depths[n] / depths[n - 1], `${unit} at ${SHARES[n]}`).toBeCloseTo(ratio, 6);
      }
    }
  });

  it('a kind\'s Now: lens and tilt unchanged, the camera nearer at every share by one ratio, the axis and the horizon\'s row going one way, the sculpture uncut', () => {
    for (const kind of KINDS) {
      const rest = frameOf(nowOf(kind), null);
      const close = frameOf(nowOf(kind), CLOSEUP_VIEW);
      const corners = cornersOf(sculptureOf(rest));
      const frames = SHARES.map((share) => frameOf(nowOf(kind), CLOSEUP_VIEW, share));
      const ends = [seenBox(rest.camera, rest.format, corners), seenBox(close.camera, close.format, corners)];
      const ratio = frames[1].camera.position[2] / frames[0].camera.position[2];
      expect(ratio, kind).toBeLessThan(1);
      frames.forEach((frame, n) => {
        const label = `${kind} at ${SHARES[n]}`;
        expect(frame.air, label).toEqual(rest.air);
        expect(frame.camera.focalPx, label).toBe(rest.camera.focalPx);
        expect(frame.camera.pitchDeg, label).toBe(rest.camera.pitchDeg);
        expect(frame.camera.yawDeg, label).toBe(rest.camera.yawDeg);
        expect(frame.camera.headingDeg, label).toBe(rest.camera.headingDeg);
        // Each side of the sculpture's seen box stands between where it stands on the screen and in the close-up: where both ends
        // hold it uncut, so does every share. (The close-up's own framing is D126's and is not changed here.)
        const box = seenBox(frame.camera, frame.format, corners);
        for (const side of ['x0', 'x1', 'y0', 'y1'] as const) {
          expect(box[side], `${label} ${side}`).toBeGreaterThanOrEqual(Math.min(ends[0][side], ends[1][side]) - SLACK_PX);
          expect(box[side], `${label} ${side}`).toBeLessThanOrEqual(Math.max(ends[0][side], ends[1][side]) + SLACK_PX);
        }
        if (n === 0) return;
        const last = frames[n - 1].camera;
        expect(frame.camera.position[2] / last.position[2], label).toBeCloseTo(ratio, 6);
        expect(Math.sign(frame.camera.axisX - last.axisX), label).toBe(Math.sign(close.camera.axisX - rest.camera.axisX));
        expect(Math.sign(frame.camera.horizonY! - last.horizonY!), label).toBe(Math.sign(close.camera.horizonY! - rest.camera.horizonY!));
        // Everything but the platforms and their icons is staged as on the screen.
        expect(frame.objects.filter((object) => !/^now\.plate\./.test(object.id)), label).toEqual(rest.objects.filter((object) => !/^now\.plate\./.test(object.id)));
      });
    }
  });

  it('on Now the platforms and their icons arrive by form: none from the far share up, whole from the near share down, rigid between', () => {
    const rest = plates(frameOf(nowOf('thunderstorm'), null));
    expect(rest.length).toBe(14);
    let lastGlass = 0;
    let lastVapour = 0;
    for (const share of [...SHARES].reverse()) {
      const here = plates(frameOf(nowOf('thunderstorm'), CLOSEUP_VIEW, share));
      const label = `at ${share}`;
      if (share >= CLOSEUP_BODIES.absentFrom) { expect(here, label).toEqual([]); continue; }
      // Each stands where it stands on the screen, at its own size: only how far it has formed differs.
      expect(here.map(({ arrival: _arrival, ...object }) => object), label).toEqual(rest);
      if (share <= CLOSEUP_BODIES.wholeTo) { expect(here.every((object) => object.arrival === undefined), label).toBe(true); continue; }
      for (const object of here) {
        expect(object.arrival?.way, label).toBe('form');
        expect(object.arrival?.opacity, label).toBe(1);
      }
      const { glass, vapour } = here[0].arrival!;
      expect(vapour, label).toBeGreaterThanOrEqual(lastVapour);
      expect(glass, label).toBeGreaterThanOrEqual(lastGlass);
      expect(vapour, label).toBeGreaterThan(0);
      [lastGlass, lastVapour] = [glass, vapour];
    }
    expect(lastVapour).toBe(1);
    expect(lastGlass).toBeGreaterThan(0);
    // The film's frame 5856 (share 0.652 by its curve): the fourteen stand, about a third formed.
    const at5856 = smallBodyAt(0.652);
    expect(at5856.staged).toBe(true);
    expect(at5856.arrival!.share).toBeGreaterThan(0.3);
    expect(at5856.arrival!.share).toBeLessThan(0.36);
  });

  it('the rule of the way: 0 and 1 at the ends, even where the depths are one, never back', () => {
    expect(travelOf(0, 2, 1)).toBe(0);
    expect(travelOf(1, 2, 1)).toBe(1);
    expect(travelOf(0.5, 2, 2)).toBe(0.5);
    let last = 0;
    for (const share of SHARES.slice(1)) {
      const travel = travelOf(share, 1.41, 0.4);
      expect(travel).toBeGreaterThan(last);
      last = travel;
    }
    expect(grownOf(0, 2, 1)).toBe(0);
    expect(grownOf(1, 2, 1)).toBe(1);
    expect(grownOf(0.5, 2, 1)).toBeCloseTo(1 / 3, 12);
    expect(grownOf(0.5, 2, 2)).toBe(0.5);
    expect(smallBodyAt(1).staged).toBe(false);
    expect(smallBodyAt(0)).toEqual({ staged: true, arrival: null });
  });
});
