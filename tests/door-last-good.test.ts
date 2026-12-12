// THE DOOR'S LAST GOOD REPLY (src/data/source.ts). The fields' index is asked of its host again on every read, so each
// drawer of the Map asks it once more after the round has. MEASURED on a running page, Dec 11, 2026: one such call
// failed and the Temperature layer stood without its colour. Held here: through a Live page's door a file of JSON that
// does not answer is answered with its last reply to this page; a first call that fails gives nothing; a new reply
// takes the old one's place; a picture's bytes are never kept; and a made page has no door.
import { afterEach, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { fieldDoor, openFieldDoor } from '../src/data/fieldDoor';
import { DATA_REPO } from '../src/data/load';
import { createSource } from '../src/data/source';

const config = loadConfig();
const INDEX = `${DATA_REPO}index.json`;

describe('the door\'s last good reply', () => {
  afterEach(() => openFieldDoor(null));

  it('a file of JSON that does not answer is answered with its last reply to this page', async () => {
    const replies: unknown[] = [{ n: 1 }, null, { n: 2 }, null];
    const called: string[] = [];
    createSource(config, parseAddress('/map?layer=temperature', config), {
      outside: async (address) => { called.push(address); return address === INDEX ? (replies.shift() ?? null) : null; },
      outsideBytes: async () => null,
    });
    const door = fieldDoor()!;
    expect(await door.json('index.json')).toEqual({ n: 1 });
    // The call is made again, fails, and the last reply stands in.
    expect(await door.json('index.json')).toEqual({ n: 1 });
    expect(called.filter((address) => address === INDEX).length).toBe(2);
    // A new reply takes the old one's place, and then stands in for the next failure.
    expect(await door.json('index.json')).toEqual({ n: 2 });
    expect(await door.json('index.json')).toEqual({ n: 2 });
    // Another file has no reply of its own to fall to.
    expect(await door.json('now/2026121205/meta.json')).toBeNull();
  });

  it('a call that throws is a call that does not answer', async () => {
    let n = 0;
    createSource(config, parseAddress('/map?layer=wind', config), {
      outside: async () => { n += 1; if (n > 1) throw new Error('no reply'); return { first: true }; },
      outsideBytes: async () => null,
    });
    const door = fieldDoor()!;
    expect(await door.json('index.json')).toEqual({ first: true });
    expect(await door.json('index.json')).toEqual({ first: true });
  });

  it('a first call that fails gives nothing, and a picture is asked for every time', async () => {
    const asked: string[] = [];
    createSource(config, parseAddress('/map?layer=cloud', config), {
      outside: async () => null,
      outsideBytes: async (address) => { asked.push(address); return asked.length === 1 ? new Uint8Array([1, 2, 3]) : null; },
    });
    const door = fieldDoor()!;
    expect(await door.json('index.json')).toBeNull();
    expect(await door.bytes('now/2026121205/temp.png')).toEqual(new Uint8Array([1, 2, 3]));
    expect(await door.bytes('now/2026121205/temp.png')).toBeNull();
    expect(asked.length).toBe(2);
  });

  it('a made page has no door', () => {
    createSource(config, parseAddress('/map?mode=capture&layer=temperature', config), { outside: async () => ({ n: 1 }), outsideBytes: async () => null });
    expect(fieldDoor()).toBeNull();
  });
});
