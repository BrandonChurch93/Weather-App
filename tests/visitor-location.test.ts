import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { afterFrames, DENIED, locate, OUTSIDE, outsideForecast, watchRevocation } from '../src/app/location/device';
import { createManualClock } from '../src/core/liveClock';
import { findLocations, devicePlace, lookupPlace } from '../src/app/location/lookup';
import { readLocation, rememberLocation } from '../src/app/location/preference';
import { placeSelection } from '../src/app/location/selection';
import { startLocation } from '../src/app/location/start';

const city = { id: 'meridian-id', name: 'Meridian', state: 'ID', latitude: 43.6115, longitude: -116.4007 };
const point = { latitude: 43.612312, longitude: -116.396842 };
const here = { ...point, id: 'here', name: 'Meridian', state: 'ID', isCurrent: true };
const storage = new Map<string, string>();
const geo = vi.fn();
const permission = vi.fn();
const clock = createManualClock();
const frames = new Map<number, () => void>();
function paint(seconds: number) {
  clock.set(seconds);
  const ready = [...frames.values()];
  frames.clear();
  ready.forEach(step => step());
}

beforeEach(() => {
  clock.set(0);
  frames.clear();
  let next = 0;
  vi.stubGlobal('requestAnimationFrame', (step: () => void) => { frames.set(++next, step); return next; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  storage.clear();
  vi.stubGlobal('window', { localStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  } });
  vi.stubGlobal('navigator', { permissions: { query: permission }, geolocation: { getCurrentPosition: geo } });
  permission.mockResolvedValue({ state: 'prompt' });
  rememberLocation(here);
  storage.clear();
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

describe('Visitor launch, independent of film and renderer', () => {
  it('does not request GPS on prompt, unsupported or rejected permission queries', async () => {
    expect(await startLocation()).toBe('choose');
    permission.mockRejectedValueOnce(new Error());
    expect(await startLocation()).toBe('choose');
    vi.stubGlobal('navigator', {});
    expect(await startLocation()).toBe('choose');
    expect(geo).not.toHaveBeenCalled();
    const fail = vi.fn();
    locate(clock, fail);
    expect(fail).toHaveBeenCalledWith(expect.stringContaining('browser'));
  });
  it('prefers an explicit city to an existing grant, even on reload; does not cache device coordinates', async () => {
    permission.mockResolvedValue({ state: 'granted' });
    expect(await startLocation()).toBe('locate');
    rememberLocation(city);
    expect(await startLocation()).toEqual(city);
    expect(await startLocation('here')).toBe('locate');
    expect(await startLocation('boise-id')).toMatchObject({ name: 'Boise', state: 'ID' });
    rememberLocation(here);
    expect([...storage.values()].join()).not.toContain(String(point.latitude));
    expect(readLocation()).toBeNull();
    expect(await startLocation()).toBe('locate');
  });
  it('opens a shared forecast without replacing the city chosen for a bare visit', async () => {
    const meridian = { ...city, id: 'meridian-id', name: 'Meridian', state: 'ID', latitude: 43.6115, longitude: -116.4007 }
    rememberLocation(meridian)
    const saved = storage.get('weather.location.v1')
    expect(saved).toBeDefined()
    expect(await startLocation('seattle-wa')).toMatchObject({ id: 'seattle-wa' })
    expect(storage.get('weather.location.v1')).toBe(saved)
    expect(await startLocation()).toMatchObject({ id: 'meridian-id' })
    const retry = vi.fn()
    const choose = placeSelection({
      lookup: lookupPlace, select: rememberLocation, requestDevice: vi.fn(),
      retry, isCurrent: () => () => true,
    })
    await choose('seattle-wa')
    expect(retry).not.toHaveBeenCalled()
    expect(await startLocation()).toMatchObject({ id: 'seattle-wa' })
  })

  it('never invents Denver from a legacy default; resolves a previous city by id', async () => {
    storage.set('inview', 'denver-co');
    expect(await startLocation()).toBe('choose');
    storage.set('inview', 'meridian-id');
    expect(await startLocation()).toEqual(city);
    expect(await startLocation('bad-id')).toHaveProperty('error');
  });
  it('handles unavailable storage and corrupt shape', async () => {
    storage.set('weather.location.v1', '{"id":"here","name":"old"}');
    expect(await startLocation()).toBe('choose');
    vi.stubGlobal('window', { get localStorage() { throw new Error('blocked'); } });
    expect(await startLocation()).toBe('choose');
    rememberLocation(city);
    expect(readLocation()).toEqual(city);
  });
  it('handles denied, unavailable and late GPS replies', async () => {
    permission.mockResolvedValue({ state: 'denied' });
    expect(await startLocation()).toEqual({ error: DENIED });
    const receive = vi.fn();
    locate(clock, receive);
    geo.mock.calls[0]![1]({ code: 1 });
    expect(receive).toHaveBeenCalledWith(DENIED);
    locate(clock, receive);
    geo.mock.calls[1]![1]({ code: 2 });
    expect(receive).toHaveBeenLastCalledWith(expect.stringContaining('unavailable'));
    locate(clock, receive);
    paint(9.999);
    expect(receive).toHaveBeenCalledTimes(2);
    paint(10);
    expect(receive).toHaveBeenLastCalledWith(expect.stringContaining('long'));
    geo.mock.calls[2]![0]({ coords: point });
    const cancel = locate(clock, receive);
    cancel();
    rememberLocation(city);
    geo.mock.calls[3]![0]({ coords: point });
    geo.mock.calls[3]![1]({ code: 1 });
    expect(receive).toHaveBeenCalledTimes(3);
    expect(frames.size).toBe(0);
    expect(readLocation()).toEqual(city);
  });
  it('expires a hidden device request even when no frame is delivered', () => {
    const controller = new AbortController();
    const timeout = vi.fn(() => controller.signal);
    vi.stubGlobal('AbortSignal', { timeout });
    const receive = vi.fn();
    locate(clock, receive);
    expect(timeout).toHaveBeenCalledWith(10_000);
    controller.abort();
    geo.mock.calls[0]![0]({ coords: point });
    expect(receive).toHaveBeenCalledWith(expect.stringContaining('long'));
    expect(receive).toHaveBeenCalledTimes(1);
    expect(frames.size).toBe(0);
  });
  it('goes on with the device\'s answer where its town\'s name is not in soon (the towns\' file on a slow link)', async () => {
    const receive = vi.fn();
    locate(clock, receive);
    // The device answers after 2 s; the name is read from the towns' file, which is still on its way.
    paint(2);
    geo.mock.calls[0]![0]({ coords: point });
    paint(3.499);
    expect(receive).not.toHaveBeenCalled();
    paint(3.5);
    expect(receive).toHaveBeenCalledTimes(1);
    expect(receive).toHaveBeenCalledWith({ ...point, id: 'here', name: 'My location', state: null, isCurrent: true });
    // The name that comes after is not a second answer, and nothing is left waiting.
    await devicePlace(point);
    await Promise.resolve();
    paint(10);
    expect(receive).toHaveBeenCalledTimes(1);
    expect(frames.size).toBe(0);
  });
  it('takes the town\'s name where it is in soon, and a device that answers after the limit is late as before', async () => {
    const receive = vi.fn();
    locate(clock, receive);
    geo.mock.calls[0]![0]({ coords: point });
    await devicePlace(point);
    await Promise.resolve();
    expect(receive).toHaveBeenCalledTimes(1);
    expect(receive).toHaveBeenCalledWith(here);
    expect(frames.size).toBe(0);
    locate(clock, receive);
    clock.set(30);
    geo.mock.calls[1]![0]({ coords: point });
    expect(receive).toHaveBeenCalledTimes(2);
    expect(receive).toHaveBeenLastCalledWith(expect.stringContaining('long'));
  });
  it('a hidden page with the device\'s answer in hand goes on with it at the limit', () => {
    const controller = new AbortController();
    vi.stubGlobal('AbortSignal', { timeout: vi.fn(() => controller.signal) });
    const receive = vi.fn();
    locate(clock, receive);
    geo.mock.calls[0]![0]({ coords: point });
    controller.abort();
    expect(receive).toHaveBeenCalledTimes(1);
    expect(receive).toHaveBeenCalledWith({ ...point, id: 'here', name: 'My location', state: null, isCurrent: true });
    expect(frames.size).toBe(0);
  });
  it('measures search debounce with the live clock and cancels superseded work', () => {
    const first = vi.fn(), second = vi.fn();
    const cancel = afterFrames(clock, 70, first);
    paint(.06);
    cancel();
    afterFrames(clock, 70, second);
    paint(.129);
    expect(second).not.toHaveBeenCalled();
    paint(.13);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
    expect(frames.size).toBe(0);
  });
  it('notifies on revocation and detaches when manual selection takes over', async () => {
    const status = Object.assign(new EventTarget(), { state: 'granted' });
    permission.mockResolvedValue(status);
    const revoked = vi.fn();
    const end = watchRevocation(revoked);
    await vi.waitFor(() => {
      status.state = 'prompt';
      status.dispatchEvent(new Event('change'));
      expect(revoked).toHaveBeenCalledOnce();
    });
    end();
    status.dispatchEvent(new Event('change'));
    expect(revoked).toHaveBeenCalledOnce();
  });
});

describe('A device where the weather service has no forecast', () => {
  it('gives up only the device\'s own place, only on the service\'s word that it is outside', () => {
    expect(outsideForecast('here', 'outside-us')).toBe(true);
    for (const state of ['loading', 'offline', 'source-down', 'location-off', 'stale', null, undefined]) expect(outsideForecast('here', state)).toBe(false);
    expect(outsideForecast('denver-co', 'outside-us')).toBe(false);
    expect(outsideForecast('zip-80202', 'outside-us')).toBe(false);
    expect(outsideForecast(null, 'outside-us')).toBe(false);
  });
  it('says why in the picker, and names no builder', () => {
    expect(OUTSIDE).toBe('No forecast for where you are. Enter a city or ZIP code instead.');
  });
});

describe('Forecast point identity', () => {
  it('uses real place rows, including across states, and GPS without rounding to a nearby city', async () => {
    expect((await findLocations('Meridian, Idaho'))[0]).toEqual(city);
    expect((await findLocations('Meridian, MS'))[0]).toMatchObject({ id: 'meridian-ms' });
    expect(await devicePlace(point)).toEqual(here);
    expect(await lookupPlace('meridian-id')).toEqual(city);
  });
  it.each([
    ['83642', 'Meridian', 'ID', 43.5736, -116.4009],
    ['83646', 'Meridian', 'ID', 43.6496, -116.4318],
    ['83702', 'Boise', 'ID', 43.6655, -116.1443],
  ])('resolves %s to a Census area and reopens the exact same point', async (code, name, state, latitude, longitude) => {
    const expected = { id: 'zip-' + code, name, state, latitude, longitude };
    expect(await findLocations(code)).toEqual([expected]);
    expect(await lookupPlace(expected.id)).toEqual(expected);
    rememberLocation(expected);
    expect(await startLocation()).toEqual(expected);
    expect(await startLocation(expected.id)).toEqual(expected);
  });
  it('retains leading digits and never substitutes a nearby ZIP', async () => {
    expect((await findLocations('02108-1234'))[0]).toMatchObject({ id: 'zip-02108', state: 'MA' });
    expect(await findLocations('00000')).toEqual([]);
    expect(await findLocations('8364')).toEqual([]);
  });
});
