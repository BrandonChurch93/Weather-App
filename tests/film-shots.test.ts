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
import { APP_FRAMES, FILM_PAGE, HOME_MOTION, REAL_DATA_LINE, REAL_DATA_SCREEN } from '../src/film/settings';
import { layerTexts } from '../src/film/texts';
import { SHOT_STATES, shotState, streetFrame } from '../src/film/shots';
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

  it('the street is the fallback, its stand-ins named in the state with no word of them on the frame, and the app is not in the picture there', () => {
    for (let frame = 0; frame < cueFrame('home:phone'); frame += 1) {
      const state = shotState(frame);
      expect(state.address).toBeNull();
      expect(state.layer.street).toEqual(streetFrame(frame));
      expect(state.layer.street!.fallback).toBe(true);
      expect(state.layer.street!.label).toContain('Stand-ins: phone solid');
      expect(layerTexts(state, { shortName: config.app.shortName })).toEqual([]);
      expect(state.layer.phone!.screen).toBe('asleep');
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

  it('the icon on the home screen carries the app\'s short name and swells until it fills the pane', () => {
    const tap = shotState(cueFrame('home:tap'));
    expect(tap.layer.icon!.labelKey).toBe('app.shortName');
    expect(tap.layer.icon!.swell).toBe(0);
    const last = shotState(cueFrame('opens:arrive') - 1);
    expect(last.layer.icon!.swell).toBeGreaterThan(0.99);
    // On the app's first frames the swollen icon still lies over the pane and clears: the app comes up under it.
    const arrive = shotState(cueFrame('opens:arrive'));
    expect(arrive.layer.icon!.swell).toBe(1);
    expect(arrive.layer.icon!.cover).toBe(1);
    expect(arrive.layer.icon!.rect).toEqual(arrive.layer.phone!.pane);
    let cover = 1.0001;
    const clear = Math.ceil((137 / 4) * HOME_MOTION.clearBeats);
    for (let frame = cueFrame('opens:arrive'); frame < cueFrame('opens:arrive') + clear; frame += 1) {
      const now = shotState(frame).layer.icon!.cover!;
      expect(now).toBeLessThan(cover);
      cover = now;
    }
    expect(cover).toBeLessThan(0.05);
    expect(shotState(cueFrame('opens:arrive') + clear).layer.icon).toBeNull();
    expect(shotState(cueFrame('opens:rain')).layer.icon).toBeNull();
    expect(shotState(cueFrame('opens:arrive')).address).toContain('size=iphone');
  });

  it("the cloud breathes across the join: no step at either end, largest before the app's first frame, falling at its fastest on it", () => {
    const arrive = cueFrame('opens:arrive');
    const beat = 137 / 4;
    const half = (beat * HOME_MOTION.breathBeats) / 2;
    const largest = arrive - beat * HOME_MOTION.breathLead;
    const at = (frame: number) => shotState(frame).layer.icon?.cloudBreath ?? 0;
    expect(at(cueFrame('home:tap'))).toBe(0);
    expect(at(Math.floor(largest - half))).toBeLessThan(0.001);
    expect(at(Math.round(largest))).toBeGreaterThan(HOME_MOTION.breathSize * 0.99);
    expect(at(Math.ceil(largest + half))).toBeLessThan(0.001);
    for (let frame = Math.ceil(largest - half) + 1; frame <= Math.floor(largest); frame += 1) expect(at(frame)).toBeGreaterThan(at(frame - 1));
    for (let frame = Math.ceil(largest) + 1; frame < largest + half; frame += 1) expect(at(frame)).toBeLessThan(at(frame - 1));
    // On the cue the breath is half gone and moving: a frame of it is not under a 30th of the whole.
    expect(at(arrive)).toBeGreaterThan(HOME_MOTION.breathSize * 0.3);
    expect(at(arrive)).toBeLessThan(HOME_MOTION.breathSize * 0.7);
    expect(at(arrive - 1) - at(arrive + 1)).toBeGreaterThan(HOME_MOTION.breathSize / 15);
    // It is over while the icon still lies on the app, and the clearing starts at speed.
    expect(largest + half).toBeLessThan(arrive + beat * HOME_MOTION.clearBeats);
    expect(shotState(arrive + 3).layer.icon!.cover!).toBeLessThan(0.9);
    expect(HOME_MOTION.breathSize).toBeGreaterThan(0.03);
    expect(HOME_MOTION.breathSize).toBeLessThanOrEqual(0.12);
  });

  it('the ripple of the press runs for one beat from the tap and is gone before the swell ends', () => {
    const tap = cueFrame('home:tap');
    const beat = (cueFrame('opens:arrive') - tap) / 2;
    expect(shotState(tap).layer.touch).toEqual({ kind: 'tap', share: 0 });
    expect(shotState(tap + Math.floor(beat / 2)).layer.touch!.share).toBeGreaterThan(0.4);
    // A beat is a quarter of a bar (34.25 frames); the two beats of the swell are 68 whole frames.
    expect(shotState(tap + Math.ceil(beat) + 1).layer.touch).toBeNull();
    expect(shotState(cueFrame('opens:arrive') - 1).layer.touch).toBeNull();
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
