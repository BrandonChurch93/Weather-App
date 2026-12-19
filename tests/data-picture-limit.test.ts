// NO PICTURE OF THE DATA REPO IS WAITED ON LONGER THAN 10 SECONDS EITHER. tests/data-call-limit.test.ts holds the
// limit for the replies of a source and says the pictures had none. MEASURED Dec 18, 2026, 5:26 PM MT, by stand-in
// (no browser, no call): Live on the Map at a step of Temperature, the first pictures' calls never ending: no city
// showed a number at that step for the 61 minutes read, also after the host answered again. The layer's read had
// not ended, and a read that is running is not begun twice (`stepsRunning`, src/data/source.ts).
// DECIDED BY DATA that day: the reader of the pictures a page is given stands under the same limit. Held here:
//   1. the pictures' reader of a page (`browserOptions`): a picture that answers inside the limit is read; none by
//      the limit is a picture that is not there; one that lands late is discarded; capture is given no reader;
//   2. Live on the Map at a step: the pictures hang, then the host answers again: the cities read their numbers at
//      that step in a later round.
// What this does not hold: what a browser does with the call that was left out (no browser was run), and how
// soon after the host is well the numbers show (it is the round's own pace).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { CALL_LIMIT_MS, browserOptions, type Fetch } from '../src/data/browser';
import { DATA_REPO } from '../src/data/load';
import { createSource } from '../src/data/source';
import { RECORDED } from './dataSet';

const config = loadConfig();
const ROOT = join(__dirname, '..');
const INSTANT = Date.parse(config.showcase.moment);
const MINUTE = 60 * 1000;
const FIELDS = join(RECORDED, '..', '..', 'showcase', 'day', 'fields');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
/** A file of the showcase day's fields, read as a plain reply: Live refuses a file marked as written by hand (10.1). */
const plain = (file: string): unknown | null => {
  if (!existsSync(join(FIELDS, file))) return null;
  const { authored: _hand, ...rest } = JSON.parse(readFileSync(join(FIELDS, file), 'utf8')) as Record<string, unknown>;
  return rest;
};
const { authored: _mark, ...warnings } = JSON.parse(readFileSync(join(RECORDED, '..', '..', 'showcase', 'day', 'alerts.json'), 'utf8')) as Record<string, unknown>;

/** A clock moved by hand a second at a time, with a frame after each second. */
const world = () => {
  let seconds = 100;
  let frames: (() => void)[] = [];
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 100; i += 1) await Promise.resolve();
  };
  return {
    clock: { seconds: () => seconds },
    nextFrame: (step: () => void): void => void frames.push(step),
    run: async (by: number): Promise<void> => {
      for (let done = 0; done < by; done += 1) {
        seconds += 1;
        const now = frames;
        frames = [];
        now.forEach((step) => step());
        await settle();
      }
    },
    settle,
  };
};
/** A little time of the machine's own: a picture is unpacked off the page's turns. */
const pause = async (): Promise<void> => {
  for (let i = 0; i < 6; i += 1) await new Promise((resolve) => setTimeout(resolve, 15));
};
const state = <T>(work: Promise<T>): { ended: boolean; value?: T } => {
  const s: { ended: boolean; value?: T } = { ended: false };
  void work.then((value) => {
    s.ended = true;
    s.value = value;
  });
  return s;
};
const PNG = `${DATA_REPO}forecast/2026061818/temp-f03.png`;
const never = <T>(): Promise<T> => new Promise<T>(() => undefined);
const bytesOf = (text: string): ArrayBuffer => new TextEncoder().encode(text).buffer as ArrayBuffer;

describe('no picture of the data repo is waited on longer than 10 seconds', () => {
  it('the limit is the one of every call: 10 seconds', () => {
    expect(CALL_LIMIT_MS).toBe(10000);
  });

  it('a picture that answers inside the limit is read', async () => {
    const w = world();
    let give: (reply: Awaited<ReturnType<Fetch>>) => void = () => undefined;
    const fetch: Fetch = () => new Promise((resolve) => (give = resolve));
    const made = browserOptions({ fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    const read = state(made.outsideBytes!(PNG));
    await w.run(9);
    expect(read.ended).toBe(false);
    give({ ok: true, json: async () => null, arrayBuffer: async () => bytesOf('abc') });
    await w.settle();
    expect(read.ended).toBe(true);
    expect([...(read.value ?? [])]).toEqual([97, 98, 99]);
  });

  it('a picture with no answer by the limit is a picture that is not there, and one that lands late is discarded', async () => {
    const w = world();
    let give: (reply: Awaited<ReturnType<Fetch>>) => void = () => undefined;
    let calls = 0;
    const fetch: Fetch = () => {
      calls += 1;
      return new Promise((resolve) => (give = resolve));
    };
    const made = browserOptions({ fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    const read = state(made.outsideBytes!(PNG));
    await w.run(9);
    expect(read.ended).toBe(false);
    await w.run(1);
    expect(read).toEqual({ ended: true, value: null });
    give({ ok: true, json: async () => null, arrayBuffer: async () => bytesOf('late') });
    await w.run(2);
    expect(read).toEqual({ ended: true, value: null });
    expect(calls).toBe(1);
  });

  it('a picture whose body never ends is a picture that is not there', async () => {
    const w = world();
    const fetch: Fetch = async () => ({ ok: true, json: async () => null, arrayBuffer: () => never<ArrayBuffer>() });
    const made = browserOptions({ fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    const read = state(made.outsideBytes!(PNG));
    await w.run(9);
    expect(read.ended).toBe(false);
    await w.run(1);
    expect(read).toEqual({ ended: true, value: null });
  });

  it('capture is given no reader of the pictures, as before', () => {
    const fetch: Fetch = () => never();
    expect(browserOptions({ fetch, root: 'http://127.0.0.1:1/', clock: null, nextFrame: null }).outsideBytes).toBeNull();
  });

  it('Live on the Map at a step: the pictures hang, the host answers again, and the cities read their numbers', async () => {
    const w = world();
    let well = false;
    let hung = 0;
    let pictures = 0;
    const ok = (body: unknown): Awaited<ReturnType<Fetch>> => ({ ok: body !== null, status: body !== null ? 200 : 404, json: async () => body, arrayBuffer: async () => new ArrayBuffer(0) });
    const fetch: Fetch = (address) => {
      if (!address.startsWith(DATA_REPO)) {
        if (address.includes('/alerts/')) return Promise.resolve(ok(warnings));
        const file = byAddress.get(address);
        return Promise.resolve(ok(file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null));
      }
      const file = address.slice(DATA_REPO.length);
      if (!file.endsWith('.png')) return Promise.resolve(ok(plain(file)));
      pictures += 1;
      if (!well) {
        hung += 1;
        return never();
      }
      const there = existsSync(join(FIELDS, file));
      return Promise.resolve({ ok: there, json: async () => null, arrayBuffer: async () => (there ? (new Uint8Array(readFileSync(join(FIELDS, file))).buffer as ArrayBuffer) : new ArrayBuffer(0)) });
    };
    const places = async (): Promise<unknown> => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
    const stepped = parseAddress('/map?layer=temperature&step=3', config);
    const made = browserOptions({ fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    const source = createSource(config, stepped, { ...made, livePlaces: denver, places });
    let now = INSTANT;
    source.onChange(() => void source.values(stepped, now));
    void source.load(stepped, INSTANT);
    const chips = (): (string | undefined)[] => ['city[phoenix-az].temp', 'city[denver-co].temp'].map((id) => source.values(stepped, now).get(id as never)?.text);
    const look = async (seconds: number): Promise<void> => {
      source.values(stepped, now);
      await w.run(seconds);
      await pause();
      source.values(stepped, now);
    };
    // The host does not answer a picture for 33 seconds.
    for (let k = 0; k < 3; k += 1) await look(11);
    expect(hung).toBeGreaterThan(0);
    expect(chips()).toEqual([undefined, undefined]);
    // It answers again. A later round reads the layer anew.
    well = true;
    const hungThen = hung;
    for (let round = 1; round <= 8 && chips().some((chip) => chip === undefined); round += 1) {
      now = INSTANT + round * 6 * MINUTE;
      for (let k = 0; k < 3 && chips().some((chip) => chip === undefined); k += 1) await look(2);
    }
    expect(hung).toBe(hungThen);
    expect(pictures).toBeGreaterThan(hungThen);
    for (const chip of chips()) expect(chip).toMatch(/^-?\d+°$/);
  }, 30000);
});
