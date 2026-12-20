// Search: a state after a name in the short form a newspaper and an older letter write (kit/spec/DATA.md 9.2).
//
// MEASURED Dec 19, 2026, on the list as it stands: the forms the Government Printing Office's Style Manual approved
// before it took the Postal Service's codes were tried after the largest place of each state, 45 forms. A state is
// read as its code, its whole name or the beginning of its name, and that read 40 of them ("Boston, Mass.",
// "Los Angeles, Calif.", "New York, N.Y."). Five found nothing: "Jacksonville, Fla.", "Fargo, N. Dak.",
// "Albuquerque, N. Mex.", "Sioux Falls, S. Dak." and "Charleston, W. Va.".
//   1. the five forms are pinned, each with its code;
//   2. text that finds no row and holds one after a name is read with the code;
//   3. so too before a ZIP code and the country;
//   4. every form of the manual finds the largest place of its state;
//   5. the form typed alone, or as the beginning of a longer word, is read as it was.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePlaces, placeAt, SEARCH_STATE_SHORT_FORMS, searchPlaces, withSubdivisions } from '../src/data/places';
import { STATE_NAMES } from '../src/data/states';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8');
const LIST = parsePlaces(withSubdivisions(JSON.parse(TEXT) as unknown));
const rows = (typed: string): string[] => searchPlaces(LIST, typed, STATE_NAMES).map((i) => `${placeAt(LIST, i).name} ${placeAt(LIST, i).state}`);

/** The approved forms of the manual, by state code. Alaska, Hawaii, Idaho, Iowa, Maine, Ohio and Utah have none. */
const MANUAL: Record<string, string> = {
  AL: 'Ala.', AZ: 'Ariz.', AR: 'Ark.', CA: 'Calif.', CO: 'Colo.', CT: 'Conn.', DC: 'D.C.', DE: 'Del.', FL: 'Fla.', GA: 'Ga.',
  IL: 'Ill.', IN: 'Ind.', KS: 'Kans.', KY: 'Ky.', LA: 'La.', MA: 'Mass.', MD: 'Md.', MI: 'Mich.', MN: 'Minn.', MS: 'Miss.',
  MO: 'Mo.', MT: 'Mont.', NC: 'N.C.', ND: 'N. Dak.', NE: 'Nebr.', NV: 'Nev.', NH: 'N.H.', NJ: 'N.J.', NM: 'N. Mex.', NY: 'N.Y.',
  OK: 'Okla.', OR: 'Oreg.', PA: 'Pa.', PR: 'P.R.', RI: 'R.I.', SC: 'S.C.', SD: 'S. Dak.', TN: 'Tenn.', TX: 'Tex.', VA: 'Va.',
  VT: 'Vt.', WA: 'Wash.', WI: 'Wis.', WV: 'W. Va.', WY: 'Wyo.',
};
/** The forms a newspaper writes where they are not the manual's. */
const PAPER: Record<string, string> = { KS: 'Kan.', NE: 'Neb.', OR: 'Ore.', ND: 'N.D.', SD: 'S.D.', NM: 'N.M.', WV: 'W.Va.' };

describe('Search: a state in a short form that is neither its code nor the beginning of its name (9.2)', () => {
  it('holds the five forms, each with its code', () => {
    expect(SEARCH_STATE_SHORT_FORMS).toEqual({ fla: 'FL', ndak: 'ND', nmex: 'NM', sdak: 'SD', wva: 'WV' });
  });

  it.each([
    ['Jacksonville, Fla.', 'jacksonville, fl'],
    ['jacksonville fla', 'jacksonville fl'],
    ['miami, fla', 'miami, fl'],
    ['st. petersburg, fla.', 'st. petersburg, fl'],
    ['Fargo, N. Dak.', 'fargo, nd'],
    ['fargo, n.dak.', 'fargo, nd'],
    ['fargo n dak', 'fargo nd'],
    ['fargo ndak', 'fargo nd'],
    ['Albuquerque, N. Mex.', 'albuquerque, nm'],
    ['albuquerque nmex', 'albuquerque nm'],
    ['Sioux Falls, S. Dak.', 'sioux falls, sd'],
    ['sioux falls s.dak', 'sioux falls sd'],
    ['Charleston, W. Va.', 'charleston, wv'],
    ['charleston, w.va.', 'charleston, wv'],
    ['charleston w va', 'charleston wv'],
    ['charleston wva', 'charleston wv'],
  ])('"%s" is read as "%s"', (typed, coded) => {
    expect(rows(coded).length).toBeGreaterThan(0);
    expect(rows(typed)).toEqual(rows(coded));
  });

  it.each([
    ['Miami, Fla. 33101', 'miami, fl 33101'],
    ['Miami, Fla., USA', 'miami, fl, usa'],
    ['miami fla 33101 usa', 'miami fl 33101 usa'],
    ['Charleston, W.Va. 25301', 'charleston, wv 25301'],
    ['morgantown w. va., united states', 'morgantown wv, united states'],
  ])('"%s" is read as "%s": before a ZIP code and the country', (typed, coded) => {
    expect(rows(coded).length).toBeGreaterThan(0);
    expect(rows(typed)).toEqual(rows(coded));
  });

  it('finds the largest place of each state by every form of the manual and of a newspaper', () => {
    const largest: Record<string, number> = {};
    for (let i = 0; i < LIST.count; i += 1) {
      const place = placeAt(LIST, i);
      const held = largest[place.state];
      if (held === undefined || (place.population ?? 0) > (placeAt(LIST, held).population ?? 0)) largest[place.state] = i;
    }
    let read = 0;
    for (const forms of [MANUAL, PAPER]) {
      for (const [code, form] of Object.entries(forms)) {
        const place = placeAt(LIST, largest[code]!);
        for (const typed of [`${place.name}, ${form}`, `${place.name} ${form}`, `${place.name}, ${form.replace(/\. /g, '.')}`, `${place.name} ${form.toLowerCase().replace(/[. ]/g, '')}`]) {
          expect(rows(typed)[0], typed).toBe(`${place.name} ${code}`);
          read += 1;
        }
      }
    }
    expect(read).toBe(208);
  }, 20_000);

  it.each([['fla.'], [', fla'], ['miami, flab'], ['miami flake'], ['miami, fla, fla'], ['s dak'], ['n dakota'], ['boise, fla.']])('"%s" finds nothing', (typed) => {
    expect(rows(typed)).toEqual([]);
  });

  it('reads text that finds rows as it was', () => {
    expect(rows('w va')[0]).toBe('West Valley City UT');
    expect(rows('fla')[0]).toBe('Flagstaff AZ');
    expect(rows('miami, flo')[0]).toBe('Miami FL');
    expect(rows('miami, fl')[0]).toBe('Miami FL');
  });
});
