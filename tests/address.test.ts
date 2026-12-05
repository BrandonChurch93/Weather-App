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
  it('the film\'s four names are read in capture only and round-trip', () => {
    const film = parseAddress('/?mode=capture&opening=4.25&ui=0&ahead=1.5&touch=ring,drag', config);
    expect(film.opening).toBe(4.25);
    expect(film.ui).toBe(false);
    expect(film.hoursAhead).toBe(1.5);
    expect(film.touch).toEqual({ control: 'ring', state: 'drag' });
    expect(parseAddress(formatAddress(film), config)).toEqual(film);
    const live = parseAddress('/?opening=4.25&ui=0&ahead=1.5&touch=ring,drag', config);
    expect([live.opening, live.ui, live.hoursAhead, live.touch]).toEqual([null, true, 0, null]);
    expect(formatAddress(live)).toBe('/');
  });
  it('the film\'s four names take their absent value when they are not well formed', () => {
    const bad = parseAddress('/?mode=capture&opening=soon&ui=no&ahead=24&touch=sky,down', config);
    expect([bad.opening, bad.ui, bad.hoursAhead, bad.touch]).toEqual([null, true, 0, null]);
    expect(parseAddress('/?mode=capture&touch=now,up', config).touch).toEqual({ control: 'now', state: 'up' });
    expect(parseAddress('/?mode=capture&touch=now', config).touch).toBeNull();
  });
  it('focus names a control in capture only, round-trips, and is null when it is no name', () => {
    const shown = parseAddress('/?mode=capture&focus=own:ring', config);
    expect(shown.focus).toBe('own:ring');
    expect(parseAddress(formatAddress(shown), config)).toEqual(shown);
    expect(parseAddress('/?focus=own:ring', config).focus).toBeNull();
    expect(parseAddress('/?mode=capture', config).focus).toBeNull();
    expect(parseAddress('/?mode=capture&focus=a%20b', config).focus).toBeNull();
    expect(parseAddress('/?mode=capture&focus=', config).focus).toBeNull();
  });
  it('look names a control and its hover or pressed look in capture only, round-trips, and is null otherwise', () => {
    const shown = parseAddress('/?mode=capture&look=tab:map,hover', config);
    expect(shown.look).toEqual({ control: 'tab:map', state: 'hover' });
    expect(parseAddress(formatAddress(shown), config)).toEqual(shown);
    expect(parseAddress('/?mode=capture&look=back,pressed', config).look).toEqual({ control: 'back', state: 'pressed' });
    expect(parseAddress('/?look=tab:map,hover', config).look).toBeNull();
    for (const word of ['tab:map', 'tab:map,rest', 'tab:map,hover,more', 'a%20b,hover', ',hover']) expect(parseAddress(`/?mode=capture&look=${word}`, config).look).toBeNull();
  });
});
