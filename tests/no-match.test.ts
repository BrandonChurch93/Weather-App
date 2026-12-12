// Search with typed text that matches no city. kit/spec/SCREENS.md 5, `no-match`: "the list holds two lines of plain
// type and no rows ... 'No city by that name.' then 'Try a city in the United States.'". Before this file no set of
// values ever raised the state: a visitor who typed a name the list does not hold saw an empty list and no word.
// Held here: the source raises `no-match` on Search alone, only for text of two letters or more, only once the list
// is read, and never over a state the address asks for; the frame then says the two lines in the list's slot.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { stateView } from '../src/ui/frame/states';
import type { Values } from '../src/ui/screens/contract';

const config = loadConfig();
const INSTANT = Date.parse(config.showcase.moment);
const list = async () => JSON.parse(readFileSync(join(__dirname, '..', 'data/places/places.json'), 'utf8')) as unknown;
/** The values of an address once the place list is read, as the source's own Search tests read them. */
async function valuesAt(route: string) {
  const address = parseAddress(route, config);
  const source = createSource(config, address, { places: list });
  await source.load(address);
  source.values(address, INSTANT).count('result');
  await new Promise<void>((resolve) => queueMicrotask(resolve));
  await list();
  await Promise.resolve();
  return { address, values: source.values(address, INSTANT) };
}

describe('Search with text no city answers to: the `no-match` state and its words', () => {
  it('text that matches no city: `no-match`, no rows, and the frame says the two lines in the list', async () => {
    const { address, values } = await valuesAt('/search?mode=capture&q=zzzz');
    expect(values.count('result')).toBe(0);
    expect(values.state).toBe('no-match');
    const view = stateView(address, values as unknown as Values);
    expect(view.name).toBe('no-match');
    expect(view.slot).toBe('list');
    expect(view.words).toEqual(['No city by that name.', 'Try a city in the United States.']);
  });

  it('text that matches a city, one letter, and an empty field: no such state', async () => {
    for (const typed of ['Sea', 'z', '']) {
      const { values } = await valuesAt(`/search?mode=capture&q=${typed}`);
      expect(values.state, `typed "${typed}"`).not.toBe('no-match');
    }
    expect((await valuesAt('/search?mode=capture&q=Sea')).values.count('result')).toBe(6);
  });

  it('the list not read yet: no such state', () => {
    const address = parseAddress('/search?mode=capture&q=zzzz', config);
    const source = createSource(config, address, { places: () => new Promise<unknown>(() => undefined) });
    void source.load(address);
    expect(source.values(address, INSTANT).state).not.toBe('no-match');
  });

  it('the same text on another screen: no such state', async () => {
    for (const route of ['/?mode=capture&q=zzzz', '/places?mode=capture&q=zzzz']) expect((await valuesAt(route)).values.state, route).not.toBe('no-match');
  });

  it('a state the address asks for stands', async () => {
    const { values } = await valuesAt('/search?mode=capture&q=zzzz&state=location-off');
    expect(values.state).toBe('location-off');
  });
});
