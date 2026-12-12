// Two places in view through one move, live. SEEN on a live page, Dec 12, 2026, 12:37 PM MT (iPhone 393x852, connection up):
// a search row pressed and the page all but stopped: 4 frames in 123 s, Search never left. A CPU profile of that page: 92.8%
// of the time in one loop. Through a move the frame asks the values with two addresses, turn about (the page left, over the
// place it stood on; the page come to, at the row's place). The live source held one such place: each ask put the other out,
// read every place again and called for it again, and each reply told the page to ask again.
// Held here: both places are held while both are asked for; turn about costs no call and no reading.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { RECORDED, fromDisk } from './dataSet';

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.find((p) => p.id === 'denver-co')!;
const repo = (address: string) => fromDisk(join(__dirname, '..', address));
const list = () => fromDisk(join(__dirname, '..', 'data', 'places', 'places.json'));
const wait = async (): Promise<void> => undefined;
const device = () => {
  const text = new Map<string, string>();
  return { get: (key: string) => text.get(key) ?? null, set: (key: string, value: string) => void text.set(key, value) };
};
const turns = async (): Promise<void> => {
  for (let i = 0; i < 50; i += 1) await Promise.resolve();
};

/** Every call asked for has been answered: the count of calls stands still over three rounds of turns. */
const settled = async (calls: readonly string[]): Promise<void> => {
  let still = 0;
  for (let round = 0; round < 200 && still < 3; round += 1) {
    const before = calls.length;
    await turns();
    await new Promise((done) => setTimeout(done, 0));
    still = calls.length === before ? still + 1 : 0;
  }
};

/** A first visit at the first place, live, with the calls made and the words to the page counted. */
async function open() {
  const address = at('/?place=denver-co');
  const calls: string[] = [];
  const answer = async (asked: string): Promise<unknown | null> => {
    calls.push(asked);
    const file = byAddress.get(asked);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const source = createSource(config, address, { outside: answer, wait, kept: device(), firstPlace: denver, sameOrigin: repo, places: list });
  let told = 0;
  source.onChange(() => void (told += 1));
  for (let i = 0; i < 2; i += 1) {
    source.values(address, RECORDED_AT);
    await source.load(address, RECORDED_AT);
    await turns();
  }
  return { source, calls, told: () => told };
}

describe('Two places in view through one move, live', () => {
  it('asked turn about, each is still the place of its address; no call and no word to the page after the first replies', async () => {
    const { source, calls, told } = await open();
    const callsAtOpen = calls.length;
    const left = at('/search?place=denver-co');
    const cameTo = at('/?place=seattle-wa');
    // The first frames of the move: the place list comes, then the place come to is called for, once.
    for (let round = 0; round < 3; round += 1) {
      source.values(left, RECORDED_AT);
      source.values(cameTo, RECORDED_AT);
      await settled(calls);
    }
    expect(calls.length).toBeGreaterThan(callsAtOpen);
    const callsAfterFirst = calls.length;
    const toldAfterFirst = told();
    expect(source.values(cameTo, RECORDED_AT).get('place.name')?.text).toBe('Seattle');
    for (let frame = 1; frame <= 40; frame += 1) {
      const ms = RECORDED_AT + frame * 100;
      const first = source.values(at('/?place=denver-co'), ms);
      expect(first.get('place.name')?.text, `frame ${frame}`).toBe('Denver');
      expect(first.get('now.temp')?.text, `frame ${frame}`).toBe('36°');
      expect(source.values(cameTo, ms).get('place.name')?.text, `frame ${frame}`).toBe('Seattle');
      source.values(left, ms);
      await turns();
    }
    expect(calls.length - callsAfterFirst).toBe(0);
    expect(told() - toldAfterFirst).toBe(0);
    expect(source.values(at('/?place=denver-co'), RECORDED_AT + 4100).get('now.temp')?.text).toBe('36°');
  });

  it('the place left is let go once no page has asked for it for 10 s: asked again later, it is called for again', async () => {
    const { source, calls } = await open();
    const left = at('/?place=denver-co');
    const cameTo = at('/?place=seattle-wa');
    for (let round = 0; round < 3; round += 1) {
      source.values(left, RECORDED_AT);
      source.values(cameTo, RECORDED_AT);
      await settled(calls);
    }
    // Inside the 10 s the place left is still held.
    source.values(cameTo, RECORDED_AT + 9000);
    await settled(calls);
    const held = calls.length;
    source.values(left, RECORDED_AT + 9500);
    source.values(cameTo, RECORDED_AT + 9600);
    await turns();
    expect(calls.length).toBe(held);
    // The page come to alone, for 12 s; then a third place, and the first again.
    for (let s = 10; s <= 22; s += 1) source.values(cameTo, RECORDED_AT + s * 1000);
    await turns();
    expect(calls.length).toBe(held);
    source.values(at('/?place=atlanta-ga'), RECORDED_AT + 23000);
    await settled(calls);
    const withThird = calls.length;
    source.values(left, RECORDED_AT + 24000);
    await settled(calls);
    expect(calls.length).toBeGreaterThan(withThird);
    expect(source.values(left, RECORDED_AT + 24100).get('place.name')?.text).toBe('Denver');
  });

  it('a place saved is never put out by the place in view', async () => {
    const { source, calls } = await open();
    for (let round = 0; round < 3; round += 1) {
      source.values(at('/?place=seattle-wa'), RECORDED_AT);
      await settled(calls);
    }
    expect(source.savedPlaces({ act: 'save', place: 'seattle-wa' })).toBe(true);
    await settled(calls);
    const before = calls.length;
    for (let frame = 1; frame <= 10; frame += 1) {
      source.values(at('/?place=seattle-wa'), RECORDED_AT + frame * 100);
      source.values(at('/?place=denver-co'), RECORDED_AT + frame * 100);
      await turns();
    }
    expect(calls.length).toBe(before);
    expect(source.values(at('/places'), RECORDED_AT + 1100).ids('place')).toEqual(['seattle-wa']);
  });
});
