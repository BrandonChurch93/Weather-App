// `locationOn` as the frame hands it to the value source: the browser's permission and the visitor's own ask.
import { describe, expect, it } from 'vitest';
import { createLocationWatch, type PermissionLike } from '../src/app/location';

const permission = (state: string) => {
  let listener: (() => void) | null = null;
  const one: PermissionLike & { change(next: string): void } = {
    state,
    addEventListener: (_type, heard) => { listener = heard; },
    change(next) { one.state = next; listener?.(); },
  };
  return one;
};
const settled = () => new Promise((done) => setTimeout(done, 0));

describe('whether the device gives its position', () => {
  it('is off until something says otherwise, and tells of no change then', async () => {
    let told = 0;
    const watch = createLocationWatch(() => Promise.resolve(permission('prompt')), () => { told += 1; });
    expect(watch.on()).toBe(false);
    await settled();
    expect(watch.on()).toBe(false);
    expect(told).toBe(0);
  });

  it('follows the permission of the browser, once read and whenever it changes', async () => {
    const one = permission('granted');
    let told = 0;
    const watch = createLocationWatch(() => Promise.resolve(one), () => { told += 1; });
    await settled();
    expect(watch.on()).toBe(true);
    one.change('denied');
    expect(watch.on()).toBe(false);
    one.change('granted');
    expect(watch.on()).toBe(true);
    one.change('prompt');
    expect(watch.on()).toBe(false);
    expect(told).toBe(4);
  });

  it('believes the visitor\'s own ask where the permission stays at ask, until the browser refuses', async () => {
    const one = permission('prompt');
    let told = 0;
    const watch = createLocationWatch(() => Promise.resolve(one), () => { told += 1; });
    await settled();
    watch.answered(true);
    expect(watch.on()).toBe(true);
    watch.answered(true);
    expect(told).toBe(1);
    one.change('denied');
    expect(watch.on()).toBe(false);
    watch.answered(false);
    expect(told).toBe(2);
  });

  it('keeps an answer that came before the permission was first read as ask', async () => {
    const watch = createLocationWatch(() => Promise.resolve(permission('prompt')), () => undefined);
    watch.answered(true);
    await settled();
    expect(watch.on()).toBe(true);
  });

  it('works with no way to ask the permission, and with one that fails', async () => {
    const none = createLocationWatch(null, () => undefined);
    none.answered(true);
    expect(none.on()).toBe(true);
    none.answered(false);
    expect(none.on()).toBe(false);
    const failing = createLocationWatch(() => Promise.reject(new Error('no')), () => undefined);
    await settled();
    expect(failing.on()).toBe(false);
  });
});
