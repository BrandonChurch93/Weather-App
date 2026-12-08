// How a browser ended, where it ends before the tool closes it (the lead's order of Dec 7, 2026, 7:34 PM MT).
// Three times that day a tool stopped with "Target page, context or browser has been closed" and nothing to read
// the cause from. The launcher (tools/lib/browser.mjs, `launch` and so `withApp`) hands every browser it starts
// to `watchEnd`. When the browser's own process ends and the tool has not called `browser.close()`, this writes,
// at that moment: the time, the process's exit code and signal, the browser's lifetime in seconds, the number of
// pages it had opened (and of contexts, and how many pages the tool had not closed), the machine's free memory, and the
// last 40 lines the process wrote on its error stream. They go into out/work/browser-ended.log
// (WEATHER_ENDED_LOG names another file: the test does) and onto the tool's own error stream in one line, and
// `withApp` adds the same line to the error it lets through.
//
// NOTHING IS TRIED AGAIN. A red line stays red; the record is there so that the cause is measured, not guessed.
// A tool that is itself being stopped (a signal to it, a timeout) takes its browser down first without calling
// `browser.close()`: that too is recorded as it happened, with its code and signal.
//
// The process and its error lines are read from Playwright's own launcher inside this process
// (`connection.toImpl`, the way its own Electron wrapper reads `process()`). It is not a published door: where
// a later playwright-core does not give it, the record says so in plain words and still holds the time and the
// memory, and tests/tools-browser-ended.test.mjs fails by name.
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { freemem, totalmem } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { ROOT } from './facts.mjs';

/** Where the records are appended. */
export const ENDED_LOG = process.env.WEATHER_ENDED_LOG ? resolve(process.env.WEATHER_ENDED_LOG) : join(ROOT, 'out', 'work', 'browser-ended.log');
/** How many of the process's last error lines a record keeps. */
export const STDERR_LINES = 40;
/** How long `endedOf` waits for a process that has lost its tool to be seen ended, milliseconds. */
const SETTLE_MS = 3000;

const watched = new WeakMap();
const MB = (bytes) => `${Math.round(bytes / (1024 * 1024)).toLocaleString('en-US')} MB`;

/** The machine's memory now: free and whole by the system's count, and what Linux says is available to a new process. */
function memoryNow() {
  let available = null;
  try { const found = /^MemAvailable:\s+(\d+) kB/m.exec(readFileSync('/proc/meminfo', 'utf8')); available = found ? Number(found[1]) * 1024 : null; } catch { available = null; }
  return { free: freemem(), total: totalmem(), available, tool: process.memoryUsage().rss };
}

/** The one line of a record: for the tool's error stream and for the error `withApp` lets through. */
export function endedWords(record) {
  const how = record.processKnown
    ? `exit code ${record.exitCode}, signal ${record.signal}`
    : 'its exit code and signal UNKNOWN (this playwright-core does not give the process)';
  const memory = `free memory ${MB(record.memory.free)} of ${MB(record.memory.total)}${record.memory.available === null ? '' : `, ${MB(record.memory.available)} available`}`;
  const last = record.stderr.length > 0 ? `its last error line of ${record.stderr.length} kept: ${record.stderr[record.stderr.length - 1].slice(0, 240)}` : 'it wrote no error line';
  return `the browser${record.pid === null ? '' : ` (pid ${record.pid})`} ended before the tool closed it, at ${record.at}, ${record.seconds.toFixed(1)} s after its launch, with ${record.pagesOpened} pages opened in its life (${record.pagesOpen} not closed by the tool): ${how}; ${memory}; ${last}; the record: ${relative(ROOT, ENDED_LOG) || ENDED_LOG}`;
}

/** A record as it stands in the log: a block of plain lines, the error lines indented under it. */
function block(record) {
  return [
    `== ${record.at} (${record.iso}) the browser ended before the tool closed it`,
    `tool: ${record.tool}`,
    `browser: pid ${record.pid ?? 'UNKNOWN'}, ${record.processKnown ? `exit code ${record.exitCode}, signal ${record.signal}` : 'exit code and signal UNKNOWN (this playwright-core does not give the process)'}`,
    `lifetime: ${record.seconds.toFixed(1)} s from its launch to its end; pages opened in that life: ${record.pagesOpened} in ${record.contextsOpened} contexts, ${record.pagesOpen} not closed by the tool at the end`,
    `memory at that moment: free ${MB(record.memory.free)} of ${MB(record.memory.total)}; available ${record.memory.available === null ? 'UNKNOWN' : MB(record.memory.available)}; this tool's own ${MB(record.memory.tool)}`,
    `flags: ${record.flags.join(' ')}`,
    `the browser's error stream, its last ${record.stderr.length} lines (at most ${STDERR_LINES}):`,
    ...record.stderr.map((line) => `  ${line}`),
    '',
  ].join('\n');
}

/**
 * Watches a browser the launcher has started. Returns nothing: the record, if one is ever made, is read with
 * `endedOf`. `browser.close` is wrapped once so that an end the tool asked for is told from one it did not.
 */
export function watchEnd(browser, flags = []) {
  const launchedAt = Date.now();
  let server = null;
  try { server = browser._connection?.toImpl?.(browser) ?? null; } catch { server = null; }
  const child = server?.options?.browserProcess?.process ?? null;
  const collector = server?.options?.browserLogsCollector ?? null;
  const state = { closing: false, pid: child?.pid ?? null, record: null, settled: null, contexts: 0, pages: 0, open: 0 };
  const close = browser.close.bind(browser);
  browser.close = (...args) => { state.closing = true; return close(...args); };
  // Every page the browser opens is counted, through the one door a context is made by (`browser.newPage` makes
  // its own context through it too).
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (...args) => {
    const context = await newContext(...args);
    state.contexts += 1;
    // "Open" is a page the tool itself has not closed: when the browser dies its pages are told closed in no sure
    // order, so the browser's own word is not asked.
    const mine = new Set();
    context.on('page', (page) => {
      state.pages += 1; state.open += 1; mine.add(page);
      const closePage = page.close.bind(page);
      page.close = (...more) => { if (mine.delete(page)) state.open -= 1; return closePage(...more); };
    });
    const closeContext = context.close.bind(context);
    context.close = (...more) => { state.open -= mine.size; mine.clear(); return closeContext(...more); };
    return context;
  };
  state.settled = new Promise((settle) => {
    const end = (exitCode, signal, processKnown) => {
      if (state.closing || state.record) { settle(state.record); return; }
      const now = new Date();
      const lines = collector ? collector.recentLogs().filter((line) => /^\[pid=\d+\]\[(err|out)\] /.test(line)).map((line) => line.replace(/^\[pid=\d+\]\[(err|out)\] /, '')) : [];
      const record = {
        at: `${now.toLocaleString('en-US', { timeZone: 'America/Boise', hour12: false, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })} MT`,
        iso: now.toISOString(), tool: process.argv.slice(1).map((word) => (word.startsWith(ROOT) ? relative(ROOT, word) : word)).join(' '),
        pid: state.pid, processKnown, exitCode, signal, seconds: (now.getTime() - launchedAt) / 1000,
        pagesOpened: state.pages, contextsOpened: state.contexts, pagesOpen: Math.max(0, state.open),
        memory: memoryNow(), flags, stderr: lines.slice(-STDERR_LINES),
      };
      state.record = record;
      try { mkdirSync(dirname(ENDED_LOG), { recursive: true }); appendFileSync(ENDED_LOG, block(record)); } catch (error) { record.notWritten = String(error); }
      console.error(endedWords(record));
      settle(record);
    };
    // `close` and not `exit`: the error stream has been read to its end by then.
    if (child) child.once('close', (exitCode, signal) => end(exitCode, signal, true));
    else browser.once('disconnected', () => end(null, null, false));
  });
  watched.set(browser, state);
}

/**
 * The record of a browser that ended before its tool closed it, or null. A tool hears of the end by a rejected
 * call a moment before the process is seen ended, so this waits a little where the browser has lost its tool.
 */
export async function endedOf(browser) {
  const state = watched.get(browser);
  if (!state) return null;
  if (state.record || state.closing || browser.isConnected()) return state.record;
  return Promise.race([state.settled, new Promise((done) => setTimeout(() => done(state.record), SETTLE_MS))]);
}

/** The pid of a watched browser's own process, or null where it is not known. */
export const pidOf = (browser) => watched.get(browser)?.pid ?? null;

/**
 * The error a tool lets through, with how its browser ended added to it. Where the browser did not end and the
 * error says a page was closed, that is said: it was a page or its context, and the browser's process still ran.
 */
export async function withEnd(browser, error) {
  if (!(error instanceof Error)) return error;
  const record = await endedOf(browser);
  const closed = /has been closed|Target closed|Target crashed|crashed/i.test(error.message);
  const more = record
    ? endedWords(record)
    : closed && browser.isConnected()
      ? `the browser's own process${pidOf(browser) === null ? '' : ` (pid ${pidOf(browser)})`} was still running when this was thrown: a page or its context ended, not the browser, and nothing is written in ${relative(ROOT, ENDED_LOG) || ENDED_LOG}`
      : null;
  if (more === null) return error;
  const was = error.message;
  error.message = `${was}\n${more}`;
  if (typeof error.stack === 'string') error.stack = error.stack.includes(was) ? error.stack.replace(was, error.message) : `${error.stack}\n${more}`;
  return error;
}
