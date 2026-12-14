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
import { APP_FRAMES, FILM_PAGE, REAL_DATA_LINE, REAL_DATA_SCREEN } from '../src/film/settings';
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
    let last = 0;
    for (let frame = 0; frame < cueFrame('home:phone'); frame += 1) {
      const state = shotState(frame);
      expect(state.address).toBe('/now?size=desktop');
      expect(state.interface).toBe(false);
      expect(state.layer.street).toBeNull();
      expect(state.layer.phone).toBeNull();
      expect(state.layer.icon).toBeNull();
      expect(state.layer.stage).toBeNull();
      expect(layerTexts(state, { shortName: config.app.shortName })).toEqual([]);
      // Close: the app's frame is twice the film frame or more, and it goes on closing, never back.
      expect(state.camera.pane!.width).toBeGreaterThanOrEqual(FILM_PAGE.width * 2);
      expect(state.camera.pane!.width).toBeGreaterThanOrEqual(last);
      last = state.camera.pane!.width;
    }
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

  it('from 5.1 the frame pulls back to the whole Desktop frame by home:glint: a join, no step, and the app opens on a cut at iPhone size', () => {
    const from = cueFrame('home:phone');
    const wide = cueFrame('home:glint');
    const before = shotState(from - 1).camera.pane!;
    expect(Math.abs(shotState(from).camera.pane!.width - before.width) / before.width).toBeLessThan(0.005);
    for (let frame = from + 1; frame <= wide; frame += 1) {
      const a = shotState(frame - 1).camera.pane!;
      const b = shotState(frame).camera.pane!;
      expect(b.width).toBeLessThanOrEqual(a.width);
      expect((a.width - b.width) / a.width).toBeLessThan(0.05);
    }
    expect(shotState(wide).camera.pane).toEqual({ x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height });
    for (let frame = from; frame < cueFrame('opens:arrive'); frame += 1) {
      const state = shotState(frame);
      expect(state.address).toBe('/now?size=desktop');
      expect(state.interface).toBe(false);
      // The frame is never smaller than the film frame: no edge of the app's picture comes into it.
      expect(state.camera.pane!.width).toBeGreaterThanOrEqual(FILM_PAGE.width);
      expect(state.camera.pane!.x).toBeLessThanOrEqual(0);
      expect(state.camera.pane!.y).toBeLessThanOrEqual(0);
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
