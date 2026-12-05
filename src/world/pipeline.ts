// The world's passes in one place, in order (kit/03-METHOD.md part 1, the order of drawing).
// A pure port of the glass lab's heavy scene: one glass cloud with vapour inside it, its rain with
// rings and crowns, the sea with its mirrored draw, the sky and the bow. Each group's shaders, settings
// and builders live in its own folder; this file builds the passes and runs them.
// Every moving thing is a formula of motion time and the seed. No clock, no random call, and nothing
// that reaches a pixel is carried from one frame to the next.
import * as THREE from 'three';
import { parseInstant } from '../core/time';
import { FULLSCREEN_VERT, COPY_FRAG } from './shared/glsl';
import { MOTION } from './shared/motion';
import { buildNoise } from './shared/noise';
import { STAND_INS, NOT_BUILT } from './shared/standins';
import { GLASS, CLOUD_LOBES, VAPOUR } from './glass/settings';
import { fitLobes, buildCloudGeometry, type Lobe } from './glass/shape';
import { GLASS_VERT, BACK_FRAG, glassFrag } from './glass/shaders';
import { VAPOUR_FRAG } from './glass/vapour';
import { RAIN } from './weather/settings';
import { buildSlots, type Slot } from './weather/slots';
import { RAIN_VERT, RAIN_FRAG } from './weather/shaders';
import { RINGS, CROWN, WATER } from './water/settings';
import { backgroundFrag, RING_VERT, RING_FRAG, CROWN_VERT, CROWN_FRAG } from './water/shaders';
import { BOW, GRADE } from './light/settings';
import { BOW_VERT, BOW_FRAG } from './light/bow';
import { POST_FRAG } from './light/post';
import { moonInStage, sunInStage, type StageMoon } from './light/bodies';
import { SHOWCASE_PLACE, SUN_LOWEST_DEG } from './light/settings';
import type { Place } from '../data/astro';
import { SKY_STANDIN } from './sky/settings';

export type Layout = 'desktop' | 'ipad' | 'iphone';
export type Level = 'high' | 'medium' | 'low';

/** What the passes read of config/showcase.json. */
export interface PipelineConfig {
  seed: number;
  sizes: Record<Layout, { width: number; height: number; pixelRatio: number }>;
  tiers: { budgets: Record<Layout, Record<Level, { pixelRatioCap: number }>> };
  kinds: { rainbow: { testTime: string; windFromDeg: number; headingDeg: number } };
  camera: { now: Record<Layout, { axisX: number; horizonY: number; heightM: number; distanceM: number }>; focalPx: Record<Layout, number>; minDrawPx: number };
  world: { sculptureWidthM: number; sculptureLowM: number };
  motion: { liveBeatSeconds: number };
  look: { grain: { sd: number }; dither: { steps: number } };
}

export interface PipelineOptions {
  renderer: THREE.WebGLRenderer;
  config: PipelineConfig;
  seed?: number;
  /** CSS px. */
  width: number;
  height: number;
  pixelRatio: number;
  layout?: Layout;
  level?: Level;
  /** The place whose sky this is; the Showcase place where none is given. */
  place?: Place;
  /** 'full' | 'single' | 'light' | 'three-transmission' | 'none' (the lab's baseline). */
  glassRoute?: string;
  /** Capture draws at the full pixel ratio and step count. */
  capture?: boolean;
}

export interface Pipeline {
  /** `worldTimeMinutes` is minutes from the Unix epoch. */
  render(motionTimeBars: number, worldTimeMinutes?: number): void;
  dispose(): void;
  info(): Record<string, unknown>;
  slotList(): Slot[];
}

const rad = (d: number) => (d * Math.PI) / 180;
const v3 = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);

function pickLayout(config: PipelineConfig, width: number, height: number): Layout {
  let best: Layout = 'desktop', bd = 1e9;
  for (const k of Object.keys(config.sizes) as Layout[]) {
    const s = config.sizes[k];
    const d = Math.abs(Math.log((width / height) / (s.width / s.height)));
    if (d < bd) { bd = d; best = k; }
  }
  return best;
}

export function createPipeline(opts: PipelineOptions): Pipeline {
  const { renderer, config, width, height, pixelRatio } = opts;
  const seed = opts.seed ?? config.seed;
  const layout = opts.layout || pickLayout(config, width, height);
  const level = opts.level || 'high';
  const capture = !!opts.capture;
  const route = opts.glassRoute || GLASS.chosen;
  const size = config.sizes[layout];
  const kFrame = width / size.width; // the reference frame scaled to this frame
  const cap = capture ? pixelRatio : config.tiers.budgets[layout][level].pixelRatioCap;
  const pr = Math.min(pixelRatio, cap);
  const rtW = Math.max(2, Math.round(width * pr)), rtH = Math.max(2, Math.round(height * pr));
  const kind = config.kinds.rainbow;
  const camCfg = config.camera.now[layout];
  const focal = config.camera.focalPx[layout] * kFrame;
  const axisX = camCfg.axisX * kFrame, horizonY = camCfg.horizonY * kFrame;
  const W = config.world.sculptureWidthM, LOW = config.world.sculptureLowM;
  const loopSec = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
  const floatOk = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');

  // Cameras: level, the horizon put at its row by shifting the frame (MOTION 12.1).
  const mkCam = (y: number, flip: number) => {
    const c = new THREE.Camera();
    const n = 0.05, f = 400;
    const ox = (2 * axisX) / width - 1, oy = 1 - (2 * horizonY) / height;
    c.projectionMatrix.set((2 * focal) / width, 0, -ox, 0, 0, (flip * 2 * focal) / height, -oy, 0, 0, 0, (f + n) / (n - f), (2 * f * n) / (n - f), 0, 0, -1, 0);
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.position.set(0, y, camCfg.distanceM); c.updateMatrixWorld(true);
    c.matrixWorldInverse.copy(c.matrixWorld).invert();
    return c;
  };
  const cam = mkCam(camCfg.heightM, 1), camMirror = mkCam(-camCfg.heightM, -1);
  const viewProj = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

  // Targets.
  const mkRT = (w: number, h: number, depth: boolean, filter: THREE.MagnificationTextureFilter = THREE.LinearFilter) => new THREE.WebGLRenderTarget(w, h, { type: floatOk ? THREE.HalfFloatType : THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: depth, minFilter: filter, magFilter: filter, colorSpace: THREE.NoColorSpace });
  const ms = WATER.mirrorScale[layout];
  const rtBehind = mkRT(rtW, rtH, false), rtScene = mkRT(rtW, rtH, true), rtBack = mkRT(rtW, rtH, true, THREE.NearestFilter);
  const rtMirror = mkRT(Math.round(rtW * ms), Math.round(rtH * ms), true);
  const ringPx = RINGS.sizePx[layout] * (level === 'low' ? 0.5 : 1);
  const rtRings = mkRT(ringPx, ringPx, false);

  // The cloud.
  const lobes = fitLobes(CLOUD_LOBES as Lobe[], GLASS.smoothK, W, LOW);
  const cloud = buildCloudGeometry(lobes, GLASS.smoothK, level === 'low' ? Math.round(GLASS.meshDetail * 0.7) : GLASS.meshDetail);
  const cloudH = cloud.yMax - cloud.yMin, cloudCy = (cloud.yMax + cloud.yMin) / 2;
  const noise = buildNoise(seed);

  // Slots.
  const countK = (layout === 'iphone' ? RAIN.iphoneCount : 1) * RAIN.levelCount[level];
  const slotCount = Math.round(RAIN.bornPerShownSecond * loopSec);
  const slots = buildSlots(seed, slotCount, lobes, GLASS.smoothK, RAIN, MOTION.g, MOTION.S);
  const slotsInUse = Math.round(slotCount * countK);

  // The light (STAND-IN sky).
  const sunDir = new THREE.Vector3();
  const envU = {
    uSunDir: { value: sunDir }, uSunCol: { value: v3(SKY_STANDIN.sunCol) }, uZenith: { value: v3(SKY_STANDIN.zenith) },
    uMidSky: { value: v3(SKY_STANDIN.mid) }, uHorizonSun: { value: v3(SKY_STANDIN.horizonSun) }, uHorizonFar: { value: v3(SKY_STANDIN.horizonFar) },
    uCloudSun: { value: v3(SKY_STANDIN.cloudSun) }, uCloudFar: { value: v3(SKY_STANDIN.cloudFar) }, uDeep: { value: v3(WATER.deep) },
    uZenithLight: { value: v3(SKY_STANDIN.zenithLight) }, uHorizonLight: { value: v3(SKY_STANDIN.horizonLight) }, uSeaUp: { value: v3(SKY_STANDIN.seaUp) },
    uLoop: { value: 0 }, uNoise: { value: noise },
  };
  const baseSteps = (capture ? VAPOUR.steps.capture : VAPOUR.steps[layout]) * (capture ? 1 : VAPOUR.levelSteps[level]);
  const model = new THREE.Matrix4();
  const invModel = new THREE.Matrix4();
  const vapU = {
    uLobe: { value: lobes.map((L) => new THREE.Vector4(L[0], L[1], L[2], L[3])) }, uInvModel: { value: invModel },
    uVLen: { value: VAPOUR.marchLenM }, uVSigma: { value: VAPOUR.sigmaPerM }, uVTile: { value: VAPOUR.tileM },
    uVShrink: { value: VAPOUR.shrink }, uVDeep: { value: new THREE.Vector2(VAPOUR.deepLight, VAPOUR.deepReach) }, uVWisp: { value: new THREE.Vector2(VAPOUR.wispLow, VAPOUR.wispHigh) }, uVGain: { value: new THREE.Vector3(VAPOUR.sunGain, VAPOUR.sunFloor, VAPOUR.skyGain) }, uLobeK: { value: GLASS.smoothK },
  };
  const hover = new THREE.Vector3(cloudH * MOTION.hoverShare, 0.13, 0);
  const ringRect = new THREE.Vector3(0, 0, RINGS.squareM);
  const slotU = {
    uLoopSec: { value: loopSec }, uS: { value: MOTION.S }, uHang: { value: RAIN.hangShownS }, uG: { value: MOTION.g },
    uLeanK: { value: RAIN.leanDegTimesMm }, uCount: { value: slotsInUse }, uHover: { value: hover },
  };
  const mat = (o: THREE.ShaderMaterialParameters) => { const m = new THREE.ShaderMaterial(o); m.toneMapped = false; return m; };
  const PREMUL = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true };
  const quad = new THREE.PlaneGeometry(2, 2);
  const unit = new THREE.PlaneGeometry(1, 1);
  const single = (mesh: THREE.Mesh) => { const s = new THREE.Scene(); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; s.add(mesh); return s; };

  // Sky and sea.
  const rnd = (i: number) => { const x = Math.sin((seed % 9973) * 0.137 + i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const windTo = rad(kind.windFromDeg + 180 - kind.headingDeg);
  const waves: THREE.Vector4[] = [], wavePh: number[] = [];
  for (let i = 0; i < WATER.trains; i++) {
    const lam = WATER.longestM * Math.pow(0.62, i);
    const k = (2 * Math.PI) / lam;
    const spread = rad(WATER.spreadDeg[0] + (WATER.spreadDeg[1] - WATER.spreadDeg[0]) * rnd(i)) * (i % 2 ? -1 : 1) * (i === 0 ? 0.3 : 1);
    const a = windTo + spread;
    const period = (2 * Math.PI) / Math.sqrt(MOTION.g * k + 7.3e-5 * k * k * k) / MOTION.S;
    waves.push(new THREE.Vector4(Math.sin(a) * k, -Math.cos(a) * k, WATER.slopeAmp * Math.pow(lam / WATER.longestM, 0.25), Math.max(1, Math.round(loopSec / period))));
    wavePh.push(rnd(i + 40) * 6.2831853);
  }
  const bgMat = mat({
    vertexShader: FULLSCREEN_VERT, fragmentShader: backgroundFrag(WATER.trains), depthTest: false, depthWrite: false,
    uniforms: { ...envU, uRes: { value: new THREE.Vector2(width, height) }, uCam: { value: new THREE.Vector3(focal, axisX, horizonY) }, uCamPos: { value: cam.position }, uPix: { value: 1 / (focal * pr) }, uRings: { value: rtRings.texture }, uMirror: { value: rtMirror.texture }, uRingRect: { value: ringRect }, uWave: { value: waves }, uWavePh: { value: wavePh } },
  });
  const sBg = single(new THREE.Mesh(quad, bgMat));

  // Glass: one code path, three routes of its own.
  const glassU = {
    ...envU, ...vapU, uBehind: { value: rtBehind.texture }, uBack: { value: rtBack.texture }, uRT: { value: new THREE.Vector2(rtW, rtH) }, uViewProj: { value: viewProj },
    uWall: { value: GLASS.wallShare }, uIor: { value: GLASS.ior }, uGlint: { value: GLASS.sunGlint }, uGlintTight: { value: GLASS.sunGlintTight }, uCore: { value: GLASS.sunCore }, uCoreTight: { value: GLASS.sunCoreTight }, uInner: { value: GLASS.innerMirror }, uMirror: { value: GLASS.mirrorGain }, uNormalStep: { value: GLASS.normalStepM }, uRimGuide: { value: GLASS.rimGuide }, uModel: { value: model }, uReach: { value: route === 'single' ? GLASS.singleReachM : GLASS.reachM }, uSplit: { value: GLASS.rimSplit }, uAbsorb: { value: v3(GLASS.absorbPerM) }, uVSteps: { value: baseSteps },
  };
  const routeId = ({ full: 0, light: 1, single: 2 } as Record<string, number>)[route] ?? 0;
  const glassMat = mat({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(routeId, layout === 'desktop'), uniforms: glassU });
  const glassMirrorMat = mat({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(1, false), side: THREE.BackSide, uniforms: { ...glassU, uVSteps: { value: Math.max(8, Math.round(baseSteps / 2)) } } });
  const backMat = mat({ vertexShader: GLASS_VERT, fragmentShader: BACK_FRAG, side: THREE.BackSide });
  const vapMat = mat({ vertexShader: GLASS_VERT, fragmentShader: VAPOUR_FRAG, uniforms: { ...envU, ...vapU, uVSteps: { value: baseSteps } }, depthTest: false, depthWrite: false, ...PREMUL });
  const cloudMesh = new THREE.Mesh(cloud.geometry, glassMat);
  const sCloud = single(cloudMesh);

  // three.js transmission, measured as a route and not used (METHOD, What has been measured before).
  let physMat: THREE.MeshPhysicalMaterial | null = null;
  let sPhys: THREE.Scene | null = null;
  if (route === 'three-transmission') {
    physMat = new THREE.MeshPhysicalMaterial({ transmission: 1, ior: GLASS.ior, thickness: 0.02, roughness: 0.03, metalness: 0, color: 0xffffff });
    sPhys = new THREE.Scene();
    const bgq = new THREE.Mesh(quad, bgMat); bgq.frustumCulled = false; bgq.renderOrder = -2;
    const vq = new THREE.Mesh(cloud.geometry, vapMat); vq.frustumCulled = false; vq.matrixAutoUpdate = false; vq.renderOrder = -1;
    const gq = new THREE.Mesh(cloud.geometry, physMat); gq.frustumCulled = false; gq.matrixAutoUpdate = false;
    const sun = new THREE.DirectionalLight(new THREE.Color(1, 0.6, 0.35), 4); sun.position.copy(sunDir);
    sPhys.add(bgq, vq, gq, sun, new THREE.HemisphereLight(0x3344aa, 0x101830, 2));
    sPhys.userData = { vq, gq, sun };
  }

  // Rain, rings, crowns: one slot list.
  const inst = (base: THREE.BufferGeometry) => {
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index; g.setAttribute('position', base.attributes.position);
    g.setAttribute('aSlot', new THREE.InstancedBufferAttribute(slots.a, 4)); g.setAttribute('aSlot2', new THREE.InstancedBufferAttribute(slots.b, 4));
    g.instanceCount = slotCount; return g;
  };
  const rainGeo = inst(unit);
  const rainMat = mat({ vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, side: THREE.DoubleSide, depthWrite: false, ...PREMUL, uniforms: { ...envU, ...slotU, uShutter: { value: MOTION.shutterS }, uMinPx: { value: config.camera.minDrawPx }, uFocal: { value: focal / kFrame } } });
  const sRain = single(new THREE.Mesh(rainGeo, rainMat));
  const ringMat = mat({ vertexShader: RING_VERT, fragmentShader: RING_FRAG, side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true,
    uniforms: { ...slotU, uRingRect: { value: ringRect }, uReach: { value: v3(RINGS.reachM) }, uLife: { value: v3(RINGS.lifeS) }, uCrests: { value: v3(RINGS.crests) }, uHeight: { value: v3(RINGS.heightM) }, uRingSpeed: { value: RINGS.speedMS }, uCrestGap: { value: RINGS.crestGapM } } });
  const sRing = single(new THREE.Mesh(rainGeo, ringMat));
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 16, 2, true);
  const crownMat = mat({ vertexShader: CROWN_VERT, fragmentShader: CROWN_FRAG, side: THREE.DoubleSide, depthWrite: false, ...PREMUL,
    uniforms: { ...envU, ...slotU, uCrownLife: { value: CROWN.lifeS }, uCrownLow: { value: new THREE.Vector4(CROWN.lowR[0], CROWN.lowR[1], CROWN.lowH[0], CROWN.lowH[1]) }, uCrownTall: { value: new THREE.Vector4(CROWN.tallR[0], CROWN.tallR[1], CROWN.tallH[0], CROWN.tallH[1]) } } });
  const crownGeo = inst(cyl);
  const sCrown = single(new THREE.Mesh(crownGeo, crownMat));

  // The bow: the sculpture's own, on an upright plane behind the glass (METHOD part 8, MOTION 3.6).
  const hasRing = layout !== 'desktop';
  const bowR = hasRing ? BOW.ring.radiusM : BOW.noRing.radiusShare * W;
  const bowLift = hasRing ? BOW.ring.liftM : BOW.noRing.liftM;
  const bowU = { uBow: { value: new THREE.Vector4(0, 0, bowR, -BOW.planeBehindM) }, uBowArc: { value: new THREE.Vector4(BOW.edgeAngleRad, 1.5, BOW.bandShare, hasRing ? 1 : 0) }, uBowState: { value: new THREE.Vector4(1, BOW.strength, 0, 1) }, uLoop: envU.uLoop };
  const bowMat = mat({ vertexShader: BOW_VERT, fragmentShader: BOW_FRAG, side: THREE.DoubleSide, depthTest: false, depthWrite: false, ...PREMUL, uniforms: bowU });
  const sBow = single(new THREE.Mesh(unit, bowMat));

  const copyMat = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: COPY_FRAG, depthTest: false, depthWrite: false, uniforms: { uTex: { value: rtBehind.texture } } });
  const sCopy = single(new THREE.Mesh(quad, copyMat));
  const postMat = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: POST_FRAG, depthTest: false, depthWrite: false,
    uniforms: { uTex: { value: rtScene.texture }, uExposure: { value: SKY_STANDIN.exposure }, uContrast: { value: GRADE.contrast }, uSat: { value: GRADE.saturation }, uGrainSd: { value: config.look.grain.sd }, uDither: { value: config.look.dither.steps }, uSeedFrame: { value: new THREE.Vector2(seed % 65521, 0) } } });
  const sPost = single(new THREE.Mesh(quad, postMat));

  const momentMin = parseInstant(kind.testTime) / 60000;
  const tmp = new THREE.Matrix4();
  let last = { triangles: 0, calls: 0 };
  const place = opts.place ?? SHOWCASE_PLACE;
  let moon: StageMoon | null = null; // a readout for info() only; the moon is not drawn yet
  let sunAt = { altitudeDeg: 0, azimuthDeg: 0 };
  const black = new THREE.Color(0, 0, 0);

  function state(bars: number, worldMin: number | undefined) {
    const p = (((bars / MOTION.loopBars) % 1) + 1) % 1;
    envU.uLoop.value = p;
    // The sun and the moon stand where the instant and the place put them (DATA.md section 5).
    const ms = (worldMin ?? momentMin) * 60000;
    const sun = sunInStage(ms, place, kind.headingDeg);
    moon = moonInStage(ms, place, kind.headingDeg);
    sunAt = { altitudeDeg: sun.altitudeDeg, azimuthDeg: sun.azimuthDeg };
    sunDir.set(sun.direction[0], sun.direction[1], sun.direction[2]);
    const alt = rad(Math.max(SUN_LOWEST_DEG, sun.altitudeDeg));
    // Glass moves only as a whole: hover and turn, one cycle a loop (MOTION 2.4).
    const hv = hover.x * Math.sin(2 * Math.PI * (p + hover.y));
    const turn = rad(MOTION.turnDeg) * Math.sin(2 * Math.PI * (p + hover.y - 0.25));
    model.makeTranslation(0, cloudCy + hv, 0).multiply(tmp.makeRotationY(turn)).multiply(tmp.makeTranslation(0, -cloudCy, 0));
    invModel.copy(model).invert();
    cloudMesh.matrix.copy(model); cloudMesh.matrixWorldNeedsUpdate = true;
    // The bow: bow.shoot fires at bar 0, beat 0 of the test clip; lit along its fixed circle.
    const beats = bars * MOTION.beatsPerBar;
    const ease = (x: number) => 1 - (1 - x) * (1 - x);
    const lit = bars < 0 ? 0 : ease(Math.min(Math.max(beats, 0), 1));
    const boost = beats >= 1 ? 1 + BOW.landBoost * (1 - ease(Math.min(beats - 1, 1))) : 1;
    const cy = bowLift - (bowR * Math.tan(alt)) / Math.tan(rad(BOW.bowAngleDeg)) + hv;
    const aEnd = hasRing ? Math.min(Math.PI / 2, cy < 0 ? Math.acos(Math.min(1, -cy / bowR)) : Math.PI / 2) : Math.acos(Math.max(-1, Math.min(1, -cy / bowR)));
    bowU.uBow.value.set(0, cy, bowR, -BOW.planeBehindM);
    bowU.uBowArc.value.set(BOW.edgeAngleRad, aEnd, BOW.bandShare, hasRing ? 1 : 0);
    bowU.uBowState.value.set(lit, bars < 0 || alt <= 0 ? 0 : BOW.strength * boost * (1 + BOW.shimmer * Math.sin(2 * Math.PI * p)), beats < 1 && bars >= 0 ? 1 : Math.max(0, 1 - (beats - 1) * 4), sunDir.x < 0 ? 1 : -1);
    postMat.uniforms.uSeedFrame.value.y = Math.round(Math.abs(bars) * MOTION.beatsPerBar * config.motion.liveBeatSeconds * 60) % 65536;
  }

  function render(motionTimeBars: number, worldTimeMinutes?: number) {
    state(motionTimeBars, worldTimeMinutes);
    const r = renderer;
    const keep = { target: r.getRenderTarget(), autoClear: r.autoClear, infoReset: r.info.autoReset };
    r.autoClear = false; r.info.autoReset = false; r.info.reset();
    r.setClearColor(black, 0);
    const pass = (target: THREE.WebGLRenderTarget, scene: THREE.Scene, camera: THREE.Camera, clear: boolean) => { r.setRenderTarget(target); if (clear) r.clear(true, true, false); r.render(scene, camera); };
    // 1. Rings: stamped squares into the top-down slope texture, from the list of drops alive now.
    pass(rtRings, sRing, cam, true);
    // 2. The mirrored draw: the sculpture (light glass), its rain, its crowns and the bow.
    cloudMesh.material = glassMirrorMat;
    pass(rtMirror, sBow, camMirror, true); pass(rtMirror, sCloud, camMirror, false); pass(rtMirror, sCrown, camMirror, false); pass(rtMirror, sRain, camMirror, false);
    if (sPhys) {
      // three.js transmission route: its own pass order; three draws the scene again for the glass.
      sPhys.userData.vq.matrix.copy(model); sPhys.userData.gq.matrix.copy(model); sPhys.userData.vq.matrixWorldNeedsUpdate = sPhys.userData.gq.matrixWorldNeedsUpdate = true;
      sPhys.userData.sun.position.copy(sunDir);
      pass(rtScene, sPhys, cam, true);
    } else {
      // 3. Everything that is not glass, then the inside of the hollow thing.
      pass(rtBehind, sBg, cam, true); pass(rtBehind, sBow, cam, false); pass(rtBehind, sRain, cam, false);
      // The full route reads its own vapour inside the glass pass, so it is left out of the picture behind.
      if (route !== 'light' && route !== 'full') { cloudMesh.material = vapMat; pass(rtBehind, sCloud, cam, false); }
      // 4. The picture so far is copied; the glass reads it at the bent place.
      copyMat.uniforms.uTex.value = rtBehind.texture; pass(rtScene, sCopy, cam, true);
      if (route === 'full') { cloudMesh.material = backMat; pass(rtBack, sCloud, cam, true); }
      if (route !== 'none') { cloudMesh.material = glassMat; pass(rtScene, sCloud, cam, false); } // 'none': the lab's baseline, the scene with the glass left out
    }
    // 5. Weather in front of the glass (depth tested against it).
    pass(rtScene, sCrown, cam, false); pass(rtScene, sRain, cam, false);
    // 6. Tone curve, grade, grain, dither.
    r.setRenderTarget(keep.target);
    const own = r.getPixelRatio(); // the renderer may carry its own pixel ratio; a viewport is given in its units
    r.setViewport(0, 0, Math.round(width * pixelRatio) / own, Math.round(height * pixelRatio) / own); r.render(sPost, cam);
    last = { triangles: r.info.render.triangles, calls: r.info.render.calls };
    r.autoClear = keep.autoClear; r.info.autoReset = keep.infoReset;
  }

  function info(): Record<string, unknown> {
    return {
      triangles: last.triangles, drawCalls: last.calls, glassRoute: route, glassRoutes: GLASS.routes, standIns: STAND_INS, notBuilt: NOT_BUILT,
      layout, level, capture, renderSize: [rtW, rtH], pixelRatioInForce: pr, vapourSteps: baseSteps, slots: slotCount, slotsInUse,
      sun: sunAt, moon: moon && { altitudeDeg: moon.altitudeDeg, azimuthDeg: moon.azimuthDeg, litFraction: moon.litFraction },
      cloudTriangles: cloud.triangles, floatTargets: floatOk, programs: renderer.info.programs ? renderer.info.programs.length : null,
    };
  }
  // Readout for the tests of MOTION 2.1: the slot list as numbers.
  function slotList(): Slot[] { return slots.list; }

  function dispose() {
    [rtBehind, rtScene, rtBack, rtMirror, rtRings].forEach((t) => t.dispose());
    [bgMat, glassMat, glassMirrorMat, backMat, vapMat, rainMat, ringMat, crownMat, bowMat, copyMat, postMat].forEach((m) => m.dispose());
    if (physMat) physMat.dispose();
    [cloud.geometry, rainGeo, crownGeo, quad, unit, cyl].forEach((g) => g.dispose());
    noise.dispose();
  }
  return { render, dispose, info, slotList };
}
