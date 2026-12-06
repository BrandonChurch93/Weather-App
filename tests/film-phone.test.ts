// The phone is a solid (Q2 of round R4): a body the film draws through the
// shot's own lens, its glass square to the camera so the app's pane keeps its
// rectangle. The numbers of it are pure; the drawing is three.js on the page.
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let solid: typeof import('../src/film/phone/solid');
let settings: typeof import('../src/film/settings');
let common: typeof import('../src/film/shots/common');
let shots: typeof import('../src/film/shots');
let timeline: typeof import('../src/film/timeline');
beforeAll(async () => {
  solid = await import('../src/film/phone/solid');
  settings = await import('../src/film/settings');
  common = await import('../src/film/shots/common');
  shots = await import('../src/film/shots');
  timeline = await import('../src/film/timeline');
});

const home = { x: 795, y: 182.5, width: 330, height: 715 };

describe('the phone as a solid', () => {
  it('stands at the shot\'s own distance for the shot\'s lens', () => {
    const s = solid.phoneSolid(home, settings.HOME_LENS_MM);
    expect(Math.abs(s.distanceM - settings.HOME_DISTANCE_M)).toBeLessThan(0.005);
    expect(s.fovDeg).toBeGreaterThan(22);
    expect(s.fovDeg).toBeLessThan(23.5);
  });

  it('lays the front of the body on the body\'s rectangle round the pane', () => {
    for (const pane of [home, { x: 651, y: 369, width: 158, height: 342 }, { x: 764, y: 114.5, width: 392, height: 851 }]) {
      const s = solid.phoneSolid(pane, 50);
      const body = common.phoneBody(pane);
      const topLeft = solid.seenAt(s, { x: -s.widthM / 2, y: s.heightM / 2, z: 0 });
      const bottomRight = solid.seenAt(s, { x: s.widthM / 2, y: -s.heightM / 2, z: 0 });
      expect(topLeft.x).toBeCloseTo(body.x, 6);
      expect(topLeft.y).toBeCloseTo(body.y, 6);
      expect(bottomRight.x).toBeCloseTo(body.x + body.width, 6);
      expect(bottomRight.y).toBeCloseTo(body.y + body.height, 6);
    }
  });

  it('shows a side where the phone stands off the lens\'s axis, and none of it on the axis', () => {
    const off = solid.phoneSolid({ x: 651, y: 369, width: 158, height: 342 }, 35);
    const front = solid.seenAt(off, { x: off.widthM / 2, y: 0, z: 0 });
    const back = solid.seenAt(off, { x: off.widthM / 2, y: 0, z: -off.thicknessM });
    // The phone is left of the middle, so its right side faces the lens: the back's right edge is seen right of the front's.
    expect(back.x).toBeGreaterThan(front.x);
    expect(back.x - front.x).toBeLessThan(6);
    const on = solid.phoneSolid(home, 50);
    const frontOn = solid.seenAt(on, { x: on.widthM / 2, y: 0, z: 0 });
    const backOn = solid.seenAt(on, { x: on.widthM / 2, y: 0, z: -on.thicknessM });
    expect(backOn.x).toBeLessThan(frontOn.x);
  });

  it('shares one centre between the pane\'s corner and the body\'s', () => {
    const s = solid.phoneSolid(home, 50);
    const corner = solid.paneCorner(home);
    expect(corner).toBeCloseTo((settings.STAGE.corner.iphone * home.height) / settings.APP_FRAMES.iphone.height, 9);
    expect(s.cornerM * s.pxPerM).toBeCloseTo(corner + home.height * settings.PHONE_BODY_MARGIN, 6);
  });

  it('gives the same answer twice and refuses a pane with no height', () => {
    expect(solid.phoneSolid(home, 50)).toEqual(solid.phoneSolid(home, 50));
    expect(() => solid.phoneSolid({ ...home, height: 0 }, 50)).toThrow();
    expect(() => solid.phoneSolid(home, 0)).toThrow();
  });

  it('is carried by every shot that shows the phone, with the body round its pane', () => {
    let seen = 0;
    for (let frame = 0; frame < timeline.FILM_FRAMES; frame += 37) {
      const phone = shots.shotState(frame).layer.phone;
      if (!phone) continue;
      seen += 1;
      const body = common.phoneBody(phone.pane);
      expect(phone.body.x).toBeCloseTo(body.x, 6);
      expect(phone.body.width).toBeCloseTo(body.width, 6);
      expect(() => solid.phoneSolid(phone.pane, shots.shotState(frame).camera.lensMm ?? settings.HOME_LENS_MM)).not.toThrow();
    }
    expect(seen).toBeGreaterThan(20);
  });

  it('reads no clock and no dice, and stands in for no walker, hand or thumb', () => {
    for (const name of readdirSync('src/film/phone')) {
      const source = readFileSync(`src/film/phone/${name}`, 'utf8');
      expect(source, name).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date\(/);
      expect(source, name).not.toMatch(/requestAnimationFrame|setTimeout|setInterval/);
      expect(source.toLowerCase(), name).not.toMatch(/walker|thumb|finger/);
    }
  });
});
