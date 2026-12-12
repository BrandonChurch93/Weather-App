// The hurricane kind tells its own storm (the land's ask of Dec 11, 2026, under order 278): one authored Hurricane
// Warning over Miami in data/showcase/kinds/hurricane/alerts.json (pipeline/showcase/sets.mjs, MIAMI_HURRICANE), read
// through the values' own source. A first form: DATA.md 8.2 names the two thunderstorm warnings alone and 10.10 gives
// this kind no warning, so these lines are beyond the spec and say so.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { parseAlerts } from '../src/data/parse';
import { createSource } from '../src/data/source';
import { sortStorms } from '../src/data/storm';
import { HURRICANE_WARNING } from '../src/data/values';
import type { Values } from '../src/ui/screens/contract';
import { stormNotes } from '../src/ui/screens/group3/chips';
import { fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const SET = join(ROOT, 'data', 'showcase', 'kinds', 'hurricane');
const MIAMI = { latitude: 25.7617, longitude: -80.1918 };

describe.skipIf(!existsSync(join(SET, 'manifest.json')))('the hurricane kind tells a storm with its place', () => {
  const config = loadConfig();
  const at = Date.parse(config.kinds.hurricane.testTime);
  const address = (route: string, more = '') => parseAddress(`/${route}?mode=capture&kind=hurricane${more}`, config);
  const source = createSource(config, address('map'), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  beforeAll(async () => {
    await source.load(address('map'));
  });

  it('ALERTS holds one Hurricane Warning, active at the kind\'s instant, whose polygon holds Miami', () => {
    const alerts = parseAlerts(JSON.parse(readFileSync(join(SET, 'alerts.json'), 'utf8')));
    const storms = sortStorms(alerts, at, [MIAMI]);
    expect(storms.map((w) => w.event)).toEqual([HURRICANE_WARNING]);
    expect(sortStorms(alerts, Date.parse('2026-09-11T03:00:00Z'), [MIAMI])).toEqual([]);
  });

  it('the list of storm blocks holds the one storm, with its two files on disk', () => {
    const list = JSON.parse(readFileSync(join(SET, 'fields', 'storms', 'index.json'), 'utf8'));
    expect(list.activeWarnings).toBe(1);
    expect(list.storms.map((s: { id: string; kind: string }) => [s.id, s.kind])).toEqual([['kmfl-hu-1009', HURRICANE_WARNING]]);
    for (const file of Object.values(list.storms[0].block) as string[]) expect(existsSync(join(SET, 'fields', file)), file).toBe(true);
  });

  it('the Map on the rain layer says "Hurricane over Miami." and until when', () => {
    const v = source.values(address('map', '&layer=rain'), at);
    expect(v.get('map.headline')).toMatchObject({ text: 'Hurricane over Miami.', raw: 'Miami' });
    expect(v.get('map.line')?.text).toBe('Hurricane until 11 PM EDT.');
  });

  it('the storm\'s own values are written: its name, its end, its way, its gust and the warning\'s words', () => {
    const v = source.values(address('map', '&layer=rain'), at);
    expect(v.get('storm.event')).toMatchObject({ text: 'HURRICANE WARNING', raw: 'Hurricane Warning' });
    expect(v.get('storm.until')?.text).toBe('Until 11:00 PM EDT');
    expect(v.get('storm.dir')?.text).toBe('N');
    expect(v.get('storm.speed')?.text).toBe('15 mph');
    expect(v.get('storm.gust')?.text).toBe('100 mph');
    expect(v.get('warning.text')?.text).toBe('At 12:45 PM EDT, the eye of the hurricane was located near Hialeah, moving north at 15 mph.');
    expect(v.get('warning.office')?.text).toBe('National Weather Service Miami FL');
  });

  it('the storm chip on the Map names a hurricane, not thunderstorms', () => {
    const v = source.values(address('map', '&layer=rain'), at);
    expect(stormNotes(v as unknown as Values)).toEqual(['Hurricane until 11 PM EDT', 'Hurricane']);
  });

  it('Places says "Hurricane over Miami." too, not "Storms over Miami."', () => {
    const v = source.values(address('places', ''), at);
    expect(v.get('places.headline')?.text).toBe('Hurricane over Miami.');
  });

  it('nothing the warning writes holds an exclamation point or a long dash', () => {
    const v = source.values(address('map', '&layer=rain'), at);
    for (const name of ['map.headline', 'map.line', 'storm.event', 'warning.text', 'warning.hazard', 'warning.source', 'warning.impact', 'warning.path', 'warning.action']) {
      const text = v.get(name)?.text ?? '';
      expect(text, name).not.toBe('');
      expect(/[!\u2014\u2013]/.test(text), `${name}: ${text}`).toBe(false);
    }
  });
});
