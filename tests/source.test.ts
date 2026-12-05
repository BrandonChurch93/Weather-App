import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource } from '../src/data/source';
import { shippedKinds } from '../src/data/shipped';
import { fromDisk } from './dataSet';
import { join } from 'node:path';

const config = loadConfig();
const ROOT = join(__dirname, '..');
const repo = (address: string) => fromDisk(join(ROOT, address));
const at = (address: string) => parseAddress(address, config);
const INSTANT = Date.parse(config.showcase.moment);

describe('the source: the showcase day', () => {
  it('gives the figures of the showcase day through the shipped files', async () => {
    const address = at('/?mode=capture');
    const source = createSource(config, address);
    expect(source.values(address, INSTANT).state).toBe('loading');
    await source.load(address);
    const v = source.values(address, INSTANT);
    const text = (name: string) => v.get(name)?.text;
    expect(v.mode).toBe('showcase');
    expect(v.state).toBeNull();
    expect(v.instantMs).toBe(INSTANT);
    expect(text('now.temp')).toBe('64°');
    expect(text('now.feels')).toContain('62°');
    expect(text('day[0].high')).toBe('84°');
    expect(text('day[0].low')).toBe('57°');
    expect(text('wind.speed')).toBe('9 mph');
    expect(text('wind.dir')).toBe('W');
    expect(text('wind.gust')).toContain('17');
    expect(text('hum.value')).toBe('71%');
    expect(text('pres.value')).toBe('29.92 in');
    expect(text('sun.set')).toBe('8:30 PM');
  });
});

describe('the source: the 25 kinds', () => {
  it('has a shipped set for every kind of the config', () => {
    expect(shippedKinds()).toEqual(Object.keys(config.kinds).sort());
  });
  it.each(Object.keys(config.kinds))('%s gives its own set', async (kind) => {
    const address = at(`/?mode=capture&kind=${kind}`);
    const source = createSource(config, address);
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.state).toBeNull();
    expect(v.get('now.temp')?.text).toMatch(/^-?\d+°$/);
    expect(v.get('now.kind')?.raw).toBe(kind);
  });
});

describe('the source: a recorded day', () => {
  it('plays the recorded day at its own instant', async () => {
    const address = at('/?recorded=20261205T0639Z&kind=thunderstorm&time=13:00');
    const source = createSource(config, address, { sameOrigin: repo });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.recorded).toBe('20261205T0639Z');
    expect(v.mode).toBe('showcase');
    expect(v.instantMs).toBe(Date.parse('2026-12-05T06:39:00Z'));
    expect(v.get('now.temp')?.text).toMatch(/°$/);
    expect(source.log().join('\n')).toContain('kind and time are ignored');
  });
});
