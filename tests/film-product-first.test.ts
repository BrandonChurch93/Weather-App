// LAB, product first (D3470 film, Dec 18, 2026; look only, not passed). What the timing candidate promises, read
// from cut/cues.json, cut/CUTLIST.json and the shots' own states. A new file: no test that stood before is edited.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { readJson, ROOT } from './helpers';

// The film page is handed these two by `npm run film`; the test hands in the same two from the files (as tests/film-shots.test.ts does).
Object.assign(globalThis, {
  __FILM_BLOCK__: readJson<{ film: unknown }>('config/showcase.json').film,
  __FILM_RECORDED__: readdirSync(join(ROOT, 'data', 'recorded')).filter((name) => /^\d{8}T\d{4}Z$/.test(name)).sort(),
});
import { CUTLIST, cue, cueFrame, shotAt } from '../src/film/timeline';
import { shotState } from '../src/film/shots';
import { cuesForTheApp, filmHolds } from '../src/film/events';
import { captureNames } from '../src/film/names';
import { APP_FRAMES, FILM_PAGE, HAND_HOURS, PRODUCT_FIRST } from '../src/film/settings';

interface Scene { id: string; name: string; cues: Record<string, unknown>[] }
const sheet = readJson<{ track: string; map: string; scenes: Scene[] }>('cut/cues.json');
const map = readJson<{ source: { sha256: string } }>('cut/MAP.json');
const config = readJson<{ music: { sha256: string }; film: { realDataShot: string; maxShots: number } }>('config/showcase.json');

const desk = cueFrame('desk:dark');
const drop = cueFrame('sizes:desktop');
const everyFrame = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);
const readText = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const routeOf = (address: string | null) => (address ?? '').split('?')[0].replace(/^\//, '');
const sizeOfAddress = (address: string | null) => new URLSearchParams((address ?? '').split('?')[1] ?? '').get('size');

describe('the film starts on the product', () => {
  it('frame 0 is the week at desktop size, the whole film frame, with its interface, on a hard cut', () => {
    const first = shotState(0);
    expect(routeOf(first.address)).toBe('week');
    expect(sizeOfAddress(first.address)).toBe('desktop');
    expect(first.interface).toBe(true);
    expect(first.camera.pane).toEqual({ x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height });
    expect(first.camera.move).toBe('hold');
    expect(cue('street:open').cut).toBe(true);
    expect(cue('street:open').frame).toBe(0);
  });

  it('an event of the app is fired on frame 0, so the picture moves on beat 1 by a cue: the drops of the week\'s rainy days', () => {
    expect(cue('street:open').fires).toBe('drip');
    expect(cue('street:open').on).toBe('this week, rainy days');
    const first = cuesForTheApp()[0];
    expect([first.name, first.atBars, first.lengthBeats, first.on]).toEqual(['drip', 0, 4, 'this week, rainy days']);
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

describe('no screen is shown twice before the desk', () => {
  it('Now is shown once: every frame of Now lies in the one shot of opens:arrive, and that shot shows nothing else', () => {
    const shot = CUTLIST.shots.find((one) => one.starts_on === 'opens:arrive')!;
    expect([shot.from, shot.to]).toEqual(['9.1', '17.1']);
    for (const frame of everyFrame(0, desk)) {
      const inside = frame >= shot.from_frame && frame < shot.to_frame;
      expect(routeOf(shotState(frame).address) === 'now', `frame ${frame}`).toBe(inside);
    }
    expect(Object.values(PRODUCT_FIRST.screens).some((screen) => screen.route === 'now')).toBe(false);
  });

  it('each shot before the desk holds one screen, and no two shots hold the same screen', () => {
    const shots = CUTLIST.shots.filter((one) => one.from_frame < desk);
    const held = shots.map((shot) => {
      const routes = new Set(everyFrame(shot.from_frame, shot.to_frame).map((frame) => routeOf(shotState(frame).address)));
      expect(routes.size, shot.starts_on).toBe(1);
      return [...routes][0];
    });
    expect(held).toEqual(['week', 'tonight', 'humidity', 'pressure', 'now', 'wind', 'sun', 'moon', 'map']);
    expect(new Set(held).size).toBe(held.length);
  });

  it('no lightning before 29.1: no frame before the desk is Places (the Atlanta jar holds a bolt) or a storm\'s screen, and no cue before desk:strike fires lightning', () => {
    for (const frame of everyFrame(0, desk)) expect(['places', 'storm', 'warning'], `frame ${frame}`).not.toContain(routeOf(shotState(frame).address));
    const strike = cueFrame('desk:strike');
    expect(cue('desk:strike').at).toBe('29.1');
    for (const one of CUTLIST.cues.filter((c) => c.frame < strike)) expect(String(one.fires ?? ''), one.id).not.toMatch(/^lightning/);
  });
});

describe('the frame never moves on a page before the desk', () => {
  it('every frame of a shot has the pane of the shot\'s first frame, so no edge of the frame ever crosses a word or a sculpture', () => {
    for (const shot of CUTLIST.shots.filter((one) => one.from_frame < desk)) {
      const first = shotState(shot.from_frame).camera.pane;
      for (const frame of everyFrame(shot.from_frame, shot.to_frame)) {
        const state = shotState(frame);
        expect(state.camera.pane, `frame ${frame}`).toEqual(first);
        expect(state.camera.move, `frame ${frame}`).toBe('hold');
      }
    }
  });

  it('every page is whole in the frame: the pane is never taller than the frame and never starts above or left of it', () => {
    for (const frame of everyFrame(0, desk)) {
      const pane = shotState(frame).camera.pane!;
      expect(pane.height, `frame ${frame}`).toBeCloseTo(FILM_PAGE.height, 6);
      expect(pane.width, `frame ${frame}`).toBeLessThanOrEqual(FILM_PAGE.width + 1e-6);
      expect(pane.x, `frame ${frame}`).toBeGreaterThanOrEqual(-1e-6);
      expect(pane.y, `frame ${frame}`).toBeCloseTo(0, 6);
    }
  });
});

describe('Preview 27, the fixes of Dec 19, 2026 (look only, not passed)', () => {
  it('the Sun is at iPad size on every frame of its shot: the desktop page cuts the sun\'s reflection at its foot', () => {
    expect(PRODUCT_FIRST.screens['tour:sun']).toEqual({ route: 'sun', size: 'ipad' });
    for (const frame of everyFrame(cueFrame('tour:sun'), cueFrame('tour:moon'))) {
      const state = shotState(frame);
      expect(routeOf(state.address), `frame ${frame}`).toBe('sun');
      expect(sizeOfAddress(state.address), `frame ${frame}`).toBe('ipad');
    }
  });
});

describe('the ring of hours: the hour that is carried, and the touch', () => {
  it('Now is at iPad size, the layout with the ring of hours and the marks the touch rides (src/ui/screens/now/ring.tsx)', () => {
    expect(PRODUCT_FIRST.now.size).toBe('ipad');
    for (const frame of everyFrame(cueFrame('opens:arrive'), drop)) expect(sizeOfAddress(shotState(frame).address), `frame ${frame}`).toBe('ipad');
    const ring = readText('src/ui/screens/now/ring.tsx');
    expect(ring).toContain('data-touch="ring"');
    expect(ring).toContain('data-touch="now"');
    expect(readText('src/ui/screens/now/ipad.tsx')).toContain('ringType(');
    expect(readText('src/ui/screens/now/desktop.tsx')).not.toContain('ringType(');
  });

  it('the mark presses on hand:close, is carried to hand:turn, lets go, closes on NOW and taps it on hand:now; then it is gone', () => {
    const [close, turn, now, bow] = [cueFrame('hand:close'), cueFrame('hand:turn'), cueFrame('hand:now'), cueFrame('hand:bow')];
    expect(shotState(close - 1).layer.touch).toBeNull();
    expect(shotState(close).layer.touch).toMatchObject({ kind: 'drag', share: 0, press: 0 });
    for (const frame of everyFrame(close + 1, turn)) {
      const [before, here] = [shotState(frame - 1).layer.touch!, shotState(frame).layer.touch!];
      expect(here.kind, `frame ${frame}`).toBe('drag');
      expect(here.share, `frame ${frame}`).toBeGreaterThan(before.share);
      expect(here.press!, `frame ${frame}`).toBeGreaterThanOrEqual(before.press!);
    }
    expect(shotState(turn - 1).layer.touch!.press).toBe(1);
    expect(shotState(turn).layer.touch!.kind).toBe('release');
    expect(shotState(now - 1).layer.touch!.kind).toBe('gather');
    for (const frame of everyFrame(now, bow)) expect(shotState(frame).layer.touch!.kind, `frame ${frame}`).toBe('tap');
    for (const frame of everyFrame(bow, drop)) expect(shotState(frame).layer.touch, `frame ${frame}`).toBeNull();
    for (const frame of everyFrame(0, close)) expect(shotState(frame).layer.touch, `frame ${frame}`).toBeNull();
  });

  it('the app is told of the touch in its own words: the ring down on hand:close and dragged after, NOW down on hand:now', () => {
    const [close, turn, now] = [cueFrame('hand:close'), cueFrame('hand:turn'), cueFrame('hand:now')];
    expect(captureNames(close).touch).toEqual({ control: 'ring', state: 'down' });
    expect(captureNames(close + 1).touch).toEqual({ control: 'ring', state: 'drag' });
    expect(captureNames(turn - 1).touch).toEqual({ control: 'ring', state: 'drag' });
    expect(captureNames(turn).touch).toBeNull();
    expect(captureNames(now).touch).toEqual({ control: 'now', state: 'down' });
    expect(captureNames(close - 1).touch).toBeNull();
  });

  it('the hour is carried with the mark: it grows on every frame of the carry and is whole where the mark lets go', () => {
    const [close, turn] = [cueFrame('hand:close'), cueFrame('hand:turn')];
    expect(shotState(close).hoursAhead).toBe(0);
    for (const frame of everyFrame(close + 1, turn + 1)) expect(shotState(frame).hoursAhead, `frame ${frame}`).toBeGreaterThan(shotState(frame - 1).hoursAhead);
    expect(shotState(turn).hoursAhead).toBe(HAND_HOURS);
  });
});

describe('bars 17 to 24 are new footage', () => {
  it('no screen of bars 17 to 24 is a screen of bars 1 to 16, and none is shown twice', () => {
    const before = new Set(everyFrame(0, drop).map((frame) => routeOf(shotState(frame).address)));
    const shots = CUTLIST.shots.filter((shot) => shot.from_frame >= drop && shot.from_frame < desk);
    const after = shots.map((shot) => routeOf(shotState(shot.from_frame).address));
    expect([...before].sort()).toEqual(['humidity', 'now', 'pressure', 'tonight', 'week']);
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

  // RESTATED Dec 18, 2026, 6:52 AM MT (the film seat, by the lead's word of 6:45 AM; look only, not passed): the number is
  // HAND_HOURS, whatever whole hour it lands on, and the landing is held as a whole hour of the capture's day (now is
  // 7:42 PM) past the 8:30 PM sunset. Before: the literal 3 (this seat, 2:40 AM today), then the literal 1.8 (6:20 AM).
  it('the hours ahead: the hour runs on to a whole hour past sunset from 12.1 to 12.3 and is back on 14.1, inside one shot with no cut', () => {
    expect(shotState(cueFrame('hand:turn')).hoursAhead).toBe(HAND_HOURS);
    const lands = 19 + 42 / 60 + shotState(cueFrame('hand:turn')).hoursAhead;
    expect(lands).toBe(Math.round(lands));
    expect(lands).toBeGreaterThan(20.5);
    // It stays there, on the hour, until the tap on NOW, and is on its way back after it.
    expect(shotState(cueFrame('hand:now') - 1).hoursAhead).toBe(HAND_HOURS);
    expect(shotState(cueFrame('hand:now') + 30).hoursAhead).toBeLessThan(HAND_HOURS);
    expect(shotState(cueFrame('hand:gust')).hoursAhead).toBe(0);
    expect(shotAt(cueFrame('hand:close')).starts_on).toBe('opens:arrive');
    expect(shotAt(cueFrame('sizes:phone')).starts_on).toBe('opens:arrive');
    expect(cue('hand:close').cut).toBe(false);
  });
});
