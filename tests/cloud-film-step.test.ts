// cloud-film-step (the stair's cure, fault 289; the lead's ruling of 3:31 AM MT, Dec 9, 2026, in place of the step back
// of Dec 8, whose file this was under the name cloud-step-back). A long stretch of the march is one read for three of
// the capture's steps: at the body's thin edge it cut the edge into level teeth, and where its read landed in the body
// it ruled lines across the cloud. On a frame of the capture's count the glass's full-size march takes no long step.
// WHAT THIS FILE HOLDS, said plainly: the shader's line by its TEXT, the fence it stands in (the glass's full-size
// march alone, on a frame of the capture's count; with the fence shut the march is its lines of before and nothing
// else), which frames are handed the fence's word, and the same lines walked in plain numbers along one ray. It does
// not look at a picture, and the model (src/world/vapour/model.ts) takes no long step: the stair itself is read on stills.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { VAPOUR as GLSL, VAPOUR_FRAG } from '../src/world/glass/vapour';
import { VAPOUR } from '../src/world/vapour/settings';
import { setVapourProgram, vapourSteps } from '../src/world/vapour/index';

const FENCE = '#if defined(VAPOUR_BACK) && !defined(VAPOUR_HALF) && !defined(VAPOUR_BODY)';
const LOOP = 128; // the march's loop, as it stood before the step back and stands again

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

/** The march's stepping along one ray, the shader's lines in plain numbers. `long`: is the place at t thin (the long share)? `film`: the fence open. */
function walk(long: (t: number) => number, ds: number, longStep: number, tOut: number, film: boolean) {
  let s0 = 0, len = ds, turns = 0;
  const kept: { from: number; t: number; here: number; long: number }[] = [];
  for (let i = 0; i < LOOP; i++) {
    const t = s0 + 0.5 * len;
    if (t > tOut) break;
    turns++;
    const vLong = long(t), here = len, from = s0;
    s0 += here; len = Math.max(ds, ds + (longStep - ds) * vLong);
    if (film) len = ds;
    kept.push({ from, t, here, long: vLong });
  }
  return { kept, turns, end: s0 };
}

describe('cloud-film-step', () => {
  it('the shader: the cure is one line after the long step\'s own, inside the one fence, and with the fence shut the march is its text of before', () => {
    const own = '    held += here; s0 += here; len = max(ds, mix(ds, ' + VAPOUR.longStepM.toFixed(4).replace(/0+$/, '') + ', vLong));';
    expect(GLSL.split(own + '\n' + FENCE + '\n').length).toBe(2); // the fence opens right under the long step's line
    // Read as the compiler's own first pass reads it, with the fence OPEN (the full-size march) and SHUT (the half-size
    // march, a body of its own and every live frame).
    const open = read(GLSL, true), shut = read(GLSL, false);
    expect(open.fences).toBe(1);
    const more = open.text.split('\n').filter((l) => l.split('//')[0].trim() !== ''), less = shut.text.split('\n').filter((l) => l.split('//')[0].trim() !== '');
    expect(more.length).toBe(less.length + 1);
    const at = more.findIndex((l, i) => l !== less[i]);
    expect(more[at].trim()).toBe('len = ds;');
    expect(more[at - 1]).toBe(own);
    expect([...more.slice(0, at), ...more.slice(at + 1)]).toEqual(less); // shut, nothing else differs: the code is the same to the letter
    // The step back is gone whole: none of its words in the code, the loop its one line of before, no larger count.
    for (const line of GLSL.split('\n')) expect(line.split('//')[0]).not.toMatch(/\b(pvL|colB|hereB|TB|back)\b/);
    expect(GLSL.split(`  for(int i = 0; i < ${LOOP}; i++){\n`).length).toBe(2);
    expect(GLSL).not.toContain('i < 176');
    expect(GLSL.split('#else').length).toBe(read(GLSL, true).text.split('#else').length); // the fence has no second arm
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

  it('in plain numbers: on a film frame every stretch is the march\'s own step, so the first read in the body is within one step of its edge wherever the edge stands, nothing is counted twice or left out, and the loop is long enough; with the long step it stands up to a long step past', () => {
    const ds = VAPOUR.marchLenM / VAPOUR.steps.capture, longStep = VAPOUR.longStepM, tOut = VAPOUR.marchLenM - 0.5 * ds;
    expect(longStep).toBeGreaterThan(ds * 1.01); // the capture's count would take long steps: the case the cure is for
    let worstFilm = 0, worstLong = 0;
    for (let k = 0; k < 200; k++) {
      const edge = 0.05 + (k / 200) * 2 * longStep; // the edge moved through two long stretches
      const thin = (t: number) => (t < edge ? 1 : 0);
      for (const film of [true, false]) {
        const { kept, end } = walk(thin, ds, longStep, tOut, film);
        const first = kept.find((r) => r.long < 1)!;
        const past = first.t - edge; // how far past the edge the first read in the body stands
        expect(past).toBeGreaterThanOrEqual(0);
        if (film) { worstFilm = Math.max(worstFilm, past); for (const r of kept) expect(r.here).toBeCloseTo(ds, 12); } else worstLong = Math.max(worstLong, past);
        for (let i = 1; i < kept.length; i++) expect(kept[i].from).toBeCloseTo(kept[i - 1].from + kept[i - 1].here, 12);
        expect(kept[0].from).toBe(0);
        expect(end).toBeGreaterThan(tOut - 0.5 * ds); // walked to the ray's end, not cut by the loop
      }
    }
    expect(worstFilm).toBeLessThan(ds * (1 + 1e-9));
    expect(worstLong).toBeGreaterThan(longStep * 0.9); // the teeth's cause: a read up to a long step past the edge
    // The most turns a film ray takes is the frame's own count, the whole march in its own steps: inside the loop.
    for (const steps of [VAPOUR.steps.capture, VAPOUR.steps.capture / 2]) { // the glass, and the mirror's glass at half the count
      const d = VAPOUR.marchLenM / steps, turns = walk(() => 1, d, longStep, VAPOUR.marchLenM - 0.5 * d, true).turns;
      expect(turns).toBeLessThanOrEqual(steps);
      expect(turns).toBeLessThan(LOOP);
    }
    expect(VAPOUR.steps.capture).toBeLessThan(LOOP);
  });
});
