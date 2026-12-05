// `real-data-words` (kit/spec/FILM.md, Tests the film adds): the line on the frame equals `film.realDataLine` character for
// character, and the film's layer draws no other text on that shot.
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
import { shotState } from '../src/film/shots';
import { layerTexts } from '../src/film/texts';
import { CUTLIST, FILM_FRAMES } from '../src/film/timeline';

const names = { shortName: readJson<{ app: { shortName: string } }>('config/showcase.json').app.shortName };

describe('real-data-words', () => {
  it('the words are the ruling\'s, with no full stop', () => {
    expect(film.realDataLine).toBe('Real data from the National Weather Service API and NOAA');
  });

  it('the line on every frame that shows it equals film.realDataLine character for character', () => {
    let shown = 0;
    for (let frame = 0; frame < FILM_FRAMES; frame += 1) {
      const line = shotState(frame).layer.line;
      if (line === null) continue;
      shown += 1;
      expect(line.text).toBe(film.realDataLine);
      expect([...line.text]).toEqual([...film.realDataLine]);
      expect(line.textKey).toBe('film.realDataLine');
    }
    expect(shown).toBeGreaterThan(0);
  });

  it('the film\'s layer draws no other text on that shot', () => {
    const shot = CUTLIST.shots.find((s) => s.starts_on === film.realDataShot)!;
    for (let frame = shot.from_frame; frame < shot.to_frame; frame += 1) {
      const state = shotState(frame);
      expect(layerTexts(state, names)).toEqual(state.layer.line ? [film.realDataLine] : []);
    }
  });

  it('no frame outside that shot shows the words', () => {
    const shot = CUTLIST.shots.find((s) => s.starts_on === film.realDataShot)!;
    for (let frame = 0; frame < FILM_FRAMES; frame += 1) {
      if (frame >= shot.from_frame && frame < shot.to_frame) continue;
      expect(layerTexts(shotState(frame), names)).not.toContain(film.realDataLine);
    }
  });
});
