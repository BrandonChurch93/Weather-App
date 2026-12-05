// The value source's plug (src/app/main.tsx hands `source.values(...)` to the frame):
// the Now screen's slot holds the showcase day's `now.temp` at the plain address on the
// three layouts, a kind and a recorded day give their own sets, and a set that is absent
// gives a state of SCREENS.md 5 with its words, never an empty screen.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { stateView } from '../src/ui/frame/states';
import { join } from 'node:path';
import { fromDisk } from './dataSet';

const config = loadConfig();
const INSTANT = Date.parse(config.showcase.moment);
const at = (address: string) => parseAddress(address, config);
const repo = (address: string) => fromDisk(join(__dirname, '..', address));

describe("the value source's plug", () => {
  it.each(['desktop', 'ipad', 'iphone'])('at the plain address on %s the slot holds now.temp "64°" and no state is in force', async (size) => {
    const address = at(`/?mode=capture&size=${size}`);
    const source = createSource(config, address);
    await source.load(address);
    const values = source.values(address, INSTANT);
    expect(values.get('now.temp')?.text).toBe('64°');
    const view = stateView(address, values);
    expect(view.name).toBeNull();
    expect(view.words).toEqual([]);
  });
  it('until the set has arrived the state is `loading` and Now says "Reading the sky."', () => {
    const address = at('/?mode=capture');
    const source = createSource(config, address);
    const view = stateView(address, source.values(address, INSTANT));
    expect(view.name).toBe('loading');
    expect(view.words).toEqual(['Reading the sky.']);
  });
  it('a set that is absent is `stale` with nothing stored, not an empty screen', async () => {
    const address = at('/?mode=capture');
    const source = createSource(config, address, { shipped: async () => null });
    await source.load(address);
    const values = source.values(address, INSTANT);
    expect(values.get('now.temp')).toBeUndefined();
    const view = stateView(address, values);
    expect(view.name).toBe('stale');
    expect(view.words).toEqual(['No weather for this place right now.', 'Trying again.']);
    expect(stateView({ ...address, route: 'wind' }, values).bare).toBe(true);
  });
  it('`kind=` gives the kind\'s own set', async () => {
    const address = at('/?mode=capture&kind=fog');
    const source = createSource(config, address);
    await source.load(address);
    const values = source.values(address, INSTANT);
    expect(values.get('now.kind')?.raw).toBe('fog');
    expect(stateView(address, values).name).toBeNull();
  });
  it('`recorded=<id>` gives the recorded day and says so', async () => {
    const address = at('/?recorded=20261205T0639Z');
    const source = createSource(config, address, { sameOrigin: repo });
    await source.load(address);
    const values = source.values(address, INSTANT);
    expect(values.recorded).toBe('20261205T0639Z');
    expect(values.get('now.temp')?.text).toMatch(/^-?\d+°$/);
  });
});
