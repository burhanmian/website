// Single-clip motion matching: search walk poses by trajectory, feet and velocity.
import {clamp, ease, WALK_METRES_PER_SECOND} from './journey-motion.mjs';

const TRAJ = [0.2, 0.4, 0.6];
const W_TRAJ = 1.2;
const W_FEET = 0.85;
const W_VEL = 0.55;
const W_CONT = 0.35;

export function wrapTime(t, duration) {
  const d = Math.max(duration, 1e-6);
  return ((t % d) + d) % d;
}

export function circularDelta(a, b, duration) {
  const d = Math.max(duration, 1e-6);
  let delta = ((a - b) % d + d) % d;
  if (delta > d * 0.5) delta -= d;
  return delta;
}

function trajPoints(speed, sign = 1) {
  return TRAJ.map(t => [0, sign * speed * t]);
}

function featureCost(candidate, query, duration, currentTime) {
  let cost = 0;
  for (let i = 0; i < TRAJ.length; i++) {
    const [cx, cz] = candidate.traj[i];
    const [qx, qz] = query.traj[i];
    cost += W_TRAJ * ((cx - qx) ** 2 + (cz - qz) ** 2);
  }
  cost += W_FEET * (
    (candidate.lf[0] - query.lf[0]) ** 2 +
    (candidate.lf[1] - query.lf[1]) ** 2 +
    (candidate.lf[2] - query.lf[2]) ** 2 +
    (candidate.rf[0] - query.rf[0]) ** 2 +
    (candidate.rf[1] - query.rf[1]) ** 2 +
    (candidate.rf[2] - query.rf[2]) ** 2
  );
  cost += W_VEL * (candidate.speed - query.speed) ** 2;
  if (currentTime != null) {
    const jump = Math.abs(circularDelta(candidate.time, currentTime, duration));
    cost += W_CONT * jump * jump;
  }
  return cost;
}

export function buildMotionDatabase(frames, {duration, metresPerSecond = WALK_METRES_PER_SECOND} = {}) {
  const entries = frames.map(frame => {
    const time = frame[0];
    const lf = [frame[1], frame[2], frame[3]];
    const rf = [frame[4], frame[5], frame[6]];
    return {
      time,
      lf,
      rf,
      speed: metresPerSecond,
      traj: trajPoints(metresPerSecond, 1),
      reverseTraj: trajPoints(metresPerSecond, -1),
      plant: lf[1] < rf[1] ? 'L' : 'R',
      contactBias: Math.min(lf[1], rf[1]),
    };
  });
  return {duration, metresPerSecond, entries};
}

export function buildQuery({
  speed = 0,
  reverse = false,
  lf = [0, 0.16, 0],
  rf = [0, 0.16, 0],
} = {}) {
  const signed = reverse ? -Math.abs(speed) : Math.abs(speed);
  // Reverse facing mirrors longitudinal foot offsets so the opposite swing leg wins.
  const mirror = reverse
    ? {lf: [lf[0], lf[1], -lf[2]], rf: [rf[0], rf[1], -rf[2]]}
    : {lf, rf};
  return {
    speed: Math.abs(speed),
    traj: trajPoints(Math.abs(signed) || 0, signed < 0 ? -1 : 1),
    lf: mirror.lf,
    rf: mirror.rf,
  };
}

export function searchPose(db, query, {currentTime = null, reverse = false} = {}) {
  let best = db.entries[0];
  let bestCost = Infinity;
  for (const entry of db.entries) {
    const candidate = reverse
      ? {
          ...entry,
          traj: entry.reverseTraj,
          lf: [entry.lf[0], entry.lf[1], -entry.lf[2]],
          rf: [entry.rf[0], entry.rf[1], -entry.rf[2]],
          speed: entry.speed,
        }
      : entry;
    const cost = featureCost(candidate, query, db.duration, currentTime);
    if (cost < bestCost) {
      bestCost = cost;
      best = entry;
    }
  }
  return {time: best.time, cost: bestCost, plant: best.plant, entry: best};
}

export function findIdlePose(db) {
  // Prefer a double-support-ish frame: both feet low and close in Z.
  let best = db.entries[0];
  let bestScore = Infinity;
  for (const entry of db.entries) {
    const footSpread = Math.abs(entry.lf[2] - entry.rf[2]);
    const height = entry.lf[1] + entry.rf[1];
    const score = height * 2 + footSpread * 1.4;
    if (score < bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  return best.time;
}

export function createMotionMatcher(db) {
  let time = findIdlePose(db);
  let blendFrom = time;
  let blendTo = time;
  let blend = 1;
  let lastMoving = 0;
  let lastReverse = false;

  function setMatched(next, hard = false) {
    if (hard || Math.abs(circularDelta(next, time, db.duration)) < 0.04) {
      time = next;
      blendFrom = next;
      blendTo = next;
      blend = 1;
      return;
    }
    blendFrom = time;
    blendTo = next;
    blend = 0;
    time = next;
  }

  return {
    get time() {
      if (blend >= 1) return wrapTime(time, db.duration);
      return wrapTime(
        blendFrom + circularDelta(blendTo, blendFrom, db.duration) * ease(blend),
        db.duration,
      );
    },
    get database() { return db; },
    reset(toIdle = true) {
      setMatched(toIdle ? findIdlePose(db) : 0, true);
      lastMoving = 0;
      lastReverse = false;
    },
    update({desiredSpeed = 0, reverse = false, dt = 1 / 60, forceMatch = false} = {}) {
      const moving = Math.abs(desiredSpeed) > 0.02;
      const speed = clamp(Math.abs(desiredSpeed), 0, db.metresPerSecond * 1.35);
      const entry = db.entries[Math.min(
        db.entries.length - 1,
        Math.max(0, Math.round((wrapTime(time, db.duration) / db.duration) * (db.entries.length - 1))),
      )];

      const shouldRematch =
        forceMatch ||
        (moving && !lastMoving) ||
        (!moving && lastMoving) ||
        (moving && reverse !== lastReverse);

      if (shouldRematch) {
        const query = buildQuery({
          speed: moving ? Math.max(speed, db.metresPerSecond * 0.55) : 0,
          reverse,
          lf: entry.lf,
          rf: entry.rf,
        });
        const matched = searchPose(db, query, {currentTime: time, reverse});
        setMatched(matched.time, !lastMoving && moving);
      }

      if (moving) {
        const advance = (speed / db.metresPerSecond) * dt;
        time = wrapTime(time + advance, db.duration);
        blendTo = time;
      } else if (blend < 1) {
        // Settle onto the matched idle plant after stopping.
        time = blendTo;
      }

      if (blend < 1) blend = Math.min(1, blend + dt * 7);
      lastMoving = moving ? 1 : 0;
      lastReverse = reverse;
      return this.time;
    },
  };
}
