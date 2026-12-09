// cloud-step-back (the comb's mend, fault 289; the lead's rulings of 9:58 and 10:27 PM MT, Dec 8, 2026). A long stretch
// of the march is set by a thin place before it; where its one read lands in the body, the body's edge stood wherever
// the long stretches happened to fall and ruled lines across the cloud. The step back goes to before that thin place
// and walks both stretches again in the march's own steps.
// WHAT THIS FILE HOLDS, said plainly: the shader's lines by their TEXT, the fence they stand in (the glass's full-size
// march alone, on a frame of the capture's count; with the fence shut the march holds none of them and the loop's count
// of before), which frames are handed the fence's word, and the same lines walked in plain numbers along one ray. It does not look at a picture, and the
// model (src/world/vapour/model.ts) takes no long step: the comb itself is read on stills.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { VAPOUR as GLSL, VAPOUR_FRAG } from '../src/world/glass/vapour';
import { VAPOUR } from '../src/world/vapour/settings';
import { setVapourProgram, vapourSteps } from '../src/world/vapour/index';

const FENCE = '#if defined(VAPOUR_BACK) && !defined(VAPOUR_HALF) && !defined(VAPOUR_BODY)';
const LIMIT = 176, BEFORE = 128;

/** The text with the fence read as open or shut: the lines of the arm that stands, none of the fence's own. No other word may stand inside it. */
function read(text: string, open: boolean): { text: string; fences: number } {
  const out: string[] = []; let at: 'out' | 'if' | 'else' = 'out', fences = 0;
  for (const line of text.split('\n')) {
    const word = line.trim();
    if (word === FENCE) { expect(at).toBe('out'); at = 'if'; fences++; continue; }
    if (at !== 'out' && word === '#else') { expect(at).toBe('if'); at = 'else'; continue; }
    if (at !== 'out' && word === '#endif') { at = 'out'; continue; }
    if (at !== 'out') expect(word.startsWith('#')).toBe(false);
    if (at === 'out' || (at === 'if') === open) out.push(line);
  }
  expect(at).toBe('out');
  return { text: out.join('\n'), fences };
}

/** The march's stepping along one ray, the shader's lines in plain numbers. `long`: is the place at t thin (the long share)? */
function walk(long: (t: number) => number, ds: number, longStep: number, tOut: number, stepBack: boolean) {
  let s0 = 0, len = ds, back = 0, pvL = 1, hereB = 0, keptB = 0, turns = 0;
  const kept: { from: number; t: number; here: number; long: number }[] = [];
  for (let i = 0; i < LIMIT; i++) {
    const t = s0 + 0.5 * len;
    if (t > tOut) break;
    turns++;
    const vLong = long(t), here = len, from = s0;
    s0 += here; len = Math.max(ds, ds + (longStep - ds) * vLong);
    if (stepBack) {
      if (pvL >= 1.0 && here > ds * 1.01 && vLong < 1.0) { kept.length = keptB; s0 -= hereB + here; back = hereB + here; len = ds; pvL = 0.0; continue; }
      keptB = kept.length; hereB = here; pvL = vLong;
      if (back > 0.0) { back -= here; if (back > 0.5 * ds) len = ds; }
    }
    kept.push({ from, t, here, long: vLong });
  }
  return { kept, turns };
}

describe('cloud-step-back', () => {
  it('the shader: the step back stands, by its text, and every line of it stands inside the fence', () => {
    expect(GLSL).toContain('if(pvL >= 1.0 && here > ds * 1.01 && vLong < 1.0){ col = colB; T = TB; s0 -= hereB + here; held -= here; back = hereB + here; len = ds; pvL = 0.0; continue; }');
    expect(GLSL).toContain('colB = col; TB = T; hereB = here; pvL = vLong;');
    expect(GLSL).toContain('if(back > 0.0){ back -= here; if(back > 0.5 * ds) len = ds; }');
    expect(GLSL).toContain(`for(int i = 0; i < ${LIMIT}; i++){`);
    // Read as the compiler's own first pass reads it, with the fence OPEN (the full-size march) and SHUT (the half-size
    // march and a body of its own). Shut, the march holds none of the mend's words and the loop's count of before it.
    const open = read(GLSL, true), shut = read(GLSL, false);
    expect(open.fences).toBe(3);
    expect(open.text).toContain('pvL = vLong;');
    expect(open.text).toContain(`for(int i = 0; i < ${LIMIT}; i++){`);
    expect(open.text).not.toContain(`for(int i = 0; i < ${BEFORE}; i++){`);
    for (const line of shut.text.split('\n')) expect(line.split('//')[0]).not.toMatch(/\b(pvL|colB|hereB|TB|back)\b/); // the code alone, not what a comment says
    expect(shut.text).not.toContain(String(LIMIT));
    expect(shut.text.split(`  for(int i = 0; i < ${BEFORE}; i++){\n`).length).toBe(2); // the one loop, its line as it stood
    // A loop opened in both arms is closed once: the braces of either reading are even.
    for (const one of [open.text, shut.text]) { const from = one.indexOf('vec4 marchVapour('); expect(one.slice(from).split('{').length).toBe(one.slice(from).split('}').length); }
  });

  it('the fence: a body of its own says VAPOUR_BODY before the march, the glass does not, and the half-size march says VAPOUR_HALF', () => {
    expect(VAPOUR_FRAG.indexOf('#define VAPOUR_BODY\n')).toBeGreaterThanOrEqual(0);
    expect(VAPOUR_FRAG.indexOf('#define VAPOUR_BODY\n')).toBeLessThan(VAPOUR_FRAG.indexOf('vec4 marchVapour('));
    expect(GLSL).not.toContain('#define VAPOUR_BODY');
    const glass = readFileSync(new URL('../src/world/glass/shaders.ts', import.meta.url), 'utf8');
    expect(glass).not.toContain('VAPOUR_BODY');
    expect(glass).toContain('#define VAPOUR_HALF');
  });

  it('the word VAPOUR_BACK is handed to every material of a frame of the capture\'s count and to none of a live frame, and nothing else of a material is touched', () => {
    const mat = (steps: number, defines?: Record<string, number>) => ({ uniforms: { uVSteps: { value: steps } }, ...(defines ? { defines } : {}), needsUpdate: false }) as { uniforms: { uVSteps: { value: number } }; defines?: Record<string, number>; needsUpdate: boolean };
    const set = (mats: ReturnType<typeof mat>[], kind: string) => setVapourProgram(mats as never, { kind });
    // The capture: the frame's whole count stands in the first material; the mirror's own count is half of it.
    const whole = vapourSteps('desktop', 'low', true);
    expect(whole).toBe(VAPOUR.steps.capture);
    const film = [mat(whole, { OTHER: 2 }), mat(whole / 2)];
    set(film, 'rainbow');
    expect(film.map((m) => m.defines)).toEqual([{ OTHER: 2, VAPOUR_BACK: 1 }, { VAPOUR_BACK: 1 }]);
    expect(film.every((m) => m.needsUpdate)).toBe(true);
    for (const m of film) m.needsUpdate = false;
    set(film, 'rainbow'); // a held frame: nothing flips
    expect(film.some((m) => m.needsUpdate)).toBe(false);
    set(film, 'thunderstorm'); // the stroke's word beside it, each by its own rule
    expect(film.map((m) => m.defines)).toEqual([{ OTHER: 2, VAPOUR_BACK: 1, VAPOUR_NEAR: 1 }, { VAPOUR_BACK: 1, VAPOUR_NEAR: 1 }]);
    set(film, 'rainbow');
    expect(film.map((m) => m.defines)).toEqual([{ OTHER: 2, VAPOUR_BACK: 1 }, { VAPOUR_BACK: 1 }]);
    // Every live frame, each layout at each level: no material is handed the word or marked for a new program.
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const level of ['high', 'medium', 'low'] as const) {
      const steps = vapourSteps(layout, level, false);
      expect(steps).toBeLessThan(VAPOUR.steps.capture);
      const live = [mat(steps, { OTHER: 2 }), mat(steps), mat(Math.max(8, Math.round(steps / 2)))];
      set(live, 'rainbow');
      expect(live.map((m) => m.defines)).toEqual([{ OTHER: 2 }, undefined, undefined]);
      expect(live.some((m) => m.needsUpdate)).toBe(false);
      set(live, 'thunderstorm');
      expect(live.map((m) => m.defines)).toEqual([{ OTHER: 2, VAPOUR_NEAR: 1 }, { VAPOUR_NEAR: 1 }, { VAPOUR_NEAR: 1 }]);
    }
    // The pipeline hands the frame's whole count first: the glass, then the mirror's glass with its own lower count.
    const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(pipeline).toContain('setVapourProgram([glassMat, halfMarchMat, halfKeyMat, glassMirrorMat, vapMat], vapourFrame)');
    expect(pipeline.split('VAPOUR_BACK').length - 1).toBe(0); // the pipeline names no define of the vapour's
  });

  it('in plain numbers: wherever the edge stands, the first read in the body is within one short step of it, no stretch is counted twice or left out, and the loop is long enough', () => {
    const ds = VAPOUR.marchLenM / VAPOUR.steps.capture, longStep = VAPOUR.longStepM, tOut = VAPOUR.marchLenM - 0.5 * ds;
    expect(longStep).toBeGreaterThan(ds * 1.01); // the capture page takes long steps: the case the mend is for
    let worstWith = 0, worstWithout = 0;
    for (let k = 0; k < 200; k++) {
      const edge = 0.05 + (k / 200) * 2 * longStep; // the edge moved through two long stretches
      const thin = (t: number) => (t < edge ? 1 : 0);
      for (const on of [true, false]) {
        const { kept } = walk(thin, ds, longStep, tOut, on);
        const first = kept.find((r) => r.long < 1)!;
        const past = first.t - edge; // how far past the edge the first read in the body stands
        expect(past).toBeGreaterThanOrEqual(0);
        if (on) { worstWith = Math.max(worstWith, past); expect(first.here).toBeCloseTo(ds, 12); } else worstWithout = Math.max(worstWithout, past);
        for (let i = 1; i < kept.length; i++) expect(kept[i].from).toBeCloseTo(kept[i - 1].from + kept[i - 1].here, 12);
        expect(kept[0].from).toBe(0);
      }
    }
    expect(worstWith).toBeLessThan(ds * (1 + 1e-9));
    expect(worstWithout).toBeGreaterThan(longStep * 0.9); // without it the first read in the body stands up to a long step past the edge
    // The most turns the loop can need: a thin place one short step long before every body, all the way.
    const period = ds + longStep, comb = (t: number) => (t % period < ds ? 1 : 0);
    const most = Math.max(...[0, 0.25, 0.5, 0.75].map((o) => walk((t) => comb(t + o * period), ds, longStep, tOut, true).turns));
    expect(most).toBeLessThan(LIMIT);
    expect(LIMIT).toBeGreaterThanOrEqual(Math.ceil(1.5 * VAPOUR.steps.capture) + 2);
  });
});
