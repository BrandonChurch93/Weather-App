// The 16 screens of the camera solver's measuring tool (tools/framing.mjs; kit/spec/MOTION.md section 12), in a file of
// their own so that a test can read the list the tool reads (tests/tools-framing.test.ts): each screen's number in
// references/approved/screens/, its label, its route, the key the config holds its rest under (`now`, or a key of
// `camera.screens`), and `hero`, the pattern of the staged ids whose boxes are the hero's stand-in.
// A pattern that matches no staged object measures nothing of the stand-in's box: the tool names it and ends with exit 3,
// and the test asks each pattern to match at least one staged id on each of the three layouts.
// Tonight's hero is the ribbon alone, and its box is cut at the frame (`cut: true`): the kit's box is "ribbon 0 to 1408 by
// 372 to 580, cut by both side edges" (kit/spec/MOTION.md lines 1358, 1375 and 1392), and the nine hour sculptures over it have
// no box in the kit (the lead's ruling of Dec 8, 2026, 8:05 AM MT: the pattern's, not the staging's).
// The Moon's hero is a ball (`ball: true`): its box is the ball's outline as the staged camera sees it, which in perspective is
// wider than its box at its centre's depth (tools/lib/framing-box.mjs, `ballBox`; the lead's ruling of Dec 8, 2026, 8:46 AM MT).
// The Map's hero is the land (`land: true`): the staged `map.slab` is the rectangle that holds the land's rim, wider than the land
// at its corners, and the kit's box is the picture's land (kit/spec/MOTION.md line 1365). Its box is the one around the land's
// extreme points (tools/lib/framing-land.json, in the slab's own metres, not in the page), each placed by the staged slab and
// seen by the staged camera (tools/lib/framing-box.mjs, `landBox`; the lead's ruling of Dec 8, 2026, 8:46 AM MT).
// Storm's hero is its sculpture's pieces, `storm.sculpture.<part>`, and on iPhone `storm.sculpture.iphone.<part>` where the
// stage gives that make its own ids (the pattern the camera's tests take).
export const SCREENS = [
  { n: 1, label: 'Now', route: '/now', key: 'now', hero: /^now\.sculpture$/ },
  { n: 2, label: 'Tonight', route: '/tonight', key: 'tonight', hero: /^tonight\.ribbon\./, cut: true },
  { n: 3, label: 'This Week', route: '/week', key: 'week', hero: /^week\.pillar\.\d+$/ },
  { n: 4, label: 'Wind', route: '/wind', key: 'wind', hero: /^wind\.ring$/ },
  { n: 5, label: 'Humidity', route: '/humidity', key: 'humidity', hero: /^humidity\.drop$/ },
  { n: 6, label: 'Pressure', route: '/pressure', key: 'pressure', hero: /^pressure\.ring$/ },
  { n: 7, label: 'Sun', route: '/sun', key: 'sun', hero: /^sun\.arch\./ },
  { n: 8, label: 'Moon', route: '/moon', key: 'moon', hero: /^moon\.ball$/, ball: true },
  { n: 9, label: 'Map Rain', route: '/map', key: 'map', hero: /^map\.slab$/, land: true },
  { n: 10, label: 'Map Temperature', route: '/map', key: 'map', hero: /^map\.slab$/, land: true },
  { n: 11, label: 'Map Wind', route: '/map', key: 'map', hero: /^map\.slab$/, land: true },
  { n: 12, label: 'Map Cloud', route: '/map', key: 'map', hero: /^map\.slab$/, land: true },
  { n: 13, label: 'Storm', route: '/storm', key: 'storm', hero: /^storm\.sculpture\.(iphone\.)?\w+$/ },
  { n: 14, label: 'Warning', route: '/warning', key: 'storm', hero: /^storm\.sculpture\.(iphone\.)?\w+$/ },
  { n: 15, label: 'Search', route: '/search', key: 'now', hero: /^now\.sculpture$/ },
  { n: 16, label: 'Places', route: '/places', key: 'places', hero: /^places\.(plate|dome)\./ },
];

/**
 * A screen on a layout where no hero is staged, by rule, each with its reason (`<screen number> <layout>`). Search on iPhone is a
 * plain dark screen with no scene (kit/spec/SCREENS.md, screen 15, the row Behind; tests/camera-framing.test.ts holds the same line).
 */
export const NO_HERO = {
  '15 iphone': 'Search on iPhone has no scene (kit/spec/SCREENS.md, screen 15, the row Behind): no hero is staged',
};

/** A box cut at the frame's four edges, CSS px: what of it a visitor can see. `size`: { width, height }. Null stays null. */
export function cutAtFrame(box, size) {
  if (!box) return null;
  return { x0: Math.max(0, box.x0), x1: Math.min(size.width, box.x1), y0: Math.max(0, box.y0), y1: Math.min(size.height, box.y1) };
}
