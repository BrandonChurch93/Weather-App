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
function world(files: Record<string, { body: string; type: string }>, stores = new Map<string, Map<string, Response>>()) {
  const faults = {
    denied: false,
    failPut: '',
    failFetch: '',
    beforePut: async (_url: string) => {},
  };
  const caches = {
    keys: async () => {
      if (faults.denied) throw new Error('Storage denied');
      return [...stores.keys()];
    },
    open: async (name: string) => {
      if (faults.denied) throw new Error('Storage denied');
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name)!;
      return {
        put: async (key: string | Request, response: Response) => {
          const url = typeof key === 'string' ? key : key.url;
          await faults.beforePut(url);
          if (url === faults.failPut) throw new Error('Quota exceeded');
          store.set(url, response);
        },
        match: async (key: string | Request) => store.get(typeof key === 'string' ? key : key.url)?.clone(),
      };
    },
    delete: async (name: string) => stores.delete(name),
  };
  const net = { up: true, asked: [] as string[] };
  const fetchOf = async (request: Request | string) => {
    const url = typeof request === 'string' ? request : request.url;
    net.asked.push(url);
    if (url === faults.failFetch) throw new Error('Interrupted');
    if (!net.up) throw new TypeError('Failed to fetch');
    if (!url.startsWith(SITE)) return new Response('other', { status: 200 });
    const path = new URL(url).pathname.slice(new URL(SITE).pathname.length);
    const found = files[path === '' ? 'index.html' : path] ?? files['index.html']!;
    const response = new Response(found.body, { status: 200, headers: { 'content-type': found.type } });
    // Node's clone() drops a synthetic response type. Cache hits must keep the
    // same type as the original same-origin network response, even after restart.
    function basic(value: Response): Response {
      Object.defineProperty(value, 'type', { value: 'basic' });
      value.clone = () => basic(Response.prototype.clone.call(value));
      return value;
    }
    return basic(response);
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
  type Init = { mode?: string; method?: string; range?: boolean };
  const early = async (url: string, init: Init = {}) => {
    const waits: Promise<unknown>[] = [];
    let answer: Promise<Response> | null = null;
    const request = { url, method: init.method ?? 'GET', mode: init.mode ?? 'cors', headers: { has: (name: string) => name === 'range' && init.range === true } };
    listeners.get('fetch')!({ request, respondWith: (reply: Promise<Response>) => { answer = reply; }, waitUntil: (work: Promise<unknown>) => void waits.push(work) });
    if (answer === null) return null;
    try {
      const response = await (answer as Promise<Response>);
      return { response, done: Promise.all(waits) };
    } catch {
      return 'failed';
    }
  };
  const tell = async (message: unknown) => {
    const waits: Promise<unknown>[] = [];
    listeners.get('message')!({ data: message, waitUntil: (work: Promise<unknown>) => void waits.push(work) });
    await Promise.all(waits);
  };
  const ask = async (url: string, init: Init = {}): Promise<{ status: number; text: string } | 'failed' | null> => {
    const result = await early(url, init);
    if (result === null) return null;
    if (typeof result === 'string') return 'failed';
    await result.done;
    return { status: result.response.status, text: await result.response.clone().text() };
  };
  return { ask, early, tell, net, stores, files, faults };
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

  it.each(['interrupted download', 'HTML fallback', 'wrong MIME', 'asset quota', 'page quota'])(
    'keeps a bootable copy through %s and replaces it on a complete retry',
    async (fault) => {
      const { ask, net, files, stores, faults } = world({ ...BUILD_ONE });
      const visit = () => ask(SITE, { mode: 'navigate' });
      const previous = await visit();
      const original = [...stores.keys()];
      expect(original).toHaveLength(1);
      const asset = 'assets/index-bbbb.js';
      const next = page('index-bbbb.js');
      files['index.html'] = next;
      if (fault !== 'HTML fallback') {
        files[asset] = { body: 'two', type: fault === 'wrong MIME' ? 'text/plain' : 'application/javascript' };
      }
      if (fault === 'interrupted download') faults.failFetch = SITE + asset;
      if (fault === 'asset quota') faults.failPut = SITE + asset;
      if (fault === 'page quota') faults.failPut = SITE + 'index.html';
      expect(await visit()).toEqual({ status: 200, text: next.body });
      expect(net.asked).toContain(SITE + asset);
      expect([...stores.keys()]).toEqual(original);
      net.up = false;
      expect(await visit()).toEqual(previous);
      expect(await ask(SITE + 'assets/index-aaaa.js')).toEqual({ status: 200, text: 'one' });
      expect(await ask(SITE + asset)).toBe('failed');

      net.up = true;
      faults.failFetch = '';
      faults.failPut = '';
      files[asset] = { body: 'two', type: 'application/javascript; charset=utf-8' };
      await visit();
      expect(stores.size).toBe(1);
      net.up = false;
      expect(await visit()).toEqual({ status: 200, text: next.body });
      expect(await ask(SITE + asset)).toEqual({ status: 200, text: 'two' });
      expect(await ask(SITE + 'assets/index-aaaa.js')).toBe('failed');
    },
  );

  it('requires every stylesheet and preloaded module, not only the entry script', async () => {
    const { ask, net, files } = world({ ...BUILD_ONE });
    const original = await ask(SITE, { mode: 'navigate' });
    const next = page('index-bbbb.js');
    next.body += '<link href=./assets/site-bbbb.css rel=stylesheet>' +
      '<link rel="modulepreload" href="./assets/vendor-bbbb.js">';
    files['index.html'] = next;
    files['assets/index-bbbb.js'] = { body: 'two', type: 'text/javascript' };
    files['assets/site-bbbb.css'] = { body: 'bad', type: 'text/javascript' };
    for (const type of ['text/javascript', 'text/css']) {
      files['assets/site-bbbb.css'].type = type;
      await ask(SITE, { mode: 'navigate' });
      net.up = false;
      expect(await ask(SITE, { mode: 'navigate' })).toEqual(original);
      expect(await ask(SITE + 'assets/index-aaaa.js')).toEqual({ status: 200, text: 'one' });
      net.up = true;
    }
    files['assets/vendor-bbbb.js'] = { body: 'module', type: 'text/javascript' };
    await ask(SITE, { mode: 'navigate' });
    net.up = false;
    expect(await ask(SITE, { mode: 'navigate' })).toEqual({ status: 200, text: next.body });
    expect(await ask(SITE + 'assets/site-bbbb.css')).toEqual({ status: 200, text: 'bad' });
    expect(await ask(SITE + 'assets/vendor-bbbb.js')).toEqual({ status: 200, text: 'module' });
  });

  describe('offline startup with a statically imported scene table', () => {
    const scene = 'assets/scene-tables-aaaa.js'
    const style = 'assets/index-aaaa.css'
    const entry = 'assets/index-aaaa.js'
    const query = SITE + '?place=meridian&view=hourly'
    const navigate = { mode: 'navigate' } as const
    const html = page('index-aaaa.js').body +
      '<link rel="modulepreload" href="./' + scene + '">' +
      '<link rel="stylesheet" href="./' + style + '">'
    const table = 'const t=JSON.parse("[[1,2,3]]");export{t};'

    async function installed() {
      const w = world({
        ...BUILD_ONE,
        'index.html': { ...page('index-aaaa.js'), body: html },
        [scene]: { body: table, type: 'text/javascript' },
        [style]: { body: 'body{}', type: 'text/css' },
      })
      expect(await w.ask(SITE + 'index.html', navigate)).toEqual({ status: 200, text: html })
      const cache = [...w.stores.values()][0]!
      expect([...cache.keys()]).toContain(SITE + scene)
      return { w, cache }
    }

    for (const state of ['warm', 'restarted']) {
      it('opens a complete ' + state + ' shell with a query without fetching its hashed files', async () => {
        const { w } = await installed()
        const client = state === 'warm' ? w : world({}, w.stores)
        client.net.up = false
        expect(await client.ask(query, navigate)).toEqual({ status: 200, text: html })
        const before = client.net.asked.length
        expect(await client.ask(SITE + scene)).toEqual({ status: 200, text: table })
        expect(client.net.asked).toHaveLength(before)
      })

      for (const [damage, key, substitute] of [
        ['evicted script', entry, ''],
        ['evicted preload', scene, ''],
        ['evicted stylesheet', style, ''],
        ['wrong preload MIME', scene, style],
        ['HTML instead of a module', scene, 'index.html'],
        ['script instead of a stylesheet', style, entry],
        ['script instead of the page', 'index.html', entry],
      ] as const) {
        it('rejects a ' + state + ' shell with ' + damage, async () => {
          const { w, cache } = await installed()
          if (substitute) cache.set(SITE + key, cache.get(SITE + substitute)!.clone())
          else expect(cache.delete(SITE + key)).toBe(true)
          const client = state === 'warm' ? w : world({}, w.stores)
          client.net.up = false
          if (key !== 'index.html') expect(await client.ask(SITE + key)).toBe('failed')
          expect(await client.ask(query, navigate)).toBe('failed')
        })
      }
    }

    it('does not rescan the page or its other dependencies for a warm hashed hit', async () => {
      const { w, cache } = await installed()
      const reads: string[] = []
      const get = cache.get.bind(cache)
      cache.get = key => { reads.push(key); return get(key) }
      expect(await w.ask(SITE + scene)).toEqual({ status: 200, text: table })
      expect(reads).toEqual([SITE + scene])
    })

    it('repairs a bad module hit online and keeps the repaired shell through a restart', async () => {
      const { w, cache } = await installed()
      cache.set(SITE + scene, cache.get(SITE + 'index.html')!.clone())
      const before = w.net.asked.length
      expect(await w.ask(SITE + scene)).toEqual({ status: 200, text: table })
      expect(w.net.asked.slice(before)).toEqual([SITE + scene])
      const restart = world({}, w.stores)
      restart.net.up = false
      expect(await restart.ask(query, navigate)).toEqual({ status: 200, text: html })
      expect(await restart.ask(SITE + scene)).toEqual({ status: 200, text: table })
    })

    it('repairs an evicted preload on the next online visit to the same build', async () => {
      const { w, cache } = await installed()
      cache.delete(SITE + scene)
      w.net.up = false
      expect(await w.ask(query, navigate)).toBe('failed')
      w.net.up = true
      expect(await w.ask(SITE + 'index.html', navigate)).toEqual({ status: 200, text: html })
      w.net.up = false
      expect(await w.ask(query, navigate)).toEqual({ status: 200, text: html })
      expect(await w.ask(SITE + scene)).toEqual({ status: 200, text: table })
    })

    it('keeps the last complete shell when a replacement preload cannot be written', async () => {
      const { w } = await installed()
      const next = 'assets/scene-tables-bbbb.js'
      const updated = html.replace(scene, next)
      w.files['index.html'] = { ...page('index-aaaa.js'), body: updated }
      w.files[next] = { body: 'export const t=[]', type: 'text/javascript' }
      w.faults.failPut = SITE + next
      expect(await w.ask(SITE + 'index.html', navigate)).toEqual({ status: 200, text: updated })
      for (const client of [w, world({}, w.stores)]) {
        client.net.up = false
        expect(await client.ask(query, navigate)).toEqual({ status: 200, text: html })
        expect(await client.ask(SITE + scene)).toEqual({ status: 200, text: table })
        expect(await client.ask(SITE + next)).toBe('failed')
      }
    })
  })

  it('skips half-written and partly evicted generations when the worker restarts', async () => {
    const first = world({ ...BUILD_ONE });
    const previous = await first.ask(SITE, { mode: 'navigate' });
    const next = world({
      ...BUILD_ONE,
      'index.html': page('index-bbbb.js'),
      'assets/index-bbbb.js': { body: 'two', type: 'text/javascript' },
    });
    await next.ask(SITE, { mode: 'navigate' });
    const [name, complete] = [...next.stores][0]!;
    const noPage = new Map(complete);
    const noScript = new Map(complete);
    expect(noPage.delete(SITE + 'index.html')).toBe(true);
    expect(noScript.delete(SITE + 'assets/index-bbbb.js')).toBe(true);
    first.stores.set(name + '-partial', noPage);
    first.stores.set(name + '-evicted', noScript);
    const restarted = world({}, first.stores);
    restarted.net.up = false;
    expect(await restarted.ask(SITE, { mode: 'navigate' })).toEqual(previous);
    expect(await restarted.ask(SITE + 'assets/index-aaaa.js')).toEqual({ status: 200, text: 'one' });
    expect(await restarted.ask(SITE + 'assets/index-bbbb.js')).toBe('failed');
  });

  it('serves the network when storage is denied and can save again when it returns', async () => {
    const { ask, net, stores, faults } = world({ ...BUILD_ONE });
    faults.denied = true;
    const online = await ask(SITE, { mode: 'navigate' });
    expect(online).toEqual({ status: 200, text: BUILD_ONE['index.html'].body });
    expect(await ask(SITE + 'assets/index-aaaa.js')).toEqual({ status: 200, text: 'one' });
    expect(stores.size).toBe(0);
    net.up = false;
    expect(await ask(SITE, { mode: 'navigate' })).toBe('failed');
    faults.denied = false;
    net.up = true;
    await ask(SITE, { mode: 'navigate' });
    net.up = false;
    expect(await ask(SITE, { mode: 'navigate' })).toEqual(online);
    expect(await ask(SITE + 'assets/index-aaaa.js')).toEqual({ status: 200, text: 'one' });
  });

  it('neither reads nor retires another registration’s saved build on the same origin', async () => {
    const other = world({ ...BUILD_ONE });
    await other.ask(SITE, { mode: 'navigate' });
    const [, saved] = [...other.stores][0]!;
    const foreign = 'shell-v2:' + encodeURIComponent(SITE + 'other/') + ':first';
    const current = world({ ...BUILD_ONE }, new Map([[foreign, saved]]));
    current.net.up = false;
    expect(await current.ask(SITE, { mode: 'navigate' })).toBe('failed');
    expect(await current.ask(SITE + 'assets/index-aaaa.js')).toBe('failed');
    current.net.up = true;
    await current.ask(SITE, { mode: 'navigate' });
    expect(current.stores.get(foreign)).toBe(saved);
    expect(current.stores.size).toBe(2);
  });

  it('answers visits before writes finish and serializes overlapping builds and later file saves', async () => {
    const { ask, early, net, stores, files, faults } = world({ ...BUILD_ONE });
    const original = await ask(SITE, { mode: 'navigate' });
    let release!: () => void;
    let started!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const writing = new Promise<void>((resolve) => { started = resolve; });
    faults.beforePut = async (url) => {
      if (url === SITE + 'assets/index-bbbb.js') {
        started();
        await gate;
      }
    };
    files['index.html'] = page('index-bbbb.js');
    files['assets/index-bbbb.js'] = { body: 'two', type: 'text/javascript' };
    const second = await early(SITE, { mode: 'navigate' });
    if (!second || typeof second === 'string') throw new Error('second navigation did not return');
    expect(await second.response.text()).toContain('index-bbbb.js');
    await writing;
    const reader = world({}, stores);
    reader.net.up = false;
    expect(await reader.ask(SITE, { mode: 'navigate' })).toEqual(original);
    files['index.html'] = page('index-cccc.js');
    files['assets/index-cccc.js'] = { body: 'three', type: 'text/javascript' };
    const third = await early(SITE, { mode: 'navigate' });
    if (!third || typeof third === 'string') throw new Error('third navigation did not return');
    expect(await third.response.text()).toContain('index-cccc.js');
    files['latest.json'] = { body: '{"latest":true}', type: 'application/json' };
    const later = ask(SITE + 'latest.json');
    release();
    await Promise.all([second.done, third.done, later]);
    expect(stores.size).toBe(1);
    net.up = false;
    expect(await ask(SITE, { mode: 'navigate' })).toEqual({ status: 200, text: files['index.html'].body });
    expect(await ask(SITE + 'assets/index-cccc.js')).toEqual({ status: 200, text: 'three' });
    expect(await ask(SITE + 'assets/index-bbbb.js')).toBe('failed');
    expect(await ask(SITE + 'latest.json')).toEqual({ status: 200, text: '{"latest":true}' });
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
