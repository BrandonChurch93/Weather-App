// A CHECK'S WORD FOR THE GLASS (`?glass=light`, `?glass=share`; src/world/glass/word.ts). Here: which addresses carry
// the word; that with no word written a body's soft masses are the very list it gave and no image is left out of the
// sea; that under a word a body of few masses is handed the shared count, its own first and unchanged; that a mass
// added reaches no pixel by the text's own formula; and that the page writes the word on a visitor's page alone.
// What the word saves a first visit is measured on a built page, not here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { glassWord, glassWordAsked, noGlassInSea, SHARED_MASSES, sharedMasses, visitorGlassWord } from '../src/world/glass/word';
import { ROOT } from './helpers';

const page = globalThis as { __glassWord?: string };
const few = [[0, 0, 0, 0.4], [0.3, 0.1, 0, 0.3]] as const;
afterEach(() => { delete page.__glassWord; });

describe("a check's word for the glass", () => {
  it('is read from the address as a whole word', () => {
    expect(glassWordAsked('?glass=light')).toBe('light');
    expect(glassWordAsked('?place=denver&glass=share&ask=2')).toBe('share');
    expect(glassWordAsked('')).toBeNull();
    expect(glassWordAsked('?glass=lighter')).toBeNull();
    expect(glassWordAsked('?glass=full')).toBeNull();
    expect(glassWordAsked('?noglass=light')).toBeNull();
  });

  it('a visitor\'s page writes `share` unless the address says `light` or `own`', () => {
    expect(visitorGlassWord('')).toBe('share');
    expect(visitorGlassWord('?place=denver&ask=2')).toBe('share');
    expect(visitorGlassWord('?glass=share')).toBe('share');
    expect(visitorGlassWord('?glass=light')).toBe('light');
    expect(visitorGlassWord('?glass=own')).toBeNull();
    expect(visitorGlassWord('?place=denver&glass=own&moves=film')).toBeNull();
    expect(visitorGlassWord('?glass=owner')).toBe('share');
    expect(visitorGlassWord('?glass=lighter')).toBe('share');
  });

  it('with no word written changes nothing: the list itself, and the sea keeps its images', () => {
    expect(glassWord()).toBeNull();
    expect(noGlassInSea()).toBe(false);
    expect(sharedMasses(few)).toBe(few);
    page.__glassWord = 'heavy';
    expect(glassWord()).toBeNull();
    expect(sharedMasses(few)).toBe(few);
  });

  it('under a word hands a body of few masses the shared count, its own first and as they were', () => {
    for (const word of ['share', 'light'] as const) {
      page.__glassWord = word;
      const given = sharedMasses(few);
      expect(given.length).toBe(SHARED_MASSES);
      expect(given.slice(0, few.length)).toEqual(few);
      expect(noGlassInSea()).toBe(word === 'light');
    }
    page.__glassWord = 'share';
    const many = Array.from({ length: 150 }, (_, n) => [n, 0, 0, 0.2] as const);
    expect(sharedMasses(many)).toBe(many);
    const eight = Array.from({ length: SHARED_MASSES }, (_, n) => [n, 0, 0, 0.2] as const);
    expect(sharedMasses(eight)).toBe(eight);
    const none: (readonly [number, number, number, number])[] = [];
    expect(sharedMasses(none)).toBe(none);
  });

  it('adds masses that reach no pixel: the share of each, by the text\'s formula, is nothing in a 32-bit number', () => {
    page.__glassWord = 'share';
    const added = sharedMasses(few).slice(few.length);
    for (const [x, y, z, size] of added) {
      expect(size).toBeGreaterThan(0); // never a mass of size 0: the text divides by it
      // A pixel of a body 50 m across at the body's own place, seen along any line that misses the mass by a metre.
      const away = Math.hypot(x, y, z) - 50;
      expect(Math.fround(1.7725 * size * Math.exp(-(away * away) / (size * size)))).toBe(0);
      // And seen straight through it, it is thinner than a ten-thousandth of a real mass.
      expect(1.7725 * size).toBeLessThan(1.7725 * few[1][3] * 1e-3);
    }
  });

  it('is written by the page on a visitor\'s page alone, and the glass\'s own text is not asked the word', () => {
    const main = readFileSync(join(ROOT, 'src/app/main.tsx'), 'utf8');
    expect(main).toContain('const glassWordNow = visitor ? visitorGlassWord(window.location.search) : null;');
    expect(main.match(/__glassWord\b/g)?.length).toBe(2); // the one line that writes it: its type and its name
    expect(readFileSync(join(ROOT, 'src/world/glass/shaders.ts'), 'utf8')).not.toMatch(/glassWord|noGlassInSea|sharedMasses/);
  });
});
