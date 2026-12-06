// The page's own icon (O28; the lead's word, Dec 6, 2026, 1:21 AM MT).
//
// `index.html` declares an empty icon (`<link rel="icon" href="data:,">`), so that a browser asks nothing of the
// host's root for one (`/favicon.ico` is outside the page's own folder, and the page must stand in any folder).
// That empty icon is a stand-in: the app's icon is a still frame of the build's own glass cloud on the deep sky
// (kit/spec/SCREENS.md, the pictures' table, row 7; kit/spec/MOTION.md, The home screen), and no such render
// exists yet. It ends when that render exists and the page names it from its own folder; this flag and the row
// `page-icon` of parts/PARTS.json go with it (tests/page-own-folder.test.ts holds the flag to the page).

/** True while the page's icon is the empty one. */
export const STAND_IN_PAGE_ICON = true;
