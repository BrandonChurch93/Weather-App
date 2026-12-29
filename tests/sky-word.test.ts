// A CHECK'S WORD FOR THE SKY NOW (`?sky=cloudy`; src/data/skyword.ts). Here: which addresses carry the word; that with
// no word written none is read; how an icon's address is read under it; and that the page writes the word on a
// visitor's page alone. What the sky under the word costs a first visit is measured on a built page, not here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cloudyIcon, skyWord, skyWordAsked } from '../src/data/skyword';
import { ROOT } from './helpers';

const page = globalThis as { __skyWord?: string };
afterEach(() => { delete page.__skyWord; });

describe("a check's word for the sky now", () => {
  it('is read from the address as a whole word', () => {
    expect(skyWordAsked('?sky=cloudy')).toBe('cloudy');
    expect(skyWordAsked('?place=denver&sky=cloudy&ask=2')).toBe('cloudy');
    expect(skyWordAsked('')).toBeNull();
    expect(skyWordAsked('?sky=cloudier')).toBeNull();
    expect(skyWordAsked('?sky=clear')).toBeNull();
    expect(skyWordAsked('?nosky=cloudy')).toBeNull();
  });

  it('with no word written there is none', () => {
    expect(skyWord()).toBeNull();
    page.__skyWord = 'stormy';
    expect(skyWord()).toBeNull();
    page.__skyWord = 'cloudy';
    expect(skyWord()).toBe('cloudy');
  });

  it('reads an icon as the mostly cloudy sky of the same day or night', () => {
    expect(cloudyIcon('https://api.weather.gov/icons/land/night/few?size=medium')).toBe('https://api.weather.gov/icons/land/night/bkn?size=medium');
    expect(cloudyIcon('https://api.weather.gov/icons/land/day/sct/rain_showers,30?size=small')).toBe('https://api.weather.gov/icons/land/day/bkn?size=medium');
    expect(cloudyIcon(null)).toBe('https://api.weather.gov/icons/land/day/bkn?size=medium');
    expect(cloudyIcon('not an address')).toBe('https://api.weather.gov/icons/land/day/bkn?size=medium');
  });

  it('is written by the page on a visitor\'s page alone, and read where the condition now is made', () => {
    const main = readFileSync(join(ROOT, 'src/app/main.tsx'), 'utf8');
    expect(main).toContain('const skyWordNow = visitor ? skyWordAsked(window.location.search) : null;');
    expect(main.match(/__skyWord\b/g)?.length).toBe(2); // the one line that writes it: its type and its name
    const users = ['src/data/values.ts'];
    for (const file of users) expect(readFileSync(join(ROOT, file), 'utf8')).toContain('skyWord()');
  });
});
