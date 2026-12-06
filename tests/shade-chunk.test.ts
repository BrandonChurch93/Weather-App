// The soft shade's chunk under WebGL2 (kit/spec/SCREENS.md 8; `src/world/shared/shade.ts`): it compiles and links in a text of its
// own, and what it draws is the script model's field at every pixel of five frames (a block beside a keep-out, one far from it, one
// under it, one standing in part, and none). `tests/shade.test.ts` holds the model and the chunk's text; this holds that the text runs. One page of one
// headless browser, opened and closed here.
import { expect, it } from 'vitest';
import type { WorldShade } from '../src/core/frame';
import { SHADE_GLSL, shadeFieldAt, shadeUniforms } from '../src/world/shared/shade';
// @ts-expect-error a plain Node module of the helper commands
import { launch } from '../tools/lib/browser.mjs';

/** The canvas, px: one device pixel a CSS pixel. */
const W = 400, H = 300;
/** How near the drawn field stands to the model's: the field is read back in 16 bits (two channels), a step of 1 / 65535; MEASURED 0.000015 at the most. */
const CLOSE = 4 / 65535;
/** How long the page may take, ms. */
const PATIENCE_MS = 60000;
const shades: Record<string, WorldShade> = {
  near: { blocks: [{ rect: { x: 20, y: 30, width: 150, height: 80 }, limit: 0.183 }, { rect: { x: 40, y: 200, width: 120, height: 60 }, limit: 0.183 }], keep: [{ x: 210, y: 60, width: 120, height: 120 }], fallPx: 75, depth: 0.5 },
  far: { blocks: [{ rect: { x: 10, y: 10, width: 60, height: 40 }, limit: 0.183 }], keep: [{ x: 300, y: 200, width: 60, height: 60 }], fallPx: 60, depth: 1 },
  on: { blocks: [{ rect: { x: 100, y: 100, width: 200, height: 100 }, limit: 0.183 }], keep: [{ x: 180, y: 120, width: 60, height: 60 }], fallPx: 50, depth: 0.8 },
  part: { blocks: [{ rect: { x: 20, y: 30, width: 150, height: 80 }, limit: 0.183, share: 0.4 }, { rect: { x: 40, y: 200, width: 120, height: 60 }, limit: 0.183 }], keep: [{ x: 210, y: 60, width: 120, height: 120 }], fallPx: 75, depth: 0.5 },
  none: { blocks: [], keep: [{ x: 180, y: 120, width: 60, height: 60 }], fallPx: 50, depth: 0.8 },
};

it('the chunk compiles and links under WebGL2, and draws the model\'s field at every pixel', async () => {
  const { browser } = await launch();
  try {
  const page = await browser.newPage();
  await page.setContent(`<canvas id="c" width="${W}" height="${H}"></canvas>`);
  for (const [name, shade] of Object.entries(shades)) {
    const u = shadeUniforms(shade);
    const got: number[] = await page.evaluate(({ chunk, u, W, H }: { chunk: string; u: ReturnType<typeof shadeUniforms>; W: number; H: number }) => {
      const gl = (document.getElementById('c') as HTMLCanvasElement).getContext('webgl2', { preserveDrawingBuffer: true })!;
      const vs = `#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;
      const fs = `#version 300 es\nprecision highp float;\n${chunk}\nuniform float uH; out vec4 o;\nvoid main(){ float f = softShadeField(vec2(gl_FragCoord.x, uH - gl_FragCoord.y)); float q = f * 65535.0; float hi = floor(q / 256.0); o = vec4(hi / 255.0, (q - hi * 256.0) / 255.0, 0.0, 1.0); }`;
      const mk = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'no log'); return s; };
      const p = gl.createProgram()!; gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'no link log');
      gl.useProgram(p);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const at = (n: string) => gl.getUniformLocation(p, n);
      gl.uniform4fv(at('uSoftShadeBlocks'), u.uSoftShadeBlocks); gl.uniform1fv(at('uSoftShadeBlockShares'), u.uSoftShadeBlockShares); gl.uniform1i(at('uSoftShadeBlockCount'), u.uSoftShadeBlockCount);
      gl.uniform4fv(at('uSoftShadeKeeps'), u.uSoftShadeKeeps); gl.uniform1i(at('uSoftShadeKeepCount'), u.uSoftShadeKeepCount);
      gl.uniform1fv(at('uSoftShadeKeepFalls'), u.uSoftShadeKeepFalls);
      gl.uniform1f(at('uSoftShadeFallPx'), u.uSoftShadeFallPx); gl.uniform1f(at('uSoftShadeDepth'), u.uSoftShadeDepth); gl.uniform1f(at('uH'), H);
      gl.viewport(0, 0, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return Array.from(px);
    }, { chunk: SHADE_GLSL, u, W, H });
    let most = 0, sum = 0, n = 0, whole = 0;
    for (let row = 0; row < H; row++) for (let x = 0; x < W; x++) {
      const i = (row * W + x) * 4;
      const drawn = (got[i]! * 256 + got[i + 1]!) / 65535;
      // The pixel's centre, CSS px from the top left: readPixels' row 0 is the bottom row.
      const model = shadeFieldAt(shade, x + 0.5, H - (row + 0.5));
      const d = Math.abs(drawn - model); most = Math.max(most, d); sum += model; n++; if (model === shade.depth) whole++;
    }
    expect(most, `${name}: the largest difference, chunk against model`).toBeLessThan(CLOSE);
    // Not an empty proof: a frame with a block has pixels at the whole depth, and a frame with none is 0 all over.
    if (shade.blocks.length > 0) expect(whole, name).toBeGreaterThan(0); else expect(sum, name).toBe(0);
    expect(n).toBe(W * H);
  }
  } finally { await browser.close(); }
}, PATIENCE_MS);
