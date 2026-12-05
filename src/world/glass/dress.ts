// One call that dresses any closed mesh in the one glass path (kit/03-METHOD.md: glass is ONE code path with two
// bodies, solid and shell, and the cheaper light glass for medium objects). A dressed mesh is drawn by the same shader
// as the large cloud and reads the same picture behind, the same back target, the same panorama, the same light() and
// the same bright lines (lead's ruling D63), so what is improved in the glass reaches every dressed mesh unchanged.
//
// What a dressed mesh does not have yet: a vapour of its own inside a shell (it is clear glass); a lit rim amount; a
// pulse along the body; a mirror image at the full grade. A flat face is drawn as flat, and a body smaller than the
// floor bends by its true radius, only where the dress names `slabM` or `floorM` (the small bodies' glass, D80).
import * as THREE from 'three';
import { GLASS } from './settings';
import { BACK_FRAG, GLASS_VERT, glassFrag, type GlassOwn } from './shaders';

export type GlassBody = 'solid' | 'shell';
/** full: two surfaces and the picture behind. light: the sky, the sea and the body's own light, no picture. single: one surface, one copy of the picture. */
export type GlassGrade = 'full' | 'light' | 'single';
/** The passes a dressed mesh is drawn in. 'mirror' is its image in the sea, always at the light grade. */
export type GlassPass = 'glass-back' | 'glass' | 'mirror';
export const GLASS_PASSES: readonly GlassPass[] = ['mirror', 'glass-back', 'glass'];

export interface GlassMesh {
  /** Object space, metres. Closed, outward normals, counter-clockwise faces. */
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint16Array | Uint32Array;
  /** Per vertex, metres: the radius of the ball that fits the body at that vertex (a ball: its radius; a lobe: the lobe's radius). One number stands for every vertex. */
  radius: Float32Array | number;
}

export interface GlassDressOptions {
  body: GlassBody;
  grade: GlassGrade;
  /** A shell's wall as a share of the radius; GLASS.wallShare where none is given. Never more than GLASS.wallM. */
  wall?: number;
  /** The glass's own colour as what it takes of red, green and blue per metre of path; GLASS.absorbPerM where none is given. */
  absorbPerM?: readonly [number, number, number];
  // The small bodies' glass (lead's ruling D80). Where none of these four is given the mesh is dressed as before.
  /** The least radius, metres, a face is bent by; GLASS.floorM where none is given. A body smaller than the floor names its own, so it bends by its true radius. */
  floorM?: number;
  /** A solid only: the body's thickness between its two flat faces, metres. Where the ball that fits a face is thicker than this the face is a slab's: in, across, out by the parallel face, the entering direction kept. A flat face is given a very large radius. */
  slabM?: number;
  /** A solid only: how far behind a slab's far face the picture is read, metres; GLASS.slabReachM where none is given. */
  slabReachM?: number;
  /** A solid only: how far behind a small solid's round far face the leaving ray is landed, metres; GLASS.smallReachM where none is given. */
  reachM?: number;
}

export interface GlassDress {
  /**
   * Draws the mesh in the pass that is bound, by the pass's own camera. `model` is the mesh's place in the world
   * (column-major, 16 numbers). Returns false, and draws nothing, when no pipeline is drawing a frame on this renderer
   * or the pass is not one of GLASS_PASSES.
   */
  draw(pass: { name: string; camera: THREE.Camera }, model: ArrayLike<number> | THREE.Matrix4): boolean;
  dispose(): void;
}

type Uniforms = Record<string, THREE.IUniform>;
const live = new WeakMap<THREE.WebGLRenderer, Uniforms>();

/** The pipeline's side: the glass's uniforms of the frame being drawn on this renderer. */
export function publishGlass(renderer: THREE.WebGLRenderer, uniforms: Uniforms | null): void {
  if (uniforms) live.set(renderer, uniforms); else live.delete(renderer);
}

const GRADE = { full: 0, light: 1, single: 2 } as const;

export function dressGlass(renderer: THREE.WebGLRenderer, mesh: GlassMesh, opts: GlassDressOptions): GlassDress {
  const count = mesh.positions.length / 3;
  const radius = typeof mesh.radius === 'number' ? new Float32Array(count).fill(mesh.radius) : mesh.radius;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(mesh.positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(mesh.normals, 3));
  geometry.setAttribute('aRadius', new THREE.BufferAttribute(radius, 1));
  geometry.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
  const own: Uniforms = {
    uWall: { value: opts.wall ?? GLASS.wallShare },
    uAbsorb: { value: new THREE.Vector3(...(opts.absorbPerM ?? GLASS.absorbPerM)) },
  };
  // The small bodies' branch is taken only where a solid names one of its settings; a shell may name its floor alone.
  const small = opts.body === 'solid' && (opts.floorM !== undefined || opts.slabM !== undefined || opts.slabReachM !== undefined || opts.reachM !== undefined);
  const glassOwn: GlassOwn = { ...(opts.floorM !== undefined ? { floorM: opts.floorM } : {}), ...(small ? { small: true } : {}) };
  if (small) {
    own.uSlabM = { value: opts.slabM ?? 0 };
    own.uSlabReach = { value: opts.slabReachM ?? GLASS.slabReachM };
    own.uOwnReach = { value: opts.reachM ?? GLASS.smallReachM };
  }
  const made = new WeakMap<Uniforms, Record<GlassPass, THREE.ShaderMaterial>>();
  const all: THREE.ShaderMaterial[] = [];
  const mk = (o: THREE.ShaderMaterialParameters) => { const m = new THREE.ShaderMaterial(o); m.toneMapped = false; all.push(m); return m; };
  const materials = (u: Uniforms) => {
    let m = made.get(u);
    if (!m) {
      const uniforms = { ...u, ...own };
      m = {
        'glass-back': mk({ vertexShader: GLASS_VERT, fragmentShader: BACK_FRAG, side: THREE.BackSide }),
        glass: mk({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(GRADE[opts.grade], false, opts.body, false, glassOwn), uniforms }),
        mirror: mk({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(GRADE.light, false, opts.body, false, glassOwn), side: THREE.BackSide, uniforms }),
      };
      made.set(u, m);
    }
    return m;
  };
  const object = new THREE.Mesh(geometry);
  object.frustumCulled = false; object.matrixAutoUpdate = false; object.matrixWorldAutoUpdate = false;
  const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = false; scene.add(object);

  function draw(pass: { name: string; camera: THREE.Camera }, model: ArrayLike<number> | THREE.Matrix4): boolean {
    const u = live.get(renderer);
    if (!u || !GLASS_PASSES.includes(pass.name as GlassPass)) return false;
    object.material = materials(u)[pass.name as GlassPass];
    if (model instanceof THREE.Matrix4) object.matrix.copy(model); else object.matrix.fromArray(model);
    object.matrixWorld.copy(object.matrix);
    renderer.render(scene, pass.camera);
    return true;
  }

  function dispose(): void { geometry.dispose(); for (const m of all) m.dispose(); all.length = 0; }
  return { draw, dispose };
}
