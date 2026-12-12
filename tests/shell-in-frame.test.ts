// THE SHELL'S WORKER, WHERE IT MAY NOT STAND (Dec 12, 2026). Two things held here:
// 1. A page inside a sandboxed frame has no origin of its own, and the browser throws at the very read of
//    `navigator.serviceWorker`. The page must still open: it keeps no shell and says nothing.
// 2. The worker's scope is the site's own folder. Where the page's address gives a folder that is not the one the
//    program was read from (a parent that other sites share), no worker is registered.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { keepShell, pageShellHost, SHELL_WORKER, type ShellHost } from '../src/data/browser';

const SITE = 'https://host.invalid/a/weather/';

function host() {
  const done = { registered: [] as { address: string; scope: string }[], onLoad: [] as (() => void)[] };
  const shell: ShellHost = {
    workers: {
      controller: null,
      register: async (address: string, options: { scope: string }) => void done.registered.push({ address, scope: options.scope }),
      addEventListener: () => undefined,
    },
    read: () => [],
    loaded: (then) => void done.onLoad.push(then),
    watch: () => undefined,
  };
  return { shell, done };
}

afterEach(() => vi.unstubAllGlobals());

describe('a page inside a sandboxed frame', () => {
  it('has no shell host and does not throw, though the browser throws at the read of its workers', () => {
    vi.stubGlobal('document', { readyState: 'complete' });
    vi.stubGlobal('navigator', {
      get serviceWorker(): never {
        throw new DOMException("Failed to read the 'serviceWorker' property from 'Navigator': Service worker is disabled because the context is sandboxed and lacks the 'allow-same-origin' flag.", 'SecurityError');
      },
    });
    expect(() => pageShellHost()).not.toThrow();
    expect(pageShellHost()).toBeNull();
    expect(() => keepShell(SITE)).not.toThrow();
  });

  it('a page with workers has a host', () => {
    vi.stubGlobal('document', { readyState: 'complete' });
    vi.stubGlobal('navigator', { serviceWorker: { controller: null, register: async () => undefined, addEventListener: () => undefined } });
    expect(pageShellHost()).not.toBeNull();
  });
});

describe('the scope of the worker', () => {
  it('is the folder the program was read from, where the page\'s address gives that folder', () => {
    const h = host();
    keepShell(`${SITE}map?layer=rain`, h.shell, `${SITE}assets/index-aaaa.js`);
    h.done.onLoad[0]!();
    expect(h.done.registered).toEqual([{ address: `${SITE}${SHELL_WORKER}`, scope: SITE }]);
  });

  it('no worker where the page\'s address gives a folder above the site\'s own (an address with no closing slash)', () => {
    const h = host();
    keepShell('https://host.invalid/a/weather', h.shell, `${SITE}assets/index-aaaa.js`);
    expect(h.done.onLoad).toEqual([]);
    expect(h.done.registered).toEqual([]);
  });

  it('no worker where the program was read from another origin than the page', () => {
    const h = host();
    keepShell(SITE, h.shell, 'https://files.invalid/a/weather/assets/index-aaaa.js');
    expect(h.done.onLoad).toEqual([]);
    expect(h.done.registered).toEqual([]);
  });
});
