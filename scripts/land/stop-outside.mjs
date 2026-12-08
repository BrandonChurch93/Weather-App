// A live page's outside asks, stopped and counted (kit/agents/RULES.md: calls to an outside host in a trial are counted;
// the lead's word of Dec 6, 2026, 4:10 PM MT: a builder's live-page script refuses to start unless every outside address
// is stopped and counted, and prints the count).
//
//   const outside = await stopOutside(context, origin);   // before the first page of the context
//   ... outside.asked (how many were asked and stopped), outside.hosts() (their hosts), outside.through (always 0)
//
// The context must be made with `serviceWorkers: 'block'` (a worker's own asks do not pass a context's route).

/** An address that belongs to no host: what the proof asks for. */
const PROBE = 'http://outside.invalid/land-probe';

/** True of an address of the app's own origin, or one that leaves no machine (data and blob). */
const own = (url, origin) => url.startsWith(origin + '/') || url === origin || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('about:');

/**
 * Stops every ask of `context` that is not the app's own, counts it, and proves the stop by asking for an outside address
 * itself: throws, before any page of the app is opened, if that ask was not stopped and counted.
 */
export async function stopOutside(context, origin) {
  const stopped = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (own(url, origin)) return route.continue();
    stopped.push(url);
    return route.abort('blockedbyclient');
  });
  const probe = await context.newPage();
  let failed = false;
  try { await probe.goto(PROBE, { timeout: 10000 }); } catch { failed = true; }
  await probe.close();
  if (!failed || stopped.length !== 1 || stopped[0] !== PROBE) throw new Error('a live page is not started: an outside address was not stopped and counted');
  stopped.length = 0;
  return {
    get asked() { return stopped.length; },
    /** How many outside asks were let through: none, by the route above. */
    through: 0,
    hosts: () => [...new Set(stopped.map((url) => new URL(url).host))].sort(),
  };
}
