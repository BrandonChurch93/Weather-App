// The pure part of the live move's tool (tools/lib/live-move.mjs): a still's light, and the middle of a move against its ends.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { meanLuminance, readMove } from '../tools/lib/live-move.mjs';

const row = (step, moving, luminance, worldTime = null) => ({ step, moving, luminance, worldTime });

test('live-move: the mean luminance of a picture is of its pixels made linear, not of their bytes', () => {
  assert.equal(meanLuminance(new Uint8Array([0, 0, 0, 255])), 0);
  assert.ok(Math.abs(meanLuminance(new Uint8Array([255, 255, 255, 255])) - 1) < 1e-12);
  // Half black and half white is 0.5; the grey of byte 128 is 0.216.
  assert.ok(Math.abs(meanLuminance(new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255])) - 0.5) < 1e-12);
  assert.equal(meanLuminance(new Uint8Array([128, 128, 128, 255])).toFixed(3), '0.216');
  assert.equal(meanLuminance(new Uint8Array([])), 0);
});

test('live-move: a cross of two pictures lies between its ends and is not outside', () => {
  const rows = [row(0, false, 0.016), row(1, true, 0.02), row(2, true, 0.03), row(3, true, 0.04), row(4, false, 0.041)];
  const read = readMove(rows, 0.02);
  assert.deepEqual(read.outside, []);
  assert.equal(read.steps, 3);
  assert.deepEqual([read.low, read.high], [0.016, 0.041]);
});

test('live-move: the day sky between two nights of Dec 8, 2026 is outside, and its furthest step is named', () => {
  // The frame's light at every second step of partly_cloudy_night to full_moon, as the tool read it at 7:59 AM MT.
  const light = [0.033, 0.041, 0.048, 0.033, 0.070, 0.034, 0.149, 0.157, 0.214, 0.217];
  const rows = [...light.map((l, i) => row(i, i > 0, l)), row(10, false, 0.057)];
  const read = readMove(rows, 0.02);
  assert.deepEqual(read.outside.map((one) => one.step), [6, 7, 8, 9]);
  assert.equal(read.worst.step, 9);
  assert.equal(read.worst.by.toFixed(3), '0.160');
  // The dawn of 0.070 is 0.013 over the lighter end: within 0.02, and outside at 0.01.
  assert.deepEqual(readMove(rows, 0.01).outside.map((one) => one.step), [4, 6, 7, 8, 9]);
});

test('live-move: a middle darker than both ends is outside too', () => {
  const read = readMove([row(0, false, 0.2), row(1, true, 0.05), row(2, false, 0.3)], 0.02);
  assert.equal(read.outside.length, 1);
  assert.equal(read.outside[0].by.toFixed(2), '-0.15');
});

test('live-move: the world\'s times of a move are counted and their span said in days, and not judged', () => {
  const at = (day, hour) => `2026-06-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:00:00.000Z`;
  // A glide: a new world time at every step, from the evening of the 19th to the night of the 30th.
  const glide = readMove([row(0, false, 0.1, at(19, 4)), row(1, true, 0.1, at(20, 16)), row(2, true, 0.1, at(25, 4)), row(3, false, 0.1, at(30, 4))], 0.02);
  assert.equal(glide.worldTimes, 2);
  assert.equal(glide.worldDays, 11);
  assert.deepEqual(glide.outside, []);
  // A move that holds one world time through all its steps.
  const held = readMove([row(0, false, 0.1, at(19, 4)), row(1, true, 0.1, at(30, 4)), row(2, true, 0.1, at(30, 4)), row(3, false, 0.1, at(30, 4))], 0.02);
  assert.equal(held.worldTimes, 1);
  const untimed = readMove([row(0, false, 0.1), row(1, true, 0.1), row(2, false, 0.1)], 0.02);
  assert.deepEqual([untimed.worldTimes, untimed.worldDays], [null, null]);
});

test('live-move: no move in the list, or no rest on one side of it, is no reading', () => {
  assert.equal(readMove([row(0, false, 0.1), row(1, false, 0.1)], 0.02), null);
  assert.equal(readMove([row(0, true, 0.1), row(1, false, 0.1)], 0.02), null);
  assert.equal(readMove([row(0, false, 0.1), row(1, true, 0.1)], 0.02), null);
});
