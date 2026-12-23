import { afterEach, expect, it, vi } from 'vitest';
import { readLocation, rememberLocation } from '../src/app/location/preference';

// Same displayed place; three different requested forecast points.
const meridian = { id: 'meridian-id', name: 'Meridian', state: 'ID', latitude: 43.6115, longitude: -116.4007 };
const south = { ...meridian, id: 'zip-83642', latitude: 43.5736, longitude: -116.4009 };
const north = { ...meridian, id: 'zip-83646', latitude: 43.6496, longitude: -116.4318 };

function device() {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
  let blocked = false;
  vi.stubGlobal('window', { get localStorage() {
    if (blocked) throw new DOMException('Storage permission revoked', 'SecurityError');
    return storage;
  } });
  return { block: (deny: boolean) => { blocked = deny; }, clear: () => values.clear() };
}
afterEach(() => { vi.unstubAllGlobals(); });

it('retains the latest Meridian point when access is revoked after successful writes', () => {
  const store = device();
  rememberLocation(meridian);
  rememberLocation(south);
  rememberLocation(north);
  store.block(true);
  expect(readLocation()).toEqual(north);
  rememberLocation(south);
  store.block(false);
  expect(readLocation()).toEqual(south);
  rememberLocation(meridian);
  store.block(true);
  expect(readLocation()).toEqual(meridian);
});

it('treats a readable deletion differently from denied access and never restores GPS as a city', () => {
  const store = device();
  rememberLocation(north);
  store.clear();
  expect(readLocation()).toBeNull();
  store.block(true);
  expect(readLocation()).toBeNull();
  store.block(false);
  rememberLocation(south);
  rememberLocation({ ...meridian, id: 'here', isCurrent: true });
  store.block(true);
  expect(readLocation()).toBeNull();
});
