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
import { APP_FRAMES, APP_PIXELS_MOST, BEAD_GLOW, FILM_PAGE, NOW_TAP, OPENING, REAL_DATA_LINE, REAL_DATA_SCREEN, STAGE } from '../src/film/settings';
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
      // Close: the app's frame is more than one and a half times the film frame, and it widens, never the other way.
      expect(state.camera.pane!.width).toBeGreaterThan(FILM_PAGE.width * 1.7);
      expect(state.camera.pane!.width).toBeLessThan(last);
      last = state.camera.pane!.width;
    }
    // Frame 0 is as close as the Desktop frame is drawn with no enlarging at 1920x1080.
    expect(shotState(0).camera.pane!.width).toBeLessThanOrEqual(APP_PIXELS_MOST);
    expect(shotState(0).camera.pane!.width / FILM_PAGE.width).toBeCloseTo(OPENING.from.scale, 9);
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

  it('the opening is one move with no hold (D1851, 3): bars 1 to 4 travel, bars 5 to 8 pull back by the same share every frame, and the two meet with no step', () => {
    const turn = cueFrame('home:phone');
    const end = cueFrame('opens:arrive') - 1;
    const even = shotState(turn + 1).camera.pane!.width / shotState(turn).camera.pane!.width;
    expect(even).toBeLessThan(1);
    let travelled = 0;
    let before = 1;
    for (let frame = 1; frame <= end; frame += 1) {
      const a = shotState(frame - 1).camera.pane!;
      const b = shotState(frame).camera.pane!;
      const step = b.width / a.width;
      // It widens on every frame, never the other way, and never faster than the even pull back.
      expect(step).toBeLessThan(1);
      expect(step).toBeGreaterThan(even - 1e-9);
      // Bars 5 to 8: even, the same share every frame. Bars 1 to 4: the fall only gathers.
      if (frame > turn) expect(step).toBeCloseTo(even, 9);
      else expect(step).toBeLessThanOrEqual(before + 1e-12);
      before = step;
      // No step in the frame's place: under half a percent of the frame a frame.
      const moved = Math.hypot(b.x + b.width / 2 - (a.x + a.width / 2), b.y + b.height / 2 - (a.y + a.height / 2));
      expect(moved).toBeLessThan(FILM_PAGE.width * 0.005);
      // No hold: on every frame the picture travels or widens by a share that is seen over a bar.
      expect(moved / FILM_PAGE.width > 0.0002 || step < 1 - 0.0001).toBe(true);
      if (frame <= turn) travelled += moved;
    }
    // The fall of bars 1 to 4 meets the even pace on 5.1: no step in the pace across the join.
    expect(shotState(turn).camera.pane!.width / shotState(turn - 1).camera.pane!.width).toBeCloseTo(even, 5);
    expect(shotState(turn).camera.pane!.width / FILM_PAGE.width).toBeCloseTo(OPENING.whole.scale, 9);
    // Bars 1 to 4 are a real move: the cloud crosses more than a quarter of the frame's width.
    expect(travelled).toBeGreaterThan(FILM_PAGE.width * 0.25);
    // Bars 5 to 8 are a pull back that reads: the cloud loses more than a fifth of its size.
    expect(OPENING.to.scale / OPENING.whole.scale).toBeLessThan(0.8);
    // Nothing stands still: the frame is moving on its last frame before the cut on 9.1.
    expect(shotState(end).camera.pane!.width).toBeLessThan(shotState(end - 1).camera.pane!.width);
    expect(shotState(end).camera.pane!.width / FILM_PAGE.width).toBeCloseTo(OPENING.to.scale, 9);
  });

  it('no plate of the week is ever in the opening\'s frame: its foot stays above their row, and no edge of the app\'s picture comes in', () => {
    for (let frame = 0; frame < cueFrame('opens:arrive'); frame += 1) {
      const state = shotState(frame);
      const pane = state.camera.pane!;
      expect(state.address).toBe('/now?size=desktop');
      expect(state.interface).toBe(false);
      expect(pane.x).toBeLessThanOrEqual(0);
      expect(pane.y).toBeLessThanOrEqual(0);
      expect(pane.x + pane.width).toBeGreaterThanOrEqual(FILM_PAGE.width);
      expect(pane.y + pane.height).toBeGreaterThanOrEqual(FILM_PAGE.height);
      // The frame's foot, in shares of the Desktop frame's height (the plates begin at OPENING.platesFrom, measured).
      const foot = (FILM_PAGE.height - pane.y) / pane.height;
      expect(foot).toBeLessThan(OPENING.platesFrom - 0.015);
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

  it('the touch marks are small and hollow: the film lays no light on the point\'s core, and the tap\'s ring is gone in a beat (D1851, 5)', () => {
    expect(BEAD_GLOW.radius[1]).toBeLessThan(0.035);
    expect(BEAD_GLOW.strength).toBeLessThanOrEqual(0.5);
    expect(BEAD_GLOW.hollow).toBeGreaterThan(0.3);
    expect(NOW_TAP.hollow).toBeGreaterThan(0.5);
    expect(NOW_TAP.strength).toBeLessThanOrEqual(0.6);
    expect(NOW_TAP.lasts).toBe(0.5);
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
    expect(shotState(cueFrame('hand:close')).layer.touch).toEqual({ kind: 'drag', share: 0 });
    expect(shotState(cueFrame('hand:turn') - 1).layer.touch!.kind).toBe('drag');
    expect(shotState(cueFrame('hand:turn')).layer.touch).toBeNull();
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
