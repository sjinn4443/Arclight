const LATENCY_MS = 250;
export const CONSTRICT_MIN = 0.82;
export const DILATE_MAX = 1.2;
const CONSTRICT_FAST_MS = 85;
const CONSTRICT_SLOW_MS = 620;
const ESCAPE_HOLD_MS = 140;
const ESCAPE_RAMP_MS = 1800;
const ESCAPE_TARGET_SCALE = 0.92;
const ESCAPE_STABLE_AFTER_FULL_MS = 3000;
const DILATE_RAMP_MS = 520;
const RAPD_PULSE_MS = 220;
export const RAPD_PULSE_WITH_LATENCY_MS = LATENCY_MS + RAPD_PULSE_MS;
const HIPPUS_AMP_LIGHT = 0.008;
const HIPPUS_AMP_DARK = 0.016;

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) * (1 - x) * (1 - x);
}

function easeInOutSine(t) {
  const x = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function createEyeState(seed, now = performance.now()) {
  return {
    desiredConstricted: false,
    desiredChangedAt: now,
    effectiveConstricted: false,
    constrictStartedAt: null,
    dilateStartedAt: null,
    dilateStartScale: DILATE_MAX,
    constrictMinTarget: CONSTRICT_MIN,
    constrictMinActive: CONSTRICT_MIN,
    dilateTarget: DILATE_MAX,
    escapeStartedAt: null,
    hippusSeedA: seed,
    hippusSeedB: seed + 1.73,
    hippusSeedC: seed + 3.41,
  };
}

export function resetEyeState(eye, now) {
  eye.desiredConstricted = false;
  eye.desiredChangedAt = now;
  eye.effectiveConstricted = false;
  eye.constrictStartedAt = null;
  eye.dilateStartedAt = null;
  eye.dilateStartScale = DILATE_MAX;
  eye.constrictMinTarget = CONSTRICT_MIN;
  eye.constrictMinActive = CONSTRICT_MIN;
  eye.dilateTarget = DILATE_MAX;
  eye.escapeStartedAt = null;
}

function getConstrictedScale(eye, now) {
  if (!eye.effectiveConstricted) return DILATE_MAX;

  const constrictStart = eye.constrictStartedAt ?? now;
  const elapsed = Math.max(0, now - constrictStart);
  const minTarget = eye.constrictMinActive;
  const constrictSpan = DILATE_MAX - minTarget;
  const fastTarget = DILATE_MAX - (constrictSpan * 2) / 3;

  if (elapsed < CONSTRICT_FAST_MS) {
    const p = elapsed / CONSTRICT_FAST_MS;
    return lerp(DILATE_MAX, fastTarget, easeOutCubic(p));
  }

  if (elapsed < CONSTRICT_FAST_MS + CONSTRICT_SLOW_MS) {
    const p = (elapsed - CONSTRICT_FAST_MS) / CONSTRICT_SLOW_MS;
    return lerp(fastTarget, minTarget, easeInOutSine(p));
  }

  const escapeTarget = Math.max(minTarget, ESCAPE_TARGET_SCALE);
  if (eye.escapeStartedAt === null) return minTarget;

  const escapeElapsed = Math.max(0, now - eye.escapeStartedAt);
  if (escapeElapsed < ESCAPE_HOLD_MS) return minTarget;
  if (escapeElapsed < ESCAPE_HOLD_MS + ESCAPE_RAMP_MS) {
    const p = (escapeElapsed - ESCAPE_HOLD_MS) / ESCAPE_RAMP_MS;
    return lerp(minTarget, escapeTarget, easeInOutSine(p));
  }

  return escapeTarget;
}

function getDilatedScale(eye, now) {
  if (eye.effectiveConstricted) return eye.dilateTarget;
  if (eye.dilateStartedAt === null) return eye.dilateTarget;

  const elapsed = Math.max(0, now - eye.dilateStartedAt);
  if (elapsed >= DILATE_RAMP_MS) return eye.dilateTarget;

  const p = easeInOutSine(elapsed / DILATE_RAMP_MS);
  return lerp(eye.dilateStartScale, eye.dilateTarget, p);
}

export function updateEyeDesiredWithLatency(
  eye,
  shouldConstrict,
  now,
  constrictMin,
  dilateTarget = DILATE_MAX,
) {
  const previousDilateTarget = eye.dilateTarget;
  const currentDilatedScale = eye.effectiveConstricted
    ? null
    : getDilatedScale(eye, now);
  eye.dilateTarget = dilateTarget;
  if (
    currentDilatedScale !== null &&
    Math.abs(previousDilateTarget - dilateTarget) > 0.001
  ) {
    eye.dilateStartScale = currentDilatedScale;
    eye.dilateStartedAt = now;
  }

  eye.constrictMinTarget = constrictMin;
  eye.constrictMinActive = lerp(
    eye.constrictMinActive,
    eye.constrictMinTarget,
    0.22,
  );

  if (eye.desiredConstricted !== shouldConstrict) {
    eye.desiredConstricted = shouldConstrict;
    eye.desiredChangedAt = now;
  }

  if (
    eye.effectiveConstricted !== eye.desiredConstricted &&
    now - eye.desiredChangedAt >= LATENCY_MS
  ) {
    if (eye.desiredConstricted) {
      eye.effectiveConstricted = true;
      eye.constrictStartedAt = now;
      eye.dilateStartedAt = null;
      eye.dilateStartScale = DILATE_MAX;
      eye.escapeStartedAt = null;
    } else {
      const dilateFrom = getConstrictedScale(eye, now);
      eye.effectiveConstricted = false;
      eye.constrictStartedAt = null;
      eye.dilateStartedAt = now;
      eye.dilateStartScale = dilateFrom;
      eye.escapeStartedAt = null;
    }
  }
}

export function updateEyeEscapeState(eye, now, stimulusOn, lastMoveAt) {
  if (!stimulusOn || !eye.effectiveConstricted) {
    eye.escapeStartedAt = null;
    return;
  }

  const fullConstrictAt =
    (eye.constrictStartedAt ?? now) + CONSTRICT_FAST_MS + CONSTRICT_SLOW_MS;
  const stableFrom = Number.isFinite(lastMoveAt) ? lastMoveAt : now;
  const canEscapeAt =
    Math.max(fullConstrictAt, stableFrom) + ESCAPE_STABLE_AFTER_FULL_MS;

  if (now >= canEscapeAt) {
    if (eye.escapeStartedAt === null) eye.escapeStartedAt = now;
  } else {
    eye.escapeStartedAt = null;
  }
}

function getHippusOffset(eye, now, amplitudeScale = 1) {
  const t = now / 1000;
  const mixed =
    0.62 * Math.sin(2 * Math.PI * 0.87 * t + eye.hippusSeedA) +
    0.38 * Math.sin(2 * Math.PI * 1.33 * t + eye.hippusSeedB);
  const wander = 0.7 + 0.3 * Math.sin(2 * Math.PI * 0.12 * t + eye.hippusSeedC);
  const amp = eye.effectiveConstricted ? HIPPUS_AMP_LIGHT : HIPPUS_AMP_DARK;
  return amp * amplitudeScale * mixed * wander;
}

export function getEyeScale(eye, now, hippusScale = 1) {
  const base = eye.effectiveConstricted
    ? getConstrictedScale(eye, now)
    : getDilatedScale(eye, now);
  return clamp(
    base + getHippusOffset(eye, now, hippusScale),
    CONSTRICT_MIN,
    DILATE_MAX + HIPPUS_AMP_DARK,
  );
}
