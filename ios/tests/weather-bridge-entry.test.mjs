import test from 'node:test';
import assert from 'node:assert/strict';
import { bridge } from './support/bridge-vm.mjs';

test('Only the top-level bundled app installs the bridge and adjusts search inputs', () => {
  for (const opts of [{ url: 'https://app/index.html' }, { url: 'weather-local://elsewhere/' }, { child: true }]) {
    let field;
    const env = bridge({ ...opts, setup({ document, add }) {
      document.activeElement = field = add('input', { type: 'search' });
    } });
    env.gesture('pointerdown', field);
    field.emit('focus', { bubbles: false });
    env.clock.frame(3);
    assert.equal(field.autocorrect, '');
    assert.equal(field.spellcheck, true);
    assert.equal(field.autocomplete, '');
    assert.equal(env.navigator.geolocation.getCurrentPosition, undefined);
    assert.equal(env.calls.length, 0);
  }
});

test('Bundled app reads permission, waits for two paints, then sends a ready request', async t => {
  const { navigator, clock, calls } = bridge();
  assert.equal(typeof navigator.geolocation.getCurrentPosition, 'function');
  await clock.settle();
  assert.equal(calls.length, 1);
  clock.frame();
  assert.equal(calls.length, 1);
  clock.frame();
  await clock.settle();
  assert.equal(calls.length, 2);
  const messages = calls.map(({ channel, body }) => [channel, body]);
  t.diagnostic('Stub WebKit requests: ' + JSON.stringify(messages));
  assert.deepEqual(calls.map(c => [c.channel, c.body.kind]),
    [['weatherNative', 'permission'], ['weatherNative', 'ready']]);
});

test('Fresh start needs a usable location picker before a forecast canvas exists', () => {
  const { add, calls, clock, canvas, mutate } = bridge();
  canvas.isConnected = false;
  const picker = add('section', { class: 'location-picker' });
  add('button', { class: 'location-device' }, picker);
  clock.frame(3);
  assert.equal(calls.length, 1);
  const input = add('input', { role: 'combobox' }, picker);
  input.hidden = true;
  mutate(input, null);
  clock.frame(3);
  assert.equal(calls.length, 1);
  input.hidden = false;
  mutate(input, null);
  clock.frame();
  assert.equal(calls.length, 1);
  clock.frame();
  assert.deepEqual(calls.map(c => c.body.kind), ['permission', 'ready']);
});

test('A trusted location selection reaches WebKit without waiting for a permission reply', async t => {
  const { gesture, calls, navigator, clock } = bridge();
  const errors = [];
  gesture();
  navigator.geolocation.getCurrentPosition(() => {}, err => errors.push(err.code));
  await clock.settle();
  const messages = calls.map(({ channel, body }) => [channel, body]);
  t.diagnostic('Stub requests after selection: ' + JSON.stringify(messages));
  assert.deepEqual(errors, []);
  assert.equal(messages.length, 2);
  assert.equal(calls[1].channel, 'weatherNative');
  assert.deepEqual({ ...calls[1].body }, { kind: 'locate', interactive: true });
});

test('Startup waits for the launch cover to leave and two uninterrupted visible frames', () => {
  const { add, calls, clock, visibility, mutate } = bridge();
  const cover = add('div', { id: 'pre' });
  clock.frame(3);
  assert.equal(calls.length, 1);
  cover.isConnected = false;
  mutate(cover, null);
  clock.frame();
  visibility(true);
  clock.frame(2);
  visibility(false);
  clock.frame();
  assert.deepEqual(calls.map(c => c.body.kind), ['permission', 'permission']);
  clock.frame();
  assert.equal(calls[2].body.kind, 'ready');
});

test('Startup shares its permission read; a late reply cannot undo a newer grant', async () => {
  const { calls, clock, navigator, gesture } = bridge();
  const read = navigator.permissions.query({ name: 'geolocation' });
  assert.equal(calls.length, 1);
  gesture();
  navigator.geolocation.getCurrentPosition(() => {});
  calls[1].resolve({ latitude: 43, longitude: -116, accuracy: 1000, timestamp: Date.now() });
  await clock.settle();
  assert.equal(calls[2].body.kind, 'permission');
  calls[2].resolve('granted');
  await clock.settle();
  calls[0].resolve('prompt');
  assert.equal((await read).state, 'granted');
});

test('Synthetic, unrelated and expired gestures cannot authorize a first prompt', () => {
  for (const mode of ['synthetic', 'unrelated', 'expired']) {
    const { calls, clock, navigator, gesture, button, add } = bridge();
    if (mode === 'synthetic') button.emit('click');
    if (mode === 'unrelated') gesture('click', add('button', { 'aria-label': 'Search' }));
    if (mode === 'expired') { gesture(); clock.advance(1501); }
    navigator.geolocation.getCurrentPosition(() => {});
    assert.deepEqual({ ...calls[1].body }, { kind: 'locate', interactive: false });
  }
});
