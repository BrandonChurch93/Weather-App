// The place that stands (the lead's ruling of 6:10 PM, Dec 11, 2026; DATA's word `place.id`): a set that does not
// hold the place an address asks for answers with its own place, and the address the interface is DRAWN for
// (`addressDrawn`, src/ui/frame/states.ts) is then of that place, so what a visitor reads and what a control acts on
// are one place. The store's address is not changed: the bar of the browser keeps what was asked for.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { addressDrawn } from '../src/ui/frame/states';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const address = (path: string): Address => parseAddress(`${path}&mode=capture`, config);
/** Values that say whose numbers they are, as the value source does with `place.id`. */
const of = (id: string | null, state: string | null = null) => ({
  state,
  instantMs: 0,
  get: (name: string) => (name === 'place.id' && id !== null ? { text: id, spoken: id, raw: id } : undefined),
});

describe('the address drawn is of the place that stands', () => {
  it('a set that answers with its own place: the address drawn is of that place, and the address asked is left as it was', () => {
    const asked = address('/now?place=phoenix-az');
    const drawn = addressDrawn(asked, of('denver-co'));
    expect(asked.place).toBe('phoenix-az');
    expect(drawn.place).toBe('denver-co');
    expect(drawn).toEqual({ ...asked, place: 'denver-co' });
  });

  it('the place asked for stands: the same address, the same object', () => {
    const asked = address('/now?place=denver-co');
    expect(addressDrawn(asked, of('denver-co'))).toBe(asked);
  });

  it('values that say no place (not come yet, or a set that names none): the address as asked', () => {
    const asked = address('/now?place=phoenix-az');
    expect(addressDrawn(asked, of(null))).toBe(asked);
    expect(addressDrawn(asked, { state: null, instantMs: 0 })).toBe(asked);
  });

  it('on the Map too: the chip chosen is the place that stands', () => {
    const asked = address('/map?place=phoenix-az');
    expect(addressDrawn(asked, of('denver-co'))).toMatchObject({ route: 'map', place: 'denver-co' });
  });

  it('with the fall-back of no-storm both hold: the Map\'s route and the place that stands', () => {
    const asked = address('/storm?place=phoenix-az');
    expect(addressDrawn(asked, of('denver-co', 'no-storm'))).toMatchObject({ route: 'map', storm: null, place: 'denver-co' });
  });
});
