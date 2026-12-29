// The renderer's plumbing: one three.js WebGL2 renderer and one render path in
// every mode (kit/05-ARCHITECTURE.md, Stack). live, autopilot, capture and
// probe differ only in numbers (the size of the drawing, the pixel ratio).

import { Material, WebGLRenderer, SRGBColorSpace, NoToneMapping } from 'three';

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
  /**
   * PROGRAMS, ONCE LINKED, STAND FOR THE PAGE'S LIFE (a visitor's page: src/app/main.tsx). three ends a program with
   * the last material that wears it, and forgets the number of a shader text with the last material that names it, so
   * a view left and come back to linked its programs again on the tap (MEASURED Dec 28, 2026: This Week, Now, This
   * Week: 3 programs ended at the leaving and 3 linked again at the return, one of them the same program to the
   * letter). From this call on, the first material ended that wears a program no kept material wears is not ended:
   * it is kept, unseen and undrawn, and with it the program and its texts' numbers. One material a program at most.
   * Returns how many are kept. Ended with the renderer.
   */
  keepPrograms(): () => number;
  dispose(): void;
}

/** The renderers that keep their programs (`CoreRenderer.keepPrograms`); `Material.dispose` is three's own while there are none. */
const keepers = new Set<(material: Material) => boolean>();
const endMaterial = Material.prototype.dispose;
function keptDispose(this: Material): void {
  for (const keep of keepers) if (keep(this)) return;
  endMaterial.call(this);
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
  // The materials kept for their programs (`keepPrograms`), and the programs they keep.
  const pins: Material[] = [], pinned = new WeakSet<object>();
  let keeper: ((material: Material) => boolean) | null = null;
  // The size and the ratio are set in one sizing of the canvas (three's `setDrawingBufferSize`: what `setPixelRatio`
  // then `setSize` leave, without the canvas sized between them at the size held before and the ratio asked, which
  // was a second sizing of the drawing buffer for every change, and the first of them at a size never drawn).
  // MEASURED Dec 28, 2026 (software drawing, 820 by 1180 at 2): the two were 125 to 190 ms as the renderer was made.
  const apply = () => {
    three.setDrawingBufferSize(current.width, current.height, current.pixelRatio);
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
    keepPrograms() {
      if (keeper === null) {
        keeper = (material) => {
          if (!three.properties.has(material)) return false;
          const worn = (three.properties.get(material) as { programs?: Map<string, object> }).programs;
          if (!worn) return false;
          let fresh = false;
          for (const program of worn.values()) if (!pinned.has(program)) { pinned.add(program); fresh = true; }
          if (fresh) pins.push(material);
          return fresh;
        };
        keepers.add(keeper);
        Material.prototype.dispose = keptDispose;
      }
      return () => pins.length;
    },
    dispose() {
      if (keeper !== null) {
        keepers.delete(keeper);
        keeper = null;
        if (keepers.size === 0) Material.prototype.dispose = endMaterial;
        for (const pin of pins.splice(0)) endMaterial.call(pin);
      }
      three.dispose();
    },
  };
}
