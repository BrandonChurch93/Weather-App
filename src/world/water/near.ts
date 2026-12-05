// The colour the water's body gives to a small light that goes into it and comes out again (D235; see settings,
// nearGive): the body's own colour as a filter, its largest channel whole, crossed `cross` times.
export function nearHue(deep: readonly number[], cross: number): [number, number, number] {
  const most = Math.max(deep[0] ?? 0, deep[1] ?? 0, deep[2] ?? 0);
  if (!(most > 0)) return [1, 1, 1];
  return [0, 1, 2].map((k) => Math.pow(Math.max(deep[k] ?? 0, 0) / most, cross)) as [number, number, number];
}
