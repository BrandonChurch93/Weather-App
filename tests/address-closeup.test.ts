// The close-up's share in the address (Q47; the seam, on the lead's word of Dec 6, 2026, 1:02 AM MT, in the keeper's place):
// `closeup=<0..1>` beside `diag=closeup`, read in capture only, written back by `formatQuery`, left out when null.
import { describe, expect, it } from 'vitest';
import { formatAddress, formatQuery, parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const CAPTURE = '/now?kind=thunderstorm&size=desktop&mode=capture&diag=closeup';

describe('the close-up\'s share in the address', () => {
  it('absent, it is null: the whole close-up', () => {
    expect(parseAddress(CAPTURE, config).closeup).toBeNull();
    expect(parseAddress('/now', config).closeup).toBeNull();
  });

  it('in capture, closeup=0, 0.5 and 1 give those numbers', () => {
    expect(parseAddress(`${CAPTURE}&closeup=0`, config).closeup).toBe(0);
    expect(parseAddress(`${CAPTURE}&closeup=0.5`, config).closeup).toBe(0.5);
    expect(parseAddress(`${CAPTURE}&closeup=0.652`, config).closeup).toBe(0.652);
    expect(parseAddress(`${CAPTURE}&closeup=1`, config).closeup).toBe(1);
  });

  it('a number outside 0 to 1, and a word that is no plain number, are null as `fraction` gives them: not clamped, not guessed', () => {
    for (const word of ['2', '1.01', '-0.5', 'half', '', '.5', '1e-1', '0,5', 'NaN']) expect(parseAddress(`${CAPTURE}&closeup=${word}`, config).closeup, word).toBeNull();
  });

  it('outside capture it is null, whatever the address says', () => {
    expect(parseAddress('/now?kind=thunderstorm&diag=closeup&closeup=0.5', config).closeup).toBeNull();
    expect(parseAddress('/now?mode=autopilot&closeup=0.5', config).closeup).toBeNull();
  });

  it('formatQuery writes it back, leaves it out when null, and the address round-trips', () => {
    for (const share of [0, 0.5, 1]) {
      const address = parseAddress(`${CAPTURE}&closeup=${share}`, config);
      expect(new URLSearchParams(formatQuery(address)).get('closeup')).toBe(String(share));
      expect(parseAddress(formatAddress(address), config)).toEqual(address);
    }
    expect(new URLSearchParams(formatQuery(parseAddress(CAPTURE, config))).has('closeup')).toBe(false);
    expect(new URLSearchParams(formatQuery(parseAddress('/now', config))).has('closeup')).toBe(false);
  });
});
