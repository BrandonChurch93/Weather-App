// LAB, product first (D3470 film, Dec 18, 2026; look only, not passed). What the timing candidate promises, read
// from cut/cues.json, cut/CUTLIST.json and the shots' own states. A new file: no test that stood before is edited.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readJson, ROOT } from './helpers';

// The film page is handed these two by `npm run film`; the test hands in the same two from the files (as tests/film-shots.test.ts does).
Object.assign(globalThis, {
  __FILM_BLOCK__: readJson<{ film: unknown }>('config/showcase.json').film,
  __FILM_RECORDED__: readdirSync(join(ROOT, 'data', 'recorded')).filter((name) => /^\d{8}T\d{4}Z$/.test(name)).sort(),
});
import { CUTLIST, cue, cueFrame, shotAt } from '../src/film/timeline';
import { shotState } from '../src/film/shots';
import { filmHolds } from '../src/film/events';
import { APP_FRAMES, FILM_PAGE, PRODUCT_FIRST } from '../src/film/settings';

interface Scene { id: string; name: string; cues: Record<string, unknown>[] }
const sheet = readJson<{ track: string; map: string; scenes: Scene[] }>('cut/cues.json');
const map = readJson<{ source: { sha256: string } }>('cut/MAP.json');
const config = readJson<{ music: { sha256: string }; film: { realDataShot: string; maxShots: number } }>('config/showcase.json');

const desk = cueFrame('desk:dark');
const drop = cueFrame('sizes:desktop');
const everyFrame = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);
const routeOf = (address: string | null) => (address ?? '').split('?')[0].replace(/^\//, '');
const sizeOfAddress = (address: string | null) => new URLSearchParams((address ?? '').split('?')[1] ?? '').get('size');

describe('the film starts on the product', () => {
  it('frame 0 is desktop Now, the whole film frame, with its interface, on a hard cut', () => {
    const first = shotState(0);
    expect(routeOf(first.address)).toBe('now');
    expect(sizeOfAddress(first.address)).toBe('desktop');
    expect(first.interface).toBe(true);
    expect(first.camera.pane).toEqual({ x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height });
    expect(first.camera.move).toBe('hold');
    expect(cue('street:open').cut).toBe(true);
    expect(cue('street:open').frame).toBe(0);
  });

  it('an event of the app is fired on frame 0, so the picture moves on beat 1 by a cue and not only by the rain', () => {
    expect(cue('street:open').fires).toBe('gust');
  });

  it('no frame before the desk travels on the cloud with no interface (the slow opening is gone)', () => {
    for (const frame of everyFrame(0, desk)) {
      const state = shotState(frame);
      expect(state.interface, `frame ${frame}`).toBe(true);
      expect(state.address, `frame ${frame}`).not.toBeNull();
    }
  });

  it('no frame before the desk holds a street, a phone, a hand, a home screen icon or a body', () => {
    for (const frame of everyFrame(0, desk)) {
      const { layer } = shotState(frame);
      expect([layer.street, layer.phone, layer.icon, layer.bodies, layer.frost], `frame ${frame}`).toEqual([null, null, null, null, null]);
    }
  });

  it('no frame before the desk shows the app at iPhone size: no iPhone pane stands alone in the frame', () => {
    for (const frame of everyFrame(0, desk)) {
      const state = shotState(frame);
      expect(sizeOfAddress(state.address), `frame ${frame}`).not.toBe('iphone');
      expect(state.appFrame!.width, `frame ${frame}`).toBeGreaterThanOrEqual(APP_FRAMES.ipad.width);
    }
  });

  it('a desktop page covers the whole film frame on every frame before the desk; an iPad page fills its height on the stage', () => {
    for (const frame of everyFrame(0, desk)) {
      const state = shotState(frame);
      const pane = state.camera.pane!;
      if (sizeOfAddress(state.address) === 'desktop') {
        expect(pane.x, `frame ${frame}`).toBeLessThanOrEqual(1e-6);
        expect(pane.y, `frame ${frame}`).toBeLessThanOrEqual(1e-6);
        expect(pane.x + pane.width, `frame ${frame}`).toBeGreaterThanOrEqual(FILM_PAGE.width - 1e-6);
        expect(pane.y + pane.height, `frame ${frame}`).toBeGreaterThanOrEqual(FILM_PAGE.height - 1e-6);
        expect(state.layer.stage, `frame ${frame}`).toBeNull();
      } else {
        expect(sizeOfAddress(state.address), `frame ${frame}`).toBe('ipad');
        expect(pane.height, `frame ${frame}`).toBeCloseTo(FILM_PAGE.height, 6);
        expect(state.layer.stage, `frame ${frame}`).not.toBeNull();
      }
    }
  });
});

describe('bars 17 to 24 are new footage', () => {
  it('no screen of bars 17 to 24 is a screen of bars 1 to 16, and none is shown twice', () => {
    const before = new Set(everyFrame(0, drop).map((frame) => routeOf(shotState(frame).address)));
    const shots = CUTLIST.shots.filter((shot) => shot.from_frame >= drop && shot.from_frame < desk);
    const after = shots.map((shot) => routeOf(shotState(shot.from_frame).address));
    expect([...before].sort()).toEqual(['now', 'places', 'tonight', 'week']);
    expect(after).toEqual(['wind', 'sun', 'moon', 'map']);
    for (const route of after) expect(before.has(route), route).toBe(false);
    expect(new Set(after).size).toBe(after.length);
  });

  it('each shot of bars 17 to 24 holds one screen for its whole length and starts on a hard cut on beat 1', () => {
    for (const shot of CUTLIST.shots.filter((one) => one.from_frame >= drop && one.from_frame < desk)) {
      const routes = new Set(everyFrame(shot.from_frame, shot.to_frame).map((frame) => routeOf(shotState(frame).address)));
      expect(routes.size, shot.starts_on).toBe(1);
      expect(cue(shot.starts_on).beat, shot.starts_on).toBe(1);
      expect(cue(shot.starts_on).cut, shot.starts_on).toBe(true);
      expect(shot.frames, shot.starts_on).toBeGreaterThanOrEqual(273);
    }
  });

  it('the real-data shot is still the shot of film.realDataShot, alone with the line', () => {
    expect(config.film.realDataShot).toBe('tour:map');
    expect(shotAt(cueFrame('tour:dataline')).starts_on).toBe('tour:map');
    for (const frame of everyFrame(0, desk)) {
      if (shotAt(frame).starts_on !== 'tour:map') expect(shotState(frame).layer.line, `frame ${frame}`).toBeNull();
    }
  });

  it('every screen of PRODUCT_FIRST.screens starts a shot of the cut list, and the shots are no more than film.maxShots', () => {
    for (const id of Object.keys(PRODUCT_FIRST.screens)) expect(CUTLIST.shots.some((shot) => shot.starts_on === id), id).toBe(true);
    expect(CUTLIST.shots.length).toBeLessThanOrEqual(config.film.maxShots);
  });
});

describe('what the candidate leaves as it was', () => {
  it('the track is the Dec 4 track: the map and the config name one file, and the sheet names its path', () => {
    expect(map.source.sha256).toBe(config.music.sha256);
    expect(map.source.sha256.startsWith('a3720e1ed92c')).toBe(true);
    expect(sheet.track).toBe('audio/private/Weather App - Track - 1m50s.wav');
  });

  it('bow.shoot: three cues fire it, on 11.1, 13.3 and 43.2, each from a hold, and nothing fires it before 11.1', () => {
    const fired = CUTLIST.cues.filter((one) => one.fires === 'bow.shoot').map((one) => [one.id, one.at]);
    expect(fired).toEqual([['opens:bow', '11.1'], ['hand:bow', '13.3'], ['closeups:bow', '43.2']]);
    const holds = filmHolds().filter((hold) => hold.name === 'bow.shoot');
    expect(holds.map((hold) => hold.cue)).toEqual(['street:open', 'opens:arrive', 'closeups:back']);
    expect(holds[0].fromBars).toBe(0);
    for (const hold of holds) expect(hold.untilBars, hold.cue).not.toBeNull();
    for (const one of CUTLIST.cues.filter((c) => c.fires === 'bow.shoot')) expect(one.instant, one.id).toBe('launch; the landing is 1 beat later');
  });

  it('the desk, the close-ups and the end are the sheet of the base, cue for cue (join ff50c29f; the desk equal to main c09a6d0a3)', () => {
    const sorted = (value: unknown): unknown =>
      Array.isArray(value) ? value.map(sorted) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value as object).sort().map((key) => [key, sorted((value as Record<string, unknown>)[key])])) : value;
    const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(sorted(value))).digest('hex');
    const from = sheet.scenes.filter((scene) => ['desk', 'closeups', 'return'].includes(scene.id));
    expect(from.map((scene) => scene.id)).toEqual(['desk', 'closeups', 'return']);
    expect(hash(from).slice(0, 16)).toBe('c8b523bc12402c35');
    expect(hash(from[0])).toBe('a1a96bbb13baebbb0320a884d69f48f9584ec683f3f286d6bdc6ec48e43fb808');
    expect([cue('desk:dark').at, cue('desk:strike').at, cue('desk:dive').at]).toEqual(['25.1', '29.1', '31.1']);
  });

  it('the hours ahead: the hour runs 3 hours on from 12.1 to 12.3 and is back on 14.1, inside one shot with no cut', () => {
    expect(shotState(cueFrame('hand:turn')).hoursAhead).toBe(3);
    expect(shotState(cueFrame('hand:gust')).hoursAhead).toBe(0);
    expect(shotAt(cueFrame('hand:close')).starts_on).toBe('opens:arrive');
    expect(shotAt(cueFrame('sizes:phone')).starts_on).toBe('opens:arrive');
    expect(cue('hand:close').cut).toBe(false);
  });

  it('the frame on the hours ahead moves with no step: under 1.2% of the frame from one frame to the next, bars 9 to 16', () => {
    let most = 0;
    for (const frame of everyFrame(cueFrame('opens:arrive') + 1, drop)) {
      const [a, b] = [shotState(frame - 1).camera.pane!, shotState(frame).camera.pane!];
      most = Math.max(most, Math.abs(b.x - a.x) / FILM_PAGE.width, Math.abs(b.y - a.y) / FILM_PAGE.height, Math.abs(b.width - a.width) / FILM_PAGE.width);
    }
    expect(most).toBeLessThan(0.012);
    expect(most).toBeGreaterThan(0);
  });
});
