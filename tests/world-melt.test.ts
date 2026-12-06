import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLOUD_LOBES, GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// A crease inside the body (the lead's ruling, Dec 5, 2026, 5:15 PM MT): the approved front body is ONE body with a
// scalloped outline and no upright line inside it. The outline's roundness (GLASS.smoothK) is not moved; where two
// lobes' faces meet and both are turned to the eye the shading reads the face of a rounder join (GLASS.melt), and
// the fold's own line of light is dropped there. A front lobe's edge before a back lobe and the outline keep their
// own face, and no line of the wall is moved: the lines stand by the face's own turn to the eye. The pictures are
// measured on the page (lab/glass/arc-still.mjs at frame 240 and at the close-up).
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const lobes = CLOUD_LOBES.map((L) => ({ c: [L[0], L[1], L[2]] as V3, r: L[3] }));
/** The measure of meltNormal (src/world/glass/shaders.ts), in the lobes' own space: 1 where the round face is taken. */
function melt(p: V3, toEye: V3): number {
  const M = GLASS.melt;
  const d1 = Math.min(...lobes.map((L) => len(sub(p, L.c)) - L.r));
  let open = 1;
  for (const L of lobes) {
    const o = sub(p, L.c), ol = len(o);
    const stands = 1 - smoothstep(M.roundM, M.reach * M.roundM, ol - L.r - d1);
    open = Math.min(open, 1 + (Math.max(dot(toEye, o) / ol, 0) - 1) * stands);
  }
  return smoothstep(M.open[0], M.open[1], open);
}
/** A point where the faces of two lobes meet, on the plane through both centres and the eye's direction, toward the eye. */
function crease(a: number, b: number, toEye: V3): V3 {
  const A = lobes[a], B = lobes[b];
  const ab = sub(B.c, A.c), d = len(ab), u: V3 = [ab[0] / d, ab[1] / d, ab[2] / d];
  const along = (d * d + A.r * A.r - B.r * B.r) / (2 * d), ring = Math.sqrt(A.r * A.r - along * along);
  const across = sub(toEye, [u[0] * dot(toEye, u), u[1] * dot(toEye, u), u[2] * dot(toEye, u)]), al = len(across);
  return [A.c[0] + u[0] * along + (across[0] / al) * ring, A.c[1] + u[1] * along + (across[1] / al) * ring, A.c[2] + u[2] * along + (across[2] / al) * ring];
}

describe('a crease inside the body is shaded as a soft valley', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });
  const other = glassFrag(0, true, 'shell', false);
  const eye: V3 = [0, 0, 1];

  it('its numbers are named settings, handed as two values; the outline\'s roundness is not moved', () => {
    expect(GLASS.melt).toEqual({ roundM: 0.05, reach: 1.5, open: [0.3, 0.6], share: 1, lines: 1 });
    expect(GLASS.smoothK).toBe(0.012);
    expect(GLASS.melt.roundM).toBeGreaterThan(GLASS.smoothK);
    expect(pipeline).toContain('uMelt: { value: new THREE.Vector4(GLASS.melt.roundM, GLASS.melt.reach * GLASS.melt.roundM, GLASS.melt.open[0], GLASS.melt.open[1]) }, uMeltShare: { value: new THREE.Vector2(GLASS.melt.share, GLASS.melt.lines) }');
  });

  it('the shading takes the round face, the wall\'s lines keep the face\'s own turn to the eye, and the fold\'s line is dropped', () => {
    expect(large).toContain('vec3 Nown = N; vec4 melted = meltNormal(Wp, V, N); N = melted.xyz;');
    expect(large).toContain('ciW = max(dot(-V, Nown), 0.0);');
    expect(large).toContain('float place = wallPlace(ciW, mix(Rc, uWallTurn.x, uWallTurn.y), w);');
    expect(large).toContain('float Rc = faceRadius(Wp, V, Nown, R);');
    expect(large).toContain('float fold = smoothstep(0.0, uLobeK * 0.25, foldD.x) * (1.0 - melted.w * uMeltShare.y);');
    // The shape itself is still joined by the outline's roundness: the point is moved onto it and its face read from it.
    expect(large).toContain('float lobeSdf(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w, uLobeK); } return d; }');
  });

  it('a body that is not the large cloud reads none of it: the call stands under OWN_SHAPE == 1', () => {
    expect(other).toContain('#define OWN_SHAPE 0');
    const open: string[] = []; let calls = 0;
    for (const line of other.split('\n')) {
      const word = line.trim();
      if (word.startsWith('#if')) open.push(word);
      else if (word.startsWith('#else')) open.push(`not ${open.pop()}`);
      else if (word.startsWith('#endif')) open.pop();
      else if (/meltNormal\(Wp|ciW = max|melted\.w/.test(line)) { calls++; expect(open).toContain('#if OWN_SHAPE == 1'); }
    }
    expect(calls).toBe(3);
  });

  it('seen from the front, the creases between the three front lobes melt; the front lobe\'s edge before the back row keeps its own face', () => {
    // The lobes of settings: 4 front left, 6 front middle, 5 front right; 0 the back row's large lobe.
    expect(melt(crease(6, 4, eye), eye)).toBeGreaterThan(0.99);
    expect(melt(crease(6, 5, eye), eye)).toBeGreaterThan(0.99);
    expect(melt(crease(6, 0, eye), eye)).toBeLessThan(0.1);
    // The outline: a point of a lobe's own round edge, its face across the sight.
    const far = lobes[3];
    expect(melt([far.c[0] + far.r, far.c[1], far.c[2]], eye)).toBe(0);
  });
});
