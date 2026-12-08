// A place of the set by its id (`place[<id>].<name>`): that place's own value, whichever place is in view. The domes of
// Places read each saved place's icon code by it (`place[<id>].now.icon`, read as the week's plates read theirs, with
// `iconCodeOf`). No request is added: the set already holds every place's own values.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { liveSet, screenValues, setValues, type RawSet, type SetValues } from '../src/data/load';
import { createSource } from '../src/data/source';
import { iconCodeOf } from '../src/scenes/contract';
import { RECORDED, SHOWCASE, diskSet, fromDisk } from './dataSet';

const config = loadConfig();
const INSTANT = Date.parse('2026-12-05T06:39:00Z');
const CODE = /^I\d\d$/;
let shown: SetValues;
let recorded: RawSet;

beforeAll(async () => {
  shown = setValues(await diskSet(SHOWCASE), 'showcase');
  recorded = await diskSet(RECORDED);
});

describe('a place by its id', () => {
  it("in the showcase each saved place's `place[<id>].now.icon` is that place's own code, from every place in view", () => {
    const ids = screenValues(shown, 'denver-co').ids('place');
    expect(ids).toHaveLength(5);
    const own = ids.map((id) => shown.places.find((p) => p.id === id)!.values['now.icon']!.raw);
    for (const code of own) expect(code).toMatch(CODE);
    // The five are not one code said five times, so a read of the place in view alone would fail here.
    expect(new Set(own).size).toBeGreaterThan(1);
    for (const inView of ids) {
      const values = screenValues(shown, inView);
      expect(ids.map((id) => values.get(`place[${id}].now.icon`)?.raw), inView).toEqual(own);
      expect(values.get(`place[${inView}].now.icon`), inView).toEqual(values.get('now.icon'));
    }
  });

  it('any value of the place answers by the same name, as `of` gives it', () => {
    const values = screenValues(shown, 'denver-co');
    for (const id of values.ids('place')) {
      for (const name of ['now.temp', 'now.condition', 'place.name']) expect(values.get(`place[${id}].${name}`), `${id} ${name}`).toEqual(values.of(id)?.get(name));
    }
  });

  it('from a live read, answered with the recorded replies, it is the code the place itself shows, and no call is added for it', async () => {
    const manifest = recorded.manifest as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
    const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
    const called: string[] = [];
    const answer = async (address: string): Promise<unknown | null> => {
      called.push(address);
      const file = byAddress.get(address);
      return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
    };
    const live = setValues(await liveSet(manifest.places, answer, async () => undefined), 'live', { instantMs: INSTANT, currentPlace: 'denver-co' });
    const calls = called.length;
    const values = screenValues(live, 'denver-co');
    const ids = values.ids('place');
    expect(ids.length).toBeGreaterThan(1);
    for (const id of ids) {
      const code = values.get(`place[${id}].now.icon`);
      expect(code?.raw, id).toMatch(CODE);
      expect(code, id).toEqual(screenValues(live, id).get('now.icon'));
    }
    expect(called).toHaveLength(calls);
  });

  it('an id the set does not hold has no value, as a storm not held has none', () => {
    const values = screenValues(shown, 'denver-co');
    expect(values.get('place[no-such-place].now.icon')).toBeUndefined();
    expect(values.get('storm[no-such-storm].lat')).toBeUndefined();
    expect(values.get('place[denver-co].no_such_value')).toBeUndefined();
  });

  it('a scene reads it with `iconCodeOf`, the ids from `ids("place")`', async () => {
    const address = parseAddress('/places?mode=capture', config);
    const source = createSource(config, address, { shipped: (file) => fromDisk(join(__dirname, '..', file)) });
    await source.load(address);
    const scene = source.scene(address, 0);
    expect(scene).not.toBeNull();
    const ids = scene!.ids('place');
    expect(ids).toHaveLength(5);
    for (const id of ids) expect(iconCodeOf(scene, `place[${id}].now.icon`), id).toMatch(CODE);
    expect(iconCodeOf(scene, 'place[no-such-place].now.icon')).toBeNull();
  });
});
