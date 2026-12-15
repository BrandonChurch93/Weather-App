// THE VALLEYS' LINES ON THE STORM'S PIECE (approved 13: fine pale lines over the slab's face). The lines are the ground's
// own valleys (./piece.ts finds them); here each is a thin ribbon lying on the top, of one width on the stage, so a line
// is fine near the eye and finer far from it, as a mark on a real slab is. The top's own picture cannot carry them at
// this size: one of its texels is many pixels of the frame near the eye, and a line in it breaks into points there
// (MEASURED by a look, Dec 6, 2026, 4:30 PM MT). Nothing here reads a file or a clock.
import { AddEquation, AdditiveBlending, BufferAttribute, BufferGeometry, CustomBlending, Mesh, OneFactor, OneMinusSrcAlphaFactor, OneMinusSrcColorFactor, Scene, ShaderMaterial, SrcColorFactor, Vector2, Vector4, ZeroFactor, type BlendingDstFactor, type BlendingSrcFactor, type Camera, type Matrix4, type WebGLRenderer } from 'three';
import { glassOfFrame } from '../glass/dress';
import { SHADE_BLOCKS_MOST } from '../shared/shade';
import { warmScene } from './door';

/**
 * A line as drawn. `dark` not given: a light, `colour` times `gain` added to the frame. `dark` given: a crack, the frame
 * under its middle left with `colour` of its light, red, green and blue (`gain`: how far, 0 to 1), and whole at its sides.
 */
export interface ValleySet {
  widthM: number; liftM: number; cuts: number; colour: readonly [number, number, number]; gain: number; leastPx: number; dark?: boolean;
  /** A light that covers: laid over the frame, which keeps under it what the light leaves of one (a light of 1 hides what is behind it; a light of 0 changes nothing). None: added to the frame. */
  over?: boolean;
  /** With `over`: the most the light may be, in the frame's measure, where the body is lit by a light of the frame's (none: 1). Over 1 the body is laid by its cover: it hides what is behind it by as much as it is there, whatever its light, so a white body can stand white in a dim hour. */
  most?: number;
  /** With `over` and a `most` over 1: how far the body takes its light's own hue, 0 to 1 (a fog pool is blue-grey under a dusk zenith). None: none; it keeps its own hue in every light. */
  tint?: number;
  /** LAB (D1776 round 2): a body that is cut by no depth: drawn over a glass that has written its own, inside which the body stands (a jar's air, ./dome-inside.ts). None: cut by the frame's depth. */
  through?: boolean;
  /** A light alone: the frame's height in pixels at and over which the line has its whole light; on a shorter frame it has as much less (`lightOnFrame`). None: the whole light on every frame. */
  fullAtPx?: number;
  /**
   * A light that gives way to type: inside a text block of the frame that stands on the open scene (the soft shade's blocks,
   * `WorldShade.blocks`, read off the frame's own holders and never written) the line keeps `keep` of its light, 0 to 1, and it
   * has the whole of it from `fallPx` CSS px off a block; a block that stands in part takes as much less. `runPx`: the fall
   * along the line's own way on the frame, CSS px (none: `fallPx`): a line that runs out from under a block comes back over
   * that much of its own run and has no end beside the words, while one that passes beside a block is dimmed only within
   * `fallPx` of it. None: the same light under type as beside it.
   */
  clear?: LineClear;
  /** A line's width is not one: from `uneven[0]` to `uneven[1]` times `widthM`, changing along the stage every `unevenM` metres or so. None: one width. */
  uneven?: readonly [number, number]; unevenM?: number;
  /** Every line stands this far aside of its own place on the stage, metres (x, z): a line's light side lies beside its crack. None: in its place. */
  shiftM?: readonly [number, number];
  /** A piece's inner cuts stand aside of the straight way by up to this, metres, one way or the other (the same for the same line: a crack and its light side crinkle alike). None: straight. */
  crinkleM?: number;
}

export interface ValleyRibbons { position: Float32Array; middle: Float32Array; along: Float32Array; across: Float32Array; index: Uint32Array; pieces: number }

/** A number from 0 to 1 of two whole numbers, the same each time. */
export const lot = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/**
 * The ribbons. `lines`: four numbers a piece, the two ends' x and z in the body's metres; `topAt`: the top's height at a
 * point of the body. Each piece is cut in `cuts` so that it follows the relief. `all`: several numbers of cuts in ONE
 * body, a run of the index each, one after another (a run of `n` cuts holds `pieces * n * 6` of the index): a body
 * that is drawn at more than one number of cuts keeps one set of buffers, and its draw names the run (`drawValleys`).
 */
export function valleyRibbons(lines: ArrayLike<number>, topAt: (x: number, z: number) => number, set: ValleySet, all: readonly number[] = [set.cuts]): ValleyRibbons {
  const pieces = Math.floor(lines.length / 4), parts = all.reduce((sum, n) => sum + n, 0), corners = pieces * (parts + all.length) * 2;
  const shift = set.shiftM ?? [0, 0], every = set.unevenM ?? 1;
  const position = new Float32Array(corners * 3), middle = new Float32Array(corners * 3), along = new Float32Array(corners * 3), across = new Float32Array(corners), index = new Uint32Array(pieces * parts * 6);
  let v = 0, at = 0;
  for (const n of all) for (let p = 0; p < pieces; p++) {
    const ax = lines[p * 4]!, az = lines[p * 4 + 1]!, bx = lines[p * 4 + 2]!, bz = lines[p * 4 + 3]!;
    const long = Math.hypot(bx - ax, bz - az) || 1, ux = (-(bz - az) / long) * set.widthM * 0.5, uz = ((bx - ax) / long) * set.widthM * 0.5;
    for (let k = 0; k <= n; k++, v += 2) {
      // An inner cut stands aside of the straight way (a crinkle), by the line's own place: the same for a crack and its light side.
      const aside = set.crinkleM && k > 0 && k < n ? (lot(Math.round(ax * 4000) + k * 17, Math.round(az * 4000) + k * 29) * 2 - 1) * set.crinkleM / (set.widthM * 0.5) : 0;
      const x = ax + ((bx - ax) * k) / n + shift[0] + ux * aside, z = az + ((bz - az) * k) / n + shift[1] + uz * aside, y = topAt(x, z) + set.liftM;
      // The width at this place of the stage: the same for the two pieces that meet here, so a line has no step in it.
      const wide = set.uneven ? set.uneven[0] + (set.uneven[1] - set.uneven[0]) * (0.5 + 0.5 * Math.sin((x * 6.2832) / every + 1.3 * Math.sin((z * 6.2832) / (every * 0.61)))) : 1;
      const sx = ux * wide, sz = uz * wide;
      position.set([x - sx, y, z - sz, x + sx, y, z + sz], v * 3);
      middle.set([x, y, z, x, y, z], v * 3);
      along.set([(bx - ax) / long, 0, (bz - az) / long, (bx - ax) / long, 0, (bz - az) / long], v * 3);
      across[v] = -1; across[v + 1] = 1;
      if (k < n) { index.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], at); at += 6; }
    }
  }
  return { position, middle, along, across, index, pieces };
}

const VERT = `
attribute float across;
attribute vec3 middle; // the line's middle beside this corner
attribute vec3 along;  // the line's way on the stage there
uniform vec2 uLeast; // half the least width of a line, of the frame's half width and half height
varying float vAcross; varying float vThin; varying vec2 vWay; // the line's way on the frame, a unit, y down (0, 0 where it has none)
void main() {
  vAcross = across;
  vThin = 1.0;
  vWay = vec2(0.0);
  mat4 all = projectionMatrix * viewMatrix * modelMatrix;
  vec4 at = all * vec4(position, 1.0), mid = all * vec4(middle, 1.0), on = all * vec4(middle + along * 0.01, 1.0);
  if (at.w > 0.0 && mid.w > 0.0 && on.w > 0.0) {
    // A line narrower on the frame than the least width (measured across its own way on the frame, so a low eye's
    // flat sight of it counts) is drawn that wide and fainter (never under half): far off it stays one line, not points.
    vec2 m = mid.xy / mid.w / uLeast, way = on.xy / on.w / uLeast - m;
    float far = length(way);
    if (far > 1e-6) {
      vWay = vec2(way.x, -way.y) / far;
      vec2 side = vec2(-way.y, way.x) / far;
      float wide = dot(at.xy / at.w / uLeast - m, side);
      if (abs(wide) < 1.0) { vThin = mix(0.5, 1.0, abs(wide)); at = vec4((m + side * (wide < 0.0 ? -1.0 : 1.0)) * uLeast * mid.w, mid.z, mid.w); }
    }
  }
  gl_Position = at;
}`;
/** A light that gives way to type (`ValleySet.clear`). */
export interface LineClear { fallPx: number; keep: number; runPx?: number }
/**
 * How much of its light a line keeps at a place `offPx` CSS px off a text block that stands by `share`: `keep` on the block, the
 * whole from `fallPx` off it, level at both ends between. `alongPx`: how much of that distance lies along the line's own way
 * on the frame (none: 0, the line passes beside the block); along its way the fall is `runPx` long. The fragment's own lines
 * below, in script, for the proof.
 */
export function clearOfType(offPx: number, share: number, clear: LineClear, alongPx = 0): number {
  const fall = Math.max(clear.fallPx, CLEAR_FALL_LEAST_PX), run = Math.max(clear.runPx ?? clear.fallPx, CLEAR_FALL_LEAST_PX), along = Math.min(Math.abs(alongPx), offPx);
  const t = Math.min(Math.max(1 - Math.sqrt((along * along) / (run * run) + (offPx * offPx - along * along) / (fall * fall)), 0), 1);
  return 1 - (1 - clear.keep) * share * t * t * (3 - 2 * t);
}
/** The least fall the division is guarded with, CSS px, and the least CSS px a pixel of the target. */
const CLEAR_FALL_LEAST_PX = 1e-3;

/** The type's blocks by the soft shade's own names (../shared/shade.ts), and this body's frame: the target's height in its own pixels and the CSS px one of them is. */
const CLEAR_GLSL = (clear: LineClear): string => `
uniform vec4 uSoftShadeBlocks[${SHADE_BLOCKS_MOST}];
uniform float uSoftShadeBlockShares[${SHADE_BLOCKS_MOST}];
uniform int uSoftShadeBlockCount;
uniform vec2 uClearFrame;
float clearOfType() {
  vec2 p = vec2(gl_FragCoord.x, uClearFrame.x - gl_FragCoord.y) * uClearFrame.y;
  float type = 0.0, wayIs = dot(vWay, vWay); // the line's way on the frame, CSS px's turn (y down); none where the corner told none
  for (int i = 0; i < ${SHADE_BLOCKS_MOST}; i++) {
    if (i >= uSoftShadeBlockCount) break;
    vec4 r = uSoftShadeBlocks[i];
    vec2 h = r.zw * 0.5;
    vec2 off = max(abs(p - (r.xy + h)) - h, 0.0) * sign(p - (r.xy + h)); // from the block's nearest point to this place
    float far2 = dot(off, off), a = wayIs > 0.25 ? dot(off, vWay) / sqrt(wayIs) : 0.0, along2 = min(a * a, far2);
    float t = clamp(1.0 - sqrt(along2 / ${(Math.max(clear.runPx ?? clear.fallPx, CLEAR_FALL_LEAST_PX) ** 2).toFixed(3)} + (far2 - along2) / ${(Math.max(clear.fallPx, CLEAR_FALL_LEAST_PX) ** 2).toFixed(3)}), 0.0, 1.0);
    type = max(type, uSoftShadeBlockShares[i] * t * t * (3.0 - 2.0 * t));
  }
  return 1.0 - ${(1 - clear.keep).toFixed(3)} * type;
}`;

const FRAG = (dark: boolean, covers = false, clear?: LineClear): string => `
uniform vec4 uColour; // the line's light (a crack's: what it leaves of the frame's), and the share of it shown
varying float vAcross; varying float vThin; varying vec2 vWay;${clear ? CLEAR_GLSL(clear) : ''}
void main() {
  float soft = 1.0 - vAcross * vAcross; // strongest along its middle, nothing at its sides
  float by = uColour.a * vThin * soft * soft${clear ? ' * clearOfType()' : ''};
  gl_FragColor = ${dark ? 'vec4(mix(vec3(1.0), uColour.rgb, clamp(by, 0.0, 1.0)), 1.0)' : covers ? 'vec4(uColour.rgb * clamp(by, 0.0, 1.0), clamp(by, 0.0, 1.0))' : 'vec4(uColour.rgb * by, 1.0)'};
}`;

export interface ValleysDrawn {
  pieces: number; triangles: number;
  /** Draws the lines into the pass's frame, after the body. `share`: 0 to 1, how far they have come. `run`: the run of the index drawn, its start and its count (`valleyRibbons`, `all`); with none, what was drawn last (all of it at first). `light`: three numbers the body's colour is taken times (a body that stands in the frame's light), never over 1 a channel; with none, the colour as set. */
  draw(camera: Camera, model: Matrix4, share: number, run?: readonly [number, number], light?: ArrayLike<number>): void;
  /** The door behind the preloader (./door.ts): the body's buffers and its program made now, where nothing is seen; true where they were made by this call. */
  warm(): boolean;
  dispose(): void;
}

/**
 * How much of a line's light a frame `heightPx` pixels high shows, 0 to 1: the whole at `fullAtPx` and over, as much less
 * under it; 1 where no height is named. A line judged on a tall frame is as many pixels narrower on a short one, where it
 * is held at its least width and at half its light or more, so it stood there as a pale scratch (fault of Dec 12, 2026:
 * the Storm's cracks' warm light at 667 x 375 and 740 x 360).
 */
export function lightOnFrame(fullAtPx: number | undefined, heightPx: number): number {
  return fullAtPx !== undefined && fullAtPx > 0 ? Math.min(1, Math.max(0, heightPx / fullAtPx)) : 1;
}

/** The ribbons as one body, a light of their own added to the frame (or, a crack's, the frame's own light taken down), hidden where the land stands before them (held a little toward the eye in depth, so the top they lie on does not break them far off). */
export function drawValleys(renderer: WebGLRenderer | null, of: ValleyRibbons, set: ValleySet): ValleysDrawn {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(of.position, 3));
  geometry.setAttribute('across', new BufferAttribute(of.across, 1));
  geometry.setAttribute('middle', new BufferAttribute(of.middle, 3));
  geometry.setAttribute('along', new BufferAttribute(of.along, 3));
  geometry.setIndex(new BufferAttribute(of.index, 1));
  const least = new Vector2(), size = new Vector2();
  const dark = set.dark === true, most = set.over ? (set.most ?? 1) : 1, covers = most > 1;
  // A light alone gives way to type (a crack takes light and is no ground too pale for it).
  const clear = dark ? undefined : set.clear, clearFrame = new Vector2(0, 1);
  const colour = dark ? new Vector4(set.colour[0], set.colour[1], set.colour[2], 0) : new Vector4(set.colour[0] * set.gain, set.colour[1] * set.gain, set.colour[2] * set.gain, 0);
  // A crack multiplies the frame under it (the frame's own colour times the line's), and leaves its alpha as it is.
  const custom = (blendSrc: BlendingSrcFactor, blendDst: BlendingDstFactor) => ({ blending: CustomBlending, blendEquation: AddEquation, blendSrc, blendDst, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor }) as const;
  const blend = dark ? custom(ZeroFactor, SrcColorFactor) : covers ? custom(OneFactor, OneMinusSrcAlphaFactor) : set.over ? custom(OneFactor, OneMinusSrcColorFactor) : ({ blending: AdditiveBlending } as const);
  const material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG(dark, covers, clear), transparent: true, ...blend, depthWrite: false, depthTest: set.through !== true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -48, uniforms: { uColour: { value: colour }, uLeast: { value: least }, ...(clear ? { uSoftShadeBlocks: { value: new Array<number>(SHADE_BLOCKS_MOST * 4).fill(0) }, uSoftShadeBlockShares: { value: new Array<number>(SHADE_BLOCKS_MOST).fill(0) }, uSoftShadeBlockCount: { value: 0 }, uClearFrame: { value: clearFrame } } : {}) } });
  const body = new Mesh(geometry, material);
  body.frustumCulled = false; body.matrixAutoUpdate = false;
  const scene = new Scene();
  scene.matrixAutoUpdate = false;
  scene.add(body);
  let warmed = false;
  return {
    pieces: of.pieces, triangles: of.index.length / 3,
    draw(camera, model, share, run, light) {
      if (!renderer || of.pieces === 0 || share <= 0) return;
      if (run) geometry.setDrawRange(run[0], run[1]);
      // A body lit by a light of the frame's: its colour times that light, laid in at the draw.
      if (light) colour.set(Math.min(most, set.colour[0] * set.gain * light[0]!), Math.min(most, set.colour[1] * set.gain * light[1]!), Math.min(most, set.colour[2] * set.gain * light[2]!), 0);
      // A body laid by its cover keeps its own hue: it takes the light's strength (its greatest of three) and not its colour,
      // and the whole of it is brought down to its limit, not each of the three alone (a white fog stays white at dusk).
      // With `tint` it takes that share of the light's own hue too (each of the three over the greatest), still under its limit. None: its own hue alone, as it was.
      if (light && covers) { const top = Math.max(light[0]!, light[1]!, light[2]!), lit = set.gain * top, by = Math.min(lit, most / Math.max(set.colour[0], set.colour[1], set.colour[2])), hue = (i: 0 | 1 | 2): number => (set.tint && top > 0 ? 1 + set.tint * (light[i]! / top - 1) : 1); colour.set(set.colour[0] * by * hue(0), set.colour[1] * by * hue(1), set.colour[2] * by * hue(2), 0); }
      const target = renderer.getRenderTarget();
      if (target) size.set(target.width, target.height); else renderer.getDrawingBufferSize(size);
      colour.w = dark ? share * set.gain : share * lightOnFrame(set.fullAtPx, size.y);
      least.set(set.leastPx / size.x, set.leastPx / size.y);
      if (clear) {
        // The frame's own blocks: the very holders the sky fills once a frame (the glass's uniforms of the frame, read and never written). No frame: no block.
        const frame = glassOfFrame(renderer), u = material.uniforms, told = frame?.uSoftShadeFrame?.value as ArrayLike<number> | undefined;
        if (frame?.uSoftShadeBlocks && frame.uSoftShadeBlockShares && frame.uSoftShadeBlockCount && told) {
          u.uSoftShadeBlocks = frame.uSoftShadeBlocks; u.uSoftShadeBlockShares = frame.uSoftShadeBlockShares; u.uSoftShadeBlockCount = frame.uSoftShadeBlockCount;
          // The told frame is the layers' target, its height in its own pixels and its pixels a CSS px: this target's pixel is as many CSS px as the two heights say.
          clearFrame.set(size.y, told[0]! / Math.max(told[1]!, CLEAR_FALL_LEAST_PX) / Math.max(size.y, 1));
        }
      }
      body.matrix.copy(model); body.matrixWorld.copy(model);
      warmed = true;
      renderer.render(scene, camera);
    },
    warm() {
      if (!renderer || of.pieces === 0 || warmed) return false;
      warmed = true;
      warmScene(renderer, scene);
      return true;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
