// Search (kit DATA 9.2) read a state only after a comma: "boise idaho" and "kansas city mo" found nothing and the
// page said "No city by that name." MEASURED Dec 16, 2026, 2:04 AM MT. Where the text with no comma finds no place,
// its last words are now read as the state. No text that found a place before finds another one.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parsePlaces, searchPlaces } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const places = parsePlaces(JSON.parse(readFileSync(join(__dirname, '..', 'data/places/places.json'), 'utf8')));
const rows = (typed: string): string[] => searchPlaces(places, typed, STATE_NAMES).map((i) => `${places.name[i]} ${places.state[i]}`);

describe('Search: a state typed with no comma', () => {
  it('reads the last word as a state code', () => {
    expect(rows('boise id')[0]).toBe('Boise ID');
    expect(rows('kansas city mo')[0]).toBe('Kansas City MO');
    expect(rows('kansas city ks')[0]).toBe('Kansas City KS');
    expect(rows('washington dc')[0]).toBe('Washington DC');
    expect(rows('portland me')[0]).toBe('Portland ME');
  });
  it('reads the last words as a state name, whole or begun', () => {
    expect(rows('boise idaho')[0]).toBe('Boise ID');
    expect(rows('boise ida')[0]).toBe('Boise ID');
    expect(rows('portland maine')[0]).toBe('Portland ME');
    expect(rows('charleston south carolina')[0]).toBe('Charleston SC');
    expect(rows('new york new york')[0]).toBe('New York NY');
    expect(rows('st louis missouri')[0]).toBe('St. Louis MO');
  });
  it('gives every row the state that was typed', () => {
    expect(rows('springfield il').every((row) => row.endsWith(' IL'))).toBe(true);
    expect(rows('springfield il')[0]).toBe('Springfield IL');
  });
  it('leaves text that finds a place as it was', () => {
    expect(rows('new york')[0]).toBe('New York NY');
    expect(rows('lake ar').every((row) => row.startsWith('Lake Ar'))).toBe(true);
    expect(rows('Sea')).toEqual(['Seattle WA', 'SeaTac WA', 'Seaside CA', 'Seal Beach CA', 'Searcy AR', 'Seagoville TX']);
    expect(rows('Sea, OR')[0]).toBe('Seaside OR');
  });
  it('a state alone, or words that name no place and no state, still find nothing', () => {
    for (const typed of ['west virginia', 'north carolina', 'new mexico', 'zzzz', 'zzzz id', 'jackson hole', 'martha v']) expect(rows(typed), typed).toEqual([]);
  });
});
