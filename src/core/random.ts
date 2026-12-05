// The seeded random (kit/05-ARCHITECTURE.md, Determinism).
// One seed in the config. Each object's seed is a hash of that seed and the
// object's name, so adding an object changes no other. Each system draws from
// its own named stream. Streams are read while a scene is built, never while
// a frame is drawn: `sealRandom()` is called before the first frame and any
// later draw from a stream throws.

/** FNV-1a over the name, mixed with the seed, then finalised (murmur3 fmix32). */
export function hashSeed(seed: number, name: string): number {
  let h = (0x811c9dc5 ^ (seed >>> 0)) >>> 0;
  for (let i = 0; i < name.length; i += 1) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/** A pure hash of whole numbers to [0, 1). Safe to call while drawing: it keeps no state. */
export function hashToUnit(seed: number, a: number, b = 0): number {
  let h = (seed ^ Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca77)) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d) >>> 0;
  h ^= h >>> 12;
  h = Math.imul(h, 0x297a2d39) >>> 0;
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

let sealed = false;

/** After this, drawing has begun and no stream may be read. */
export function sealRandom(): void {
  sealed = true;
}

/** For tests and for rebuilding a scene (never between frames of one scene). */
export function unsealRandom(): void {
  sealed = false;
}

export interface RandomStream {
  readonly name: string;
  readonly seed: number;
  /** The next number in [0, 1). */
  next(): number;
  /** The next number in [low, high). */
  range(low: number, high: number): number;
  /** The next whole number in [0, count). */
  int(count: number): number;
}

/** mulberry32: small, fast, the same on every machine. */
function makeStream(name: string, seed: number): RandomStream {
  let state = seed >>> 0;
  const next = (): number => {
    if (sealed) throw new Error(`Random stream "${name}" was read while drawing.`);
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    name,
    seed,
    next,
    range: (low, high) => low + (high - low) * next(),
    int: (count) => Math.floor(next() * count),
  };
}

export interface SeededRandom {
  readonly seed: number;
  /** The seed of one object: a hash of the config's seed and the object's name. */
  objectSeed(name: string): number;
  /** The named stream of one system. Asking twice gives the same stream, carried on. */
  stream(system: string): RandomStream;
  /** A fresh stream for one object, starting at that object's seed. */
  object(name: string): RandomStream;
}

export function createRandom(seed: number): SeededRandom {
  const streams = new Map<string, RandomStream>();
  return {
    seed,
    objectSeed: (name) => hashSeed(seed, `object:${name}`),
    stream(system) {
      let found = streams.get(system);
      if (!found) {
        found = makeStream(system, hashSeed(seed, `stream:${system}`));
        streams.set(system, found);
      }
      return found;
    },
    object: (name) => makeStream(name, hashSeed(seed, `object:${name}`)),
  };
}
