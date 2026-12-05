// The start of a move, for the page scripts of the motion module (kit/spec/MOTION.md, 9.2 and M11).
// The first beat of a move is inside the move: an event the natural schedule would start on that beat is held off,
// so the left address drawn alone on that beat (a history with no move) may carry an event the move's first frame
// does not. The proof is therefore in two parts: the events of the two frames differ by exactly those starts; and
// the pictures are the same, drawn as they stand where no such start falls on the beat, and with the schedule held
// off on both (`setCues([])`, as the film holds it) where one does.
const key = (one) => `${one.name} ${one.on} ${one.startBars} ${one.by}`;

/**
 * Checks the start of `move` (`{ from, to, startedAtBars, ... }`, as `drawn.setMove` takes it) on `page`.
 * Leaves the page with no cues and the move's first frame drawn. Returns what it found.
 */
export async function startOfMove(page, check, move, label) {
  const at = move.startedAtBars;
  const drawn = (cues, how) => page.evaluate(async ([c, m, t, alone]) => {
    window.drawn.setCues(c);
    if (alone) await window.drawn.setAddress(m.from, null, t);
    else await window.drawn.setMove(m, null, t);
    return { hash: await window.drawn.pixelHash(), events: window.drawn.info().events };
  }, [cues, move, at, how === 'alone']);
  const left = await drawn(null, 'alone');
  const first = await drawn(null, 'move');
  const starting = left.events.filter((one) => one.by === 'schedule' && one.startBars === at);
  const scheduled = (list) => list.filter((one) => one.by === 'schedule').map(key).sort().join('; ');
  const said = starting.map((one) => `${one.name} on ${one.on}`).join(', ') || 'none';
  check(scheduled(first.events) === scheduled(left.events.filter((one) => !starting.includes(one))), `${label}: on its first frame the schedule's events are the left address's own but those that would start on that beat (${said})`);
  if (starting.length === 0) {
    check(left.hash === first.hash, `${label}: its start is the left address drawn alone`);
    return { starting, plainSame: left.hash === first.hash };
  }
  const leftHeld = await drawn([], 'alone');
  const firstHeld = await drawn([], 'move');
  check(leftHeld.hash === firstHeld.hash, `${label}: with the schedule held off on both, its start is the left address drawn alone`);
  console.log(`     ${label}: drawn as they stand, the two pictures are ${left.hash === first.hash ? 'the same too (no drawer shows an event on its first frame)' : 'not the same: the left address alone shows the start the move holds off'}`);
  await drawn(null, 'move');
  return { starting, plainSame: left.hash === first.hash };
}
