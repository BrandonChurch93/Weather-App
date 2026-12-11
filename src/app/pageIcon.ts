// The page's own icon and the installed app (O28; kit/spec/SCREENS.md, section 11; kit/09-QA-GAUNTLET.md, P17).
//
// `index.html` names the icon from the page's own folder (`./icons/`), never from the host's root: `/favicon.ico` is
// outside the page's folder, and the page must stand in any folder. The icon is a still frame of the build's own
// glass cloud (SCREENS, the pictures' table, row 7), drawn by the build in capture and cut to the four sizes below;
// `public/manifest.webmanifest` gives them with the app's short name, the start address and the display mode, so
// that the page added to a home screen opens full screen under its own icon. Nothing here runs in the page: this
// file is the list the tests hold the page, the manifest and the files to (tests/page-own-folder.test.ts).
//
// A FIRST FORM (Dec 11, 2026): the frame is the cloud in the sky of the opening's sixth beat, not yet the cloud alone
// on the flat deep blue of section 11; the ground colour the manifest names is the opening's blue (`OPENING_BLUE`).

/** The folder of the icons, beside the page. */
export const PAGE_ICON_FOLDER = 'icons';
/** The manifest's file, beside the page. */
export const PAGE_MANIFEST = 'manifest.webmanifest';
/** The four icons of SCREENS section 11: file, side in px, and what a device may do with it. */
export const PAGE_ICONS = [
  { file: 'icon-180.png', side: 180, purpose: 'any' },
  { file: 'icon-192.png', side: 192, purpose: 'any' },
  { file: 'icon-512.png', side: 512, purpose: 'any' },
  { file: 'icon-512-maskable.png', side: 512, purpose: 'maskable' },
] as const;
/** The share of the maskable icon's side the cloud keeps inside, about its centre (section 11: "the centre 80%"). */
export const PAGE_ICON_SAFE_SHARE = 0.8;
