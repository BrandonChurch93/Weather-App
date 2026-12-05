// `prompt-text` (kit/03-METHOD.md, The prompt opening): the text on the last typing frame equals `film.promptText` exactly.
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
import { promptClock, promptState } from '../src/film/shots/prompt';

describe('prompt-text', () => {
  it('the config text is the 47 characters of the brief, three of them U+2026, with no full stop', () => {
    const characters = [...film.promptText];
    expect(characters.length).toBe(47);
    expect(characters.filter((c) => c === '\u2026').length).toBe(3);
    expect(film.promptText.endsWith('.')).toBe(false);
  });

  it('the text on the last typing frame equals film.promptText exactly', () => {
    const clock = promptClock();
    expect(promptState(clock.lastTypingFrame).typed).toBe(film.promptText);
    expect(promptState(clock.lastTypingFrame - 1).typed).not.toBe(film.promptText);
    expect(promptState(clock.frames - 1).typed).toBe(film.promptText);
  });

  it('every frame shows the text so far, character for character, and never a character that is not in it', () => {
    const clock = promptClock();
    let before = 0;
    for (let frame = 0; frame < clock.frames; frame += 1) {
      const state = promptState(frame);
      expect(film.promptText.startsWith(state.typed)).toBe(true);
      expect([...state.typed].length).toBe(state.characters);
      expect(state.characters - before === 0 || state.characters - before === 1).toBe(true);
      before = state.characters;
    }
    expect(before).toBe(47);
  });

  it('the first frame is empty and the text is sent only after it is whole', () => {
    const clock = promptClock();
    expect(promptState(0).typed).toBe('');
    expect(clock.sentFrame).toBeGreaterThan(clock.lastTypingFrame);
    expect(promptState(clock.sentFrame - 1).sent).toBe(false);
    expect(promptState(clock.sentFrame).sent).toBe(true);
  });
});
