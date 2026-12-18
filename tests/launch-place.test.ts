// Where a page opens when its address names no place (kit/spec/SCREENS.md, section 2, Addresses, `place` absent, and
// section 11): "the current place; with location off, the place last in view; on a first open, Denver, Colorado".
// READ on main c09a6d0a3, Dec 18, 2026: an address with no `place` read as Denver whatever the device kept, so the
// installed app opened on Denver every time. The rule is src/app/launchPlace.ts; the page hands it its address and
// its store before the app reads either (src/app/main.tsx).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { chooseWriteForm, FIRST_PLACE, parseAddress } from '../src/app/address';
import { createHereAtLaunch, KEPT_IN_VIEW, keptOpened, launchFacts, launchHref, launchPlace, namesPlace, opensWithoutPlace, reopenAtLaunch, withPlace, type LaunchFacts } from '../src/app/launchPlace';
import { createStore, type StoreHost } from '../src/app/store';
import { loadConfig } from '../src/core/config';
import { SHELL_WORKER } from '../src/data/browser';
import { HERE, KEPT_PLACES_VERSION, type DeviceReply, type ReplyStore } from '../src/data/load';
import { createSource } from '../src/data/source';
import { RECORDED, fromDisk } from './dataSet';

const config = loadConfig();
const SITE = 'https://site.invalid/app/';
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.find((p) => p.id === 'denver-co')!;
const seattle = manifest.places.find((p) => p.id === 'seattle-wa')!;
const repo = (address: string) => fromDisk(join(__dirname, '..', address));
const list = () => fromDisk(join(__dirname, '..', 'data', 'places', 'places.json'));
const wait = async (): Promise<void> => undefined;
const turns = async (): Promise<void> => {
  for (let i = 0; i < 50; i += 1) await Promise.resolve();
};

/** A device's store of text (the browser's localStorage), in memory. */
function device(text: Record<string, string> = {}) {
  const held = new Map(Object.entries(text));
  return { get: (key: string) => held.get(key) ?? null, set: (key: string, value: string) => void held.set(key, value), held };
}
/** A device as a visit leaves it: the place in view, the places last opened, and the place at its own position. */
const visitedDevice = (left: { inView?: string; opened?: string[]; here?: boolean; saved?: typeof manifest.places }) =>
  device({
    ...(left.inView === undefined ? {} : { [KEPT_IN_VIEW]: left.inView }),
    ...(left.opened === undefined ? {} : { opened: JSON.stringify(left.opened) }),
    ...(left.here || left.saved ? { places: JSON.stringify({ version: KEPT_PLACES_VERSION, places: left.saved ?? [], ...(left.here ? { here: { ...seattle, id: HERE } } : {}) }) } : {}),
  });
/** A device's store of replies (the browser's IndexedDB), in memory. */
const replyStore = () => {
  const kept: Record<string, DeviceReply> = {};
  const store: ReplyStore = {
    all: async () => ({ ...kept }),
    put: async (replies) => void Object.assign(kept, replies),
    drop: async (files) => files.forEach((file) => delete kept[file]),
  };
  return { kept, store };
};
/** The browser's history, as the page and the store see it. */
function browser(start: string) {
  const history = [start];
  let at = 0;
  const host: StoreHost = {
    href: () => new URL(history[at]!, SITE).href,
    push(url) {
      history.splice(at + 1);
      history.push(url);
      at += 1;
    },
    replace(url) {
      history[at] = url;
    },
    listen: () => () => undefined,
  };
  return { host, history, now: () => new URL(history[at]!, SITE).href };
}
const facts = (given: Partial<LaunchFacts>): LaunchFacts => ({ inView: null, opened: [], hereKept: false, locationOn: false, ...given });
/** The weather service as the recorded day holds it; `up` false: every call fails. */
const service = (net: { up: boolean; asked: string[] }) => async (asked: string): Promise<unknown | null> => {
  net.asked.push(asked);
  const file = byAddress.get(asked);
  return net.up && file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
};

describe('the place a page opens on: the rule', () => {
  it('a first open, with nothing kept or no store at all, is Denver: the address stays as it is', () => {
    expect(launchPlace(facts({}))).toBeNull();
    expect(launchPlace(launchFacts(device(), null, false))).toBeNull();
    expect(launchPlace(launchFacts(null, null, false))).toBeNull();
    expect(launchPlace(launchFacts(undefined, null, true))).toBeNull();
    expect(launchHref(SITE, config, launchFacts(device(), null, false))).toBeNull();
  });
  it('the place last in view comes back; before the device kept one, the newest of the places last opened', () => {
    expect(launchPlace(facts({ inView: 'nampa-id', opened: ['seattle-wa', 'nampa-id'] }))).toBe('nampa-id');
    expect(launchPlace(facts({ opened: ['seattle-wa', 'nampa-id'] }))).toBe('seattle-wa');
    expect(launchPlace(launchFacts(visitedDevice({ inView: 'atlanta-ga', opened: ['nampa-id'] }), JSON.stringify(['nampa-id']), false))).toBe('atlanta-ga');
  });
  it('Denver last in view stays Denver, whatever was opened before it (the browser\'s Back to Denver is not a place opened)', () => {
    expect(launchPlace(facts({ inView: FIRST_PLACE, opened: ['nampa-id'] }))).toBeNull();
    expect(launchPlace(facts({ opened: [FIRST_PLACE, 'nampa-id'] }))).toBeNull();
  });
  it('the current place: only where the device keeps one and the browser says it gives the position', () => {
    expect(launchPlace(facts({ inView: 'nampa-id', hereKept: true, locationOn: true }))).toBe(HERE);
    expect(launchPlace(facts({ hereKept: true, locationOn: true }))).toBe(HERE);
    // Location off: the place last in view, and the current place itself is passed over.
    expect(launchPlace(facts({ inView: HERE, opened: [HERE, 'nampa-id'], hereKept: true, locationOn: false }))).toBe('nampa-id');
    expect(launchPlace(facts({ inView: HERE, opened: [HERE], hereKept: true, locationOn: false }))).toBeNull();
    // Location on and nothing kept for it: nothing is asked for, the place last in view stands.
    expect(launchPlace(facts({ inView: 'nampa-id', hereKept: false, locationOn: true }))).toBe('nampa-id');
    expect(launchPlace(launchFacts(visitedDevice({ inView: 'nampa-id', here: true }), null, true))).toBe(HERE);
    expect(launchPlace(launchFacts(visitedDevice({ inView: 'nampa-id', here: true }), null, false))).toBe('nampa-id');
  });
  it('what the device keeps is read whatever its text', () => {
    expect(keptOpened(null)).toEqual([]);
    expect(keptOpened('not json [')).toEqual([]);
    expect(keptOpened('{"a":1}')).toEqual([]);
    expect(keptOpened(JSON.stringify(['nampa-id', 7, 'Bad Id', null, '../x', 'seattle-wa']))).toEqual(['nampa-id', 'seattle-wa']);
    expect(launchFacts(device({ [KEPT_IN_VIEW]: 'Not A Place', opened: 'x', places: '{{' }), 'x', true)).toEqual({ inView: null, opened: [], hereKept: false, locationOn: true });
    const refuses = { get: (): string | null => null, set: (): void => undefined };
    expect(launchPlace(launchFacts(refuses, refuses.get(), false))).toBeNull();
  });
});

describe('the place a page opens on: the address', () => {
  const left = facts({ inView: 'nampa-id', hereKept: true, locationOn: true });
  it('an address that names a place is never changed, whatever it names', () => {
    for (const address of [`${SITE}?place=seattle-wa`, `${SITE}?place=denver-co`, `${SITE}?place=`, `${SITE}?place=zz-nowhere`, `${SITE}?place=Not%20One`, `${SITE}#/wind?place=seattle-wa`, `${SITE}?layer=wind#/map?place=atlanta-ga`, `${SITE}week?place=here`]) {
      expect(namesPlace(address), address).toBe(true);
      expect(opensWithoutPlace(address, config), address).toBe(false);
      expect(launchHref(address, config, left), address).toBeNull();
    }
  });
  it('only a visitor\'s Live page: never the made day, a recorded day, capture, autopilot or the probe', () => {
    for (const address of [`${SITE}?kind=rain`, `${SITE}?time=09:00`, `${SITE}?data=showcase`, `${SITE}?recorded=20261205T0639Z`, `${SITE}?mode=capture`, `${SITE}?mode=autopilot`, `${SITE}?mode=probe`, `${SITE}#/?mode=capture&kind=snow`]) {
      expect(opensWithoutPlace(address, config), address).toBe(false);
      expect(launchHref(address, config, left), address).toBeNull();
    }
  });
  it('the place is written before the `#`, and every other word of the address stays', () => {
    expect(withPlace(SITE, 'nampa-id')).toBe(`${SITE}?place=nampa-id`);
    expect(withPlace(`${SITE}index.html`, 'nampa-id')).toBe(`${SITE}index.html?place=nampa-id`);
    expect(withPlace(`${SITE}?`, 'nampa-id')).toBe(`${SITE}?place=nampa-id`);
    expect(withPlace(`${SITE}?level=low&gate=0&`, 'nampa-id')).toBe(`${SITE}?level=low&gate=0&place=nampa-id`);
    expect(withPlace(`${SITE}?level=low&debug=1#/wind`, 'nampa-id')).toBe(`${SITE}?level=low&debug=1&place=nampa-id#/wind`);
    expect(withPlace(`${SITE}#/map?layer=wind&step=3`, 'nampa-id')).toBe(`${SITE}?place=nampa-id#/map?layer=wind&step=3`);
    // The app reads the address it was given as that place, on the route and with the words it had.
    const read = parseAddress(launchHref(`${SITE}?level=low#/map?layer=wind&step=3`, config, facts({ inView: 'nampa-id' }))!, config);
    expect([read.place, read.route, read.layer, read.step, read.mode, read.data]).toEqual(['nampa-id', 'map', 'wind', 3, 'live', 'live']);
    expect(parseAddress(launchHref(`${SITE}week`, config, facts({ inView: 'nampa-id' }))!, config).route).toBe('week');
  });
});

describe('the place a page opens on: the page\'s two steps', () => {
  it('the place last in view is written into the page\'s own entry of the history, and the store opens on it', () => {
    const b = browser(SITE);
    const kept = visitedDevice({ inView: 'nampa-id', opened: ['nampa-id'] });
    expect(reopenAtLaunch({ href: b.host.href, replace: b.host.replace }, config, kept, kept.get('opened'))).toBe(true);
    expect(b.history).toEqual([`${SITE}?place=nampa-id`]);
    const path = new URL(b.now()).pathname;
    const store = createStore(config, b.host, chooseWriteForm(path), path);
    expect(store.address().place).toBe('nampa-id');
    expect(store.address().route).toBe('now');
    // The visitor's next move is the first new entry: Back from it is the page as it opened.
    store.nav.go('wind');
    expect(b.history).toEqual([`${SITE}?place=nampa-id`, '/app/?place=nampa-id#/wind']);
  });
  it('an address that names a place, and a first open, write nothing', () => {
    for (const [start, kept] of [[`${SITE}?place=seattle-wa`, visitedDevice({ inView: 'nampa-id' })], [`${SITE}?place=denver-co`, visitedDevice({ inView: 'nampa-id' })], [`${SITE}?mode=capture`, visitedDevice({ inView: 'nampa-id' })]] as const) {
      const b = browser(start);
      expect(reopenAtLaunch({ href: b.host.href, replace: b.host.replace }, config, kept, kept.get('opened'))).toBe(false);
      expect(b.history).toEqual([start]);
    }
    const first = browser(SITE);
    expect(reopenAtLaunch({ href: first.host.href, replace: first.host.replace }, config, device(), null)).toBe(true);
    expect(first.history).toEqual([SITE]);
    const none = browser(SITE);
    expect(reopenAtLaunch({ href: none.host.href, replace: none.host.replace }, config, null, null)).toBe(true);
    expect(none.history).toEqual([SITE]);
  });
  it('the current place comes when the browser says, unasked, that the device gives its position: in the same entry, once', () => {
    const b = browser(SITE);
    const kept = visitedDevice({ inView: 'nampa-id', opened: ['nampa-id'], here: true });
    const armed = reopenAtLaunch({ href: b.host.href, replace: b.host.replace }, config, kept, kept.get('opened'));
    const path = new URL(b.now()).pathname;
    const store = createStore(config, b.host, chooseWriteForm(path), path);
    let on = false;
    let went = 0;
    const launch = createHereAtLaunch(armed, () => launchFacts(kept, kept.get('opened'), on), () => {
      went += 1;
      store.nav.set({ place: HERE }, 'replace');
    });
    store.subscribe(() => launch.end());
    // The browser says "ask", or nothing: the place last in view stands.
    launch.heard();
    expect([went, store.address().place]).toEqual([0, 'nampa-id']);
    on = true;
    launch.heard();
    expect([went, store.address().place]).toEqual([1, HERE]);
    expect(b.history).toEqual(['/app/?place=here#/']);
    launch.heard();
    expect(went).toBe(1);
  });
  it('a visitor who moved, or who asked for the position themselves, is not taken anywhere', () => {
    const kept = visitedDevice({ inView: 'nampa-id', here: true });
    for (const move of ['place', 'route', 'ask'] as const) {
      const b = browser(SITE);
      const armed = reopenAtLaunch({ href: b.host.href, replace: b.host.replace }, config, kept, null);
      const path = new URL(b.now()).pathname;
      const store = createStore(config, b.host, chooseWriteForm(path), path);
      let went = 0;
      const launch = createHereAtLaunch(armed, () => launchFacts(kept, null, true), () => void (went += 1));
      store.subscribe(() => launch.end());
      if (move === 'place') store.nav.set({ place: 'atlanta-ga' });
      else if (move === 'route') store.nav.go('week');
      else launch.end();
      launch.heard();
      expect(went, move).toBe(0);
    }
    // An address that named its place never waits for the current one.
    let went = 0;
    createHereAtLaunch(false, () => facts({ hereKept: true, locationOn: true }), () => void (went += 1)).heard();
    expect(went).toBe(0);
    // The device gives its position and keeps no place for it: nothing is asked, nothing moves.
    createHereAtLaunch(true, () => facts({ hereKept: false, locationOn: true }), () => void (went += 1)).heard();
    expect(went).toBe(0);
  });
});

describe('the place a page opens on: the weather under it', () => {
  /** The page opened at an address, as the app opens it: the rule first, then the source on the address it left. */
  async function open(start: string, kept: ReturnType<typeof device>, world: { net: { up: boolean; asked: string[] }; online?: boolean; replies?: ReplyStore; atMs?: number }) {
    const b = browser(start);
    reopenAtLaunch({ href: b.host.href, replace: b.host.replace }, config, kept, kept.get('opened'));
    const address = parseAddress(b.now(), config);
    const atMs = world.atMs ?? RECORDED_AT;
    const source = createSource(config, address, { outside: service(world.net), wait, kept, firstPlace: denver, sameOrigin: repo, places: list, online: () => world.online !== false, replies: world.replies });
    const first = source.values(address, atMs);
    await source.load(address, atMs);
    await turns();
    source.values(address, atMs);
    await source.load(address, atMs);
    await turns();
    return { address, first, values: source.values(address, atMs), href: b.now() };
  }

  it('online: the place last in view, a saved one, is the one asked for and shown', async () => {
    const net = { up: true, asked: [] as string[] };
    const { address, values } = await open(SITE, visitedDevice({ inView: 'seattle-wa', opened: ['seattle-wa'], saved: [seattle] }), { net });
    expect(address.place).toBe('seattle-wa');
    expect(values.state).toBeNull();
    expect(values.get('place.name')?.text).toBe('Seattle');
    expect(values.get('now.temp')?.text).toBeDefined();
    expect(net.asked).toContain('https://api.weather.gov/points/47.6062,-122.3321');
    expect(net.asked.some((asked) => asked.includes('39.7392,-104.9903'))).toBe(false);
  });
  it('a first open is Denver', async () => {
    const net = { up: true, asked: [] as string[] };
    const { address, values, href } = await open(SITE, device(), { net });
    expect(href).toBe(SITE);
    expect(address.place).toBe(FIRST_PLACE);
    expect(values.get('place.name')?.text).toBe('Denver');
    expect(values.get('now.temp')?.text).toBe('36°');
  });
  it('a kept place that is no place: the first place is shown in its stead, and the page leaves "Reading the sky."', async () => {
    const net = { up: true, asked: [] as string[] };
    const { address, first, values } = await open(SITE, visitedDevice({ inView: 'zz-nowhere', opened: ['zz-nowhere'] }), { net });
    expect(address.place).toBe('zz-nowhere');
    expect(first.state).toBe('loading');
    expect(values.state).not.toBe('loading');
    expect(values.get('place.name')?.text).toBe('Denver');
    expect(values.get('now.temp')?.text).toBe('36°');
  });
  it('the current place kept, and the browser not yet heard: the first step shows the place last in view, never a blank', async () => {
    const net = { up: true, asked: [] as string[] };
    const { address, values } = await open(SITE, visitedDevice({ inView: HERE, opened: [HERE, 'seattle-wa'], here: true }), { net });
    expect(address.place).toBe('seattle-wa');
    expect(values.get('place.name')?.text).toBe('Seattle');
  });
  it('the next open has no connection: the place last in view, with the weather the device kept for it, under `offline`', async () => {
    const kept = visitedDevice({ inView: 'seattle-wa', opened: ['seattle-wa'], saved: [seattle] });
    const replies = replyStore();
    const before = await open(SITE, kept, { net: { up: true, asked: [] }, replies: replies.store });
    const temp = before.values.get('now.temp')?.text;
    expect(temp).toBeDefined();
    expect(Object.keys(replies.kept).some((file) => file.includes('seattle-wa'))).toBe(true);
    // The network cut, and the browser saying so.
    const cut = { up: false, asked: [] as string[] };
    const later = RECORDED_AT + 20 * MINUTE;
    const after = await open(SITE, kept, { net: cut, online: false, replies: replies.store, atMs: later });
    expect(after.address.place).toBe('seattle-wa');
    expect(after.values.state).toBe('offline');
    expect(after.values.get('place.name')?.text).toBe('Seattle');
    expect(after.values.get('now.temp')?.text).toBe(temp);
    // The network cut and the browser not saying so: every call fails, and the same weather stands.
    const failing = await open(SITE, kept, { net: { up: false, asked: [] }, replies: replies.store, atMs: later });
    expect(failing.values.state).toBe('offline');
    expect(failing.values.get('now.temp')?.text).toBe(temp);
  });
});

describe('the place a page opens on: the shell kept on the device', () => {
  it('with the network cut the worker answers the bare address, and the address the page was given, with the kept page', async () => {
    const WORKER = readFileSync(join(__dirname, '..', 'public', SHELL_WORKER), 'utf8');
    const PAGE = '<!doctype html><script type="module" src="./assets/index-aaaa.js"></script>';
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
    const net = { up: true };
    const fetchOf = async (request: Request | string) => {
      if (!net.up) throw new TypeError('Failed to fetch');
      const url = typeof request === 'string' ? request : request.url;
      const response = new Response(url.includes('/assets/') ? 'one' : PAGE, { status: 200, headers: { 'content-type': url.includes('/assets/') ? 'text/javascript' : 'text/html; charset=utf-8' } });
      Object.defineProperty(response, 'type', { value: 'basic' });
      return response;
    };
    type Listener = (event: Record<string, unknown>) => void;
    const listeners = new Map<string, Listener>();
    const self = { registration: { scope: SITE }, clients: { claim: async () => undefined }, skipWaiting: async () => undefined, addEventListener: (type: string, listener: Listener) => void listeners.set(type, listener) };
    new Function('self', 'caches', 'fetch', WORKER)(self, caches, fetchOf);
    const navigate = async (url: string): Promise<string | 'failed' | null> => {
      const waits: Promise<unknown>[] = [];
      let answer: Promise<Response> | null = null;
      listeners.get('fetch')!({ request: { url, method: 'GET', mode: 'navigate', headers: { has: () => false } }, respondWith: (reply: Promise<Response>) => { answer = reply; }, waitUntil: (work: Promise<unknown>) => void waits.push(work) });
      if (answer === null) return null;
      try {
        const response = await (answer as Promise<Response>);
        await Promise.all(waits);
        return await response.clone().text();
      } catch {
        return 'failed';
      }
    };
    const waits: Promise<unknown>[] = [];
    listeners.get('message')!({ data: { type: 'keep', files: [SITE, `${SITE}assets/index-aaaa.js`] }, waitUntil: (work: Promise<unknown>) => void waits.push(work) });
    await Promise.all(waits);
    net.up = false;
    // The home screen opens the bare address; the rule then writes the place into it, and a reload asks for that one.
    const given = launchHref(SITE, config, facts({ inView: 'nampa-id' }))!;
    expect(given).toBe(`${SITE}?place=nampa-id`);
    expect(await navigate(SITE)).toBe(PAGE);
    expect(await navigate(given)).toBe(PAGE);
    expect(await navigate(withPlace(SITE, HERE))).toBe(PAGE);
  });
});
