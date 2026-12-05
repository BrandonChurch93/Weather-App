// Addresses (kit/spec/SCREENS.md, Addresses): the round trip and the repairs.
import { describe, expect, it } from 'vitest';
import { formatAddress, parseAddress, ROUTES } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');

describe('address', () => {
  it('every route round-trips through its address', () => {
    for (const route of ROUTES) {
      const path = route === 'now' ? '/' : `/${route}`;
      const address = parseAddress(`${path}?place=boise-id&kind=snow&time=07:05&size=ipad&mode=capture`, config);
      expect(address.route).toBe(route);
      expect(parseAddress(formatAddress(address), config)).toEqual(address);
    }
  });
  it('the map round-trips its layer, view and step', () => {
    const address = parseAddress('/map?layer=wind&view=39.74,-104.99,8.00&step=7', config);
    expect([address.layer, address.view, address.step]).toEqual(['wind', '39.74,-104.99,8.00', 7]);
    expect(parseAddress(formatAddress(address), config)).toEqual(address);
  });
  it('the same names work after #/', () => {
    expect(parseAddress('http://x/index.html?mode=capture#/map', config).route).toBe('map');
  });
  it('an address the app does not know draws Now, and unknown values take their absent value', () => {
    const address = parseAddress('/nowhere?layer=lava&step=99&page=0&kind=sleet&time=25:00&mode=fast&size=huge', config);
    expect(address).toMatchObject({ route: 'now', layer: 'rain', step: 0, page: 1, kind: null, time: null, mode: 'live', data: 'live', place: 'denver-co' });
    expect(address.size).toEqual({ name: null, width: null, height: null });
  });
  it('showcase data whenever kind or time is given or the mode is capture', () => {
    expect(parseAddress('/?kind=rain', config).data).toBe('showcase');
    expect(parseAddress('/?time=19:42', config).data).toBe('showcase');
    expect(parseAddress('/?mode=capture&data=live', config).data).toBe('showcase');
    expect(parseAddress('/?data=showcase', config).data).toBe('showcase');
    expect(parseAddress('/', config).data).toBe('live');
  });
  it('size reads the three named sizes from the config, and WxH', () => {
    for (const name of ['desktop', 'ipad', 'iphone'] as const) {
      expect(parseAddress(`/?size=${name}`, config).size).toEqual({ name, width: config.sizes[name].width, height: config.sizes[name].height });
    }
    expect(parseAddress('/?size=1920x1080', config).size).toEqual({ name: '1920x1080', width: 1920, height: 1080 });
  });
  it('diag is ignored unless the mode is capture', () => {
    expect(parseAddress('/?diag=standins', config).diag).toBe(null);
    expect(parseAddress('/?diag=standins&mode=capture', config).diag).toBe('standins');
  });
});
