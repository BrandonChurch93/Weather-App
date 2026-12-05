// `real-data-shot` (kit/spec/FILM.md, Tests the film adds): every frame that shows the real-data line lies inside one shot
// whose address carries the `recorded` parameter, and the id it names is a folder of data/recorded/.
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
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { shotState } from '../src/film/shots';
import { cue, FILM_FRAMES, shotAt } from '../src/film/timeline';

const config = readJson<AppConfig>('config/showcase.json');

describe('real-data-shot', () => {
  it('a recorded day is on disk', () => {
    expect(recorded.length).toBeGreaterThan(0);
  });

  it('every frame that shows the line lies inside the one shot film.realDataShot, whose address carries a recorded day on disk', () => {
    hand();
    const shots = new Set<number>();
    let shown = 0;
    for (let frame = 0; frame < FILM_FRAMES; frame += 1) {
      const state = shotState(frame);
      if (state.layer.line === null) continue;
      shown += 1;
      shots.add(state.shot);
      const shot = shotAt(frame);
      expect(shot.starts_on).toBe(film.realDataShot);
      expect(state.address).not.toBeNull();
      const id = new URL(state.address!, 'http://app.invalid/').searchParams.get('recorded');
      expect(id).not.toBeNull();
      expect(recorded).toContain(id);
      // The app reads the same id from the address.
      expect(parseAddress(state.address!, config).recorded).toBe(id);
    }
    expect(shots.size).toBe(1);
    expect(shown).toBeGreaterThan(0);
  });

  it('the line fades up over the half beat before tour:dataline, is full on it and stays to the cut', () => {
    hand();
    const line = cue('tour:dataline');
    const shot = shotAt(line.frame);
    expect(shotState(line.fade_from_frame!).layer.line).toBeNull();
    expect(shotState(line.fade_from_frame! + 1).layer.line!.opacity).toBeGreaterThan(0);
    for (let frame = line.frame; frame < shot.to_frame; frame += 1) expect(shotState(frame).layer.line!.opacity).toBe(1);
    expect(shot.to_frame).toBe(line.until_frame);
    expect(shotState(shot.to_frame).layer.line).toBeNull();
    let before = 0;
    for (let frame = line.fade_from_frame!; frame <= line.frame; frame += 1) {
      const strength = shotState(frame).layer.line?.opacity ?? 0;
      expect(strength).toBeGreaterThanOrEqual(before);
      before = strength;
    }
  });

  it('with no recorded day on disk the address carries none and no frame shows the line', () => {
    hand([]);
    for (let frame = 0; frame < FILM_FRAMES; frame += 1) {
      const state = shotState(frame);
      expect(state.layer.line).toBeNull();
      if (state.address !== null) expect(state.address.includes('recorded=')).toBe(false);
    }
    hand();
  });
});
