// The seven lines the screens asked of the contract (the lead's ruling of Dec 5, 2026, 1:57 AM MT),
// one test a line: each is read through `Values` of src/ui/screens/contract.ts from the value source
// at a capture address, so the type and the filling are held together.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { stateView } from '../src/ui/frame/states';
import type { Values } from '../src/ui/screens/contract';

const config = loadConfig();
const INSTANT = Date.parse(config.showcase.moment);
const valuesAt = async (address: string, options: Parameters<typeof createSource>[2] = {}): Promise<{ values: Values; at: ReturnType<typeof parseAddress> }> => {
  const at = parseAddress(address, config);
  const source = createSource(config, at, options);
  await source.load(at);
  return { values: source.values(at, INSTANT), at };
};

describe('the contract lines of Dec 5', () => {
  it('`storm.untilTime` is the bare time, and "Ended" takes it', async () => {
    const { values, at } = await valuesAt('/storm?mode=capture&state=storm-ended');
    const bare = values.get('storm.untilTime')?.text;
    expect(bare).toBe('11:00 PM EDT');
    expect(values.get('storm.until')?.text).toBe(`Until ${bare}`);
    expect(stateView(at, values).words).toEqual(['Ended 11:00 PM EDT']);
  });
  it('`now.condition_short` is the short form of `now.condition`, shorter or the same', async () => {
    const { values } = await valuesAt('/?mode=capture');
    const long = values.get('now.condition')?.text ?? '';
    const short = values.get('now.condition_short')?.text ?? '';
    expect(short.length).toBeGreaterThan(0);
    expect(short.length).toBeLessThanOrEqual(long.length);
  });
  // The value map holds the short form (`Written.short`) but its slot does not hand it on yet (`pick` in
  // src/data/load.ts gives text, spoken and raw only). Told to the value map's builder on Dec 5, 2026,
  // 2:05 AM MT; this turns red the day it is handed on, and `it.fails` goes.
  it.fails('`Value.short` is given where the value has a short form', async () => {
    const { values } = await valuesAt('/wind?mode=capture');
    expect(values.get('wind.gust')?.text).toBe('17 mph');
    expect(values.get('wind.gust')?.short).toBe('17');
  });
  it('`result[i].*` names the rows of Search for the typed text', async () => {
    const { values } = await valuesAt('/search?mode=capture&q=den');
    expect(values.count('result')).toBeGreaterThan(0);
    expect(values.get('result[0].name')?.text).toBe('Denver');
    expect(values.get('result[0].state')?.text).toBeTruthy();
  });
  it('`count(\'result\')` and `ids(\'result\')` agree, six at most, place ids in the order shown', async () => {
    const { values } = await valuesAt('/search?mode=capture&q=den');
    const ids = values.ids('result');
    expect(ids).toHaveLength(values.count('result'));
    expect(ids.length).toBeLessThanOrEqual(6);
    expect(ids[0]).toBe('denver-co');
  });
  it('`values.of(place)` gives the values of a place the set holds, undefined for one it does not', async () => {
    const { values } = await valuesAt('/places?mode=capture');
    const held = values.ids('place');
    expect(held.length).toBeGreaterThan(0);
    expect(values.of?.(held[0]!)?.get('place.name')?.text).toBeTruthy();
    expect(values.of?.('nowhere-zz')).toBeUndefined();
  });
  it('`values.recent` is true only while the rows are the places last opened', async () => {
    const typed = await valuesAt('/search?mode=capture&q=den');
    expect(typed.values.recent).toBe(false);
    const empty = await valuesAt('/search?mode=capture', { opened: () => ['denver-co'] });
    expect(empty.values.recent).toBe(true);
    expect(empty.values.ids('result')).toEqual(['denver-co']);
  });
});
