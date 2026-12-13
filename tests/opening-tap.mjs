// A tap or a key in the opening ends it at once (kit/spec/MOTION.md, the row "Opening, first launch": "Any tap or
// key ends the opening at once"; the lead's fault of Dec 8, 2026, 1:42 AM MT). Not part of `npm run test` (a
// browser). A visitor's page of Now on fixed data, the page's own clock and the display's own ticks, nothing held
// and nothing stepped; each launch is a fresh device, so its opening is the first launch's (2 bars).
// On Desktop (a mouse) and on iPhone (a finger), three launches each:
//   scene    a tap on the scene, in the opening
//   tab      a tap on the middle of `tab:map`, in the opening (the pill arrives last: its place is tapped before it stands)
//   key      a key, in the opening
// "In the opening": the cover has gone, the page is shown, a frame has been drawn and the page reads its opening
// with beats still to play. ASSERTED for each: the act was made in the opening; the page reads no opening by the
// first frame drawn after the act (and the read made in the act's own turn is printed); no error and no call outside.
// BEFORE THE PAGE IS SHOWN (the cover standing, or the root not seen), ruled by the lead Dec 8, 2026, 2:41 AM MT: a
// tap or a key is dropped whole; the opening plays from beat 0 when the page is shown; nothing is kept and played
// later, and nothing ends the opening unseen. RESTATED Dec 12, 2026 (the lead's D831, fault row 513), in three parts:
//   (a) a word of the page that is read over the cover takes a finger (the lead's D656 and D825; src/app/main.tsx,
//       `unseen`: "what is read takes a finger and the focus"). A touch on a tab word under the cover is TAKEN: the
//       route is the tab's when the page is shown. The press itself still ends nothing: the opening plays from its
//       start on the tab's screen.
//   (b) every other touch before the page is shown is still dropped whole, and so is every key: the Dec 8 rulings stand.
//   (c) a card too slow to play the opening ends it itself before the page is shown (src/app/hold.ts,
//       `createSlowOpening`; the page says so: `window.drawn.openingCut()`). There the opening's start COULD NOT BE
//       MEASURED: that is told in a line of its own and not failed. Where the page did not end its own opening, an
//       opening that does not play from its start when the page is shown is red as before; so is one a dropped tap
//       or key ended (the card's rule only fires on an opening that still runs).
// Four launches more on each size:
//   before       a tap on `tab:map`, made once the tab's word takes the point (it is read over the cover) and before
//                the page is shown. ASSERTED: the word took the point before the page was shown; the tap was made
//                before the page was shown, on the word; when the page is shown its route is `MAP_ROUTE`, and its
//                opening reads under `BEGIN_BEATS` (the first read comes a frame or more after the first shown one) or
//                could not be measured, by (c); two frames on, the route is the same and a measured opening still plays.
//   coverbefore  a tap on the cover where no word of the page stands, at about `KEY_AT_MS` of the page. ASSERTED: the
//                tap was made before the page was shown, on the cover; when the page is shown its route is the one it
//                was opened on and its opening reads under `BEGIN_BEATS`, or could not be measured, by (c); two
//                frames on, the route is the same and a measured opening still plays.
//   keybefore    one key (Escape) at about `KEY_AT_MS` of the page.
//   keysbefore   Tab, Tab, Enter at about `KEY_AT_MS` of the page.
//                ASSERTED for both (the lead's ruling of Dec 8, 2026, 5:18 AM MT: a key under the cover is dropped whole,
//                as the tap is): the keys were pressed before the page was shown; the page reads its opening in the
//                keys' own turn; when the page is shown it reads its opening under `BEGIN_BEATS` (or could not be
//                measured, by (c)) on the route it was opened on, and no control holds the focus; two frames on, the
//                route is the same and a measured opening still plays.
// IN THE OPENING on a card that ended its own opening before the page was shown (scene, tab, key): there is no opening
// left for the act to end. That is told, by (c), and the launch is not waited out; shown with no opening on a card
// that did NOT end it is red.
// AND THE FIRST TAB of a shown page (SCREENS.md section 9: "Back pill, tab pill, search field, then the content"), one
// launch on each size: Now has no Back pill, so the first Tab pressed after the page is shown reaches the tab pill,
// whose one stop is its lit word (`FIRST_STOP`). ASSERTED.
// AND AFTER THE COVER HAS ENDED a key and a pointer reach the page as before (the lead's term of Dec 8, 2026, 8:16 AM
// MT), in the same launch: a listener of the page's own, on the document, hears that Tab's keydown and the
// pointerdown of a tap on `tab:map`, and the tap moves the route to `MAP_ROUTE`. ASSERTED, one line.
// AND UNDER THE COVER THE BROWSER KEEPS ITS KEYS (the lead's term of Dec 8, 2026, 8:16 and 8:29 AM MT: reload, back,
// the address bar and the tab strip still work), in the two launches of keys before the page is shown: a listener
// the test puts first on the window reads each key after every listener of the page's. ASSERTED: each key pressed
// was heard there and none had its default prevented (Escape; Tab, Tab, Enter).
// `OPENING_TAP_ACTS` (a list with commas) runs some of the launches alone.
import { readJson } from '../tools/lib/facts.mjs';
import { withApp } from '../tools/lib/browser.mjs';

const config = readJson('config/showcase.json');
const SIZES = (process.env.OPENING_TAP_SIZES ?? 'desktop,iphone').split(',');
const WAIT_MS = 300000;
const ADDRESS = '/index.html?data=showcase#/now';
const ROUTE = '#/now';
/** The most beats of the opening read at the first read of a shown page, for an opening that began when it was shown. */
const BEGIN_BEATS = 0.5;
/** About when the keys under the cover are pressed, in ms of the page. */
const KEY_AT_MS = 1000;
/** The control the first Tab reaches on Now: the tab pill's one stop, its lit word. */
const FIRST_STOP = 'tab:now';
/** The route a tap on `tab:map` moves to. */
const MAP_ROUTE = '#/map';
const ACTS = ['scene', 'tab', 'key', 'before', 'coverbefore', 'keybefore', 'keysbefore', 'firsttab'].filter((act) => !process.env.OPENING_TAP_ACTS || process.env.OPENING_TAP_ACTS.split(',').includes(act));
const failures = [];
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};
/** What could not be measured on this card: said, counted, never failed. */
const told = [];
const tell = (text) => {
  told.push(text);
  console.log(`told ${text}`);
};
/** The places a tap on the cover is tried, in shares of the page: the first where the cover itself is under the point. */
const COVER_POINTS = [[0.5, 0.5], [0.5, 0.72], [0.25, 0.5], [0.75, 0.5], [0.5, 0.3], [0.85, 0.85]];

/** What the page says of its cover, its root, its frames and its opening; and the element at a point, when one is given. */
const readPage = (ask) => {
  const point = ask && ask.point ? ask.point : null, coverPoints = ask && ask.coverPoints ? ask.coverPoints : [];
  const cover = document.getElementById('pre');
  const root = document.getElementById('root');
  let info = null;
  try { info = window.drawn && window.drawn.info ? window.drawn.info() : null; } catch { info = null; }
  const tab = document.querySelector('[data-control="tab:map"]');
  const box = tab ? tab.getBoundingClientRect() : null;
  const under = point ? document.elementFromPoint(point.x, point.y) : null;
  let held = null;
  try { held = window.drawn && window.drawn.openingHold ? window.drawn.openingHold().held : null; } catch { held = null; }
  // Whether this card ended its own opening (src/app/hold.ts, `createSlowOpening`); null where the page does not say.
  let cut = null;
  try { cut = window.drawn && window.drawn.openingCut ? window.drawn.openingCut() === true : null; } catch { cut = null; }
  // Whether the tab's word takes its own middle now (a word not read, or a root that takes nothing, leaves it to the cover).
  const atTab = box ? document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) : null;
  // The first of the places given where the cover itself is under the point.
  let onCover = null;
  for (const [x, y] of coverPoints) {
    const one = document.elementFromPoint(x * window.innerWidth, y * window.innerHeight);
    if (cover !== null && one !== null && cover.contains(one)) { onCover = { x: x * window.innerWidth, y: y * window.innerHeight }; break; }
  }
  const focus = document.activeElement;
  return {
    held,
    cut,
    underCover: under !== null && cover !== null && cover.contains(under),
    tabTakes: atTab !== null && atTab.closest('[data-control="tab:map"]') !== null,
    onCover,
    focus: focus && focus !== document.body ? `${focus.tagName}${focus.closest('[data-control]') ? ` in ${focus.closest('[data-control]').getAttribute('data-control')}` : ''}` : null,
    stop: focus && focus.closest('[data-control]') ? focus.closest('[data-control]').getAttribute('data-control') : null,
    at: performance.now(),
    cover: cover !== null,
    rootShown: root ? root.style.visibility !== 'hidden' : null,
    frames: info ? info.framesDrawn : null,
    opening: info && info.opening ? { beats: info.opening.beats, lengthBeats: info.opening.lengthBeats, state: info.opening.state } : null,
    bars: info ? info.motionTime : null,
    route: window.location.hash,
    tab: box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : null,
    under: under ? `${under.tagName}${under.id ? `#${under.id}` : ''}${under.closest('[data-control]') ? ` in ${under.closest('[data-control]').getAttribute('data-control')}` : ''}` : null,
  };
};
const openingWords = (opening) => (opening === null ? 'no opening' : `the opening at beat ${opening.beats.toFixed(2)} of ${opening.lengthBeats}`);

await withApp(async ({ browser, origin }) => {
  for (const size of SIZES) {
    const preset = config.sizes[size];
    const finger = size === 'iphone';
    for (const act of ACTS) {
      const where = `${size}, ${{ scene: 'a tap on the scene', tab: 'a tap on tab:map', key: 'a key', before: 'a tap on tab:map, its word read over the cover, before the page is shown', coverbefore: 'a tap on the cover before the page is shown', keybefore: 'a key (Escape) before the page is shown', keysbefore: 'Tab, Tab, Enter before the page is shown', firsttab: 'the first Tab of a shown page' }[act]}`;
      // A fresh device each launch: nothing kept, so the opening is the first launch's.
      const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1, hasTouch: finger });
      const page = await context.newPage();
      const problems = [];
      page.on('console', (message) => { if (message.type() === 'error') problems.push(`console: ${message.text()}`); });
      page.on('pageerror', (error) => problems.push(`page: ${error}`));
      page.on('request', (request) => {
        const target = request.url();
        if (!target.startsWith(origin) && !target.startsWith('data:') && !target.startsWith('blob:')) problems.push(`outside call: ${target}`);
      });
      const tapAt = (point) => (finger ? page.touchscreen.tap(point.x, point.y) : page.mouse.click(point.x, point.y));
      // The first of the window's listeners, before any of the program's: what is left of each key once every listener has heard it or not.
      if (act === 'keybefore' || act === 'keysbefore') await page.addInitScript(() => { window.keysLeft = []; window.addEventListener('keydown', (event) => { setTimeout(() => window.keysLeft.push(`${event.key} ${event.defaultPrevented ? 'PREVENTED' : 'left to the browser'}`), 0); }, true); });
      const wallFrom = Date.now();
      await page.goto(`${origin}${ADDRESS}`, { waitUntil: 'commit' });
      /** Reads until `found` says yes or the wait is over; the last read. */
      const until = async (found) => {
        for (;;) {
          let read = null;
          try { read = await page.evaluate(readPage, { coverPoints: COVER_POINTS }); } catch { read = null; }
          if (read !== null && found(read)) return read;
          if (Date.now() - wallFrom > WAIT_MS) return read;
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
      };
      const shown = (read) => !read.cover && read.rootShown === true && (read.frames ?? 0) > 0;
      /**
       * The opening's half of an act made before the page was shown, by (c): `first` is the first read of the shown
       * page, `later` the read two frames on. Told where this card ended its own opening; red where the page did not
       * end it and it does not play from its start, or does not still play two frames on.
       */
      const openingHalf = (first, later, route, more) => {
        const ended = first !== null && shown(first) && first.opening === null && first.cut === true;
        const at = first ? `${first.at.toFixed(0)} ms of the page, ${openingWords(first.opening)}, limit ${BEGIN_BEATS}, route ${first.route}${more ? `, ${more(first)}` : ''}` : 'no read';
        if (ended) {
          tell(`${where}: the opening's start could not be measured: this card ended its own opening before the page was shown (the page says so; ${at})`);
          check(first.route === route && (!more || first.stop === null), `${where}: when the page is shown its route is ${route}${more ? ', no control holding the focus' : ''} (${at})`);
          check(later !== null && later.route === route, `${where}: two frames on the route is the same (${later ? `${openingWords(later.opening)}, route ${later.route}` : 'no read'})`);
          return;
        }
        check(first !== null && shown(first) && first.opening !== null && first.opening.beats < BEGIN_BEATS && first.route === route && (!more || first.stop === null), `${where}: when the page is shown its opening plays from its start, on the route ${route}${more ? ', no control holding the focus' : ''} (${at}; the page ${first && first.cut === true ? 'ended' : 'did not end'} its own opening)`);
        check(later !== null && later.opening !== null && later.route === route, `${where}: two frames on the opening still plays and the route is the same (${later ? `${openingWords(later.opening)}, route ${later.route}` : 'no read'})`);
      };
      if (act === 'before' || act === 'coverbefore') {
        // The tab's word is read over the cover and takes its own middle; the cover is under the other point. The tap
        // is made while the page is not yet shown.
        const onWord = act === 'before';
        const early = await until((read) => shown(read) || (onWord ? read.tab !== null && read.tabTakes : read.onCover !== null && read.at >= KEY_AT_MS));
        const found = early !== null && !shown(early) && (onWord ? early.tab !== null && early.tabTakes : early.onCover !== null);
        check(found, onWord
          ? `${where}: the tab's word took its own middle before the page was shown (${early ? `${early.at.toFixed(0)} ms of the page, the page ${shown(early) ? 'shown' : 'not shown'}, the word ${early.tabTakes ? 'takes' : 'does not take'} the point` : 'no read'})`
          : `${where}: a place of the cover with no word of the page was found before the page was shown (${early ? `${early.at.toFixed(0)} ms of the page, the page ${shown(early) ? 'shown' : 'not shown'}, ${early.onCover ? `at ${early.onCover.x.toFixed(0)}, ${early.onCover.y.toFixed(0)}` : 'none'}` : 'no read'})`);
        if (found) {
          const point = onWord ? early.tab : early.onCover;
          const at = await page.evaluate(readPage, { point });
          await tapAt(point);
          const first = await until(shown);
          const later = await until((read) => shown(read) && read.frames >= (first?.frames ?? 0) + 2);
          check(!shown(at) && typeof at.under === 'string' && (onWord ? at.under.endsWith('in tab:map') : at.underCover), `${where}: the tap was made before the page was shown, on ${onWord ? "the tab's word" : 'the cover'} (${at.at.toFixed(0)} ms of the page: the cover ${at.cover ? 'stood' : 'was gone'}, the root was ${at.rootShown ? 'seen' : 'not seen'}, ${at.frames ?? 0} frames drawn, under the point ${at.under})`);
          // (a) the word's touch is taken: the route is the tab's. (b) the cover's is dropped whole: the route it was opened on.
          openingHalf(first, later, onWord ? MAP_ROUTE : ROUTE, null);
        }
        check(problems.length === 0, `${where}: no error and no call outside (${problems[0] ?? 'none'})`);
        await context.close();
        continue;
      }
      if (act === 'keybefore' || act === 'keysbefore') {
        // The keys are pressed once the interface holds the tab's place and the page is about `KEY_AT_MS` old, the page not yet shown.
        const early = await until((read) => read.tab !== null && read.at >= KEY_AT_MS);
        const found = early !== null && !shown(early);
        check(found, `${where}: the page was read before it was shown (${early ? `${early.at.toFixed(0)} ms of the page` : 'no read'})`);
        if (found) {
          const at = await page.evaluate(readPage, null);
          const keys = act === 'keybefore' ? ['Escape'] : ['Tab', 'Tab', 'Enter'];
          for (const key of keys) await page.keyboard.press(key);
          const turn = await page.evaluate(readPage, null);
          const left = await page.evaluate(() => new Promise((resolve) => setTimeout(() => resolve(window.keysLeft ?? []), 0)));
          check(left.length === keys.length && left.every((one) => one.endsWith('left to the browser')), `${where}: under the cover the browser keeps each key, none prevented after every listener of the page's (${left.join('; ') || 'no key heard'}; pressed ${keys.join(', ')})`);
          const first = await until(shown);
          const later = await until((read) => shown(read) && read.frames >= (first?.frames ?? 0) + 2);
          const words = (read) => (read ? `${read.at.toFixed(0)} ms of the page: the cover ${read.cover ? 'stands' : 'gone'}, the root ${read.rootShown ? 'seen' : 'not seen'}, held ${read.held}, ${read.frames ?? 0} frames, ${openingWords(read.opening)}, route ${read.route}, focus ${read.focus ?? 'none'}` : 'no read');
          check(!shown(at) && at.opening !== null, `${where}: the keys were pressed before the page was shown, its opening not begun (${words(at)})`);
          check(!shown(turn) && turn.opening !== null && turn.route === ROUTE, `${where}: in the keys' own turn the page still reads its opening, on the same route (${words(turn)})`);
          openingHalf(first, later, ROUTE, (read) => `held ${read.held}, ${read.frames ?? 0} frames, focus ${read.focus ?? 'none'}`);
        }
        check(problems.length === 0, `${where}: no error and no call outside (${problems[0] ?? 'none'})`);
        await context.close();
        continue;
      }
      if (act === 'firsttab') {
        const first = await until(shown);
        check(first !== null && shown(first), `${where}: the page is shown (${first ? `${first.at.toFixed(0)} ms of the page, ${openingWords(first.opening)}, focus ${first.focus ?? 'none'}` : 'no read'})`);
        if (first !== null && shown(first)) {
          await page.evaluate(() => { window.heard = { key: 0, pointer: 0 }; document.addEventListener('keydown', () => { window.heard.key += 1; }); document.addEventListener('pointerdown', () => { window.heard.pointer += 1; }); });
          await page.keyboard.press('Tab');
          const after = await page.evaluate(readPage, null);
          check(after.stop === FIRST_STOP, `${where}: it reaches ${FIRST_STOP}, the tab pill's lit word, first in the kit's order where there is no Back pill (focus ${after.focus ?? 'none'}, route ${after.route}, ${openingWords(after.opening)})`);
          if (after.tab !== null) await tapAt(after.tab);
          const moved = await until((read) => read.route === MAP_ROUTE);
          const heard = await page.evaluate(() => window.heard);
          check(heard.key >= 1 && heard.pointer >= 1 && moved !== null && moved.route === MAP_ROUTE, `${where}: after the cover has ended a key and a pointer reach the page as before (a listener of the page's heard ${heard.key} keydown and ${heard.pointer} pointerdown; the tap on tab:map ${after.tab === null ? 'had no place to go' : `left the route at ${moved ? moved.route : 'no read'}`}, to be ${MAP_ROUTE})`);
        }
        check(problems.length === 0, `${where}: no error and no call outside (${problems[0] ?? 'none'})`);
        await context.close();
        continue;
      }
      const inOpening = await until((read) => shown(read) && (read.opening !== null || read.cut === true));
      if (inOpening !== null && shown(inOpening) && inOpening.opening === null && inOpening.cut === true) {
        // (c): this card ended its own opening before the page was shown; there is none left for the act to end.
        tell(`${where}: the opening's end by this act could not be measured: this card ended its own opening before the page was shown (the page says so; ${inOpening.at.toFixed(0)} ms of the page, ${inOpening.frames} frames, route ${inOpening.route})`);
        check(problems.length === 0, `${where}: no error and no call outside (${problems[0] ?? 'none'})`);
        await context.close();
        continue;
      }
      const stands = inOpening !== null && shown(inOpening) && inOpening.opening !== null && inOpening.opening.beats < inOpening.opening.lengthBeats;
      check(stands, `${where}: the page is shown in its opening with beats to play (${inOpening ? `${openingWords(inOpening.opening)}, ${inOpening.frames} frames, ${inOpening.at.toFixed(0)} ms of the page` : 'no read'})`);
      if (stands) {
        const point = act === 'tab' ? inOpening.tab : { x: preset.width / 2, y: preset.height / 2 };
        const before = await page.evaluate(readPage, { point });
        if (act === 'key') await page.keyboard.press('Escape'); else await tapAt(point);
        const turn = await page.evaluate(readPage, null);
        const next = await until((read) => (read.frames ?? 0) > turn.frames);
        check(before.opening !== null, `${where}: the act was made in the opening (${openingWords(before.opening)}${act === 'key' ? '' : `, under the point ${before.under}`})`);
        console.log(`     ${where}: in the act's own turn the page read ${openingWords(turn.opening)} (${(turn.at - before.at).toFixed(0)} ms after the read before it)`);
        check(next !== null && next.opening === null, `${where}: by the first frame drawn after it the page reads no opening (${next ? `${openingWords(next.opening)}, frame ${next.frames} after frame ${turn.frames}, ${(next.at - before.at).toFixed(0)} ms after the act, route ${next.route}` : 'no read'})`);
      }
      check(problems.length === 0, `${where}: no error and no call outside (${problems[0] ?? 'none'})`);
      await context.close();
    }
  }
});
console.log(`opening-tap: ${told.length} could not be measured on this card (each said above, none failed)`);
console.log(failures.length === 0 ? 'opening-tap: all hold' : `opening-tap: ${failures.length} FAILED\n${failures.join('\n')}`);
process.exit(failures.length === 0 ? 0 : 1);
