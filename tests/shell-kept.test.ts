// The shell kept on the device (kit/spec/SCREENS.md, section 11; kit/09-QA-GAUNTLET.md, P12): the site's worker
// (public/sw.js) run here against a network and a store of the test's own, and the page's side of it (src/data/browser.ts).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { keepShell, SHELL_WORKER, type ShellHost } from '../src/data/browser';

const SITE = 'https://site.invalid/app/';
const WORKER = readFileSync(join(import.meta.dirname, '..', 'public', SHELL_WORKER), 'utf8');

type Listener = (event: Record<string, unknown>) => void;

/** The worker in a world of the test's: `files` is what the host holds (a path it does not hold gets the page, as the host does). */
function world(files: Record<string, { body: string; type: string }>) {
  const stores = new Map<string, Map<string, Response>>();
  const caches = {
    keys: async () => [...stores.keys()],
    open: async (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name)!;
      return {
        put: async (key: string | Request, response: Response) => void store.set(typeof key === 'string' ? key : key.url, response),
        match: async (key: string | Request) => store.get(typeof key === 'string' ? key : key.url)?.clone(),
      };
    },
    delete: async (name: string) => stores.delete(name),
  };
  const net = { up: true, asked: [] as string[] };
  const fetchOf = async (request: Request | string) => {
    const url = typeof request === 'string' ? request : request.url;
    net.asked.push(url);
    if (!net.up) throw new TypeError('Failed to fetch');
    if (!url.startsWith(SITE)) return new Response('other', { status: 200 });
    const path = new URL(url).pathname.slice(new URL(SITE).pathname.length);
    const found = files[path === '' ? 'index.html' : path] ?? files['index.html']!;
    const response = new Response(found.body, { status: 200, headers: { 'content-type': found.type } });
    Object.defineProperty(response, 'type', { value: 'basic' });
    return response;
  };
  const listeners = new Map<string, Listener>();
  const self = {
    registration: { scope: SITE },
    clients: { claim: async () => undefined },
    skipWaiting: async () => undefined,
    addEventListener: (type: string, listener: Listener) => void listeners.set(type, listener),
  };
  new Function('self', 'caches', 'fetch', WORKER)(self, caches, fetchOf);
  /** One ask of the page's, as the browser hands it to the worker. Null: the worker leaves it to the browser. */
  const ask = async (url: string, init: { mode?: string; method?: string; range?: boolean } = {}): Promise<{ status: number; text: string } | 'failed' | null> => {
    const waits: Promise<unknown>[] = [];
    let answer: Promise<Response> | null = null;
    const request = { url, method: init.method ?? 'GET', mode: init.mode ?? 'cors', headers: { has: (name: string) => name === 'range' && init.range === true } };
    listeners.get('fetch')!({ request, respondWith: (reply: Promise<Response>) => { answer = reply; }, waitUntil: (work: Promise<unknown>) => void waits.push(work) });
    if (answer === null) return null;
    try {
      const response = await (answer as Promise<Response>);
      await Promise.all(waits);
      return { status: response.status, text: await response.clone().text() };
    } catch {
      return 'failed';
    }
  };
  const tell = async (message: unknown) => {
    const waits: Promise<unknown>[] = [];
    listeners.get('message')!({ data: message, waitUntil: (work: Promise<unknown>) => void waits.push(work) });
    await Promise.all(waits);
  };
  return { ask, tell, net, stores, files };
}

const page = (script: string) => ({ body: `<!doctype html><script type="module" src="./assets/${script}"></script>`, type: 'text/html; charset=utf-8' });
const BUILD_ONE = {
  'index.html': page('index-aaaa.js'),
  'assets/index-aaaa.js': { body: 'one', type: 'text/javascript' },
  'fonts/a.woff2': { body: 'font', type: 'font/woff2' },
  'data/day.json': { body: '{"day":1}', type: 'application/json' },
};

describe('the shell kept on the device: the worker', () => {
  it('a first visit names what it read, and with the network cut the page and its files still come', async () => {
    const w = world({ ...BUILD_ONE });
    await w.tell({ type: 'keep', files: [SITE, `${SITE}assets/index-aaaa.js`, `${SITE}fonts/a.woff2`, `${SITE}data/day.json`, 'https://api.weather.gov/points/1,2'] });
    expect(w.net.asked).not.toContain('https://api.weather.gov/points/1,2');
    w.net.up = false;
    expect(await w.ask(`${SITE}?place=stanley-id`, { mode: 'navigate' })).toEqual({ status: 200, text: BUILD_ONE['index.html'].body });
    expect(await w.ask(`${SITE}assets/index-aaaa.js`)).toEqual({ status: 200, text: 'one' });
    expect(await w.ask(`${SITE}fonts/a.woff2`)).toEqual({ status: 200, text: 'font' });
    expect(await w.ask(`${SITE}data/day.json`)).toEqual({ status: 200, text: '{"day":1}' });
    // A file never read is not there, and says so as a failed call would.
    expect(await w.ask(`${SITE}fonts/b.woff2`)).toBe('failed');
  });

  it('a file named later is kept beside the first, and the page is not read again for it', async () => {
    const w = world({ ...BUILD_ONE, 'assets/places-cccc.js': { body: 'places', type: 'text/javascript' } });
    await w.tell({ type: 'keep', files: [SITE, `${SITE}assets/index-aaaa.js`] });
    const asked = w.net.asked.length;
    await w.tell({ type: 'keep', files: [`${SITE}assets/places-cccc.js`, `${SITE}assets/index-aaaa.js`] });
    expect(w.net.asked.slice(asked)).toEqual([`${SITE}assets/places-cccc.js`]);
    expect(w.stores.size).toBe(1);
    w.net.up = false;
    expect(await w.ask(`${SITE}assets/places-cccc.js`)).toMatchObject({ text: 'places' });
    expect(await w.ask(`${SITE}assets/index-aaaa.js`)).toMatchObject({ text: 'one' });
  });

  it('a later visit keeps what passes it, with no word from the page', async () => {
    const w = world({ ...BUILD_ONE });
    expect((await w.ask(SITE, { mode: 'navigate' }))).toMatchObject({ status: 200 });
    await w.ask(`${SITE}assets/index-aaaa.js`);
    await w.ask(`${SITE}data/day.json`);
    w.net.up = false;
    expect(await w.ask(`${SITE}#/wind`, { mode: 'navigate' })).toMatchObject({ text: BUILD_ONE['index.html'].body });
    expect(await w.ask(`${SITE}assets/index-aaaa.js`)).toMatchObject({ text: 'one' });
    expect(await w.ask(`${SITE}data/day.json`)).toMatchObject({ text: '{"day":1}' });
  });

  it('with a connection the page and the site\'s files are the network\'s, never an old copy', async () => {
    const w = world({ ...BUILD_ONE });
    await w.ask(SITE, { mode: 'navigate' });
    await w.ask(`${SITE}data/day.json`);
    w.files['index.html'] = page('index-bbbb.js');
    w.files['data/day.json'] = { body: '{"day":2}', type: 'application/json' };
    expect(await w.ask(SITE, { mode: 'navigate' })).toMatchObject({ text: page('index-bbbb.js').body });
    expect(await w.ask(`${SITE}data/day.json`)).toMatchObject({ text: '{"day":2}' });
  });

  it('a file named by its hash is read once', async () => {
    const w = world({ ...BUILD_ONE });
    await w.ask(SITE, { mode: 'navigate' });
    await w.ask(`${SITE}assets/index-aaaa.js`);
    const asked = w.net.asked.length;
    expect(await w.ask(`${SITE}assets/index-aaaa.js`)).toMatchObject({ text: 'one' });
    expect(w.net.asked.length).toBe(asked);
  });

  it('the first page of a new build drops what was kept for the build before', async () => {
    const w = world({ ...BUILD_ONE });
    await w.ask(SITE, { mode: 'navigate' });
    await w.ask(`${SITE}assets/index-aaaa.js`);
    expect(w.stores.size).toBe(1);
    const [before] = [...w.stores.keys()];
    w.files['index.html'] = page('index-bbbb.js');
    w.files['assets/index-bbbb.js'] = { body: 'two', type: 'text/javascript' };
    await w.ask(SITE, { mode: 'navigate' });
    await w.ask(`${SITE}assets/index-bbbb.js`);
    expect([...w.stores.keys()]).toHaveLength(1);
    expect([...w.stores.keys()][0]).not.toBe(before);
    w.net.up = false;
    expect(await w.ask(SITE, { mode: 'navigate' })).toMatchObject({ text: page('index-bbbb.js').body });
    expect(await w.ask(`${SITE}assets/index-bbbb.js`)).toMatchObject({ text: 'two' });
    expect(await w.ask(`${SITE}assets/index-aaaa.js`)).toBe('failed');
  });

  it('the page standing in for a file the host does not hold is never kept as that file', async () => {
    const w = world({ ...BUILD_ONE });
    await w.ask(SITE, { mode: 'navigate' });
    expect(await w.ask(`${SITE}icons/none.png`)).toMatchObject({ text: BUILD_ONE['index.html'].body });
    w.net.up = false;
    expect(await w.ask(`${SITE}icons/none.png`)).toBe('failed');
  });

  it('leaves alone every call to another origin, every call that is not a read, and every part of a file', async () => {
    const w = world({ ...BUILD_ONE });
    expect(await w.ask('https://api.weather.gov/alerts/active')).toBeNull();
    expect(await w.ask('https://site.invalid/other/')).toBeNull();
    expect(await w.ask(`${SITE}data/day.json`, { method: 'POST' })).toBeNull();
    expect(await w.ask(`${SITE}data/day.json`, { range: true })).toBeNull();
    expect(w.net.asked).toEqual([]);
  });

  it('names no host and no maker', () => {
    expect(WORKER).not.toMatch(/https?:\/\//);
    expect(WORKER).not.toMatch(/perplexity|\bAI\b/i);
  });
});

describe('the shell kept on the device: the page', () => {
  function host(controlled: boolean) {
    const done = { registered: [] as { address: string; scope: string }[], told: [] as unknown[], onLoad: [] as (() => void)[], onControl: [] as (() => void)[], onRead: [] as ((files: string[]) => void)[] };
    const workers = {
      controller: controlled ? { postMessage: (message: unknown) => void done.told.push(message) } : null,
      register: async (address: string, options: { scope: string }) => void done.registered.push({ address, scope: options.scope }),
      addEventListener: (_type: 'controllerchange', listener: () => void) => void done.onControl.push(listener),
    } as ShellHost['workers'] & { controller: { postMessage(message: unknown): void } | null };
    const shell: ShellHost = {
      workers,
      read: () => [`${SITE}assets/index-aaaa.js`, 'https://api.weather.gov/points/1,2', `${SITE}fonts/a.woff2`],
      loaded: (then) => void done.onLoad.push(then),
      watch: (then) => void done.onRead.push(then),
    };
    return { shell, done, workers };
  }

  it('registers the worker at the site\'s root once the page has loaded, whatever the page\'s address', () => {
    const h = host(false);
    keepShell(`${SITE}?place=stanley-id#/wind`, h.shell);
    expect(h.done.registered).toEqual([]);
    h.done.onLoad[0]!();
    expect(h.done.registered).toEqual([{ address: `${SITE}${SHELL_WORKER}`, scope: SITE }]);
  });

  it('on the first visit tells the worker the site\'s files the page read, and no other', () => {
    const h = host(false);
    keepShell(SITE, h.shell);
    expect(h.done.onControl).toHaveLength(1);
    (h.workers as { controller: unknown }).controller = { postMessage: (message: unknown) => void h.done.told.push(message) };
    h.done.onControl[0]!();
    expect(h.done.told).toEqual([{ type: 'keep', files: [SITE, `${SITE}assets/index-aaaa.js`, `${SITE}fonts/a.woff2`] }]);
  });

  it('and each file whose read ends after the worker took the page over (MEASURED Dec 12, 2026: one was on neither list)', () => {
    const h = host(false);
    keepShell(SITE, h.shell);
    expect(h.done.onRead).toEqual([]);
    (h.workers as { controller: unknown }).controller = { postMessage: (message: unknown) => void h.done.told.push(message) };
    h.done.onControl[0]!();
    expect(h.done.onRead).toHaveLength(1);
    h.done.onRead[0]!([`${SITE}assets/places-cccc.js`, 'https://api.weather.gov/alerts/active']);
    h.done.onRead[0]!(['https://api.weather.gov/points/1,2']);
    expect(h.done.told.slice(1)).toEqual([{ type: 'keep', files: [`${SITE}assets/places-cccc.js`] }]);
  });

  it('on a later visit tells it nothing: every file already passed the worker', () => {
    const h = host(true);
    keepShell(SITE, h.shell);
    expect(h.done.onControl).toEqual([]);
    expect(h.done.told).toEqual([]);
  });

  it('does nothing where the browser has no workers', () => {
    expect(() => keepShell(SITE, null)).not.toThrow();
    expect(() => keepShell(SITE)).not.toThrow();
  });
});
