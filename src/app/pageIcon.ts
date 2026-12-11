// The page's own icon (O28; the lead's word, Dec 6, 2026, 1:21 AM MT).
//
// `index.html` declares its icon as a data address (`<link rel="icon" href="data:image/svg+xml,...">`), so that a
// browser asks nothing of the host's root for one (`/favicon.ico` is outside the page's own folder, and the page
// must stand in any folder). Until Dec 11, 2026 that address was the empty one (`data:,`): a visitor's tab showed
// no icon. Since then it is a first form drawn in the page's head: the cloud and the bow of the film's home screen
// icon (`APP_ICON_CLOUD` in src/film/home/draw.ts) on the deep sky going to rose.
//
// It is still a stand-in: the app's icon is a still frame of the build's own glass cloud on the deep sky
// (kit/spec/SCREENS.md, the pictures' table, row 7; kit/spec/MOTION.md, The home screen), and no such render
// exists yet. It ends when that render exists and the page names it from its own folder; this flag and the row
// `page-icon` of parts/PARTS.json go with it (tests/page-own-folder.test.ts holds the flag to the page).

/** True while the page's icon is the one drawn in the page's head, not the build's own render. */
export const STAND_IN_PAGE_ICON = true;
