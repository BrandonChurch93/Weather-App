import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import test from 'node:test';
import { setImmediate as settle } from 'node:timers/promises';
import { runnerImport } from 'vite';

const { module: { startGraphicsLoad } } = await runnerImport('./src/app/graphicsRecovery.ts');

function mount(current = () => true) {
  const events = new EventTarget();
  const requests = [];
  const loaded = [];
  const failures = [];
  const load = () => new Promise((resolve, reject) => requests.push({ resolve, reject }));
  const stop = startGraphicsLoad(load, current, value => loaded.push(value),
    reason => failures.push(reason), events);
  return {
    requests, loaded, failures, stop,
    online: () => events.dispatchEvent(new Event('online')),
    listeners: () => getEventListeners(events, 'online').length,
  };
}

test('a pending graphics import cannot start a second canvas on reconnect', async () => {
  const app = mount();
  assert.equal(app.requests.length, 1);
  app.online();
  app.online();
  assert.equal(app.requests.length, 1);
  app.requests[0].resolve('runtime');
  await settle();
  app.online();
  assert.deepEqual(app.loaded, ['runtime']);
  assert.deepEqual(app.failures, []);
  assert.equal(app.requests.length, 1);
  assert.equal(app.listeners(), 0);
  app.stop();
});

test('a failed import leaves the forecast usable and retries once when online', async () => {
  const app = mount();
  const error = new Error('offline');
  app.requests[0].reject(error);
  await settle();
  assert.deepEqual(app.failures, [error]);
  assert.deepEqual(app.loaded, []);
  assert.equal(app.listeners(), 1);
  app.online();
  app.online();
  assert.equal(app.requests.length, 2);
  assert.equal(app.listeners(), 0);
  app.requests[1].resolve('recovered');
  await settle();
  app.online();
  assert.deepEqual(app.loaded, ['recovered']);
  assert.deepEqual(app.failures, [error]);
  assert.equal(app.requests.length, 2);
  app.stop();
});

test('a failed second attempt does not arm an endless reconnect loop', async () => {
  const app = mount();
  app.requests[0].reject('first');
  await settle();
  app.online();
  app.requests[1].reject('second');
  await settle();
  app.online();
  assert.deepEqual(app.failures, ['first', 'second']);
  assert.deepEqual(app.loaded, []);
  assert.equal(app.listeners(), 0);
  assert.equal(app.requests.length, 2);
  app.stop();
});

test('unmount cancels the reconnect listener even if cleanup runs twice', async () => {
  const app = mount();
  app.requests[0].reject('offline');
  await settle();
  app.stop();
  app.stop();
  assert.equal(app.listeners(), 0);
  app.online();
  assert.equal(app.requests.length, 1);
  assert.deepEqual(app.failures, ['offline']);
});

test('disposed and superseded canvases ignore late imports and failures', async () => {
  for (const action of ['resolve', 'reject']) {
    for (const dispose of [true, false]) {
      let current = true;
      const app = mount(() => current);
      if (dispose) app.stop();
      else current = false;
      app.requests[0][action]('stale');
      await settle();
      app.online();
      assert.deepEqual(app.loaded, []);
      assert.deepEqual(app.failures, []);
      assert.equal(app.listeners(), 0);
      assert.equal(app.requests.length, 1);
      app.stop();
    }
  }
});

test('the initial request and the retry both require the current canvas', async () => {
  let current = false;
  const absent = mount(() => current);
  assert.equal(absent.requests.length, 0);
  absent.stop();
  current = true;
  const app = mount(() => current);
  app.requests[0].reject('offline');
  await settle();
  current = false;
  app.online();
  assert.equal(app.requests.length, 1);
  assert.equal(app.listeners(), 0);
  app.stop();
});

test('a retry that finishes after unmount cannot replace the new canvas', async () => {
  const app = mount();
  app.requests[0].reject('offline');
  await settle();
  app.online();
  app.stop();
  app.requests[1].resolve('old canvas');
  await settle();
  assert.deepEqual(app.loaded, []);
  assert.deepEqual(app.failures, ['offline']);
  assert.equal(app.listeners(), 0);
});
