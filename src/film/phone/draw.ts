// The phone's solid drawn (Q2, round R4): one small scene of the film's own, a body with a band, front glass and
// buttons, seen by the shot's lens from the shot's distance. It is drawn whole from the frame's numbers each time
// and keeps nothing of a frame; the renderer and the meshes are made once and reused.

import { AmbientLight, BoxGeometry, DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, Shape, WebGLRenderer } from 'three';
import { FILM_PAGE } from '../settings';
import { PHONE_SOLID, phoneSolid, plateLights, type FilmRect, type PlateMeans } from './solid';

interface Made {
  renderer: WebGLRenderer;
  around: AmbientLight;
  lamps: DirectionalLight[];
  scene: Scene;
  camera: PerspectiveCamera;
  body: Group;
  size: string;
}

let made: Made | null = null;

function roundedRect(width: number, height: number, corner: number): Shape {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(corner, w, h);
  const shape = new Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(w, h - r);
  shape.absarc(w - r, h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-w + r, h);
  shape.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-w, -h + r);
  shape.absarc(-w + r, -h + r, r, Math.PI, 1.5 * Math.PI, false);
  return shape;
}

/** The body for a solid of this size: the front glass on z = 0, the rest behind it. */
function build(widthM: number, heightM: number, thicknessM: number, cornerM: number): Group {
  const { edgeM, band, glass, buttons, button } = PHONE_SOLID;
  const group = new Group();
  const shape = roundedRect(widthM - 2 * edgeM, heightM - 2 * edgeM, cornerM - edgeM);
  const solid = new ExtrudeGeometry(shape, { depth: thicknessM - 2 * edgeM, bevelEnabled: true, bevelThickness: edgeM, bevelSize: edgeM, bevelSegments: 6, curveSegments: 24 });
  solid.translate(0, 0, -(thicknessM - edgeM));
  const bandMaterial = new MeshStandardMaterial({ color: band.colour, metalness: band.metalness, roughness: band.roughness });
  const glassMaterial = new MeshStandardMaterial({ color: glass.colour, metalness: glass.metalness, roughness: glass.roughness });
  // An extruded shape has two groups: its two faces, then its sides with the rounding.
  group.add(new Mesh(solid, [glassMaterial, bandMaterial]));
  for (const one of buttons) {
    const mesh = new Mesh(new BoxGeometry(2 * button.outM, one.lengthM, button.deepM), bandMaterial);
    mesh.position.set(one.side * (widthM / 2), one.upM, -thicknessM / 2);
    group.add(mesh);
  }
  return group;
}

function make(): Made {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.setSize(FILM_PAGE.width, FILM_PAGE.height, false);
  const canvas = renderer.domElement;
  canvas.dataset.film = 'phone-solid';
  canvas.style.cssText = `position:absolute;left:0;top:0;width:${FILM_PAGE.width}px;height:${FILM_PAGE.height}px;pointer-events:none;`;
  const scene = new Scene();
  const { fill, key, edge } = PHONE_SOLID.lights;
  const around = new AmbientLight(fill.colour, fill.strength);
  scene.add(around);
  const lamps = [key, edge, edge].map((light) => {
    const lamp = new DirectionalLight(light.colour, light.strength);
    lamp.position.set(light.from.x, light.from.y, light.from.z);
    scene.add(lamp);
    return lamp;
  });
  lamps[2].intensity = 0;
  const camera = new PerspectiveCamera(30, FILM_PAGE.width / FILM_PAGE.height, 0.02, 20);
  return { renderer, scene, camera, body: new Group(), size: '', around, lamps };
}

/**
 * Draws the phone's solid for the pane `pane` seen through `lensMm` and puts its picture in `parent`.
 * `plate`: the street plate's means of this frame round the phone; the body is lit by them. Null: the named lights.
 */
export function drawPhoneSolid(parent: HTMLElement, pane: FilmRect, lensMm: number, plate: PlateMeans | null = null): HTMLCanvasElement {
  const solid = phoneSolid(pane, lensMm);
  made ??= make();
  const size = `${solid.widthM.toFixed(6)}x${solid.heightM.toFixed(6)}`;
  if (made.size !== size) {
    made.scene.remove(made.body);
    made.body = build(solid.widthM, solid.heightM, solid.thicknessM, solid.cornerM);
    made.scene.add(made.body);
    made.size = size;
  }
  made.body.position.set(solid.centreM.x, solid.centreM.y, 0);
  made.camera.fov = solid.fovDeg;
  made.camera.near = Math.max(0.005, solid.distanceM / 20);
  made.camera.far = solid.distanceM * 4 + 1;
  made.camera.position.set(0, 0, solid.distanceM);
  made.camera.lookAt(0, 0, 0);
  made.camera.updateProjectionMatrix();
  const { fill, key, edge } = PHONE_SOLID.lights;
  if (plate) {
    const lit = plateLights(plate);
    made.around.color.setRGB(lit.around.r, lit.around.g, lit.around.b);
    made.around.intensity = lit.around.strength;
    [lit.left, lit.right, lit.above].forEach((one, i) => {
      made!.lamps[i].color.setRGB(one.r, one.g, one.b);
      made!.lamps[i].intensity = one.strength;
      made!.lamps[i].position.set(one.from!.x, one.from!.y, one.from!.z);
    });
  } else {
    made.around.color.setHex(fill.colour);
    made.around.intensity = fill.strength;
    [key, edge].forEach((one, i) => {
      made!.lamps[i].color.setHex(one.colour);
      made!.lamps[i].intensity = one.strength;
      made!.lamps[i].position.set(one.from.x, one.from.y, one.from.z);
    });
    made.lamps[2].intensity = 0;
  }
  made.renderer.render(made.scene, made.camera);
  parent.appendChild(made.renderer.domElement);
  return made.renderer.domElement;
}
