#!/usr/bin/env node
// npm run clock: the quality clock (kit/05-ARCHITECTURE.md, The quality clock;
// kit/shared/quality-bar.md, rules 6 to 10 and 24 to 25, as kit/08-BUILD-ORDER.md,
// First making and the clock, reads them for this project).
//
// It writes kit/CLOCK.json and nothing else. It decides nothing: it counts and prints.
//
//   npm run clock                      print the state, write nothing
//   npm run clock -- --start           start of a task: lastTickAt is now, nothing is added
//   npm run clock -- --tick [--status] add the time since lastTickAt while running; --status also writes lastStatusAt
//   npm run clock -- --quality on|off  running true or false (the first "on" writes startedAt)
//   npm run clock -- --build-done      buildTeamDone true, a record only
//   npm run clock -- --add <hours> --words "<his words>"   his answer at a quality check
//   npm run clock -- --check <not reached|waiting|answered>
//
// Hours are wall hours, counted once however many agents work at the same moment.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import os from 'node:os';
import { ROOT, readConfig, readProgress, statusLine, unitsTable, lookSampleId, sha256 } from './lib/progress.mjs';

// CLOCK_FILE and CLOCK_NOW exist for the clock's own test (npm run clock -- --selftest) and nothing else.
const FILE = process.env.CLOCK_FILE || join(ROOT, 'kit', 'CLOCK.json');
const now = () => (process.env.CLOCK_NOW ? new Date(process.env.CLOCK_NOW) : new Date());
const CHECK_STATES = ['not reached', 'waiting', 'answered'];

function machineId() {
  if (process.env.CLOCK_MACHINE) return process.env.CLOCK_MACHINE;
  try {
    return sha256(readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim()).slice(0, 12);
  } catch {
    // No boot id: the host name and the minute the machine came up.
    const up = Math.round((Date.now() / 1000 - os.uptime()) / 60);
    return sha256(`${os.hostname()}:${up}`).slice(0, 12);
  }
}

function load() {
  if (!existsSync(FILE)) throw new Error(`The clock file is missing: ${FILE}`);
  const c = JSON.parse(readFileSync(FILE, 'utf8'));
  for (const k of ['hours', 'added', 'usedHours', 'startedAt', 'running', 'buildTeamDone', 'check']) {
    if (!(k in (c.quality || {}))) throw new Error(`kit/CLOCK.json has no quality.${k}`);
  }
  if (!Array.isArray(c.log)) throw new Error('kit/CLOCK.json has no log list');
  return c;
}

function save(c) {
  writeFileSync(FILE, `${JSON.stringify(c, null, 2)}\n`);
}

const round4 = (n) => Math.round(n * 10000) / 10000;
const limitHours = (c) => c.quality.hours + c.quality.added.reduce((s, a) => s + Number(a.hours || 0), 0);

function mt(iso) {
  if (!iso) return 'never';
  const d = new Date(iso);
  return `${d.toLocaleString('en-US', { timeZone: 'America/Boise', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })} MT`;
}

function hm(hours) {
  const m = Math.round(hours * 60);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

// The newest "start" mark in the log, with the machine it was made on.
function lastStart(c) {
  for (let i = c.log.length - 1; i >= 0; i -= 1) if (c.log[i].event === 'start') return c.log[i];
  return null;
}

function markStart(c, at, why) {
  const m = machineId();
  const last = lastStart(c);
  if (last && last.machine === m && c.log[c.log.length - 1] === last) {
    last.at = at; last.count = (last.count || 1) + 1; if (why) last.why = why;
  } else {
    c.log.push({ event: 'start', at, machine: m, count: 1, ...(why ? { why } : {}) });
  }
}

// Build time per phase, a measurement only: build work has no hour cap.
function addBuildTime(c, hours, at) {
  if (hours <= 0) return;
  const phase = (statusLine(readProgress(), 'Phase') || 'unknown').split(' ')[0];
  let e = c.log.find((x) => x.event === 'build time' && x.phase === phase);
  if (!e) { e = { event: 'build time', phase, hours: 0, firstAt: at, lastAt: at }; c.log.push(e); }
  e.hours = round4(e.hours + hours);
  e.lastAt = at;
}

// One tick. Returns the hours it added to the quality clock.
function tick(c, { status = false } = {}) {
  const at = now().toISOString();
  let elapsed = 0;
  let note = '';
  const last = lastStart(c);
  if (!c.lastTickAt) {
    note = 'first tick: nothing added';
    markStart(c, at, 'first tick');
  } else if (!last || last.machine !== machineId()) {
    // A tick after a restart adds no time (kit/05-ARCHITECTURE.md, The quality clock).
    note = 'this machine has not ticked before, so this is a restart: nothing added';
    markStart(c, at, 'restart seen at a tick');
  } else {
    elapsed = (new Date(at) - new Date(c.lastTickAt)) / 3600000;
    if (!(elapsed > 0)) elapsed = 0;
  }
  let added = 0;
  if (elapsed > 0) {
    addBuildTime(c, elapsed, at);
    if (c.quality.running) { c.quality.usedHours = round4(c.quality.usedHours + elapsed); added = elapsed; }
  }
  c.lastTickAt = at;
  if (status) c.lastStatusAt = at;
  return { added, elapsed, note };
}

function report(c) {
  const config = readConfig();
  const text = readProgress();
  const rows = unitsTable(text);
  const limit = limitHours(c);
  const used = c.quality.usedHours;
  const left = Math.max(0, limit - used);
  const out = [];
  out.push(`Quality clock: ${hm(used)} used of ${limit} hours, ${hm(left)} left.`);
  out.push(`The clock is ${c.quality.running ? 'running' : 'not running'}${c.quality.startedAt ? `; first started ${mt(c.quality.startedAt)}` : '; it has not started yet (making a unit for the first time is outside it)'}.`);
  if (c.quality.added.length) out.push(`Hours added by Brandon: ${c.quality.added.map((a) => `${a.hours} on ${a.date} ("${a.words}")`).join('; ')}.`);
  out.push(`Quality check: ${c.quality.check}. Build team finished: ${c.quality.buildTeamDone ? 'yes' : 'no'}.`);
  out.push(`Last tick: ${mt(c.lastTickAt)}. Last status: ${mt(c.lastStatusAt)}.`);
  out.push(`Aim ${config.quality.aim}, minimum ${config.quality.minimum}. A 6 is a stand-in number, not a pass.`);
  out.push('');
  out.push('Units (number, stand-ins left, state):');
  const ids = (config.units || []).map((u) => u.id);
  const byId = new Map(rows.map((r) => [r.unit, r]));
  const register = existsSync(join(ROOT, 'parts', 'PARTS.json')) ? JSON.parse(readFileSync(join(ROOT, 'parts', 'PARTS.json'), 'utf8')).parts : null;
  let lowest = null;
  let unscored = 0;
  for (const id of ids) {
    const r = byId.get(id);
    if (!r) { out.push(`- ${id}: not in the Units table of kit/PROGRESS.md`); unscored += 1; continue; }
    const number = r.score === null ? 'no number yet' : String(r.score);
    // The count is the register's (parts/PARTS.json: the unit's rows in the state `stand-in`), not the Units table's; where the table holds another number, both are printed.
    const mine = register ? register.filter((p) => p.unit === id) : null;
    const left = mine && mine.length > 0 ? mine.filter((p) => p.state === 'stand-in').length : null;
    // A part not made (the state `not-made`) is its own number beside the stand-ins: a unit with one is not whole.
    const notMade = mine ? mine.filter((p) => p.state === 'not-made').length : 0;
    const stand = left === null
      ? (r.standins === null ? `stand-ins not counted yet${mine ? ' (no part of this unit in parts/PARTS.json)' : ''}` : `${r.standins} stand-in${r.standins === 1 ? '' : 's'} by the Units table (no part of this unit in parts/PARTS.json)`)
      : `${left} stand-in${left === 1 ? '' : 's'}${notMade ? ` and ${notMade} not made` : ''} of ${mine.length} part${mine.length === 1 ? '' : 's'}${r.standins !== null && r.standins !== left ? ` (the Units table says ${r.standins})` : ''}`;
    out.push(`- ${id}: ${number}, ${stand}, ${r.state || 'no state'}`);
    if (r.score === null) unscored += 1;
    else if (!lowest || r.score < lowest.score) lowest = r;
  }
  for (const r of rows) if (!ids.includes(r.unit)) out.push(`- ${r.unit}: in the Units table but not in the config`);
  out.push('');
  if (!lowest) {
    out.push(`Project: no number yet (none of the ${ids.length} units has a number). Lowest unit: none yet.`);
  } else if (unscored > 0) {
    out.push(`Project: no number yet (${unscored} of ${ids.length} units have no number). Lowest so far: ${lowest.unit} at ${lowest.score}.`);
  } else {
    out.push(`Project: ${lowest.score} of 10 (the lowest unit). Lowest unit: ${lowest.unit}.`);
  }
  const build = c.log.filter((x) => x.event === 'build time');
  if (build.length) out.push(`Build time so far, a measurement only: ${build.map((b) => `Phase ${b.phase} ${hm(b.hours)}`).join(', ')}.`);
  return out.join('\n');
}

function usage(msg) {
  if (msg) console.error(msg);
  console.error('Use: npm run clock -- [--start | --tick [--status] | --quality on|off | --build-done | --add <hours> --words "<his words>" | --check <not reached|waiting|answered>]');
  process.exit(2);
}

function main() {
  const a = process.argv.slice(2);
  const has = (f) => a.includes(f);
  const val = (f) => { const i = a.indexOf(f); return i >= 0 ? a[i + 1] : undefined; };
  if (has('--selftest')) return selftest();
  const c = load();
  const at = now().toISOString();

  if (has('--start')) {
    // The start of a task. Time in which no task ran is never counted.
    c.lastTickAt = at;
    markStart(c, at);
    save(c);
    console.log(`Task start marked at ${mt(at)}. Nothing was added.\n`);
  } else if (has('--tick')) {
    const t = tick(c, { status: has('--status') });
    save(c);
    console.log(`Tick at ${mt(at)}: ${t.note || `${hm(t.elapsed)} since the last tick, ${hm(t.added)} added to the quality clock`}.\n`);
  } else if (has('--quality')) {
    const v = val('--quality');
    if (v !== 'on' && v !== 'off') usage('--quality takes on or off.');
    if (v === 'on' && !c.quality.startedAt) {
      const sample = lookSampleId(readConfig());
      const row = unitsTable(readProgress()).find((r) => r.unit === sample);
      if (!row || row.standins !== 0) {
        console.error(`Refused: the first "on" needs the look sample \`${sample}\` to have 0 stand-ins in the Units table of kit/PROGRESS.md. It says: ${row && row.standins !== null ? row.standins : 'not counted yet'}.`);
        process.exit(1);
      }
    }
    tick(c); // time up to now is counted by the old state
    if (v === 'on') {
      if (!c.quality.startedAt) c.quality.startedAt = at;
      if (c.quality.check === 'waiting') console.log('Note: a quality check is waiting for Brandon. The clock is meant to be off while it waits.');
    }
    c.quality.running = v === 'on';
    c.log.push({ event: `quality ${v}`, at });
    save(c);
    console.log(`The quality clock is ${v} from ${mt(at)}.\n`);
  } else if (has('--build-done')) {
    tick(c);
    c.quality.buildTeamDone = true;
    c.log.push({ event: 'build team done', at });
    save(c);
    console.log(`Build team done, written at ${mt(at)}. A record only: half of the hours is not a stop in this project.\n`);
  } else if (has('--add')) {
    const hours = Number(val('--add'));
    const words = val('--words');
    if (!(hours > 0)) usage('--add takes a number of hours above 0.');
    if (!words) usage('--add needs --words "<his words>": the hours are written with what he said.');
    tick(c);
    const date = now().toLocaleDateString('en-CA', { timeZone: 'America/Boise' });
    c.quality.added.push({ hours, words, date });
    c.log.push({ event: 'hours added', at, hours, newLimit: limitHours(c) });
    save(c);
    console.log(`${hours} hours added on ${date}. The limit is now ${limitHours(c)} hours.\n`);
  } else if (has('--check')) {
    const i = a.indexOf('--check');
    const state = a.slice(i + 1).filter((x) => !x.startsWith('--')).join(' ');
    if (!CHECK_STATES.includes(state)) usage(`--check takes one of: ${CHECK_STATES.join(', ')}.`);
    tick(c);
    c.quality.check = state;
    c.log.push({ event: `check ${state}`, at });
    save(c);
    console.log(`Quality check written as "${state}".\n`);
  } else if (a.length) {
    usage(`Unknown: ${a.join(' ')}`);
  }
  console.log(report(c));
}

// The clock's own proof: it ticks, it counts only while running, a restart adds nothing,
// the first "on" is refused with stand-ins left, and the file survives being read again.
// It works on a copy in the temp folder and never touches kit/CLOCK.json.
async function selftest() {
  const { mkdtempSync, copyFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { execFileSync } = await import('node:child_process');
  const dir = mkdtempSync(join(tmpdir(), 'clock-'));
  const file = join(dir, 'CLOCK.json');
  writeFileSync(file, `${JSON.stringify({ version: 1, quality: { hours: 36, pickedOn: '2026-12-04', added: [], usedHours: 0, startedAt: null, running: false, buildTeamDone: false, check: 'not reached' }, lastTickAt: null, lastStatusAt: null, log: [] }, null, 2)}\n`);
  const self = new URL(import.meta.url).pathname;
  const run = (args, env) => {
    try {
      return { code: 0, out: execFileSync(process.execPath, [self, ...args], { env: { ...process.env, CLOCK_FILE: file, ...env }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) };
    } catch (e) { return { code: e.status, out: `${e.stdout || ''}${e.stderr || ''}` }; }
  };
  const read = () => JSON.parse(readFileSync(file, 'utf8'));
  const results = [];
  const ok = (name, pass, detail = '') => results.push({ name, pass, detail });
  const A = { CLOCK_MACHINE: 'machine-a' };
  const B = { CLOCK_MACHINE: 'machine-b' };

  run(['--start'], { ...A, CLOCK_NOW: '2026-12-05T00:00:00Z' });
  ok('start writes lastTickAt and adds nothing', read().lastTickAt === '2026-12-05T00:00:00.000Z' && read().quality.usedHours === 0);
  run(['--tick'], { ...A, CLOCK_NOW: '2026-12-05T00:30:00Z' });
  ok('a tick while not running adds no quality time', read().quality.usedHours === 0 && read().lastTickAt === '2026-12-05T00:30:00.000Z');
  const refused = run(['--quality', 'on'], { ...A, CLOCK_NOW: '2026-12-05T00:31:00Z' });
  ok('the first "on" is refused while the look sample has stand-ins or no count', refused.code === 1 && read().quality.running === false && read().quality.startedAt === null, refused.out.trim().split('\n')[0]);
  // Force the running state by hand to test the counting itself.
  const c1 = read(); c1.quality.running = true; c1.quality.startedAt = '2026-12-05T00:31:00.000Z'; writeFileSync(file, JSON.stringify(c1));
  run(['--tick', '--status'], { ...A, CLOCK_NOW: '2026-12-05T01:00:00Z' });
  ok('a tick while running adds the time since the last tick', read().quality.usedHours === 0.5 && read().lastStatusAt === '2026-12-05T01:00:00.000Z', `used ${read().quality.usedHours}`);
  run(['--tick'], { ...B, CLOCK_NOW: '2026-12-05T09:00:00Z' });
  ok('a tick after a restart (another machine, no --start) adds no time', read().quality.usedHours === 0.5 && read().lastTickAt === '2026-12-05T09:00:00.000Z', `used ${read().quality.usedHours}`);
  run(['--tick'], { ...B, CLOCK_NOW: '2026-12-05T09:15:00Z' });
  ok('the next tick on that machine counts again', read().quality.usedHours === 0.75, `used ${read().quality.usedHours}`);
  run(['--start'], { ...B, CLOCK_NOW: '2026-12-05T12:00:00Z' });
  run(['--tick'], { ...B, CLOCK_NOW: '2026-12-05T12:06:00Z' });
  ok('--start drops the time in which no task ran', read().quality.usedHours === 0.85, `used ${read().quality.usedHours}`);
  run(['--quality', 'off'], { ...B, CLOCK_NOW: '2026-12-05T12:12:00Z' });
  run(['--tick'], { ...B, CLOCK_NOW: '2026-12-05T13:12:00Z' });
  ok('off counts up to the moment it is set and nothing after', read().quality.usedHours === 0.95 && read().quality.running === false, `used ${read().quality.usedHours}`);
  run(['--add', '12', '--words', 'Keep working on quality'], { ...B, CLOCK_NOW: '2026-12-05T13:13:00Z' });
  ok('--add appends his words, the hours and the date', read().quality.added.length === 1 && read().quality.added[0].hours === 12 && read().quality.added[0].words === 'Keep working on quality' && read().quality.added[0].date === '2026-12-05');
  ok('--add without his words is refused', run(['--add', '12'], B).code === 2 && read().quality.added.length === 1);
  run(['--check', 'waiting'], { ...B, CLOCK_NOW: '2026-12-05T13:14:00Z' });
  ok('--check writes the state', read().quality.check === 'waiting');
  ok('--check refuses an unknown state', run(['--check', 'maybe'], B).code === 2 && read().quality.check === 'waiting');
  run(['--build-done'], { ...B, CLOCK_NOW: '2026-12-05T13:15:00Z' });
  ok('--build-done writes buildTeamDone', read().quality.buildTeamDone === true);
  const bare = run([], { ...B, CLOCK_NOW: '2026-12-06T00:00:00Z' });
  ok('a bare run prints and writes nothing', bare.code === 0 && read().lastTickAt === '2026-12-05T13:15:00.000Z' && /48 hours/.test(bare.out));
  const bt = read().log.filter((x) => x.event === 'build time');
  ok('build time per phase is logged as a measurement', bt.length >= 1 && bt.every((b) => b.hours > 0), bt.map((b) => `Phase ${b.phase}: ${b.hours} h`).join(', '));

  let fail = 0;
  for (const r of results) { console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  (${r.detail})` : ''}`); if (!r.pass) fail += 1; }
  console.log(`\n${results.length - fail} of ${results.length} passed. The test ran on ${file}; kit/CLOCK.json was not touched.`);
  process.exit(fail ? 1 : 0);
}

try { await main(); } catch (e) { console.error(e.message); process.exit(1); }
