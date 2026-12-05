// STAND-IN. The first test scene of the scaffold, here only to prove the pipe
// from the address to a drawn frame. It is listed in parts/PARTS.json as
// `test-world`, state `stand-in`, and is replaced by the heavy test scene.
// Everything that moves is a formula of motion time and a seed; nothing is
// stepped and no random number is drawn after the scene is built.

import {
  BoxGeometry, Color, DirectionalLight, HemisphereLight, IcosahedronGeometry, Mesh,
  MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, Scene, TorusGeometry,
  type WebGLRenderer,
} from 'three';
import { createRandom } from '../../core/random';

/** The flag every stand-in carries in code. */
export const STAND_IN = true;
export const PART_NAME = 'test-world';

/** Named settings of this stand-in (no config key names them). */
const SETTINGS = {
  loopBars: 2,
  boxCount: 24,
  ringRadius: 1.6,
  fieldOfViewDeg: 40,
  cameraDistance: 6,
  sky: 0x10213f,
  ground: 0x1b3a5c,
  hero: 0x8fd3ff,
  ring: 0xffc56b,
} as const;

export interface TestWorldOptions {
  renderer: WebGLRenderer;
  config: unknown;
  seed: number;
  width: number;
  height: number;
  pixelRatio: number;
}

export interface TestWorld {
  render(motionTimeBars: number, worldTimeMinutes: number): void;
  dispose(): void;
  info(): object;
}

export function createTestWorld({ renderer, seed, width, height, pixelRatio }: TestWorldOptions): TestWorld {
  const random = createRandom(seed);
  const scene = new Scene();
  scene.background = new Color(SETTINGS.sky);
  const camera = new PerspectiveCamera(SETTINGS.fieldOfViewDeg, width / height, 0.1, 50);
  camera.position.set(0, 1.2, SETTINGS.cameraDistance);
  camera.lookAt(0, 0.4, 0);

  const sky = new HemisphereLight(0xbfd9ff, 0x0b1626, 1.4);
  const sun = new DirectionalLight(0xfff0d8, 2.2);
  scene.add(sky, sun);

  const ground = new Mesh(new PlaneGeometry(40, 40), new MeshLambertMaterial({ color: SETTINGS.ground }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1;
  scene.add(ground);

  const hero = new Mesh(new IcosahedronGeometry(0.9, 1), new MeshLambertMaterial({ color: SETTINGS.hero, flatShading: true }));
  const ring = new Mesh(new TorusGeometry(SETTINGS.ringRadius, 0.05, 12, 96), new MeshLambertMaterial({ color: SETTINGS.ring }));
  scene.add(hero, ring);

  // Each box has its own seed, a hash of the config's seed and its name.
  const boxGeometry = new BoxGeometry(0.16, 0.16, 0.16);
  const boxes = Array.from({ length: SETTINGS.boxCount }, (_, i) => {
    const own = random.object(`${PART_NAME}:box:${i}`);
    const mesh = new Mesh(boxGeometry, new MeshLambertMaterial({ color: new Color().setHSL(own.next(), 0.55, 0.62) }));
    scene.add(mesh);
    return {
      mesh,
      angle: own.range(0, Math.PI * 2),
      radius: own.range(2.0, 3.2),
      height: own.range(-0.4, 1.6),
      phase: own.next(),
      // Whole turns in the loop, so the loop closes.
      turns: 1 + own.int(2),
      bobs: 1 + own.int(3),
    };
  });

  let drawn = 0;
  let last = { motionTimeBars: 0, worldTimeMinutes: 0 };

  return {
    render(motionTimeBars, worldTimeMinutes) {
      // Share of the 2-bar loop, 0 up to 1.
      const loop = motionTimeBars / SETTINGS.loopBars;
      const turn = loop * Math.PI * 2;
      hero.rotation.set(turn, turn * 2, 0);
      hero.position.y = 0.4 + 0.15 * Math.sin(turn);
      ring.rotation.set(Math.PI / 2 + 0.35 * Math.sin(turn), 0, turn);
      ring.position.y = 0.4;
      for (const box of boxes) {
        const a = box.angle + turn * box.turns;
        box.mesh.position.set(
          Math.cos(a) * box.radius,
          box.height + 0.25 * Math.sin((loop * box.bobs + box.phase) * Math.PI * 2),
          Math.sin(a) * box.radius,
        );
        box.mesh.rotation.set(a, a * 2, 0);
      }
      // World time turns the one light round the day: noon overhead.
      const day = (worldTimeMinutes / 1440) * Math.PI * 2;
      sun.position.set(Math.sin(day) * 6, -Math.cos(day) * 6 + 1.5, 3);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      drawn += 1;
      last = { motionTimeBars, worldTimeMinutes };
    },
    dispose() {
      scene.traverse((object) => {
        if (object instanceof Mesh) {
          object.geometry.dispose();
          (object.material as MeshLambertMaterial).dispose();
        }
      });
    },
    info() {
      return {
        part: PART_NAME,
        standIn: STAND_IN,
        standIns: [PART_NAME],
        loopBars: SETTINGS.loopBars,
        objects: boxes.length + 3,
        triangles: renderer.info.render.triangles,
        drawCalls: renderer.info.render.calls,
        framesDrawn: drawn,
        width,
        height,
        pixelRatio,
        last,
      };
    },
  };
}
