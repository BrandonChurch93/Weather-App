// The soft shade's field drawn alone (kit/spec/SCREENS.md 8; the lead's rulings of 11:40 AM, 1:09 PM and 1:27 PM MT,
// Dec 6, 2026): the scene's one field of src/world/shared/shade.ts and the fit of src/world/sky/shade.ts under WebGL2,
// on fog's layouts, a device px a CSS px. The pool's form (a frame taller than wide, drawn here on all three): what is
// drawn is the script's field at every pixel; from full light to full shade it is never shorter than a fifth of the
// frame's short side, anywhere, in any direction; and it steps nowhere. The oval (a frame wider than tall): the
// script's at every pixel, the open oval untouched to the bit, no place left under its side's level, nothing at all
// where no block asks, and no step. One page of one headless browser a test.
import { expect, it } from 'vitest';
import type { WorldShade } from '../src/core/frame';
import { GUARD } from '../src/world/shared/glsl';
import { SHADE_GLSL, SIDE_STOPS, shadeFormOf, shadeOvalAt, shadeSceneAt, shadeUniforms, shadeUp, type ShadeForm } from '../src/world/shared/shade';
import { SHADE_FIT_GLSL, shadeFit, shadeFitSides, shadePoolOver } from '../src/world/sky/shade';
import { SHADE_FORM } from '../src/world/sky/constants';
// @ts-expect-error a plain Node module of the helper commands
import { launch } from '../tools/lib/browser.mjs';

/** How near the drawn field stands to the script's: read back in 16 bits (two channels), a step of 1 / 65535. */
const CLOSE = 6 / 65535;
/** How near the fit's three numbers stand, 32 bits in the chunk against 64 in the script. */
const FIT_CLOSE = 2e-3;
/** The ruled least of the fall, as a share of the frame's short side. */
const FALL_LEAST_SHARE = 1 / 5;
/** The steepest part of a curve level at both ends, against a straight fall of the same length. */
const CURVE_STEEPEST = 1.5;
const PATIENCE_MS = 90000;
const rect = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });
// Fog as the frame hands it (MEASURED from the app at 11:50 AM MT, Dec 6, 2026, frame 240, rounded to the px).
const layouts: Record<string, { shade: WorldShade; horizonY: number; width: number; height: number }> = {
  desktop: { width: 1408, height: 792, horizonY: 492, shade: { fallPx: 198, depth: 0.5, keep: [rect(423, 84, 498, 320)], blocks: [{ rect: rect(37, 44, 301, 338), limit: 0.115 }, { rect: rect(1058, 150, 300, 366), limit: 0.109 }, { rect: rect(152, 696, 1103, 48), limit: 0.109 }] } },
  ipad: { width: 1194, height: 834, horizonY: 471, shade: { fallPx: 208.5, depth: 0.5, keep: [rect(445, 243, 302, 186)], blocks: [{ rect: rect(33, 40, 266, 308), limit: 0.115 }, { rect: rect(797, 226, 33, 41), limit: 0.141 }, { rect: rect(824, 350, 33, 41), limit: 0.141 }, { rect: rect(796, 475, 33, 41), limit: 0.141 }, { rect: rect(707, 569, 33, 41), limit: 0.141 }, { rect: rect(581, 589, 33, 41), limit: 0.141 }, { rect: rect(460, 560, 33, 41), limit: 0.141 }, { rect: rect(363, 467, 33, 41), limit: 0.141 }, { rect: rect(337, 350, 33, 41), limit: 0.141 }, { rect: rect(362, 227, 41, 41), limit: 0.141 }, { rect: rect(450, 132, 41, 41), limit: 0.141 }, { rect: rect(576, 103, 42, 41), limit: 0.141 }, { rect: rect(707, 131, 34, 41), limit: 0.141 }, { rect: rect(641, 234, 33, 16), limit: 0.183 }, { rect: rect(914, 139, 236, 99), limit: 0.109 }, { rect: rect(137, 752, 930, 48), limit: 0.109 }] } },
  iphone: { width: 393, height: 852, horizonY: 498, shade: { fallPx: 98.25, depth: 0.5, keep: [rect(94, 375, 203, 122)], blocks: [{ rect: rect(12, 58, 245, 216), limit: 0.115 }, { rect: rect(233, 120, 140, 94), limit: 0.109 }, { rect: rect(326, 360, 30, 41), limit: 0.141 }, { rect: rect(325, 526, 30, 41), limit: 0.141 }, { rect: rect(182, 602, 30, 41), limit: 0.141 }, { rect: rect(34, 520, 30, 41), limit: 0.141 }, { rect: rect(30, 358, 38, 41), limit: 0.141 }, { rect: rect(177, 284, 38, 41), limit: 0.141 }, { rect: rect(215, 369, 30, 16), limit: 0.183 }, { rect: rect(18, 717, 367, 52), limit: 0.109 }] } },
};
/** The blocks' needs the proof is run on: fog's, one need all over; a need that falls with the block's place in the list; none. */
const needSets = (shade: WorldShade): number[][] => [shade.blocks.map(() => 0.72), shade.blocks.map((_, j) => 0.9 - 0.05 * j), shade.blocks.map(() => 0)];

interface Asked { guard: string; chunk: string; fit: string; fitMain: string; fitCount: number; fieldMain: string; u: ReturnType<typeof shadeUniforms>; pool: number[]; rise: number[]; needs: number[][]; lights: number[]; forms: number[][]; W: number; H: number }
/** The pool's form: the fit's three numbers (the pool as a share of its most) and the field of a place. */
const POOL_FIT_MAIN = 'vec3 f = shadeFit(uNeeds); o = pack(uWhich == 0 ? f.x : uWhich == 1 ? f.y / max(uSoftShadeRise.z, 1e-6) : uWhich == 2 ? f.z : shadePoolOver(uNeeds, uLights));';
const POOL_FIELD_MAIN = 'o = pack(softShadeForm(vec2(gl_FragCoord.x, uH - gl_FragCoord.y), uForm[0], uForm[1], uForm[2]));';
/**
 * The oval: the fit's seven numbers (the two depths, the two falls as shares of the longest, one over each side's
 * level as q / (1 + q), the oval's half height as a share of the horizon's row) and the field of a place whose own
 * light is uForm[8].
 */
const OVAL_FIT_MAIN = 'vec4 more; vec4 f = shadeFitSides(uNeeds, uLights, more); o = pack(uWhich == 0 ? f.x : uWhich == 1 ? f.y : uWhich == 2 ? f.z : uWhich == 3 ? f.w : uWhich == 4 ? more.r : uWhich == 5 ? more.g : more.b);';
const OVAL_FIELD_MAIN = 'o = pack(softShadeOval(vec2(gl_FragCoord.x, uH - gl_FragCoord.y), vec4(uForm[0], uForm[1], uForm[2], uForm[3]), vec4(uForm[4], uForm[5], uForm[6], uForm[7]), uForm[8]));';

/** In the page: links the two programs, draws, reads back. */
const DRAW = (a: Asked): { fits: number[][]; fields: string[] } => {
  const canvas = document.getElementById('c') as HTMLCanvasElement; canvas.width = a.W; canvas.height = a.H;
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true })!;
  const vs = '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';
  const pack = 'vec4 pack(float f){ float q = clamp(f, 0.0, 1.0) * 65535.0; float hi = floor(q / 256.0); return vec4(hi / 255.0, (q - hi * 256.0) / 255.0, 0.0, 1.0); }';
  const head = `#version 300 es\nprecision highp float;\n${a.guard}\n${a.chunk}\n${pack}\nout vec4 o;\n`;
  const mk = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'no log'); return s; };
  const link = (fs: string) => { const p = gl.createProgram()!; gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'no link log'); return p; };
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const use = (p: WebGLProgram) => {
    gl.useProgram(p);
    const loc = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const at = (n: string) => gl.getUniformLocation(p, n);
    gl.uniform4fv(at('uSoftShadeBlocks'), a.u.uSoftShadeBlocks); gl.uniform1i(at('uSoftShadeBlockCount'), a.u.uSoftShadeBlockCount);
    gl.uniform1f(at('uSoftShadeFallPx'), a.u.uSoftShadeFallPx); gl.uniform1f(at('uSoftShadeDepth'), a.u.uSoftShadeDepth); gl.uniform4fv(at('uSoftShadePool'), a.pool); gl.uniform4fv(at('uSoftShadeRise'), a.rise);
    return at;
  };
  // The fit: one number a draw.
  const fitProgram = link(`${head}${a.fit}\nuniform float uNeeds[SHADE_BLOCKS_MOST]; uniform float uLights[SHADE_BLOCKS_MOST]; uniform int uWhich;\nvoid main(){ ${a.fitMain} }`);
  const px = new Uint8Array(4);
  const fits = a.needs.map((needs) => {
    const at = use(fitProgram);
    gl.uniform1fv(at('uNeeds'), new Float32Array(16).map((_, i) => needs[i] ?? 0));
    gl.uniform1fv(at('uLights'), new Float32Array(16).map((_, i) => a.lights[i] ?? 0));
    return Array.from({ length: a.fitCount }, (_, which) => which).map((which) => { gl.uniform1i(at('uWhich'), which); gl.viewport(0, 0, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (px[0]! * 256 + px[1]!) / 65535; });
  });
  // The field alone, by the pixel's centre in CSS px from the top left.
  const fieldProgram = link(`${head}uniform float uH; uniform float uForm[9];\nvoid main(){ ${a.fieldMain} }`);
  const fields = a.forms.map((f) => {
    const at = use(fieldProgram);
    gl.uniform1f(at('uH'), a.H); gl.uniform1fv(at('uForm'), new Float32Array(9).map((_, i) => f[i] ?? 0));
    gl.viewport(0, 0, a.W, a.H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const all = new Uint8Array(a.W * a.H * 4); gl.readPixels(0, 0, a.W, a.H, gl.RGBA, gl.UNSIGNED_BYTE, all);
    const two = new Uint8Array(a.W * a.H * 2); for (let i = 0; i < a.W * a.H; i++) { two[i * 2] = all[i * 4]!; two[i * 2 + 1] = all[i * 4 + 1]!; }
    let text = ''; for (let i = 0; i < two.length; i += 32768) text += String.fromCharCode(...two.subarray(i, i + 32768));
    return btoa(text);
  });
  return { fits, fields };
};

/** Draws the fit of each need set (three numbers each) and the field of each form at the frame's size; the field comes back in 16 bits, rows from the top. */
async function drawn(page: { evaluate: (fn: (a: Asked) => unknown, a: Asked) => Promise<unknown> }, asked: Asked): Promise<{ fits: number[][]; fields: Float64Array[] }> {
  const got = await page.evaluate(DRAW, asked) as { fits: number[][]; fields: string[] };
  const { W, H } = asked;
  return { fits: got.fits, fields: got.fields.map((text) => {
    const bytes = Buffer.from(text, 'base64');
    // Row 0 of the read is the frame's bottom row: turn it to rows from the top.
    const field = new Float64Array(W * H);
    for (let row = 0; row < H; row++) for (let x = 0; x < W; x++) { const i = (row * W + x) * 2; field[(H - 1 - row) * W + x] = (bytes[i]! * 256 + bytes[i + 1]!) / 65535; }
    return field;
  }) };
}


it('the field drawn alone is the script\'s at every pixel; its fastest fall is no shorter than a fifth of the short side; it steps nowhere', async () => {
  const { browser } = await launch();
  try {
    const page = await browser.newPage();
    await page.setContent('<canvas id="c"></canvas>');
    for (const [name, { shade, horizonY, width: W, height: H }] of Object.entries(layouts)) {
      const form = shadeFormOf(shade, horizonY) as ShadeForm;
      const needs = needSets(shade);
      const fits = needs.map((n) => shadeFit(shade, form, n));
      // The blocks' brightest places' lights, for the pool's level: each block its own, in the scene's measure.
      const poolLights = shade.blocks.map((_, j) => 1.6 + 0.3 * j);
      // The fields drawn: each fit's own, and one by hand with the horizon far under the top (the height's term at its plainest).
      const forms = [...fits.slice(0, 2).map((fit) => [fit.amount, fit.pool, fit.low]), [0.9, 1, 0.3]];
      const asked: Asked = { guard: GUARD, chunk: SHADE_GLSL, fit: SHADE_FIT_GLSL, fitMain: POOL_FIT_MAIN, fitCount: 4, lights: poolLights, fieldMain: POOL_FIELD_MAIN, u: shadeUniforms(shade), pool: [form.x, form.y, form.halfX, form.halfY], rise: [form.horizonY, 0, SHADE_FORM.poolMost, 0], needs, forms, W, H };
      const got = await drawn(page, asked);

      // The fit in the chunk is the script's.
      fits.forEach((fit, n) => {
        expect(Math.abs(got.fits[n]![0]! - fit.amount), `${name} needs ${n}: the depth at the top`).toBeLessThan(FIT_CLOSE);
        expect(Math.abs(got.fits[n]![1]! * SHADE_FORM.poolMost - fit.pool), `${name} needs ${n}: the pool`).toBeLessThan(FIT_CLOSE * SHADE_FORM.poolMost);
        expect(Math.abs(got.fits[n]![2]! - fit.low), `${name} needs ${n}: the horizon's share`).toBeLessThan(FIT_CLOSE);
        const over = shadePoolOver(needs[n]!, poolLights, shade.depth);
        expect(Math.abs(got.fits[n]![3]! - over / (1 + over)), `${name} needs ${n}: one over the pool's level`).toBeLessThan(FIT_CLOSE);
      });

      const short = Math.min(W, H);
      forms.forEach(([amount, pool, low], n) => {
        const drawn = got.fields[n]!;
        let off = 0, step = 0;
        const light: number[] = [], deep: number[] = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const at = y * W + x, v = drawn[at]!;
          off = Math.max(off, Math.abs(v - shadeSceneAt(form, amount!, pool!, low!, x + 0.5, y + 0.5)));
          if (x + 1 < W) step = Math.max(step, Math.abs(drawn[at + 1]! - v));
          if (y + 1 < H) step = Math.max(step, Math.abs(drawn[at + W]! - v));
          // The rim of the full light (the field 0) and the rim of the full shade (the whole depth of the pixel's own height).
          const whole = amount! * (low! + (1 - low!) * shadeUp(form, y + 0.5));
          const beside = (test: (value: number, yy: number) => boolean) => (x > 0 && !test(drawn[at - 1]!, y)) || (x + 1 < W && !test(drawn[at + 1]!, y)) || (y > 0 && !test(drawn[at - W]!, y - 1)) || (y + 1 < H && !test(drawn[at + W]!, y + 1));
          const isLight = (value: number) => value <= CLOSE;
          const isDeep = (value: number, yy: number) => value >= amount! * (low! + (1 - low!) * shadeUp(form, yy + 0.5)) - CLOSE;
          if (isLight(v) && beside(isLight)) light.push(x, y);
          if (v >= whole - CLOSE && beside(isDeep)) deep.push(x, y);
        }
        expect(off, `${name} field ${n}: the largest difference, chunk against script`).toBeLessThan(CLOSE);
        // Not an empty proof: the frame holds full light and full shade, and a rim of each.
        expect(light.length, `${name} field ${n}`).toBeGreaterThan(0);
        expect(deep.length, `${name} field ${n}`).toBeGreaterThan(0);
        let shortest = Infinity;
        for (let i = 0; i < light.length; i += 2) for (let j = 0; j < deep.length; j += 2) shortest = Math.min(shortest, Math.hypot(light[i]! - deep[j]!, light[i + 1]! - deep[j + 1]!));
        expect(shortest, `${name} field ${n}: the shortest way from full light to full shade, px`).toBeGreaterThanOrEqual(short * FALL_LEAST_SHARE);
        // No step: a pixel differs from the one beside it by no more than the two curves' steepest parts together.
        const steepest = amount! * CURVE_STEEPEST * (1 / (short * FALL_LEAST_SHARE) + (1 - low!) / form.horizonY);
        expect(step, `${name} field ${n}: the largest change from a pixel to the one beside it`).toBeLessThanOrEqual(steepest + CLOSE);
      });
    }
  } finally { await browser.close(); }
}, PATIENCE_MS);

it('the oval drawn alone (a frame wider than tall): the script\'s at every pixel; the open oval untouched to the bit; no place under its level; nothing at all where no block asks; no step', async () => {
  const { browser } = await launch();
  try {
    const page = await browser.newPage();
    await page.setContent('<canvas id="c"></canvas>');
    for (const name of ['desktop', 'ipad']) {
      const { shade, horizonY, width: W, height: H } = layouts[name]!;
      const form = shadeFormOf(shade, horizonY, W * SHADE_FORM.sideFallShare, W * SHADE_FORM.sideOpenShare * 0.5) as ShadeForm;
      const needs = needSets(shade);
      // The light of each block's brightest place: unlike from block to block, so the two sides stand at unlike levels.
      const lights = shade.blocks.map((_, j) => 2 - 0.05 * j);
      const fits = needs.map((n) => shadeFitSides(shade, form, n, lights));
      type Fit = (typeof fits)[number];
      // By hand: two unlike depths and falls, and levels so low that the ceiling has no say (the field alone).
      const hand: Fit = { left: 0.25, right: 0.1, leftFallPx: 0.7 * form.sideFallPx, rightFallPx: 0.8 * form.sideFallPx, overLeft: 1e6, overRight: 1e6, ovalPx: SHADE_FORM.ovalUp * form.y };
      // The fields drawn: fog's fit and the falling needs' at the light of the brightest place, the fit of no need at all, the one by hand.
      const cases: { fit: Fit; light: number }[] = [{ fit: fits[0]!, light: 2 }, { fit: fits[1]!, light: 2 }, { fit: fits[2]!, light: 3 }, { fit: hand, light: 1 }];
      const share = (over: number) => over / (1 + over);
      const numbers = ({ fit, light }: { fit: Fit; light: number }) => [fit.left, fit.right, fit.leftFallPx / form.sideFallPx, fit.rightFallPx / form.sideFallPx, share(fit.overLeft), share(fit.overRight), fit.ovalPx / form.horizonY, 1, light];
      const asked: Asked = { guard: GUARD, chunk: SHADE_GLSL, fit: SHADE_FIT_GLSL, fitMain: OVAL_FIT_MAIN, fitCount: 7, lights, fieldMain: OVAL_FIELD_MAIN, u: shadeUniforms(shade), pool: [form.x, form.y, form.halfX, form.halfY], rise: [form.horizonY, form.sideFallPx, SHADE_FORM.poolMost, form.sideOpenPx], needs, forms: cases.map(numbers), W, H };
      const got = await drawn(page, asked);
      // The fit in the chunk is the script's: the seven numbers of the need picture's two texels.
      fits.forEach((fit, n) => {
        const want = numbers({ fit, light: 0 });
        ['the left depth', 'the right depth', 'the left fall', 'the right fall', 'the left level', 'the right level', 'the oval\'s height'].forEach((what, i) => expect(Math.abs(got.fits[n]![i]! - want[i]!), `${name} needs ${n}: ${what}`).toBeLessThan(FIT_CLOSE));
      });
      // Fog's need asks both sides for something, or the proof is empty; no need asks for nothing.
      expect(fits[0]!.left, name).toBeGreaterThan(0); expect(fits[0]!.right, name).toBeGreaterThan(0);
      expect(fits[2]!.left, name).toBe(0); expect(fits[2]!.right, name).toBe(0);
      const round = Math.min(form.sideOpenPx, hand.ovalPx);
      cases.forEach(({ fit, light }, n) => {
        const field = got.fields[n]!;
        let off = 0, step = 0, open = 0, most = 0, least = Infinity;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const at = y * W + x, v = field[at]!;
          off = Math.max(off, Math.abs(v - shadeOvalAt(form, fit.left, fit.right, fit.leftFallPx, fit.rightFallPx, fit.overLeft, fit.overRight, fit.ovalPx, light, x + 0.5, y + 0.5)));
          if (x + 1 < W) step = Math.max(step, Math.abs(field[at + 1]! - v));
          if (y + 1 < H) step = Math.max(step, Math.abs(field[at + W]! - v));
          if (Math.hypot((x + 0.5 - form.x) / form.sideOpenPx, (y + 0.5 - form.y) / fit.ovalPx) <= 1) open = Math.max(open, v);
          most = Math.max(most, v); least = Math.min(least, light * (1 - v));
        }
        expect(off, `${name} field ${n}: the largest difference, chunk against script`).toBeLessThan(CLOSE);
        expect(open, `${name} field ${n}: the open oval`).toBe(0);
        if (n === 2) { expect(most, `${name}: no block asks, the whole frame`).toBe(0); return; }
        expect(most, `${name} field ${n}`).toBeGreaterThan(0.3);
        // No place stands under the lower of the two levels (the drawn light is over both).
        const level = Math.min(1 / fit.overLeft, 1 / fit.overRight);
        expect(least, `${name} field ${n}: the least light a place is left with`).toBeGreaterThanOrEqual(level - light * CLOSE);
        // No step. Along a line out: the stops' steepest part (their power) times the curve's, over the shorter fall. Round
        // the middle (over the top and under the foot): the two sides' unlike depths, falls and levels, by the line's turn.
        const deep = Math.max(fit.left, fit.right), short = Math.min(fit.leftFallPx, fit.rightFallPx), tight = Math.min(fit.overLeft, fit.overRight);
        const out = SIDE_STOPS * deep * CURVE_STEEPEST * form.sideOpenPx / (short * round);
        const turn = (CURVE_STEEPEST / round) * (SIDE_STOPS * Math.abs(fit.left - fit.right) + SIDE_STOPS * deep * CURVE_STEEPEST * Math.abs(fit.leftFallPx - fit.rightFallPx) / short + Math.abs(fit.overLeft - fit.overRight) / (tight * tight * light));
        expect(step, `${name} field ${n}: the largest change from a pixel to the one beside it`).toBeLessThanOrEqual(out + turn + 2 * CLOSE);
        expect(out + turn, `${name} field ${n}`).toBeLessThan(0.06);
      });
    }
  } finally { await browser.close(); }
}, PATIENCE_MS);
