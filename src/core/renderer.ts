// The renderer's plumbing: one three.js WebGL2 renderer and one render path in
// every mode (kit/05-ARCHITECTURE.md, Stack). live, autopilot, capture and
// probe differ only in numbers (the size of the drawing, the pixel ratio).

import { WebGLRenderer, SRGBColorSpace, NoToneMapping } from 'three';

export interface RendererSize {
  /** CSS px. */
  width: number;
  height: number;
  pixelRatio: number;
}

export interface CoreRenderer {
  readonly three: WebGLRenderer;
  readonly canvas: HTMLCanvasElement;
  readonly gl: WebGL2RenderingContext;
  size(): RendererSize;
  resize(size: RendererSize): void;
  /** The drawn pixels, RGBA, bottom row first, as the card holds them. */
  readPixels(): Uint8Array;
  /**
   * Whether three reads each program's link status and logs when the program is first used. Off as made: that
   * read makes the script wait until the card has finished everything queued before it (D114). The page turns
   * it on where a broken program must be told (capture, and the address `debug=shaders`), before the first frame.
   */
  checkShaders(on: boolean): void;
  dispose(): void;
}

export class NoWebGL2Error extends Error {
  constructor() {
    super('This browser has no WebGL2.');
    this.name = 'NoWebGL2Error';
  }
}

export function createRenderer(canvas: HTMLCanvasElement, initial: RendererSize): CoreRenderer {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: true,
    stencil: false,
    premultipliedAlpha: true,
    // Kept so a drawn frame can be read back and saved after it resolves.
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new NoWebGL2Error();
  const three = new WebGLRenderer({ canvas, context: gl });
  three.outputColorSpace = SRGBColorSpace;
  three.toneMapping = NoToneMapping;
  three.autoClear = true;
  three.debug.checkShaderErrors = false;
  let current = { ...initial };
  const apply = () => {
    three.setPixelRatio(current.pixelRatio);
    three.setSize(current.width, current.height, false);
  };
  apply();
  return {
    three,
    canvas,
    gl,
    size: () => ({ ...current }),
    resize(size) {
      current = { ...size };
      apply();
    },
    readPixels() {
      const width = gl.drawingBufferWidth;
      const height = gl.drawingBufferHeight;
      const pixels = new Uint8Array(width * height * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return pixels;
    },
    checkShaders(on) {
      three.debug.checkShaderErrors = on;
    },
    dispose() {
      three.dispose();
    },
  };
}
