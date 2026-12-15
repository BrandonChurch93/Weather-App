// The film's shots (the lead's D29): a state for every frame of the body, from the part that holds it.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readJson, ROOT } from './helpers';

interface FilmBlock { promptText: string; realDataLine: string; realDataShot: string; realDataDay: string | null }
const film = readJson<{ film: FilmBlock }>('config/showcase.json').film;
const recorded = readdirSync(join(ROOT, 'data', 'recorded')).filter((name) => /^\d{8}T\d{4}Z$/.test(name)).sort();
// The film page is handed these two by `npm run film`; the tests hand in the same two from the files.
const hand = (days: string[] = recorded) => Object.assign(globalThis, { __FILM_BLOCK__: film, __FILM_RECORDED__: days });
hand();
import { parseAddress, ROUTES } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { APP_FRAMES, APP_PIXELS_MOST, FILM_PAGE, HAND_HOURS, NOW_TAP, OPENING_VIEW, REAL_DATA_LINE, REAL_DATA_SCREEN, STAGE, TOUCH_RING } from '../src/film/settings';
import { ENLARGED_STAND_IN } from '../src/film/shots/closeups';
import { openingNear, openingShare, openingWay } from '../src/film/shots/street';
import { edgeCss, lineCss } from '../src/film/stage';
import { layerTexts } from '../src/film/texts';
import { SHOT_STATES, shotState } from '../src/film/shots';
import { CUTLIST, cueFrame, FILM_FRAMES, partAt, shotAt } from '../src/film/timeline';

const config = readJson<AppConfig>('config/showcase.json');

describe('film-shots', () => {
  it('there is one shot file for each part of the cut list', () => {
    expect(Object.keys(SHOT_STATES).sort()).toEqual(CUTLIST.parts.map((part) => part.id).sort());
  });

  it('the stand-in frames are the sizes of the config', () => {
    for (const name of ['desktop', 'ipad', 'iphone'] as const) {
      expect(APP_FRAMES[name]).toEqual({ width: config.sizes[name].width, height: config.sizes[name].height });
    }
    expect(REAL_DATA_LINE.sizePx).toBeGreaterThanOrEqual(48);
  });

  it('every frame of the body has a state in its own part and shot, and an address the app reads back', () => {
    for (let frame = 0; frame < FILM_FRAMES; frame += 1) {
      const state = shotState(frame);
      expect(state.frame).toBe(frame);
      expect(state.part).toBe(partAt(frame).id);
      expect(state.shot).toBe(shotAt(frame).shot);
      expect(state.layer.standIns.length).toBeGreaterThan(0);
      if (state.address === null) {
        expect(state.camera.pane).toBeNull();
        continue;
      }
      const address = parseAddress(state.address, config);
      expect((ROUTES as readonly string[]).includes(state.address.split('?')[0].slice(1))).toBe(true);
      expect(address.size.width).toBe(state.appFrame!.width);
      expect(address.size.height).toBe(state.appFrame!.height);
      const kind = new URL(state.address, 'http://app.invalid/').searchParams.get('kind');
      if (kind !== null) expect(address.kind).toBe(kind);
      // The pane keeps the shape of the app's frame.
      const pane = state.camera.pane!;
      expect(pane.width / pane.height).toBeCloseTo(state.appFrame!.width / state.appFrame!.height, 6);
    }
  });

  it('each close-up shot shows the kind the cut list gives it', () => {
    for (const shot of CUTLIST.shots.filter((s) => s.kind)) {
      const state = shotState(shot.from_frame);
      expect(new URL(state.address!, 'http://app.invalid/').searchParams.get('kind')).toBe(shot.kind);
      expect(Object.keys(config.kinds)).toContain(shot.kind);
    }
  });

  it('the joins that are not cuts meet: the push ends on the whole height, the widening on the whole frame', () => {
    expect(shotState(cueFrame('sizes:phone')).camera.pane!.height).toBe(FILM_PAGE.height);
    expect(shotState(cueFrame('sizes:phone')).address).toContain('size=iphone');
    expect(shotState(cueFrame('sizes:ipad')).address).toContain('size=ipad');
    expect(shotState(cueFrame('sizes:desktop')).address).toContain('size=desktop');
    expect(shotState(cueFrame('sizes:desktop')).camera.pane).toEqual({ x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height });
    expect(shotState(cueFrame('closeups:desktop')).camera.pane).toEqual({ x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height });
    expect(shotState(cueFrame('closeups:ipad')).address).toContain('size=ipad');
    expect(shotState(cueFrame('closeups:iphone')).address).toContain('size=iphone');
    expect(shotState(cueFrame('closeups:iphone')).camera.pane!.height).toBe(FILM_PAGE.height);
    // Into the screen and out of it, the pane never jumps by more than a twentieth of the frame from one frame to the next.
    for (const [from, to] of [[cueFrame('hand:push'), cueFrame('sizes:desktop')], [cueFrame('closeups:desktop'), cueFrame('return:hand')], [cueFrame('desk:dive'), cueFrame('closeups:sunny') - 1]]) {
      for (let frame = from + 1; frame <= to; frame += 1) {
        const a = shotState(frame - 1).camera.pane!;
        const b = shotState(frame).camera.pane!;
        expect(Math.abs(b.width - a.width) / a.width).toBeLessThan(0.05);
      }
    }
  });

  it('the film opens on the app\'s own cloud, close (D1815): the app is the picture, with no street, no phone, no interface and no word of the film', () => {
    let last = Infinity;
    for (let frame = 0; frame < cueFrame('home:phone'); frame += 1) {
      const state = shotState(frame);
      expect(state.address).toBe('/now?size=desktop');
      expect(state.interface).toBe(false);
      expect(state.layer.street).toBeNull();
      expect(state.layer.phone).toBeNull();
      expect(state.layer.icon).toBeNull();
      expect(state.layer.stage).toBeNull();
      expect(layerTexts(state, { shortName: config.app.shortName })).toEqual([]);
      // The frame only widens, never the other way.
      expect(state.camera.pane!.width).toBeLessThanOrEqual(last);
      last = state.camera.pane!.width;
    }
    // Frame 0 is drawn with no enlarging at 1920x1080.
    expect(shotState(0).camera.pane!.width).toBeLessThanOrEqual(APP_PIXELS_MOST);
    expect(shotState(0).camera.pane!.width / FILM_PAGE.width).toBeCloseTo(OPENING_VIEW.near.scale, 9);
  });

  it('the shot `tour:map` is the Map on the recorded day, and the real-data line stands in the band between the header and the country', () => {
    expect(REAL_DATA_SCREEN).toBe('map');
    for (const frame of [cueFrame('tour:map'), cueFrame('tour:dataline'), cueFrame('tour:play') + 40, cueFrame('desk:dark') - 1]) {
      expect(shotState(frame).address).toMatch(/^\/map\?(step=\d+&)?recorded=\d{8}T\d{4}Z&size=desktop$/);
    }
    // Measured on the Map at 1920 by 1080 (Dec 5, 2026): the layer names end at y 181, the country's far edge is at y 286 or lower.
    const half = (REAL_DATA_LINE.sizePx * 1.25) / 2;
    expect(REAL_DATA_LINE.centre.y * FILM_PAGE.height - half).toBeGreaterThanOrEqual(181 + 8);
    expect(REAL_DATA_LINE.centre.y * FILM_PAGE.height + half).toBeLessThanOrEqual(286 - 8);
    expect(REAL_DATA_LINE.centre.x).toBe(0.5);
  });

  it('the opening is one pull back on the app\'s own camera that slows all the way to the cut and never holds (D1900, 1 and 2; D1907, 1)', () => {
    const end = cueFrame('opens:arrive') - 1;
    expect(openingShare(0)).toBe(OPENING_VIEW.from);
    expect(openingShare(end)).toBe(OPENING_VIEW.to);
    expect(openingShare(end + 1)).toBeNull();
    // No plate: the app's travel stops above the share at which the week's first plate begins to form.
    expect(OPENING_VIEW.to).toBeGreaterThan(OPENING_VIEW.platesFrom);
    // The size of the cloud on the film frame, in its logarithm, up to a constant: the film's layer and the app's own
    // travel together (the app turns an even share into an even rate of growth).
    const size = (frame: number) => Math.log(openingNear(frame)) + openingWay(frame) * -1;
    let before = Infinity;
    for (let frame = 1; frame <= end; frame += 1) {
      // The app's camera goes back on every frame, and the film's layer only lets go: never the other way.
      expect(openingShare(frame)!).toBeLessThan(openingShare(frame - 1)!);
      const [a, b] = [shotState(frame - 1).camera.pane!, shotState(frame).camera.pane!];
      expect(b.width).toBeLessThan(a.width);
      expect(a.width / b.width).toBeLessThan(1.002);
      // It slows all the way: each frame's step is smaller than the one before, and none is nothing.
      const step = size(frame - 1) - size(frame);
      expect(step).toBeGreaterThan(0);
      expect(step).toBeLessThan(before);
      before = step;
    }
    // No hold longer than half a bar: over the last half bar the way still comes on by over a hundredth of the whole.
    expect(openingWay(end) - openingWay(end - 69)).toBeGreaterThan(0.012 * 2);
    // The film's layer has let go on the last frame: the app alone draws it.
    const whole = shotState(end).camera.pane!;
    expect(whole.width).toBeCloseTo(FILM_PAGE.width, 6);
    expect(whole.height).toBeCloseTo(FILM_PAGE.height, 6);
    expect(Math.abs(whole.x)).toBeLessThan(1e-6);
    expect(Math.abs(whole.y)).toBeLessThan(1e-6);
  });

  it('frame 0 holds the whole cloud inside the frame with a margin on every side (D1900, 1), and no edge of the app\'s picture ever comes in', () => {
    // The cloud's glass on the app's close view, in shares of its frame (MEASURED on the still of frame 0, Dec 14, 2026).
    const glass = { x0: 0.29, x1: 0.755, y0: 0.1, y1: 0.6 };
    const first = shotState(0).camera.pane!;
    const seen = { x0: (first.x + glass.x0 * first.width) / FILM_PAGE.width, x1: (first.x + glass.x1 * first.width) / FILM_PAGE.width, y0: (first.y + glass.y0 * first.height) / FILM_PAGE.height, y1: (first.y + glass.y1 * first.height) / FILM_PAGE.height };
    for (const margin of [seen.x0, 1 - seen.x1, seen.y0, 1 - seen.y1]) expect(margin).toBeGreaterThan(0.1);
    // Close: the cloud is over two thirds of the frame's width on frame 0.
    expect(seen.x1 - seen.x0).toBeGreaterThan(0.66);
    for (let frame = 0; frame < cueFrame('opens:arrive'); frame += 1) {
      const state = shotState(frame);
      const pane = state.camera.pane!;
      expect(state.address).toBe('/now?size=desktop');
      expect(state.interface).toBe(false);
      expect(state.layer.standIns).not.toContain(ENLARGED_STAND_IN);
      expect(pane.x).toBeLessThanOrEqual(1e-9);
      expect(pane.y).toBeLessThanOrEqual(1e-9);
      expect(pane.x + pane.width).toBeGreaterThanOrEqual(FILM_PAGE.width - 1e-9);
      expect(pane.y + pane.height).toBeGreaterThanOrEqual(FILM_PAGE.height - 1e-9);
    }
    // The app's opening is a cut in the cut list, so no move of size is made across it.
    expect(CUTLIST.cues.find((cue) => cue.id === 'opens:arrive')!.cut).toBe(true);
    const arrive = shotState(cueFrame('opens:arrive'));
    expect(arrive.address).toContain('size=iphone');
    expect(arrive.interface).toBe(true);
    expect(arrive.camera.pane!.height).toBe(FILM_PAGE.height);
    expect(arrive.layer.stage).not.toBeNull();
    expect(arrive.layer.phone).toBeNull();
    expect(arrive.layer.icon).toBeNull();
  });

  it('in the ring\'s close the stage draws no line on the pane\'s edge, and it comes back by degrees as the frame eases back (D1851, 5)', () => {
    for (let frame = cueFrame('hand:close'); frame <= cueFrame('hand:push'); frame += 1) expect(shotState(frame).layer.stage!.line).toBe(0);
    let last = 0;
    for (let frame = cueFrame('hand:push') + 1; frame < cueFrame('sizes:phone'); frame += 1) {
      const line = shotState(frame).layer.stage!.line!;
      expect(line).toBeGreaterThanOrEqual(last);
      expect(line - last).toBeLessThan(0.03);
      last = line;
    }
    expect(last).toBeGreaterThan(0.99);
    // Everywhere else the stage's line is whole (not given).
    expect(shotState(cueFrame('opens:arrive')).layer.stage!.line ?? 1).toBe(1);
    expect(shotState(cueFrame('sizes:phone')).layer.stage!.line ?? 1).toBe(1);
    expect(edgeCss(1)).toBe(STAGE.edge);
    expect(edgeCss(0)).toBe('rgba(255,255,255,0.0000)');
    expect(lineCss(10, 3, 0.5)).toContain(`,${STAGE.line.strength * 0.5})`);
  });

  it('the touch mark is one hollow ring that presses, is carried and lets go, and it lands between two icons (D1900, 3; D1901, a)', () => {
    // A ring, not a light: a thin line, next to nothing laid inside it.
    expect(TOUCH_RING.line).toBeLessThan(0.006);
    expect(TOUCH_RING.fill).toBeLessThanOrEqual(0.08);
    expect(TOUCH_RING.pressFrom).toBeGreaterThan(TOUCH_RING.radius * 1.5);
    expect(TOUCH_RING.releaseTo).toBeGreaterThan(TOUCH_RING.radius * 1.5);
    expect(NOW_TAP.lasts).toBe(0.5);
    const [close, turn, now, bow] = [cueFrame('hand:close'), cueFrame('hand:turn'), cueFrame('hand:now'), cueFrame('hand:bow')];
    // It presses on the cut, is pressed within a beat, and is carried to the landing.
    expect(shotState(close).layer.touch).toEqual({ kind: 'drag', share: 0, press: 0 });
    expect(shotState(close + 17).layer.touch!.press).toBe(1);
    expect(shotState(turn - 1).layer.touch!.kind).toBe('drag');
    // It lets go on the landing and is gone within a beat; then nothing until the ring closes on NOW.
    expect(shotState(turn).layer.touch).toEqual({ kind: 'release', share: 0 });
    expect(shotState(turn + 18).layer.touch).toBeNull();
    expect(shotState(now - 1).layer.touch!.kind).toBe('gather');
    expect(shotState(now).layer.touch).toEqual({ kind: 'tap', share: 0 });
    expect(shotState(bow).layer.touch).toBeNull();
    // The landing: the capture's now is 7:42 PM and the icons stand on the whole hours; the point rests at least a
    // quarter of an hour from an icon and never reaches 10 PM.
    const lands = 19 + 42 / 60 + HAND_HOURS;
    expect(lands).toBeLessThan(22 - 0.25);
    expect(Math.abs(lands - Math.round(lands))).toBeGreaterThanOrEqual(0.25);
    expect(shotState(turn).hoursAhead).toBeCloseTo(HAND_HOURS, 9);
  });

  it('the ring of hours is seen close with no word cut: the frame\'s edges lie between the app\'s rows, through the drift', async () => {
    const { RING_CLOSE } = await import('../src/film/shots/hand');
    // Measured Dec 14, 2026 on the still of frame 2057, in shares of the iPhone frame's height: the line "Feels like"
    // ends at 0.31, the hours' labels stand from 0.332 to 0.745, the week's row begins at 0.773.
    for (let frame = cueFrame('hand:close'); frame <= cueFrame('hand:push'); frame += 1) {
      const pane = shotState(frame).camera.pane!;
      const top = (0 - pane.y) / pane.height;
      const bottom = (FILM_PAGE.height - pane.y) / pane.height;
      expect(top).toBeGreaterThan(0.31);
      expect(top).toBeLessThan(0.332);
      expect(bottom).toBeGreaterThan(0.745);
      expect(bottom).toBeLessThan(0.773);
    }
    expect(RING_CLOSE.scale).toBeGreaterThan(2);
    // It eases back with no step, and the whole iPhone frame stands in the film frame on `sizes:phone`.
    for (let frame = cueFrame('hand:push') + 1; frame <= cueFrame('sizes:phone'); frame += 1) {
      const a = shotState(frame - 1).camera.pane!;
      const b = shotState(frame).camera.pane!;
      expect(b.height).toBeLessThanOrEqual(a.height + 1e-9);
      expect((a.height - b.height) / a.height).toBeLessThan(0.05);
    }
    expect(shotState(cueFrame('sizes:phone')).camera.pane!.height).toBeCloseTo(FILM_PAGE.height, 6);
  });

  it('nothing is touched before the ring: the first touch is the taking of the point on hand:close, then the tap on NOW', () => {
    for (let frame = 0; frame < cueFrame('hand:close'); frame += 5) expect(shotState(frame).layer.touch).toBeNull();
    expect(shotState(cueFrame('hand:close')).layer.touch).toEqual({ kind: 'drag', share: 0, press: 0 });
    expect(shotState(cueFrame('hand:turn') - 1).layer.touch!.kind).toBe('drag');
    expect(shotState(cueFrame('hand:turn') - 1).layer.touch!.press).toBe(1);
    // The let go: the ring opens and fades over half a beat from the landing, then nothing is touched.
    expect(shotState(cueFrame('hand:turn')).layer.touch).toEqual({ kind: 'release', share: 0 });
    expect(shotState(cueFrame('hand:turn') + 18).layer.touch).toBeNull();
    // From the landing to the last beat before the tap nothing is touched; over that beat the film's ring closes on NOW.
    expect(shotState(cueFrame('hand:now') - 36).layer.touch).toBeNull();
    expect(shotState(cueFrame('hand:now') - 34).layer.touch).toEqual({ kind: 'gather', share: 0 });
    expect(shotState(cueFrame('hand:now') - 1).layer.touch!.kind).toBe('gather');
    expect(shotState(cueFrame('hand:now') - 1).layer.touch!.share).toBeLessThan(1);
    expect(NOW_TAP.gather.radius[1]).toBeGreaterThanOrEqual(NOW_TAP.radius[0]);
    expect(NOW_TAP.gather.strength).toBeLessThan(NOW_TAP.strength);
    expect(shotState(cueFrame('hand:now')).layer.touch).toEqual({ kind: 'tap', share: 0 });
    expect(shotState(cueFrame('hand:bow')).layer.touch).toBeNull();
    // No finger and no cursor in any frame's state (D1816, 4).
    for (let frame = 0; frame < FILM_FRAMES; frame += 11) expect(shotState(frame).layer.bodies ?? null).toBeNull();
  });

  it('at the end the pane widens from iPhone size to the whole frame over two beats with no step, and the last shot holds the whole frame', () => {
    const hand = cueFrame('return:hand');
    const bow = cueFrame('return:bow');
    expect(shotState(hand).camera.pane!.height).toBe(FILM_PAGE.height);
    for (let frame = hand + 1; frame <= bow; frame += 1) {
      const a = shotState(frame - 1).camera.pane!;
      const b = shotState(frame).camera.pane!;
      expect(b.width).toBeGreaterThanOrEqual(a.width);
      expect((b.width - a.width) / a.width).toBeLessThan(0.05);
    }
    for (const frame of [bow, bow + 1, FILM_FRAMES - 1]) {
      const state = shotState(frame);
      expect(state.camera.pane).toEqual({ x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height });
      expect(state.address).toContain('kind=rainbow');
      expect(state.address).toContain('size=desktop');
      expect(state.layer.street).toBeNull();
      expect(state.layer.phone).toBeNull();
    }
  });

  it('the desk room: the glow\'s heart stands on the desk\'s far edge and is stronger than the round glow about it', async () => {
    const { DESK_ROOM } = await import('../src/film/settings');
    const { glow, surface, top } = DESK_ROOM;
    // On the edge (the key: `references/approved/film/Weather App - Desk Scene - 2816x1584.png`), not above it.
    expect(Math.abs(glow.core.centre.y - surface.y)).toBeLessThanOrEqual(10);
    expect(glow.core.strength).toBeGreaterThan(glow.strength);
    expect(glow.core.strength).toBeLessThanOrEqual(0.8);
    // The desk's top takes that light, and its far edge is a line of it.
    expect(top.strength).toBeGreaterThanOrEqual(0.5);
    expect(top.edge).toBeGreaterThan(top.strength);
    expect(top.edge).toBeLessThanOrEqual(1);
    // And the desk is dark again before the picture's lower edge at rest. Restated Dec 12, 2026: by its front edge
    // (`DESK_ROOM.front`, the key's), not by the light's own reach, which now runs past that edge.
    expect(DESK_ROOM.front.depth).toBeLessThan(1080 - surface.y);
    expect(top.reach).toBeGreaterThan(DESK_ROOM.front.depth);
  });
});
