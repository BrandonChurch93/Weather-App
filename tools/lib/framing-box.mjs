// The boxes of the camera solver's measuring tool (tools/framing.mjs; kit/spec/MOTION.md section 12): a staged object as
// the staged camera sees it on the reference frame, CSS px. In a file of their own so that a test can hold them
// (tests/tools-framing.test.ts).
import { readFileSync } from 'node:fs';

const DEG = Math.PI / 180;

/** A point of a staged box's own frame (metres from its middle, after its scale) in the world: the turn (degrees, order XYZ as the stand-in's drawer applies it), then the place. */
function placed(object, [x, y, z]) {
  const [rx, ry, rz] = object.at.rotation.map((turn) => turn * DEG);
  [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
  [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)];
  [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
  return [x + object.at.position[0], y + object.at.position[1], z + object.at.position[2]];
}

/** A point of the world as the staged camera sees it in true perspective, CSS px: level, or looking down by its pitch. */
function seen(camera, size, [x, y, z]) {
  const pitch = camera.pitchDeg * DEG;
  const v = [x - camera.position[0], y - camera.position[1], z - camera.position[2]];
  const depth = -v[1] * Math.sin(pitch) - v[2] * Math.cos(pitch);
  const up = v[1] * Math.cos(pitch) - v[2] * Math.sin(pitch);
  return [camera.axisX + (camera.focalPx * v[0]) / depth, (camera.horizonY ?? size.height / 2) - (camera.focalPx * up) / depth];
}

/** The corners of a staged box in the world: scale, then the turn (degrees, order XYZ as the stand-in's drawer applies it), then the place. */
export function corners(object) {
  const [w, h, d] = object.box.map((side, i) => side * object.at.scale[i]);
  const out = [];
  for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) out.push(placed(object, [sx * w, sy * h, sz * d]));
  return out;
}

/** One staged object's box as the staged camera sees it, CSS px. Under a level camera the box is taken at its own plane (its centre's depth), as section 12 solves a box; under a camera that looks down every corner is seen in true perspective about the frame's middle row. */
export function objectBox(camera, hero, size) {
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const [px, py] of objectCorners(camera, hero, size)) {
    box.x0 = Math.min(box.x0, px); box.x1 = Math.max(box.x1, px); box.y0 = Math.min(box.y0, py); box.y1 = Math.max(box.y1, py);
  }
  return box;
}

/**
 * The eight corners of one staged object's box as the staged camera sees them, CSS px, in the order of `corners` (x, then y,
 * then z, the low side first: the first four are the box's left face, the even ones its far side). `--corners` prints them, so
 * a sheet can draw a staged box's own outline on a picture and not only the box around it.
 */
export function objectCorners(camera, hero, size) {
  const plane = camera.position[2] - hero.at.position[2];
  return corners(hero).map(([x, y, z]) => {
    if (camera.pitchDeg === 0 && camera.horizonY !== null) {
      return [camera.axisX + (camera.focalPx * (x - camera.position[0])) / plane, camera.horizonY - (camera.focalPx * (y - camera.position[1])) / plane];
    }
    return seen(camera, size, [x, y, z]);
  });
}

/**
 * A staged ball's box as the staged camera sees it, CSS px: the box around its outline. The ball is the one its staged box
 * holds (its width across, scaled, is the ball's). A ball in perspective shows wider than its box at its centre's depth: on
 * each axis of the frame its two ends are where a plane through the eye and along the frame's other axis touches the ball, so
 * with the middle `a` to the side (or up), `z` deep and the radius `r`, the two ends lie at
 * (a z - r sqrt(a^2 + z^2 - r^2)) / (z^2 - r^2) and (a z + r sqrt(a^2 + z^2 - r^2)) / (z^2 - r^2) of the focal length from the axis.
 * The camera is taken as `objectCorners` takes it (level, or looking down by its pitch). Null where the eye is inside the ball
 * or the ball reaches behind the eye.
 */
export function ballBox(camera, ball, size) {
  const pitch = camera.pitchDeg * DEG;
  const r = (ball.box[0] * ball.at.scale[0]) / 2;
  const v = [ball.at.position[0] - camera.position[0], ball.at.position[1] - camera.position[1], ball.at.position[2] - camera.position[2]];
  const z = -v[1] * Math.sin(pitch) - v[2] * Math.cos(pitch);
  const up = v[1] * Math.cos(pitch) - v[2] * Math.sin(pitch);
  if (z <= r) return null;
  const ends = (a) => { const root = r * Math.sqrt(a * a + z * z - r * r), under = z * z - r * r; return [(a * z - root) / under, (a * z + root) / under]; };
  const [left, right] = ends(v[0]);
  const [low, high] = ends(up);
  const row = camera.horizonY ?? size.height / 2;
  return { x0: camera.axisX + camera.focalPx * left, x1: camera.axisX + camera.focalPx * right, y0: row - camera.focalPx * high, y1: row - camera.focalPx * low };
}

let land = null;
/**
 * The land's extreme points on the Map, in the slab's own metres (tools/lib/framing-land.json: from the middle of the staged box
 * `map.slab`, in its own turned frame, east along its width, up, toward the camera across its depth). Not in the page: the json
 * lives beside the tool, and tests/tools-framing-land.test.ts recomputes it from the land's data.
 */
export function landPoints() {
  land ??= JSON.parse(readFileSync(new URL('./framing-land.json', import.meta.url), 'utf8')).points.map((point) => point.at);
  return land;
}

/** The land's extreme points on the Map as the staged camera sees them, CSS px, in the json's order (`--corners` prints them). */
export function landSeen(camera, slab, size) {
  return landPoints().map((point) => seen(camera, size, placed(slab, point)));
}

/**
 * The land's box on the Map as the staged camera sees it, CSS px: the box around the land's extreme points, each placed by the
 * staged slab (its place and its turn) and seen in true perspective. The staged slab is the rectangle that holds the land's
 * rim and is wider than the land at its corners; the kit's box is the land's (kit/spec/MOTION.md line 1365).
 */
export function landBox(camera, slab, size) {
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const [px, py] of landSeen(camera, slab, size)) {
    box.x0 = Math.min(box.x0, px); box.x1 = Math.max(box.x1, px); box.y0 = Math.min(box.y0, py); box.y1 = Math.max(box.y1, py);
  }
  return box;
}

/**
 * The box of one object the screen's pattern takes as its hero (`screen`: an entry of tools/lib/framing-screens.mjs): a ball's
 * by its outline where the screen says its hero is a ball (`ball: true`), the land's where it says its hero is the land the
 * staged slab holds (`land: true`), any other the box around its eight corners.
 */
export function heroBox(camera, hero, size, screen) {
  if (screen?.land) return landBox(camera, hero, size);
  return (screen?.ball ? ballBox(camera, hero, size) : null) ?? objectBox(camera, hero, size);
}
