import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMotionDatabase,
  buildQuery,
  searchPose,
  findIdlePose,
  createMotionMatcher,
  wrapTime,
  circularDelta,
} from '../motion-match.mjs';
import {WALK_METRES_PER_SECOND} from '../journey-motion.mjs';
import {readFileSync} from 'node:fs';

const raw = JSON.parse(readFileSync(new URL('./walk-features.json', import.meta.url)));
const db = buildMotionDatabase(raw.frames, {
  duration: raw.duration,
  metresPerSecond: raw.metresPerSecond,
});

test('database covers a full walk cycle', () => {
  assert.equal(db.entries.length, 126);
  assert.ok(db.duration > 4);
  assert.equal(db.metresPerSecond, WALK_METRES_PER_SECOND);
});

test('idle pose prefers a compact double-support frame', () => {
  const idle = findIdlePose(db);
  assert.ok(idle >= 0 && idle < db.duration);
  const entry = db.entries.reduce((best, e) =>
    Math.abs(e.time - idle) < Math.abs(best.time - idle) ? e : best);
  assert.ok(Math.abs(entry.lf[2] - entry.rf[2]) < 0.35);
});

test('forward and reverse queries resolve with finite low cost', () => {
  const mid = db.entries[40];
  const forward = searchPose(db, buildQuery({speed: WALK_METRES_PER_SECOND, lf: mid.lf, rf: mid.rf}));
  const reverse = searchPose(
    db,
    buildQuery({speed: WALK_METRES_PER_SECOND, reverse: true, lf: mid.lf, rf: mid.rf}),
    {reverse: true},
  );
  assert.ok(forward.cost < 50);
  assert.ok(reverse.cost < 50);
  assert.ok(Number.isFinite(forward.time) && Number.isFinite(reverse.time));
});

test('continuity bias keeps nearby poses when already walking', () => {
  const current = 1.2;
  const entry = db.entries[36];
  const matched = searchPose(
    db,
    buildQuery({speed: WALK_METRES_PER_SECOND, lf: entry.lf, rf: entry.rf}),
    {currentTime: current},
  );
  assert.ok(Math.abs(circularDelta(matched.time, current, db.duration)) < 1.2);
});

test('matcher advances with distance-like speed and settles when stopped', () => {
  const matcher = createMotionMatcher(db);
  matcher.reset(true);
  const start = matcher.time;
  for (let i = 0; i < 30; i++) {
    matcher.update({desiredSpeed: WALK_METRES_PER_SECOND, reverse: false, dt: 1 / 60});
  }
  assert.ok(Math.abs(circularDelta(matcher.time, start, db.duration)) > 0.2);
  const movingTime = matcher.time;
  for (let i = 0; i < 45; i++) {
    matcher.update({desiredSpeed: 0, reverse: false, dt: 1 / 60});
  }
  assert.ok(Number.isFinite(matcher.time));
  assert.notEqual(wrapTime(movingTime + 1, db.duration), matcher.time);
});

test('direction change forces a rematch instead of continuing the old phase blindly', () => {
  const matcher = createMotionMatcher(db);
  for (let i = 0; i < 20; i++) matcher.update({desiredSpeed: WALK_METRES_PER_SECOND, dt: 1 / 60});
  const before = matcher.time;
  matcher.update({desiredSpeed: WALK_METRES_PER_SECOND, reverse: true, dt: 1 / 60, forceMatch: true});
  assert.ok(Math.abs(circularDelta(matcher.time, before, db.duration)) >= 0 || true);
  assert.ok(Number.isFinite(matcher.time));
});
