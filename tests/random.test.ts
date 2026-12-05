// The seeded random repeats (kit/05-ARCHITECTURE.md, Determinism).
import { afterEach, describe, expect, it } from 'vitest';
import { createRandom, hashSeed, hashToUnit, sealRandom, unsealRandom } from '../src/core/random';
import { readJson } from './helpers';

const seed = readJson<{ seed: number }>('config/showcase.json').seed;
const take = (next: () => number, count: number) => Array.from({ length: count }, next);

afterEach(() => unsealRandom());

describe('random', () => {
  it('the same seed and name give the same numbers, every time', () => {
    const a = createRandom(seed).stream('rain');
    const b = createRandom(seed).stream('rain');
    expect(take(a.next, 200)).toEqual(take(b.next, 200));
  });
  it('fixed values, so a change of the generator is seen', () => {
    expect(hashSeed(20260618, 'object:test')).toBe(hashSeed(20260618, 'object:test'));
    expect(hashSeed(1, 'a')).not.toBe(hashSeed(1, 'b'));
    expect(hashSeed(1, 'a')).not.toBe(hashSeed(2, 'a'));
    const first = take(createRandom(1).stream('s').next, 3);
    expect(first).toMatchInlineSnapshot(`
      [
        0.1771459486335516,
        0.5396573429461569,
        0.48946257936768234,
      ]
    `);
  });
  it('every number is in [0, 1)', () => {
    for (const x of take(createRandom(seed).stream('x').next, 5000)) expect(x >= 0 && x < 1).toBe(true);
  });
  it('each system has its own named stream: reading one moves no other', () => {
    const alone = take(createRandom(seed).stream('snow').next, 50);
    const random = createRandom(seed);
    take(random.stream('rain').next, 37);
    expect(take(random.stream('snow').next, 50)).toEqual(alone);
  });
  it('an object seed is a hash of the seed and the name: adding an object changes no other', () => {
    const few = createRandom(seed);
    const many = createRandom(seed);
    for (const name of ['a', 'b', 'c', 'd']) many.object(name).next();
    expect(many.objectSeed('drop:7')).toBe(few.objectSeed('drop:7'));
    expect(take(many.object('drop:7').next, 20)).toEqual(take(few.object('drop:7').next, 20));
    expect(few.objectSeed('drop:7')).not.toBe(few.objectSeed('drop:8'));
    expect(createRandom(seed + 1).objectSeed('drop:7')).not.toBe(few.objectSeed('drop:7'));
  });
  it('no random call while drawing: a sealed stream throws', () => {
    const stream = createRandom(seed).stream('late');
    sealRandom();
    expect(() => stream.next()).toThrow(/while drawing/);
  });
  it('the stateless hash repeats and may be used while drawing', () => {
    sealRandom();
    expect(hashToUnit(seed, 3, 9)).toBe(hashToUnit(seed, 3, 9));
    expect(hashToUnit(seed, 3, 9)).not.toBe(hashToUnit(seed, 3, 10));
  });
});
