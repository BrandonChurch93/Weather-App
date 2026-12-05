// The small family: the row of plates (part `platforms`) and the icon over each (part `small-icons`), as real glass.
// Every shape is made in code (geometry.ts), moves by a formula of the frame's motion time (motion.ts) and is dressed in
// the one glass (src/world/glass/dress.ts): the plates, the sun, the bolt and the drops as `solid`, the clouds as
// `shell`, all at the `light` grade, in the passes mirror, glass-back and glass. Its light is the frame's, through the
// glass. Nothing here keeps anything from one frame to the next but its meshes.
import { Matrix4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions } from '../glass/dress';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { boltMesh, cloudMesh, dropMesh, plateMesh, plateTop, sunMesh, triangleCount, type FamilyMesh, type Scale } from './geometry';
import { cloudSlide, dropAt, dropMiddleY, hoverLift, loopAt, plateMove, raysTurn, upwindSteps } from './motion';
import { BOLT, BUDGET, BUILT_CODES, CLOUD, DROPS, GRADES, ICON, PLACES, PLATE, STAND_IN_REDUCED_MOTION, STAND_IN_SHOWCASE_CODES, SUN, type BuiltCode } from './settings';

const RAD = Math.PI / 180;
const MICRO = 1e6;
/** Dressed meshes kept between frames; past this, those the frame in hand did not draw are let go (sizes change only inside a move between layouts). */
const KEPT_DRESSES = 48;

/** The pieces of one icon, by code: what each is, how many triangles, and how many draws. For the tests and the readout. */
export function iconPieces(code: BuiltCode, spanM: number, scale: Scale): { name: string; body: 'solid' | 'shell'; mesh: FamilyMesh; draws: number }[] {
  const sun = (share: number) => ({ name: 'sun', body: 'solid' as const, mesh: sunMesh(spanM * share, scale), draws: 1 });
  const cloud = (share: number) => ({ name: 'cloud', body: 'shell' as const, mesh: cloudMesh(spanM * share, scale), draws: 1 });
  if (code === 'I01') return [sun(SUN.aloneShare)];
  if (code === 'I03') return [sun(SUN.behindShare), cloud(CLOUD.beforeSunShare)];
  if (code === 'I12') return [cloud(CLOUD.aloneShare), { name: 'drops', body: 'solid', mesh: dropMesh(spanM * DROPS.heightShare, scale), draws: DROPS.lanes.length }];
  return [cloud(CLOUD.aloneShare), { name: 'bolt', body: 'solid', mesh: boltMesh(spanM * BOLT.heightShare), draws: 1 }];
}

/** The code an icon object shows: its own, or the showcase moment's while the stage passes none (a flagged stand-in). */
export function codeOf(object: WorldObject): string {
  const index = typeof object.values.index === 'number' ? object.values.index : 0;
  return typeof object.values.code === 'string' ? object.values.code : STAND_IN_SHOWCASE_CODES[index % STAND_IN_SHOWCASE_CODES.length];
}

/** Where a plate floats in a frame: its middle, its tip and the height of its dish's floor. */
export function plateAt(plate: WorldObject, frame: WorldFrame, count: number): { x: number; y: number; z: number; tipDeg: number; widthM: number; thickM: number; topY: number } {
  const widthM = plate.box[0] * plate.at.scale[0], thickM = plate.box[1] * plate.at.scale[1];
  const index = typeof plate.values.index === 'number' ? plate.values.index : 0;
  const move = plateMove(upwindSteps(index, count, frame.air.windFromDeg, frame.camera.headingDeg), loopAt(frame.motionBars), widthM, STAND_IN_REDUCED_MOTION);
  const y = plate.at.position[1] - PLATE.draughtShare * thickM + move.liftM;
  return { x: plate.at.position[0], y, z: plate.at.position[2], tipDeg: move.tipDeg, widthM, thickM, topY: y + plateTop(thickM).dish };
}

const here = (object: WorldObject): boolean => !object.arrival || object.arrival.opacity * object.arrival.glass > 0;

function wardrobe(context: PartContext) {
  const kept = new Map<string, { dress: GlassDress; triangles: number; drawn: number }>();
  let frameNo = 0;
  return {
    next() {
      frameNo += 1;
      if (kept.size <= KEPT_DRESSES) return;
      for (const [key, one] of kept) if (one.drawn < frameNo - 1) { one.dress.dispose(); kept.delete(key); }
    },
    get(key: string, make: () => FamilyMesh, opts: GlassDressOptions) {
      let one = kept.get(key);
      if (!one) {
        const mesh = make();
        one = { dress: dressGlass(context.renderer, mesh, opts), triangles: triangleCount(mesh), drawn: frameNo };
        kept.set(key, one);
      }
      one.drawn = frameNo;
      return one;
    },
    dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); },
  };
}

const size = (metres: number) => Math.round(metres * MICRO);

export function createPlatesDrawer(context: PartContext): PartDrawer {
  const clothes = wardrobe(context);
  const model = new Matrix4(), turn = new Matrix4();
  let last = { plates: 0, trianglesEach: 0, drawsEach: 0 };
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      if (pass.name === GLASS_PASSES[0]) clothes.next();
      const plates = pass.objects.filter(here);
      for (const plate of plates) {
        const at = plateAt(plate, pass.frame, pass.objects.length);
        const one = clothes.get(`plate|${size(at.widthM)}|${size(at.thickM)}`, () => plateMesh(at.widthM, at.thickM), { body: 'solid', grade: GRADES.plate });
        model.makeTranslation(at.x, at.y, at.z).multiply(turn.makeRotationZ(at.tipDeg * RAD));
        one.dress.draw(pass, model);
        last = { plates: plates.length, trianglesEach: one.triangles, drawsEach: 1 };
      }
    },
    info: () => ({ family: 'platforms', ...last }),
    dispose: () => clothes.dispose(),
  };
}

export function createIconsDrawer(context: PartContext): PartDrawer {
  const clothes = wardrobe(context);
  const model = new Matrix4(), turn = new Matrix4();
  let last: { id: string; code: string; scale: Scale | null; triangles: number; draws: number }[] = [];
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      if (pass.name === GLASS_PASSES[0]) clothes.next();
      const frame = pass.frame, loop = loopAt(frame.motionBars), readout: typeof last = [];
      const plates = frame.objects.filter((object) => object.part === 'platforms');
      for (const icon of pass.objects) {
        if (!here(icon)) continue;
        const code = codeOf(icon);
        if (!(BUILT_CODES as readonly string[]).includes(code)) { readout.push({ id: icon.id, code, scale: null, triangles: 0, draws: 0 }); continue; }
        const index = typeof icon.values.index === 'number' ? icon.values.index : 0;
        const plate = plates.find((object) => object.id === icon.id.replace(/\.icon$/, ''));
        const floats = plate ? plateAt(plate, frame, plates.length) : null;
        // The icon is sized from its plate (agreed with the stager of Now); with no plate under it, from its own box.
        const span = floats ? floats.widthM * ICON.spanShare : icon.box[0] * icon.at.scale[0];
        const [x, y0, z] = icon.at.position;
        const far = Math.hypot(frame.camera.position[0] - x, frame.camera.position[2] - z);
        const scale: Scale = (span * frame.camera.focalPx) / far <= BUDGET.smallPx ? 'small' : 'medium';
        const y = y0 + hoverLift(index, loop, span, scale === 'small', STAND_IN_REDUCED_MOTION);
        const pieces = iconPieces(code as BuiltCode, span, scale);
        const places = PLACES[code as BuiltCode] as Readonly<Record<string, readonly [number, number, number]>>;
        let triangles = 0, draws = 0;
        for (const piece of pieces) {
          const opts: GlassDressOptions = piece.name === 'sun'
            ? { body: 'solid', grade: GRADES.solid, absorbPerM: SUN.amberAcross.map((v) => v / (2 * SUN.ballShare * span * (code === 'I01' ? SUN.aloneShare : SUN.behindShare))) as [number, number, number] }
            : piece.body === 'shell' ? { body: 'shell', grade: GRADES.cloud, wall: ICON.wallShare } : { body: 'solid', grade: GRADES.solid };
          const one = clothes.get(`${piece.name}|${code}|${scale}|${size(span)}`, () => piece.mesh, opts);
          triangles += one.triangles;
          if (piece.name === 'drops') {
            const cloud = pieces[0].mesh as FamilyMesh & { heightM: number };
            const cloudFoot = y + places.cloud[1] * span - cloud.heightM / 2;
            DROPS.lanes.forEach((lane, n) => {
              const state = dropAt(n, loop);
              if (state.size <= 0) return;
              const dx = lane.x * span;
              const top = floats ? floats.topY + dx * Math.tan(floats.tipDeg * RAD) : y0 - span;
              model.makeTranslation(x + dx, dropMiddleY(state, cloudFoot, top, span * DROPS.heightShare), z).multiply(turn.makeScale(state.size, state.size, state.size));
              if (one.dress.draw(pass, model)) draws += 1;
            });
            continue;
          }
          const p = places[piece.name];
          const slide = code === 'I03' && piece.name === 'cloud' && scale === 'medium' ? cloudSlide(loop) : 0;
          model.makeTranslation(x + (p[0] + slide) * span, y + p[1] * span, z + p[2] * span);
          if (piece.name === 'sun') model.multiply(turn.makeRotationZ(raysTurn(loop)));
          if (one.dress.draw(pass, model)) draws += 1;
        }
        readout.push({ id: icon.id, code, scale, triangles, draws });
      }
      if (pass.name === 'glass') last = readout;
    },
    info: () => ({ family: 'small-icons', icons: last }),
    dispose: () => clothes.dispose(),
  };
}

/** Gives the registry the family's drawers. Called once, inside `registerWorldParts` (src/world/pipeline.ts). */
export function registerFamilyParts(register: (name: string, factory: PartFactory) => void): void {
  register('platforms', createPlatesDrawer);
  register('small-icons', createIconsDrawer);
}
