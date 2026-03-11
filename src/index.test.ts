import { test } from 'node:test';
import assert from 'node:assert';
import { fromTimestamp, toTimestamp, fromDuration, toDuration, Unit } from './index.js';

test('fromTimestamp (mm:ss) strings', () => {
  assert.strictEqual(fromTimestamp('12:34'), 12 * Unit.Minutes + 34 * Unit.Seconds);
});

test('fromTimestamp (hh:mm:ss) strings', () => {
  assert.strictEqual(fromTimestamp('1:02:03'), 1 * Unit.Hours + 2 * Unit.Minutes + 3 * Unit.Seconds);
});

test('fromTimestamp (dd:hh:mm:ss) strings', () => {
  assert.strictEqual(fromTimestamp('2:03:04:05'), 2 * Unit.Days + 3 * Unit.Hours + 4 * Unit.Minutes + 5 * Unit.Seconds);
});

test('fromTimestamp throws on non-numeric segments', () => {
  assert.throws(() => fromTimestamp('a:b'), { message: /Invalid timestamp/ });
  assert.throws(() => fromTimestamp('1:2:xyz'), { message: /Invalid timestamp/ });
});

test('fromTimestamp throws on unsupported formats', () => {
  assert.throws(() => fromTimestamp('5'), { message: /Invalid timestamp format/ });
  assert.throws(() => fromTimestamp('1:2:3:4:5'), { message: /Invalid timestamp format/ });
});

test('toTimestamp formats milliseconds correctly', () => {
  assert.strictEqual(toTimestamp(12 * Unit.Minutes + 34 * Unit.Seconds), '12:34');
  assert.strictEqual(toTimestamp(1 * Unit.Hours + 2 * Unit.Minutes + 3 * Unit.Seconds), '1:02:03');
  assert.strictEqual(toTimestamp(2 * Unit.Days + 3 * Unit.Hours + 4 * Unit.Minutes + 5 * Unit.Seconds), '2:03:04:05');
  // boundary conditions
  assert.strictEqual(toTimestamp(Unit.Minutes - 1), '0:59');
  assert.strictEqual(toTimestamp(Unit.Hours), '1:00:00');
});

test('toTimestamp throws on negative input', () => {
  assert.throws(() => toTimestamp(-1), { message: /non-negative/ });
});

test('fromDuration parses all units and spacing variations', () => {
  assert.strictEqual(fromDuration('1w 2d 3h 4m 5s 6ms'), 1 * Unit.Weeks + 2 * Unit.Days + 3 * Unit.Hours + 4 * Unit.Minutes + 5 * Unit.Seconds + 6 * Unit.Milliseconds);
  assert.strictEqual(fromDuration('1w2d3h4m5s6ms'), 1 * Unit.Weeks + 2 * Unit.Days + 3 * Unit.Hours + 4 * Unit.Minutes + 5 * Unit.Seconds + 6 * Unit.Milliseconds);
  assert.strictEqual(fromDuration('  10m   20s '), 10 * Unit.Minutes + 20 * Unit.Seconds);
  assert.strictEqual(fromDuration('0ms'), 0);
});

test('fromDuration throws on invalid strings', () => {
  assert.throws(() => fromDuration(''), { message: /must not be empty/ });
  assert.throws(() => fromDuration('   '), { message: /must not be empty/ });
  assert.throws(() => fromDuration('abc'), { message: /Invalid duration/ });
  assert.throws(() => fromDuration('1x'), { message: /Invalid duration/ });
  assert.throws(() => fromDuration('0'), { message: /Invalid duration/ });
});

test('toDuration converts milliseconds into the expected string', () => {
  assert.strictEqual(toDuration(0), '0s');
  assert.strictEqual(toDuration(1), '1ms');
  assert.strictEqual(toDuration(1000), '1s');
  assert.strictEqual(toDuration(1500), '1s 500ms');
  assert.strictEqual(toDuration(1 * Unit.Hours + 30 * Unit.Minutes + 15 * Unit.Seconds + 250 /* ms */), '1h 30m 15s 250ms');
  assert.strictEqual(toDuration(2 * Unit.Weeks + 3 * Unit.Days + 4 * Unit.Hours), '2w 3d 4h');
});

test('toDuration throws on negative input', () => {
  assert.throws(() => toDuration(-123), { message: /non-negative/ });
});

test('round-trip behaviour', () => {
  const ms = fromTimestamp('1:02:03');
  assert.strictEqual(toTimestamp(ms), '1:02:03');

  assert.strictEqual(toDuration(fromDuration('5m')), '5m');
  assert.strictEqual(toDuration(fromDuration('1w 0d')), '1w');
});
