// THE 3D PROGRAM'S FILES MAY BE FETCHED WHEN THE FIRST PAGE STANDS, AND NOT RUN (a check's word, `programAheadAsked`
// below; not a visitor's page without it). The program (src/app/graphics/runtime.ts:
// 1.1 MB, 388 kB packed, in a few files) was asked for once the canvas had answered that this machine draws the 3D
// picture, some 1.2 s or more after the first page stood (the page's rest and the visitor's quiet, src/app/boot.ts),
// and everything the 3D picture is made of waited for it: STATED by the lead's log of a rented Tesla T4, Dec 29, 2026
// (a tablet, the files kept from a visit before): "program asked" at 3230 ms, "program in hand" at 4178 ms.
// MEASURED Dec 29, 2026, a software-drawn browser over a held-back link (150 ms a round trip, the program's files in
// about a second; a first visit, nothing kept): "program asked" to "program read" 1,202 to 1,208 ms asked for late
// (4 loads), 245 to 361 ms fetched ahead (4 loads); "cover fades" to "program in hand" 2.28 to 2.59 s and 1.62 to
// 1.69 s. On a link that brings the files at once (a local copy) the two are the same to the tick.
// Here the page names the files to the browser as soon as its first page is in sight, as files a module will ask for
// (`modulepreload`): the browser fetches them at a low priority and reads them off the page's thread, and runs none.
// When the canvas has answered, the program is asked for as before and finds its files in hand.
// WHAT IS GIVEN UP: a machine that cannot draw the 3D picture was never sent the program; now it is sent it once (the
// site's worker keeps it, public/sw.js) and never runs it. So not on a link that asks to save data, nor a 2g one.
// Nothing of the first page waits for these: they are asked for after it stands. The build writes the files' names in
// the page (vite.config.ts, `programFiles`); the development server writes none, and nothing is fetched ahead there.

/** The name of the page's own note of the program's files (vite.config.ts writes it; a file a word, from the page's folder). */
export const PROGRAM_FILES = 'program-files';

/**
 * A check's word turns it on (`?program=ahead`); WITHOUT THE WORD NOTHING IS FETCHED AHEAD (the lead's order of
 * Dec 29, 2026, 12:12 PM MST). STATED by the lead's runs of that day on a rented Tesla T4, a round with it and a
 * round without (`?program=late` then): the 3D picture in sight after 48,580 and 48,085 ms with it and 48,056 ms
 * without on a first visit, 16,927 and 17,291 against 16,710 and 16,861 ms on a phone's return visit, 16,989 and
 * 18,048 against 17,130 ms on a tablet's: no gain there, for 388 kB sent to a machine that may never run them. The
 * gain MEASURED above is a held-back link's. The word stays so that it can be measured again.
 */
export function programAheadAsked(search: string): boolean {
  return /[?&]program=ahead(?:&|#|$)/.test(search);
}

/** Whether the visitor's link is one to spare: it asks to save data, or it is a 2g one. Unknown (most browsers say nothing): no. */
export function spareLink(connection: { saveData?: boolean; effectiveType?: string } | null | undefined): boolean {
  if (!connection) return false;
  return connection.saveData === true || connection.effectiveType === '2g' || connection.effectiveType === 'slow-2g';
}

/** The files the page names, as whole addresses: none where the page has no such note. */
export function programFiles(doc: Pick<Document, 'querySelector' | 'baseURI'>): string[] {
  const named = doc.querySelector(`meta[name="${PROGRAM_FILES}"]`)?.getAttribute('content') ?? '';
  const files: string[] = [];
  for (const word of named.split(/\s+/)) {
    if (word === '') continue;
    try { files.push(new URL(word, doc.baseURI).href); } catch { /* A word that is no address names nothing. */ }
  }
  return files;
}

/**
 * Names the program's files to the browser, once a page: how many were named (0 on a link to spare, in a browser
 * that knows no such naming, and where the page names none).
 */
export function fetchProgramAhead(doc: Document, connection?: { saveData?: boolean; effectiveType?: string } | null): number {
  if (spareLink(connection)) return 0;
  const files = programFiles(doc);
  let named = 0;
  for (const href of files) {
    const link = doc.createElement('link');
    if (!link.relList?.supports?.('modulepreload')) return named;
    link.rel = 'modulepreload';
    // As the program's own asking fetches them (a module of this site's: no credentials but the site's own), so the two are one fetch.
    link.crossOrigin = '';
    link.setAttribute('fetchpriority', 'low');
    link.href = href;
    doc.head.appendChild(link);
    named += 1;
  }
  return named;
}
