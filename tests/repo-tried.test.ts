// The data repo's list for Pressure is tried again (src/data/source.ts, `repoTried`).
// SEEN on Live pages, Dec 12, 2026, 7:04 and 8:44 AM MT: one call of `index.json` failed. MEASURED with that call
// made to fail: Pressure stood with no hour and no "NEXT 6 HOURS" until the set was read anew.
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource } from '../src/data/source';
import { DATA_REPO, RETRY_WAITS_MS } from '../src/data/load';
import { RECORDED } from './dataSet';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const answer = (address: string): unknown | null => {
  const file = byAddress.get(address);
  return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
};
const settle = async () => {
  for (let i = 0; i < 80; i += 1) await Promise.resolve();
};
const LIST = `${DATA_REPO}index.json`;

/** Pressure in Live, the list failing its first `fails` calls; the calls of the list and the waits between them. */
async function onPressure(fails: number, withWait = true): Promise<{ list: number; waits: number[] }> {
  let list = 0;
  const waits: number[] = [];
  const outside = async (a: string): Promise<unknown | null> => {
    if (a !== LIST) return answer(a);
    list += 1;
    return list <= fails ? null : { schema: 1, families: {} };
  };
  const wait = async (ms: number): Promise<void> => void waits.push(ms);
  const source = createSource(config, at('/'), { outside, ...(withWait ? { wait } : {}), livePlaces: denver, outsideBytes: async () => null });
  await source.load(at('/'), RECORDED_AT);
  list = 0;
  waits.length = 0;
  source.values(at('/pressure'), RECORDED_AT);
  await settle();
  return { list, waits };
}

describe('the data repo\'s list on Pressure is tried again', () => {
  it('a list that answers is asked once, with no wait', async () => {
    expect(await onPressure(0)).toEqual({ list: 1, waits: [] });
  });
  it('a list that fails once is asked again after 5 seconds, and no more', async () => {
    expect(await onPressure(1)).toEqual({ list: 2, waits: [RETRY_WAITS_MS[0]] });
  });
  it('a list that never answers is asked three times in all, 5 and 30 seconds apart', async () => {
    expect(await onPressure(9)).toEqual({ list: 1 + RETRY_WAITS_MS.length, waits: [...RETRY_WAITS_MS] });
    expect([...RETRY_WAITS_MS]).toEqual([5000, 30000]);
  });
});
