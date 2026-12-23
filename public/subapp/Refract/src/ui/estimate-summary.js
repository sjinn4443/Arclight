import { canonicalEye } from "../prescribing-rules.js";
import { computePrescriptionCase } from "../prescription-engine.js";

const finite = Number.isFinite;
const signed = (n) => (n > 0 ? "+" : "") + n.toFixed(2);
const power = (n) => signed(n) + " D";
const range = (a, b) => signed(a) + " to " + power(b);
const different = (a, b) =>
  a.sph !== b.sph ||
  (a.cyl || 0) !== (b.cyl || 0) ||
  Boolean(a.cyl && a.axis !== b.axis);

function displayEye(eye, simple) {
  const rx = canonicalEye(eye);
  if (!simple || !finite(rx.sph)) return rx;
  return {
    sph: Math.round((rx.sph + (rx.cyl || 0) / 2) * 4) / 4,
    cyl: null,
    axis: null,
  };
}

// Compare like notation. A transposition is not a change to the lens.
function changes(current, result) {
  const parts = [];
  if (result.sph !== current.sph)
    parts.push("sphere " + range(current.sph, result.sph));
  if ((result.cyl || 0) !== (current.cyl || 0)) {
    parts.push(
      result.cyl ? "cyl " + range(current.cyl || 0, result.cyl) : "remove cyl",
    );
  }
  if (result.cyl && result.axis !== current.axis)
    parts.push(
      "axis " +
        (current.axis ? current.axis + "° to " : "") +
        result.axis +
        "°",
    );
  return parts.join(", ");
}

function qualityText(confidence) {
  if (confidence.rawQuality !== null)
    return "Quality " + confidence.rawQuality + "/10.";
  return confidence.quality === 1
    ? "Marked reliable."
    : "Reliability not confirmed.";
}

function explainEye(current, measured, result, trace, confidence) {
  const has = (id) => trace.includes(id);
  const quality = qualityText(confidence);
  if (has("W1_LARGE_DISCREPANCY"))
    return {
      action: finite(current.sph) ? "Hold current" : "No estimate",
      reason: "Both eyes held for a measurement check.",
    };
  if (has("W3_NO_OBJECTIVE"))
    return { action: "Current only", reason: "No measured sphere to compare." };
  if (has("W4_NO_ANCHOR")) {
    const change = changes(measured, result);
    return {
      action: "Provisional only",
      reason:
        "No current power recorded. " +
        quality +
        (change
          ? " From the measurement: " + change + "."
          : " Matches the measurement."),
    };
  }
  if (has("W5_GOOD_VA"))
    return {
      action: "Keep current",
      reason: "Good vision with current glasses is marked.",
    };
  if (has("W6_LOW_CONFIDENCE"))
    return { action: "Recheck", reason: quality + " Current power held." };

  const change = changes(current, result);
  const why = [quality];
  if (!different(current, measured))
    why.push("Current and measured powers agree.");
  else {
    if (has("W8_SMALL_SPHERE"))
      why.push(
        measured.sph === current.sph
          ? "Sphere unchanged."
          : "Only 0.25 D between spheres.",
      );
    else if (has("W9_LARGE_SPHERE"))
      why.push("A larger sphere gap allows a bigger step, within limits.");
    else if (has("W10_YOUNGER_SPHERE"))
      why.push(
        "Under 40: start halfway towards the measured sphere, then limit the step.",
      );
    else
      why.push(
        result.sph === current.sph
          ? "The weighted sphere change rounds to zero."
          : "A partial sphere change, rounded to 0.25 D.",
      );
    if (has("W11_YOUNGER_CYLINDER"))
      why.push("A small first cylinder is included.");
    if (has("W12_HIGH_CYLINDER_AXIS"))
      why.push(
        "High cylinder: keep the established axis for a small difference.",
      );
    if (
      change &&
      current.sph === result.sph &&
      (has("W9_LARGE_SPHERE") || has("W10_YOUNGER_SPHERE"))
    )
      why.push("Sphere retained.");
    if (
      change &&
      current.cyl &&
      result.cyl === current.cyl &&
      result.axis === current.axis
    )
      why.push("Cylinder and axis retained.");
    if (
      !change &&
      !has("W12_HIGH_CYLINDER_AXIS") &&
      (current.cyl || measured.cyl)
    )
      why.push("No cylinder or axis change after weighting and rounding.");
  }
  return {
    action: change ? "Trial: " + change : "Keep current",
    reason: why.join(" "),
  };
}

function explainAdd(input, output) {
  const value = output.readingAdd;
  const trace = output.trace.add;
  if (trace.includes("RETAIN_ENTERED_ADD")) {
    const conflict = finite(input.objectiveAdd) && input.objectiveAdd !== value;
    return {
      label: "Near",
      action: conflict ? "Check difference" : "Keep current",
      reason:
        "Current add retained" +
        (value === 0 ? " (explicit zero)" : "") +
        "." +
        (conflict
          ? " Measured add " +
            power(input.objectiveAdd) +
            " differs. Check at the usual working distance."
          : ""),
    };
  }
  if (trace.includes("MEASURED_ADD"))
    return {
      label: "Near",
      action: "Measured add",
      reason:
        "No current add entered. Check this value at the usual working distance.",
    };
  if (!finite(value)) return null;
  return {
    label: "Near",
    action: "Age estimate only",
    reason:
      "Neither add was entered." +
      (trace.includes("FRAILTY_INCREMENT")
        ? " Frail adds 0.25 D in this model."
        : "") +
      " Check near tasks and working distance.",
  };
}

// Re-run with just one modifier omitted. Do not attribute a change to a switch
// merely because it was on: rounding and higher-priority decisions often mask it.
function contextEffects(input, output) {
  const effects = [];
  for (const [key, label] of [
    ["precise", "Exacting"],
    ["health", "Frail"],
    ["calm", "Relaxed"],
    ["repeat", "Returning patient"],
  ]) {
    const setting = input.context[key];
    if (setting !== true && !(key === "repeat" && setting === false)) continue;
    const other = computePrescriptionCase({
      ...input,
      context: { ...input.context, [key]: null },
    });
    const changed = [];
    if (different(output.rightEye, other.rightEye)) changed.push("RE");
    if (different(output.leftEye, other.leftEye)) changed.push("LE");
    if (output.readingAdd !== other.readingAdd) changed.push("near");
    if (changed.length)
      effects.push(
        label +
          (key === "repeat" ? (setting ? " (yes)" : " (no)") : "") +
          " affects " +
          (changed.length === 3
            ? "both eyes and near"
            : changed.join(" and ")) +
          ".",
      );
  }
  return effects;
}

export function estimateSummary(input, output) {
  const rows = [],
    warnings = [];
  if (!output.confidence) return { rows, warnings: output.review, notes: [] };
  const simple = input.context.simple;
  const hold = output.trace.right.includes("W1_LARGE_DISCREPANCY");
  let recheck = false,
    projected = false,
    plusCylinder = false;
  for (const [key, side, label] of [
    ["Right", "right", "RE"],
    ["Left", "left", "LE"],
  ]) {
    const existing = input["current" + key + "Eye"];
    const reading = input["objective" + key + "Eye"];
    const current = displayEye(existing, simple),
      measured = displayEye(reading, simple);
    if (!finite(current.sph) && !finite(measured.sph)) continue;
    projected ||= Boolean(existing?.cyl || reading?.cyl);
    plusCylinder ||= existing?.cyl > 0 || reading?.cyl > 0;
    const confidence = output.confidence[side];
    if (finite(measured.sph) && confidence.quality < 1) recheck = true;
    rows.push({
      label,
      ...explainEye(
        current,
        measured,
        output[side + "Eye"],
        output.trace[side],
        confidence,
      ),
    });
  }
  const near = explainAdd(input, output);
  if (near) rows.push(near);
  if (!rows.length) return { rows, warnings, notes: [] };
  if (hold)
    warnings.push("Large difference: recheck both eyes before any change.");
  else if (recheck)
    warnings.push("Confirm the measurement before relying on this estimate.");
  if (output.confidence.right.age < 18)
    warnings.push("Child: confirm refraction and clinical context.");
  const notes = contextEffects(input, output);
  if (simple && projected)
    notes.unshift(
      "Rounded spherical equivalents. The full measurements still count for the large difference check.",
    );
  else if (plusCylinder)
    warnings.push("Changes shown in minus cylinder notation.");
  if (rows.some((row) => row.action.startsWith("Trial:")))
    notes.push("Compare vision and comfort with the current glasses.");
  return { rows, warnings, notes };
}
