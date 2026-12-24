import { afterEach, expect, it, vi } from 'vitest';
import { keepShell, pageShellHost } from '../src/data/browser';

const site = 'https://example.invalid/weather/';
function page(register: () => Promise<void>) {
  const events = new EventTarget();
  const postMessage = vi.fn();
  const workers = Object.assign(new EventTarget(), {
    register: vi.fn(register),
    controller: null as null | { postMessage: typeof postMessage },
  });
  vi.stubGlobal('navigator', { serviceWorker: workers });
  vi.stubGlobal('document', { readyState: 'complete' });
  vi.stubGlobal('addEventListener', events.addEventListener.bind(events));
  vi.stubGlobal('removeEventListener', events.removeEventListener.bind(events));
  const host = pageShellHost()!;
  host.read = () => [site + 'assets/main.js', 'https://api.weather.gov/points/43,-116'];
  host.watch = () => {};
  keepShell(site + '?place=here', host, site + 'assets/main.js');
  return {
    online: () => events.dispatchEvent(new Event('online')),
    control: () => {
      workers.controller = { postMessage };
      workers.dispatchEvent(new Event('controllerchange'));
    },
    register: workers.register, postMessage,
  };
}

afterEach(() => vi.unstubAllGlobals());

it('retries registration on reconnect, keeps only the shell and stops on success', async () => {
  let down = true;
  const h = page(async () => { if (down) throw new TypeError('offline'); });
  await Promise.resolve();
  expect(h.register).toHaveBeenCalledTimes(1);
  h.online();
  await Promise.resolve();
  expect(h.register).toHaveBeenCalledTimes(2);
  down = false;
  h.online();
  await Promise.resolve();
  h.online();
  expect(h.register).toHaveBeenCalledTimes(3);
  expect(h.register).toHaveBeenLastCalledWith(site + 'sw.js', { scope: site });
  h.control();
  expect(h.postMessage.mock.calls).toEqual([[{ type: 'keep', files: [site, site + 'assets/main.js'] }]]);
});

it('coalesces reconnects while registration is pending and retries only a failed attempt', async () => {
  let fail!: () => void;
  const h = page(() => new Promise<void>((_, reject) => { fail = () => reject(new TypeError('lost connection')); }));
  h.online();
  h.online();
  expect(h.register).toHaveBeenCalledTimes(1);
  fail();
  await Promise.resolve();
  expect(h.register).toHaveBeenCalledTimes(2);
  fail();
  await Promise.resolve();
  expect(h.register).toHaveBeenCalledTimes(2);
});

it('leaves a successful registration alone even if the online event arrived first', async () => {
  const h = page(async () => {});
  h.online();
  await Promise.resolve();
  h.online();
  expect(h.register).toHaveBeenCalledTimes(1);
});
