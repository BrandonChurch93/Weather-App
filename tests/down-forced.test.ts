// A STATE GIVEN IN THE ADDRESS names its source (src/data/source.ts, `down`). The made pages (capture, the film) show
// `source-down` by `state=source-down`; on the showcase no source is down, so `down` was null and the page had no
// note to show (MEASURED by KEEPER, Dec 11, 2026). Held here: with the state given the Map is told the radar on the
// Rain layer and the warnings on the others, every other page the forecast; with no state given nothing is down.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { SHOWCASE, fromDisk } from './dataSet';

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the showcase day under a state given in the address', () => {
  const config = loadConfig(), ROOT = join(__dirname, '..'), AT = Date.parse(config.showcase.moment);
  const source = createSource(config, parseAddress('/map?mode=capture', config), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  const seen = (address: string) => source.values(parseAddress(address, config), AT);
  beforeAll(async () => {
    await source.load(parseAddress('/map?mode=capture', config));
    await source.load(parseAddress('/?mode=capture', config));
  });

  it('no state given: nothing is down', () => {
    expect(seen('/map?mode=capture').down).toBeNull();
    expect(seen('/map?mode=capture&layer=cloud').down).toBeNull();
    expect(seen('/?mode=capture').down).toBeNull();
  });

  it('`state=source-down` on the Map: the radar on the Rain layer, the warnings on the others', () => {
    const rain = seen('/map?mode=capture&state=source-down');
    expect(rain.state).toBe('source-down');
    expect(rain.down).toBe('radar');
    for (const layer of ['temperature', 'wind', 'cloud']) expect(seen(`/map?mode=capture&layer=${layer}&state=source-down`).down, layer).toBe('warnings');
  });

  it('`state=source-down` on Now: the forecast', () => {
    const now = seen('/?mode=capture&state=source-down');
    expect(now.state).toBe('source-down');
    expect(now.down).toBe('forecast');
  });

  it('another state given names no source', () => {
    expect(seen('/map?mode=capture&state=stale').down).toBeNull();
    expect(seen('/?mode=capture&state=offline').down).toBeNull();
  });
});
