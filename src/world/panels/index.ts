// The interface's glass panels, drawn by the canvas (kit/03-METHOD.md part 15; kit/04-LOOK.md, Glass panels;
// kit/spec/SCREENS.md section 8). Each frame the interface gives `WorldFrame.panels`, back to front: a rectangle and
// a corner radius in CSS px of the frame. A glass panel is the scene behind it, soft (this folder's own smaller
// copies of the scene as it stands when the pass begins: a half, a quarter and an eighth of the frame, the last one
// blurred), kept under a blue grey lift, bent a little at the rim, with a line of light on its edge that is as bright
// as light() falls on a face turned as the rim is, and a soft shadow under it. A `dim` panel takes a share of the
// light behind it and nothing else. Drawn in the pass `over`: after the whole scene, the small icons with it (they
// are drawn in the pass `glass`), before the glow and the last pass, so a panel takes the frame's exposure, grade and
// grain as the picture does. The page draws the type, the hairlines and the touch areas over it. Nothing is kept between frames but targets and programs.
import { Camera, CustomBlending, HalfFloatType, LinearFilter, Mesh, NoBlending, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, UnsignedByteType, WebGLRenderTarget, ZeroFactor, type Texture, type TextureDataType } from 'three';
import type { FrameRect, WorldFrame, WorldPanel } from '../../core/frame';
import { mToMiles } from '../../data/units';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { nearUniforms } from '../light/bodies';
import { FULLSCREEN_VERT } from '../shared/glsl';
import { exposureOf, setSky, skyUniforms } from '../sky';
import { LIT_MOST, LOOKS, LOOKS_BY_PANEL, LOOK_DEFAULT, NO_MOST, PANEL_PART, PANEL_PASS, RIM, RING, SHADOW, SOFT, type PanelLook } from './settings';
import { BELL_FRAG, PANEL_FRAG, PANEL_VERT, SMALLER_FRAG } from './shaders';

// `interface-panels` in parts/PARTS.json. Every panel the frame carries is drawn, in every view: where the page lays
// its own fill (the named fallback, `glassByCanvas` in src/ui/frame/panels.ts) the interface hands the canvas none.
// Listed faults, not placeholders: a small icon that stands on a panel lies under its glass (Search's row icons:
// the icons' pass comes first); the looks are fitted to the approved Now pictures and Desktop Search; the rim's bend reads the soft
// copy, not the sharp scene; the looks `hover` and `pressed` are first numbers (the kit
// gives none), given by the interface's face with the shares of a touch (`lookDrawn`).

/** The sizes of the scene's smaller copies for a frame of this CSS size: a half, a quarter, an eighth. */
export function copySizes(width: number, height: number): [number, number][] {
  return Array.from({ length: SOFT.levels }, (_, i): [number, number] => [Math.max(2, Math.round(width / 2 ** (i + 1))), Math.max(2, Math.round(height / 2 ** (i + 1)))]);
}

/** Reads a side for a copy `ratio` times smaller than its source: each read is the mean of two texels a side. 1 to 3. */
export function tapsFor(ratio: number): number {
  return Math.min(3, Math.max(1, Math.round(ratio / 2)));
}

/** The bell's weights for the middle and SOFT.reach reads to each side, for a sigma in texels; they sum to 1 over the whole row. */
export function bellWeights(sigmaTexels: number): number[] {
  const sigma = Math.max(sigmaTexels, 1e-3);
  const raw = Array.from({ length: SOFT.reach + 1 }, (_, i) => Math.exp(-(i * i) / (2 * sigma * sigma)));
  const sum = raw[0]! + 2 * raw.slice(1).reduce((s, w) => s + w, 0);
  return raw.map((w) => w / sum);
}

/** The frame's scale against its layout's reference frame: the panels' own lengths (rim, bend, shadow, blur) go with it. */
export function frameScale(frame: WorldFrame, referenceWidth: number): number {
  return frame.format.width / referenceWidth;
}

/** The square a panel is drawn in, in clip space (middle and half size): its rectangle and `margin` CSS px about it. */
export function quadOf(rect: FrameRect, margin: number, width: number, height: number): [number, number, number, number] {
  const x0 = Math.max(0, rect.x - margin), x1 = Math.min(width, rect.x + rect.width + margin);
  const y0 = Math.max(0, rect.y - margin), y1 = Math.min(height, rect.y + rect.height + margin);
  return [(x0 + x1) / width - 1, 1 - (y0 + y1) / height, Math.max(0, x1 - x0) / width, Math.max(0, y1 - y0) / height];
}

/** The look of a panel: its own where the panel has one by its id, else its state's; a state the table does not name takes the look at rest. */
export function lookOf(state: string, id = ''): PanelLook {
  return (Object.hasOwn(LOOKS_BY_PANEL, id) ? LOOKS_BY_PANEL[id] : undefined) ?? LOOKS[state] ?? LOOKS[LOOK_DEFAULT]!;
}

/**
 * A panel as the interface hands it (src/ui/frame/panels.ts `InterfacePanel.touch`): beside its state, how far its
 * hover and its press have come this frame (MOTION 9.6). The field rides on the frame's own panel objects.
 */
export interface TouchedPanel extends WorldPanel { touch?: { hover: number; press: number; ring?: { share: number; atPx: readonly [number, number] } } }

const between = (from: number, to: number, share: number): number => from + (to - from) * share;
const three = (from: readonly [number, number, number], to: readonly [number, number, number], share: number): [number, number, number] =>
  [between(from[0], to[0], share), between(from[1], to[1], share), between(from[2], to[2], share)];

/** A look a share of the way from one to another, every number of it. */
export function lookMixed(from: PanelLook, to: PanelLook, share: number): PanelLook {
  if (share === 0) return from;
  if (share === 1) return to;
  return {
    keep: between(from.keep, to.keep, share), tint: three(from.tint, to.tint, share), sheen: three(from.sheen, to.sheen, share),
    sheenFallPx: between(from.sheenFallPx, to.sheenFallPx, share), sheenShape: between(from.sheenShape, to.sheenShape, share),
    inner: between(from.inner, to.inner, share), innerFallPx: between(from.innerFallPx, to.innerFallPx, share),
    rim: between(from.rim, to.rim, share), rimLeast: between(from.rimLeast, to.rimLeast, share), shadow: between(from.shadow, to.shadow, share),
    bend: between(from.bend, to.bend, share), reach: between(from.reach, to.reach, share),
  };
}

/**
 * The look a panel is drawn with this frame. A touched panel (its `touch` given, its state `rest` or `pressed`, no
 * look of its own by id) stands between its states: from `rest` toward `hover` by the hover's share, and from there
 * toward `pressed` by the press's. Any other panel takes `lookOf`.
 */
export function lookDrawn(panel: TouchedPanel): PanelLook {
  const touch = panel.touch;
  if (!touch || Object.hasOwn(LOOKS_BY_PANEL, panel.id) || (panel.state !== 'rest' && panel.state !== 'pressed')) return lookOf(panel.state, panel.id);
  return lookMixed(lookMixed(LOOKS.rest!, LOOKS.hover!, touch.hover), LOOKS.pressed!, touch.press);
}

/** What the panel's program is handed for a ring of light: the point it spreads from and its radius (CSS px of the frame), the light it adds, and the band's half width (CSS px). */
export interface RingDrawn { ring: [number, number, number, number]; widePx: number }

/**
 * The ring of light a panel is drawn with this frame (MOTION 9.6; `RING`): a band at the radius the press's share has
 * reached, about the point touched, fading as it goes. Null where there is none: no touch, no ring on its way, a dim
 * layer, or a share outside 0 up to 1. `scale` is the frame's width over its layout's reference width.
 */
export function ringDrawn(panel: TouchedPanel, scale = 1): RingDrawn | null {
  const ring = panel.touch?.ring;
  if (!ring || panel.kind !== 'glass' || !(ring.share >= 0 && ring.share < 1)) return null;
  const reach = RING.reach * Math.max(panel.rect.width, panel.rect.height);
  return { ring: [ring.atPx[0], ring.atPx[1], ring.share * reach, RING.gain * (1 - ring.share)], widePx: Math.max(reach * RING.wide, RING.leastPx * scale) };
}

/** The panels of a frame that are drawn: those that have arrived at all and have a size. */
export function drawnPanels(frame: WorldFrame): WorldPanel[] {
  return frame.panels.filter((panel) => panel.phase > 0 && panel.rect.width > 0 && panel.rect.height > 0 && (panel.kind === 'glass' || panel.brightness < 1));
}

interface Readout { id: string; kind: string; state: string; phase: number; rect: FrameRect; radius: number; ring: RingDrawn | null }

export function createPanelDrawer(context: PartContext): PartDrawer {
  const { renderer, config } = context;
  const quad = new PlaneGeometry(2, 2), eye = new Camera();
  const one = (material: ShaderMaterial): Scene => { const mesh = new Mesh(quad, material); mesh.frustumCulled = false; const scene = new Scene(); scene.add(mesh); return scene; };
  const mat = (o: ConstructorParameters<typeof ShaderMaterial>[0]): ShaderMaterial => { const m = new ShaderMaterial({ depthTest: false, depthWrite: false, ...o }); m.toneMapped = false; return m; };
  const smaller = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: SMALLER_FRAG, blending: NoBlending, uniforms: { uTex: { value: null as Texture | null }, uStep: { value: [0, 0] }, uTaps: { value: 1 } } });
  const bell = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: BELL_FRAG, blending: NoBlending, uniforms: { uTex: { value: null as Texture | null }, uStep: { value: [0, 0] }, uWeight: { value: bellWeights(1) } } });
  // The light of the frame, by the sky's own call (the pipeline makes the same one from the same sun and air).
  const sky = skyUniforms();
  const sunDir = [0, 1, 0];
  // The small lights, all dark until a frame hands its own (`pass.shared.near`): the door draws the panel's program
  // before any frame has, and a list of vectors with nothing in it cannot be given to the card (the door threw there).
  const dark = nearUniforms();
  const panelU = {
    uSoft: { value: null as Texture | null }, uFrame: { value: [1, 1] }, uTarget: { value: [1, 1] }, uRect: { value: [0, 0, 1, 1] },
    uRadius: { value: 0 }, uPhase: { value: 1 }, uExposure: { value: 1 }, uDim: { value: 0 }, uScale: { value: 1 }, uMost: { value: NO_MOST as number }, uTint: { value: [0, 0, 0] }, uSheen: { value: [0, 0, 0] }, uFaint: { value: [RIM.faint[0], RIM.faint[1], RIM.faint[2]] }, uArc: { value: [RIM.arcFrom, RIM.arcTo, RIM.byLight, 1] },
    uBody: { value: [1, 0, 1, 0] }, uRim: { value: [0, 0, 0, 1] }, uEdge: { value: [RIM.linePx, RIM.bendPx, RIM.reachPx, RIM.toEye] as number[] }, uShadow: { value: [SHADOW.dropPx, SHADOW.softPx, 0] }, uRing: { value: [0, 0, 0, 0] as number[] }, uRingWide: { value: 1 }, uRingCol: { value: [RING.colour[0], RING.colour[1], RING.colour[2]] },
    uRight: { value: [1, 0, 0] }, uUp: { value: [0, 1, 0] }, uBack: { value: [0, 0, 1] }, uEye: { value: [0, 0, 0] }, uQuad: { value: [0, 0, 1, 1] },
    uSunDir: { value: sunDir }, uGlowAt: { value: dark.uGlowAt.value }, uGlowCol: { value: dark.uGlowCol.value }, ...sky,
  };
  // Laid over the scene by its own cover; the target's alpha is left as it is.
  const panel = mat({ vertexShader: PANEL_VERT, fragmentShader: PANEL_FRAG, uniforms: panelU, transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor });
  const sSmaller = one(smaller), sBell = one(bell), sPanel = one(panel);
  let copies: WebGLRenderTarget[] = [], spare: WebGLRenderTarget | null = null, copyType: TextureDataType | null = null;
  let last: { panels: Readout[]; copies: [number, number][]; taps: number; sigmaTexels: number } = { panels: [], copies: [], taps: 0, sigmaTexels: 0 };
  // The door's own: how many of the three programs it has drawn, whether the copies are stored, and its one texel.
  let warm = 0, stored = false, corner: WebGLRenderTarget | null = null;
  /** The type the pipeline's scene is kept in (src/world/pipeline.ts, `floatOk`): the copies are made in it before a frame is drawn. */
  const sceneType = (): TextureDataType => (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? HalfFloatType : UnsignedByteType);

  /** The copies in the scene's own type, at this frame's sizes: made once, sized again when the frame's size changes. */
  const fit = (sizes: [number, number][], type: TextureDataType): void => {
    if (copyType !== type) { for (const target of [...copies, spare]) target?.dispose(); copies = []; spare = null; copyType = type; }
    const make = (w: number, h: number) => new WebGLRenderTarget(w, h, { type, format: RGBAFormat, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, colorSpace: NoColorSpace });
    sizes.forEach(([w, h], i) => { if (!copies[i]) copies[i] = make(w, h); else if (copies[i]!.width !== w || copies[i]!.height !== h) copies[i]!.setSize(w, h); });
    const [w, h] = sizes[sizes.length - 1]!;
    if (!spare) spare = make(w, h); else if (spare.width !== w || spare.height !== h) spare.setSize(w, h);
  };

  return {
    passes: [PANEL_PASS],
    draw(pass: PartPass) {
      const frame = pass.frame, format = frame.format, panels = drawnPanels(frame);
      // The target the pipeline bound: the scene as it stands. With none bound there is nothing to read.
      const into = renderer.getRenderTarget();
      if (panels.length === 0 || !into) { last = { panels: [], copies: [], taps: 0, sigmaTexels: 0 }; return; }
      const scale = frameScale(frame, config.sizes[format.layout].width);
      let taps = 0, sigmaTexels = 0;
      if (panels.some((p) => p.kind === 'glass')) {
        // The scene's smaller copies, then the bell over the smallest: across into the spare, down into the copy.
        const sizes = copySizes(format.width, format.height);
        fit(sizes, into.texture.type);
        let source: { texture: Texture; width: number; height: number } = into;
        taps = tapsFor(into.width / sizes[0]![0]);
        copies.forEach((copy, i) => {
          smaller.uniforms.uTex.value = source.texture; smaller.uniforms.uTaps.value = i === 0 ? taps : 1;
          smaller.uniforms.uStep.value = [2 / source.width, 2 / source.height];
          renderer.setRenderTarget(copy); renderer.render(sSmaller, eye);
          source = copy;
        });
        const small = copies[copies.length - 1]!;
        sigmaTexels = (SOFT.sigmaPx * scale * small.width) / format.width;
        bell.uniforms.uWeight.value = bellWeights(sigmaTexels);
        bell.uniforms.uTex.value = small.texture; bell.uniforms.uStep.value = [1 / small.width, 0];
        renderer.setRenderTarget(spare); renderer.render(sBell, eye);
        bell.uniforms.uTex.value = spare!.texture; bell.uniforms.uStep.value = [0, 1 / small.height];
        renderer.setRenderTarget(small); renderer.render(sBell, eye);
        panelU.uSoft.value = small.texture;
        renderer.setRenderTarget(into);
      }
      // The light of the frame and the camera's own axes, for the rim.
      const light = pass.shared.light as { sunDirection: readonly number[]; sunAltitudeDeg?: number } | null;
      const sun = light?.sunDirection ?? [0, 1, 0], altitude = typeof light?.sunAltitudeDeg === 'number' ? light.sunAltitudeDeg : 0;
      sunDir[0] = sun[0]!; sunDir[1] = sun[1]!; sunDir[2] = sun[2]!;
      setSky(sky, { sunDirection: [sunDir[0]!, sunDir[1]!, sunDir[2]!], sunAltitudeDeg: altitude, loop01: 0, visibilityMiles: frame.air.visibilityM == null ? null : mToMiles(frame.air.visibilityM), kind: frame.air.kind ?? null, layout: format.layout });
      if (pass.shared.near) { panelU.uGlowAt.value = pass.shared.near.uGlowAt.value; panelU.uGlowCol.value = pass.shared.near.uGlowCol.value; }
      const m = pass.camera.matrixWorld.elements;
      panelU.uRight.value = [m[0]!, m[1]!, m[2]!]; panelU.uUp.value = [m[4]!, m[5]!, m[6]!]; panelU.uBack.value = [m[8]!, m[9]!, m[10]!]; panelU.uEye.value = [m[12]!, m[13]!, m[14]!];
      // LAB (the grid, the lead's ruling b of Dec 9, 2026, 9:37 PM MT): the glass is staged in the canvas's whole CSS px. Through a change of
      // size the frame is laid by the size as the move gives it, not rounded, while the canvas stands in whole px (src/capture/drawn.ts, `fit`):
      // staged by the unrounded size a standing body lay on another share of a pixel in every frame. At a whole size nothing changes.
      const wide = Math.round(format.width), high = Math.round(format.height);
      panelU.uFrame.value = [wide, high]; panelU.uTarget.value = [into.width, into.height];
      panelU.uExposure.value = exposureOf(altitude); panelU.uScale.value = scale;
      const margin = (SHADOW.dropPx + SHADOW.softPx) * scale + 2;
      const readout: Readout[] = [];
      for (const one of panels) {
        const glass = one.kind === 'glass', look = lookDrawn(one), ring = ringDrawn(one, scale);
        // Row 486 (the world's line in this file): a dim is laid by the pipeline in the seen picture where it hands the way; else as it was.
        if (!glass && pass.shared.dim) { pass.shared.dim(1 - (1 - Math.max(0, Math.min(1, one.brightness))) * Math.min(1, one.phase)); renderer.setRenderTarget(into); readout.push({ id: one.id, kind: one.kind, state: one.state, phase: one.phase, rect: one.rect, radius: one.radius, ring }); continue; }
        panelU.uRing.value = ring ? ring.ring : [0, 0, 0, 0]; panelU.uRingWide.value = ring ? ring.widePx : 1;
        panelU.uRect.value = [one.rect.x, one.rect.y, one.rect.width, one.rect.height];
        panelU.uRadius.value = one.radius; panelU.uPhase.value = Math.min(1, one.phase);
        panelU.uDim.value = glass ? 0 : 1 - Math.max(0, Math.min(1, one.brightness));
        panelU.uMost.value = one.id.includes('tab-pill:') ? LIT_MOST : NO_MOST; // LOOK ONLY (row 165): the switch's lit fill alone (settings.ts, LIT_MOST).
        panelU.uTint.value = [look.tint[0], look.tint[1], look.tint[2]];
        panelU.uSheen.value = [look.sheen[0], look.sheen[1], look.sheen[2]];
        panelU.uBody.value = [look.keep, look.sheenFallPx, look.sheenShape, look.inner];
        panelU.uArc.value = [RIM.arcFrom, RIM.arcTo, RIM.byLight, look.innerFallPx];
        panelU.uRim.value = [look.rim, look.rimLeast, RIM.ownColour, RIM.ceiling];
        panelU.uShadow.value = [SHADOW.dropPx, SHADOW.softPx, SHADOW.dark * look.shadow];
        panelU.uEdge.value = [RIM.linePx, RIM.bendPx * look.bend, RIM.reachPx * look.reach, RIM.toEye];
        panelU.uQuad.value = quadOf(one.rect, glass ? margin : 0, wide, high);
        renderer.render(sPanel, eye);
        readout.push({ id: one.id, kind: one.kind, state: one.state, phase: one.phase, rect: one.rect, radius: one.radius, ring });
      }
      last = { panels: readout, copies: copies.map((c): [number, number] => [c.width, c.height]), taps, sigmaTexels };
    },
    // THE DOOR BEHIND THE PRELOADER (the world's `warmPart`, ../index.ts; kit/03-METHOD.md part 16, lines 303 and 304):
    // one program a call, drawn once into a single texel nothing reads; then the copies at the frame's own sizes, made
    // and stored, so the first frame that draws a panel makes nothing. True while a call is left. All of it is made at
    // the world's step `empty` or with no step; at `fill` nothing is made and the door is done (../index.ts, WarmStep).
    warmBuffers(_renderer, _layout, frame, step?: 'empty' | 'fill') {
      const scene = [sSmaller, sBell, sPanel][warm];
      if (step === 'fill' || (!scene && (!frame || stored))) return false;
      const kept = renderer.getRenderTarget();
      if (scene) {
        warm += 1;
        corner ??= new WebGLRenderTarget(1, 1, { depthBuffer: false });
        renderer.setRenderTarget(corner); renderer.render(scene, eye);
      } else {
        stored = true;
        fit(copySizes(frame!.format.width, frame!.format.height), sceneType());
        for (const target of [...copies, spare!]) renderer.initRenderTarget(target);
      }
      renderer.setRenderTarget(kept);
      return true;
    },
    info: () => ({ interface: PANEL_PART, ...last }),
    dispose() {
      for (const target of [...copies, spare, corner]) target?.dispose();
      copies = []; spare = null; corner = null;
      quad.dispose(); smaller.dispose(); bell.dispose(); panel.dispose();
    },
  };
}

/** Gives the registry this folder's drawer. */
export function registerPanelParts(register: (name: string, factory: PartFactory, without?: (frame: WorldFrame) => boolean) => void): void {
  // The panels are no staged object: the part draws in a frame that carries a panel (the world's `partsOf`).
  register(PANEL_PART, createPanelDrawer, (frame) => Array.isArray(frame.panels) && drawnPanels(frame).length > 0);
}
