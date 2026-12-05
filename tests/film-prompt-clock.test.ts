// `prompt-clock` (kit/03-METHOD.md, The prompt opening): the typing frame for a frame number is the same on two runs.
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
import { readFileSync } from 'node:fs';
import { filesUnder } from './helpers';
import { promptClock, promptState } from '../src/film/shots/prompt';
import { shotState } from '../src/film/shots';
import { PROMPT } from '../src/film/settings';
import { FILM_FRAMES } from '../src/film/timeline';

describe('prompt-clock', () => {
  it('the typing frame for a frame number is the same on two runs, in any order', () => {
    const clock = promptClock();
    const first = Array.from({ length: clock.frames }, (_, frame) => JSON.stringify(promptState(frame)));
    const second: string[] = [];
    for (let frame = clock.frames - 1; frame >= 0; frame -= 1) second[frame] = JSON.stringify(promptState(frame));
    expect(second).toEqual(first);
  });

  it('a frame outside Part 0 is refused', () => {
    const clock = promptClock();
    expect(() => promptState(-1)).toThrow();
    expect(() => promptState(clock.frames)).toThrow();
    expect(() => promptState(1.5)).toThrow();
  });

  it('the body is the same on two runs too: frame number in, state out', () => {
    for (let frame = 0; frame < FILM_FRAMES; frame += 7) {
      expect(JSON.stringify(shotState(frame))).toBe(JSON.stringify(shotState(frame)));
    }
  });

  it('the fallback page and the skill show the same build steps', () => {
    const tool = readFileSync(join(ROOT, 'tools', 'film.mjs'), 'utf8');
    const titles = [...tool.matchAll(/\{ title: '([^']+)', detail:/g)].map((found) => found[1]);
    expect(titles).toEqual([...PROMPT.steps]);
  });

  it('nothing in src/film reads a timer', () => {
    const hits: string[] = [];
    for (const path of filesUnder(join(ROOT, 'src', 'film'))) {
      const code = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
      for (const found of code.matchAll(/Date\.now|new Date\(|performance\.now|setTimeout|setInterval|Math\.random/g)) hits.push(`${path.slice(ROOT.length + 1)}: ${found[0]}`);
    }
    expect(hits).toEqual([]);
  });
});
