// The water's two small tools every file of it shares, said once (the lead, Dec 7, 10:13 AM MT: bytes given back).

/** A number as a shader's text reads it: `d` places after the point, four where none is said. */
export const f = (v: number, d = 4) => v.toFixed(d);

/** A place's own number, 0 to 1: a whole-number hash (the same on every machine: no clock, no random number). */
export function placeHash(n: number): number {
  let x = n >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x7feb352d) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x846ca68b) >>> 0; x ^= x >>> 16;
  return (x >>> 0) / 4294967295;
}
