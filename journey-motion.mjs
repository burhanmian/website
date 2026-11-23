// One reversible timeline owns reveal, locomotion and the camera handoff.
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
// Smoothstep — default ease in/out for phase windows.
export const ease = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
export const easeInCubic = v => { const t = clamp(v); return t * t * t; };
export const easeOutCubic = v => { const t = clamp(v); const u = 1 - t; return 1 - u * u * u; };
export const easeInOutCubic = v => {
  const t = clamp(v);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOutQuint = v => { const t = clamp(v); return 1 - Math.pow(1 - t, 5); };
export const easeInOutQuint = v => {
  const t = clamp(v);
  return t < 0.5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2;
};
// Critically damped blend toward a target (animation principle: settle without overshoot).
export function damp(current, target, dt, halfLife = 0.12) {
  const k = 1 - Math.exp((-0.693147 / Math.max(halfLife, 1e-4)) * dt);
  return current + (target - current) * k;
}
export const phase = (p, start, end, easing = ease) => easing((p - start) / (end - start));
// Measured from the grounded ankle travel in this model's original walk clip.
export const WALK_METRES_PER_SECOND = 0.64414;
export function journeyState(progress, routeLength, duration) {
  const p = clamp(progress);
  // Walk travel eases in and out so path speed never pops at the ends.
  const travel = phase(p, 0.34, 0.66, easeInOutCubic);
  const distance = travel * routeLength;
  const walkIn = phase(travel, 0, 0.08, easeOutCubic);
  const walkOut = 1 - phase(travel, 0.9, 1, easeInCubic);
  return {
    solid: phase(p, 0.035, 0.22, easeOutCubic),
    turn: phase(p, 0.23, 0.34, easeInOutCubic),
    travel,
    distance,
    walkTime: (distance / WALK_METRES_PER_SECOND) % duration,
    walkWeight: walkIn * walkOut,
    type: phase(p, 0.865, 0.895, easeOutCubic),
    pov: phase(p, 0.90, 0.985, easeInOutCubic),
    screen: phase(p, 0.97, 1, easeOutQuint),
    phase:
      p < 0.22
        ? 'hologram'
        : p < 0.34
          ? 'turn'
          : p < 0.66
            ? 'walk'
            : p < 0.865
              ? 'ground'
              : p < 0.90
                ? 'type'
                : p < 0.985
                  ? 'pov-transition'
                  : 'pov',
  };
}
// Limit scroll catch-up so a fast wheel gesture cannot teleport the actor.
export function advanceProgress(current, target, dt) {
  const step = (target - current) * (1 - Math.exp(-dt * 7));
  const seating = phase(current, 0.62, 0.66) * (1 - phase(current, 0.90, 0.94));
  const rate = 0.22 - 0.12 * seating;
  return clamp(current + clamp(step, -dt * rate, dt * rate));
}

// Side entry: turn, sit into a stationary chair, swivel together, then roll in.
// Sit finishes quickly so hips reach the seat before the swivel begins.
export function deskSeatState(p) {
  const sit = phase(p, 0.695, 0.738, ease);
  // Smoothstep keeps consecutive chair yaw/roll samples continuous under fine scrubbing.
  const swivel = phase(p, 0.738, 0.805, ease);
  const roll = phase(p, 0.805, 0.865, ease);
  return {
    sit,
    swivel,
    roll,
    chairZ: -0.25 - 0.54 * roll,
    chairYaw: (Math.PI / 2) * (1 - swivel),
    personOffsetX: 0.45 * sit,
    personOffsetZ: -0.54 * roll,
    personYaw: (-Math.PI / 2) * (1 + swivel),
    lean: 0.10 * 4 * sit * (1 - sit) + 0.012 * sit,
  };
}

// A pending reverse step must be free to turn away from the chair before moving.
export function leavingSeat(current, next) {
  return current >= 0.66 && next < 0.66;
}
export function blendAngle(from, to, weight) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * clamp(weight);
}

// The rig's left side is local +X; both feet stay on their own side of the hips.
export function seatedFootTargets(x, z, yaw, forward, halfWidth) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  const cx = x + fx * forward, cz = z + fz * forward;
  return {
    left: [cx + fz * halfWidth, cz - fx * halfWidth],
    right: [cx - fz * halfWidth, cz + fx * halfWidth],
  };
}

// Station visits are explicit destinations; incidental wheel input must not undo them.
export function journeyTarget(scroll, height, viewport, stationLocked) {
  return stationLocked ? 1 : clamp(scroll / Math.max(1, height - viewport));
}
