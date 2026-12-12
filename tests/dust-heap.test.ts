// The heap and the film of dust on the glass (MOTION 3.15; src/world/dust/heap.ts): what is pure of them.
import { describe, expect, it } from 'vitest';
import { STREAMS } from '../src/world/glass/streams';
import { filmDust, heapHeight, heapMesh, loadDust } from '../src/world/dust/heap';
import { HEAP, RUN } from '../src/world/dust/settings';
import { HEAP_FRAG } from '../src/world/dust/shaders';

const WIDE = 2, SEED = 20261212;
const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The share of a place the picture holds for a pattern's value there, by the fragment's own line (`cut`, `held`). */
const held = (dust: number, pattern: number): number => { const H = HEAP.held, cut = H.none + (-H.soft - H.none) * dust; return smooth(cut - H.soft, cut + H.soft, pattern); };

describe('the dust on the glass', () => {
  it('the film has no dust at its two ends or at the tube\'s two edges, is fullest by its peak and never over all', () => {
    STREAMS.three.forEach((_s, stream) => {
      for (let j = 0; j <= 10; j++) {
        expect(filmDust(SEED, stream, 0, j / 10)).toBe(0);
        expect(filmDust(SEED, stream, 1, j / 10)).toBe(0);
        expect(filmDust(SEED, stream, j / 10, 0)).toBe(0);
        expect(filmDust(SEED, stream, j / 10, 1)).toBeLessThan(1e-6);
      }
      // By tenths of its length, the mean round the tube is greatest within two tenths of the peak.
      const mean = Array.from({ length: 41 }, (_, i) => { let sum = 0; for (let j = 1; j < 40; j++) sum += filmDust(SEED, stream, i / 40, j / 40); return sum / 39; });
      const most = mean.indexOf(Math.max(...mean)) / 40;
      expect(Math.abs(most - HEAP.film.peak)).toBeLessThan(0.2);
      for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const d = filmDust(SEED, stream, i / 40, j / 40); expect(d).toBeGreaterThanOrEqual(0); expect(d).toBeLessThanOrEqual(1); }
    });
  });

  it('the mesh holds a film on each stream, then the heap: three numbers a point, a film\'s point with no height, the heap whole where it is tall', () => {
    const mesh = heapMesh(WIDE, SEED), points = mesh.positions.length / 3, F = HEAP.film;
    expect(mesh.heap.length).toBe(3 * points);
    expect(mesh.normals.length).toBe(3 * points);
    // The dark stream's film runs on round its curl to where its load ends; the other two end at the film's own end.
    const rowsTo = (to: number): number => RUN.cut[0] + Math.round(to * (RUN.cut[1] - 1)) - Math.round(F.from * RUN.cut[0]) + 1;
    const film = STREAMS.three.reduce((sum, _s, index) => sum + rowsTo(index === RUN.dark.stream ? HEAP.load.gone[1] : F.to) * (F.across + 1), 0);
    for (let p = 0; p < film; p++) { expect(mesh.heap[3 * p + 1]).toBe(0); expect(mesh.heap[3 * p + 2]).toBeLessThanOrEqual(1); }
    let whole = 0;
    const [nu, nv] = HEAP.cut;
    for (let p = film; p < film + (nu + 1) * (nv + 1); p++) {
      const h = mesh.heap[3 * p + 1]!, dust = mesh.heap[3 * p + 2]!;
      expect(dust).toBeCloseTo(Math.min(1, h / HEAP.edge), 5);
      if (h >= HEAP.edge) whole++;
    }
    expect(whole).toBeGreaterThan(0);
    for (const i of mesh.indices) expect(i).toBeLessThan(points);
    for (const v of mesh.positions) expect(Number.isFinite(v)).toBe(true);
    expect(heapMesh(WIDE, SEED).heap).toEqual(mesh.heap);
  });

  it('the dark stream\'s curl holds a load: none before it begins or past its end or at the tube\'s edges, whole between, and only that stream\'s film has it', () => {
    const L = HEAP.load;
    expect(L.from[0]).toBeLessThan(L.from[1]);
    expect(L.from[1]).toBeLessThan(L.gone[0]);
    expect(L.gone[0]).toBeLessThan(L.gone[1]);
    expect(L.gone[1]).toBeLessThanOrEqual(1);
    expect(L.gone[1]).toBeGreaterThan(HEAP.film.to);
    for (const v of [0.2, 0.5, 0.8]) { expect(loadDust(SEED, L.from[0], v)).toBe(0); expect(loadDust(SEED, L.gone[1], v)).toBe(0); expect(loadDust(SEED, 0, v)).toBe(0); }
    for (const round of [L.from[1], (L.from[1] + L.gone[0]) / 2, L.gone[0]]) { expect(loadDust(SEED, round, 0)).toBe(0); expect(loadDust(SEED, round, 1)).toBeCloseTo(0, 6); expect(loadDust(SEED, round, 0.5)).toBeGreaterThanOrEqual(Math.min(1, L.most * L.keep) - 1e-9); }
    for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const d = loadDust(SEED, i / 40, j / 40); expect(d).toBeGreaterThanOrEqual(0); expect(d).toBeLessThanOrEqual(1); }
    // In the mesh: the dark stream's film has points with more dust than the film ever holds; the other two have none.
    const mesh = heapMesh(WIDE, SEED), F = HEAP.film, most = F.most * Math.max(...F.streams);
    const rowsTo = (to: number): number => RUN.cut[0] + Math.round(to * (RUN.cut[1] - 1)) - Math.round(F.from * RUN.cut[0]) + 1;
    let at = 0;
    STREAMS.three.forEach((_s, index) => {
      const count = rowsTo(index === RUN.dark.stream ? L.gone[1] : F.to) * (F.across + 1);
      let over = 0;
      for (let p = at; p < at + count; p++) if (mesh.heap[3 * p + 2]! > most + 1e-6) over++;
      if (index === RUN.dark.stream) expect(over).toBeGreaterThan(0); else expect(over).toBe(0);
      at += count;
    });
  });

  it('a film\'s point lies off the glass\'s face on the eye\'s side: no nearer the stream\'s middle line than the tube\'s radius', () => {
    const mesh = heapMesh(WIDE, SEED), F = HEAP.film;
    // The top stream's film, its row nearest the run's end, where the tube is round (no blade): each point is `1 + lift` radii from the middle line.
    const s = STREAMS.three[0], rows = RUN.cut[0] - Math.round(F.from * RUN.cut[0]), first = rows * (F.across + 1), r = WIDE * s.tube * 1;
    for (let j = 0; j <= F.across; j++) {
      const p = 3 * (first + j), x = mesh.positions[p]! - WIDE * s.end[0], y = mesh.positions[p + 1]! - WIDE * s.end[1], z = mesh.positions[p + 2]! - WIDE * s.z;
      expect(Math.hypot(x, y, z)).toBeGreaterThan(r);
      expect(Math.hypot(x, y, z)).toBeLessThan(r * (1 + 2 * F.lift) + 1e-9);
    }
  });

  it('a full place holds every grain and a bare place none but the pattern\'s highest, so the heap\'s edge and the film are grains', () => {
    for (const pattern of [0, 0.2, 0.5, 0.8, 1]) expect(held(1, pattern)).toBe(1);
    expect(held(0, HEAP.held.none - HEAP.held.soft)).toBe(0);
    expect(held(0, 0.5)).toBe(0);
    expect(held(0.5, 0.9)).toBeGreaterThan(held(0.5, 0.3));
    // More dust holds more of the grains, at every value of the pattern.
    for (const pattern of [0.1, 0.4, 0.7, 0.9]) for (let d = 0; d < 10; d++) expect(held((d + 1) / 10, pattern)).toBeGreaterThanOrEqual(held(d / 10, pattern));
    expect(HEAP_FRAG).toContain('float cut = mix(uHeapHeld.x, -uHeapHeld.y, vHeap.z);');
    expect(HEAP.edge).toBeGreaterThan(0);
    expect(HEAP.gain).toBeGreaterThan(1);
    expect(heapHeight(SEED, 0.5, 0.5)).toBeGreaterThan(0);
  });
});
