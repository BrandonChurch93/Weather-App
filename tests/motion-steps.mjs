// The limit in minutes and the time by step, for every page script of the motion module (tests/motion-*.mjs):
// each check line ends with the seconds since the script began, and a script over its limit says NOT DONE and
// ends with exit code 3 instead of waiting on.
export function steps(limitMinutes) {
  const began = process.hrtime.bigint();
  const failures = [];
  const sinceS = () => (Number(process.hrtime.bigint() - began) / 1e9).toFixed(1);
  const check = (ok, text) => { if (!ok) failures.push(text); console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${sinceS()} s]`); };
  const lap = (text) => console.log(`     [${sinceS()} s] ${text}`);
  const timer = setTimeout(() => {
    console.log(`NOT DONE: over the limit of ${limitMinutes} minutes; ${failures.length} failed so far`);
    process.exit(3);
  }, limitMinutes * 60 * 1000);
  // The limit does not hold a finished script open.
  timer.unref();
  return { failures, check, lap, sinceS };
}

/**
 * The word a stepped live page is opened with (src/app/frameGate.ts, the frame's builder, Dec 5, 2026): the page's
 * clock is held and stepped by the script, so every tick must draw; a tick the frame gate held back would leave a
 * step with no picture.
 */
export const GATE_OFF = 'gate=off';

/** The most seconds of the machine's own time a page is waited on for the values of a state (`dataOnHand`). */
const DATA_WAIT_SECONDS = 30;
/** How often it is asked, in ms of the machine's own time. */
const DATA_ASK_MS = 50;

/**
 * Waits, in the machine's own time, until the values of the state the page is going to are on hand (`readout('data')`,
 * src/capture/drawn.ts). A page stepped by hand reads its values from files, and they come when they are read, not on a
 * beat of the page's clock: stepped on without this, the frame they land on differs from one run to the next.
 * That it reads from files and from nowhere else is held by `ownHostOnly` and `ownHostHeld` under this: "on hand" is
 * true as soon as any value is there, which is right for files and not for replies still on their way from a host.
 * It is asked after a step, not after the change of address: the page takes a change up on its next frame, so the
 * first frame of a change is drawn before its values can be there, on every run.
 * Gives the ms waited; throws when they do not come.
 */
export async function dataOnHand(page) {
  const began = process.hrtime.bigint();
  for (;;) {
    const read = await page.evaluate(() => window.drawn.readout('data', 0));
    const waited = Number(process.hrtime.bigint() - began) / 1e6;
    if (read.onHand) return waited;
    if (waited > DATA_WAIT_SECONDS * 1000) throw new Error(`the values of ${read.address} are not on hand after ${DATA_WAIT_SECONDS} s`);
    await new Promise((done) => setTimeout(done, DATA_ASK_MS));
  }
}

/** Every address a stepped page of this script asked of a host that is not its own, in the order asked. */
const askedOutside = [];

/**
 * The guard of a stepped page (the lead's ruling, Dec 6, 2026). A page stepped by hand stands on Showcase data, so it
 * asks its own host and no other: an address with no kind (or `time`, or `recorded`) falls to live data
 * (src/app/address.ts), and the page then asks the weather's hosts in the machine's own time, so the frame a reply
 * lands on differs from one run to the next (MEASURED on `#/tonight`: 32 addresses of two hosts, and two pixels of one
 * frame flipping by 1 of 255). Await it on each page before it goes to its address; `ownHostHeld` gives the line.
 */
export async function ownHostOnly(page, origin) {
  const own = (url) => /^(data|blob|about):/.test(url) || url.startsWith(`${origin}/`);
  page.context().on('request', (request) => { if (!own(request.url())) askedOutside.push(request.url()); });
  // The proof's switch: with `STEPPED_OUTSIDE=stopped` every address of another host is stopped before it leaves, so
  // a script that still passes is shown to stand on its own host alone (an asked address is still recorded).
  if (process.env.STEPPED_OUTSIDE === 'stopped') await page.context().route((url) => !own(url.href), (route) => route.abort());
}

/** The guard's line for a script's `check`, at its end: `ok`, and the text that names the hosts and the first addresses. */
export function ownHostHeld() {
  const hosts = [...new Set(askedOutside.map((url) => { try { return new URL(url).host; } catch { return url; } }))];
  const named = askedOutside.length === 0 ? '' : `: ${askedOutside.length} asked of ${hosts.join(', ')}; the first: ${askedOutside.slice(0, 3).join(', ')}`;
  return { ok: askedOutside.length === 0, text: `no stepped page asked a host that is not its own${named}`, asked: [...askedOutside] };
}
