// Original PDF components, shared Lottie player, separate narration clock.
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const sharp = require("sharp");
sharp.cache(false);
const ROOT = path.resolve(__dirname, "..");
const WORK = process.env.CATARACT_WORK_DIR || path.join(ROOT, "tmp/cataract");
const INPUT = path.join(WORK, "layers");
const OUT = path.join(ROOT, "public/scrolly/conditions/cataract");
const W = 1169,
  H = 1280,
  FPS = 30;
const c = (k) => ({ a: 0, k });
const keys = (values) => ({
  a: 1,
  k: values.map(([t, v], i) => ({
    t,
    s: Array.isArray(v) ? v : [v],
    ...(i < values.length - 1
      ? {
          e: Array.isArray(values[i + 1][1])
            ? values[i + 1][1]
            : [values[i + 1][1]],
          i: { x: [0.667], y: [0.667] },
          o: { x: [0.333], y: [0.333] },
        }
      : {}),
  })),
});
const fade = (at, duration = 15) =>
  at === 0
    ? c(100)
    : keys([
        [0, 0],
        [at, 0],
        [at + duration, 100],
      ]);
const assets = new Map();
const compositions = new Map();
let gesturePaths;
let layers, end, bg;
function image(name, x, y, width, options = {}) {
  const asset = assets.get(name);
  if (!asset) throw Error(`Missing source component ${name}`);
  const height = (asset.h * width) / asset.w;
  const layer = {
    ddd: 0,
    ty: 2,
    ind: layers.length + 1,
    nm: options.name || name,
    refId: name,
    sr: 1,
    ks: {
      o: options.o || c(100),
      r: c(0),
      p: c([x + width / 2, y + height / 2, 0]),
      a: c([asset.w / 2, asset.h / 2, 0]),
      s: c([(width / asset.w) * 100, (width / asset.w) * 100, 100]),
    },
    ao: 0,
    ip: 0,
    op: end,
    st: 0,
    bm: 0,
  };
  layers.unshift(layer);
  return { layer, width, height, x, y };
}
function sourceInBox(name, box, at = 0, options = {}) {
  const asset = assets.get(name),
    [x, y, width, height] = box;
  const scale = Math.min(width / asset.w, height / asset.h);
  return image(
    name,
    x + (width - asset.w * scale) / 2,
    y + (height - asset.h * scale) / 2,
    asset.w * scale,
    { o: fade(at), ...options },
  );
}
function background(color) {
  layers.push({
    ddd: 0,
    ty: 1,
    ind: 999,
    nm: "Full stage background",
    sw: W,
    sh: H,
    sc: color,
    sr: 1,
    ks: {
      o: c(100),
      r: c(0),
      p: c([W / 2, H / 2, 0]),
      a: c([W / 2, H / 2, 0]),
      s: c([100, 100, 100]),
    },
    ip: 0,
    op: end,
    st: 0,
    bm: 0,
  });
}
// Move the original Bezier points and their handles together. Everything up to
// the wrist, including the silhouette hiding the clipboard, stays registered.
function wristPose(curve, degrees, asset) {
  const [left, top, width, height] = asset.sourceBox;
  const points = curve.map(([x, y]) => {
    const weight = Math.max(0, Math.min(1, (x - 215) / 6));
    const angle =
      ((degrees * Math.PI) / 180) * weight * weight * (3 - 2 * weight);
    const dx = x - 215,
      dy = y - 193;
    return [
      ((215 + dx * Math.cos(angle) - dy * Math.sin(angle) - left) * asset.w) /
        width,
      ((193 + dx * Math.sin(angle) + dy * Math.cos(angle) - top) * asset.h) /
        height,
    ];
  });
  const shape = { c: true, v: [], i: [], o: [] };
  const delta = (handle, vertex) => handle.map((value, i) => value - vertex[i]);
  for (let i = 0; i < points.length - 1; i += 3) {
    shape.v.push(points[i]);
    shape.i.push(delta(points[i ? i - 1 : points.length - 2], points[i]));
    shape.o.push(delta(points[i + 1], points[i]));
  }
  return shape;
}

function historyActor(name, x, y, width) {
  // Face the two speakers towards each other, on the side indicated by each
  // original PDF balloon. Only the people are mirrored, including the gesture.
  const { layer } = image(name, x, y, width);
  layer.ks.s.k[0] *= -1;
  return layer;
}

// The Illustrator boards use 1169 x 1280 stage coordinates. The actors
// share one enlargement, including the original animated hand and its cuff.
let savedGesture;
function examinerGesture(body, secondAt) {
  const asset = assets.get("history-examiner-arm");
  const poses = [
    [0, 0],
    [65, -13],
    [115, 0],
    [secondAt, 0],
    [secondAt + 55, -11],
    [secondAt + 110, 0],
  ];
  layers.unshift({
    ty: 4,
    ind: layers.length + 1,
    nm: "Examiner gestures at the wrist",
    ks: body.ks,
    ip: 0,
    op: end,
    st: 0,
    sr: 1,
    bm: 0,
    shapes:
      savedGesture ||
      gesturePaths
        .slice()
        .reverse()
        .map(({ fill, curve }) => ({
          ty: "gr",
          it: [
            {
              ty: "sh",
              ks: keys(
                poses.map(([t, angle]) => [t, wristPose(curve, angle, asset)]),
              ),
            },
            {
              ty: "fl",
              c: c(
                fill
                  .slice(1)
                  .match(/../g)
                  .map((hex) => parseInt(hex, 16) / 255),
              ),
              o: c(100),
              r: 1,
            },
            {
              ty: "tr",
              p: c([0, 0]),
              a: c([0, 0]),
              s: c([100, 100]),
              r: c(0),
              o: c(100),
            },
          ],
        })),
  });
}

function history(mode, secondAt) {
  const method = mode === "method";
  const urgent = mode === "refer";
  const [dx, dy] = method ? [0, 0] : urgent ? [202.03, 31.02] : [197.85, 23.93];
  const examiner = [525.51 + dx, 380.64 + dy, 580.14];
  const body = historyActor("history-examiner", ...examiner);
  if (method) examinerGesture(body, secondAt);
  else historyActor("history-examiner-arm", ...examiner);
  const [px, py] = method
    ? [84.69, 493.36]
    : urgent
      ? [94.21, 524.38]
      : [90.04, 517.28];
  historyActor("history-patient", px, py, 608.09);

  if (method) {
    image("bubble-examiner-time", 280, 18, 514, { o: fade(12) });
    image("bubble-examiner-lower", 280, 250, 514, {
      o: fade(secondAt),
    });
    return;
  }

  // Each opaque answer and its stroke share one silhouette.
  function reply(text, border, y, at) {
    image(text, 436, y, 400, { o: fade(at) });
    image(border, 436, y, 400, { o: fade(end - 30) });
  }
  function anatomy(name, x, y, at) {
    image(name, x / 1.5, y / 1.5, assets.get(name).w / 1.5, { o: fade(at, 8) });
  }
  const verdict = end - 30;
  if (urgent) {
    reply("bubble-urgent-sudden", "history-red-top", 300, 5);
    reply("bubble-urgent-pain", "history-red-bottom", 566, secondAt);
    image("badge-other-cause", 779.5, 242.4, 166, { o: fade(verdict) });
    // The nearer eye must stay in front of the overlapping posterior view.
    anatomy("history-back", 723, 375, 93);
    anatomy("history-front", 666, 405, 78);
    anatomy("history-front", 666, 834, 354);
  } else {
    reply("bubble-patient-time", "history-green-top", 295, 5);
    reply("bubble-patient-eyes", "history-green-bottom", 558, secondAt);
    image("badge-cataract", 768.97, 227.39, 177.12, { o: fade(verdict) });
  }
}

// Adapt only this copy of a guide. Other lessons still play the full originals.
function selectExcerpt(original, sourceId) {
  switch (sourceId) {
    case 2: {
      // Keep the examiner's distance ruler and replace the eyes inset with
      // the reading chart from the next Near Vision animation.
      original.layers = original.layers.filter((l) => l.ind > 3);
      break;
    }
    case 3:
      original.layers = original.layers.filter((l) => l.nm.startsWith("3"));
      break;
    case "reflex-findings": {
      const alert = original.layers.find((l) => l.ind === 7);
      alert.ks.p = c([795.7, 455.2, 0]);
      // Keep just the reflexes and their indicators over the full stage grey.
      original.layers = original.layers.filter((l) =>
        [7, 9, 10, 11, 12, 13].includes(l.ind),
      );
      // Show the entire comparison as soon as the second cue starts.
      for (const layer of original.layers) layer.ks.o = c(100);
      break;
    }
    case "pupil-cataract": {
      // PEC animates the three rows in sequence, then shows all the results.
      // Give the normal row its own result and keep it visible during referral.
      original.layers = original.layers.filter((l) => l.ind <= 6);
      original.layers.find((l) => l.refId === "fundus-0").ks.o = fade(130, 12);
      original.layers.find((l) => l.refId === "icon-tick").ks.o = fade(136, 12);
      break;
    }
    case "pupil-referral":
      original.layers = original.layers.filter((l) => l.ind >= 7);
      break;
    case 6:
      original.layers = original.layers.filter(
        (l) => l.nm !== "fundus/fundus.ai",
      );
      break;
  }
}
async function reuse(
  { guide, id: sourceId, from = 0, to, holdAfter },
  start,
  stop,
) {
  const file = "/scrolly/coreexam/" + guide + "/data.json";
  const original = JSON.parse(
    await fs.readFile(path.join(ROOT, "public", file)),
  );
  selectExcerpt(original, sourceId);
  const prefix = "reuse-" + sourceId + "-";
  const ids = new Map(original.assets.map((a) => [a.id, prefix + a.id]));
  const remap = (list) =>
    list.forEach((l) => {
      if (l.refId) l.refId = ids.get(l.refId);
    });
  const used = new Set();
  function dependencies(list) {
    for (const l of list) {
      if (!l.refId || used.has(l.refId)) continue;
      used.add(l.refId);
      const asset = original.assets.find((a) => a.id === l.refId);
      if (asset?.layers) dependencies(asset.layers);
    }
  }
  dependencies(original.layers);
  remap(original.layers);
  for (const a of original.assets.filter((a) => used.has(a.id))) {
    a.id = ids.get(a.id);
    if (a.layers) {
      remap(a.layers);
      compositions.set(a.id, a);
    } else if (a.p) {
      const name = a.id + path.extname(a.p);
      await fs.copyFile(
        path.resolve(ROOT, "public", "." + path.dirname(file), a.u || "", a.p),
        path.join(OUT, "images", name),
      );
      assets.set(a.id, { ...a, u: "../images/", p: name, e: 0 });
    }
  }
  const id = prefix + "scene";
  compositions.set(id, {
    id,
    layers: original.layers,
    w: original.w,
    h: original.h,
  });
  // Centre the response rows with even space above and below. Leave room
  // for the Replay control on narrow screens.
  const factor =
    Math.min(W / original.w, H / original.h) *
    (guide === "pupils-pec/6" ? 0.88 : 1);
  layers.unshift({
    ty: 0,
    ddd: 0,
    ind: layers.length + 1,
    nm: "Detailed guide: " + file,
    refId: id,
    sr: 1,
    ks: {
      o: sourceId === "reflex-findings" ? c(100) : fade(start, 9),
      r: c(0),
      p: c([W / 2, H / 2, 0]),
      a: c([original.w / 2, original.h / 2, 0]),
      s: c([factor * 100, factor * 100, 100]),
    },
    tm: keys([
      // Lottie resolves time remapping in the parent composition's frame rate.
      [start, from / FPS],
      // Preserve the top demonstration. Speed up just the lower X example
      // and leave its result visible until the next spoken cue.
      ...(sourceId === "reflex-exam"
        ? [
            [240, 240 / FPS],
            [350, 432 / FPS],
            [360, 449 / FPS],
          ]
        : []),
      [holdAfter ?? stop - 1, (to ?? Math.round(original.op) - 1) / FPS],
      ...(holdAfter ? [[stop - 1, to / FPS]] : []),
    ]),
    ip: start,
    op: sourceId === "reflex-exam" ? stop : Math.min(stop + 9, end),
    st: 0,
    w: original.w,
    h: original.h,
  });
}
function introduction(frames) {
  // Use the examiner's original pointing arm, rotating at her elbow.
  image("va-examiner", 616, 209, 480);
  const pointer = image("va-pointer", 412, 412, 268).layer;
  // Align the centres of the two 30-unit elbow arcs at both scales.
  pointer.ks.a = c([404, 332, 0]);
  pointer.ks.p = c([616 + (31 * 480) / 417, 209 + (342 * 480) / 417, 0]);
  pointer.ks.r = keys([
    [0, 4],
    [50, 14],
    [frames[1], 14],
    [frames[1] + 35, -15],
    [frames[2], -15],
    [frames[2] + 35, -46],
  ]);
  sourceInBox("badge-cataract", [76, 140, 270, 270], 40);
  sourceInBox("badge-other-cause", [76, 480, 270, 270], frames[1]);
  for (const [i, name] of [
    "history-front",
    "history-back",
    "ure-flat",
  ].entries())
    sourceInBox(name, [28 + i * 190, 824, 185, 185], frames[2] + i * 31);
}

// Trim origins of the individual layers from Cataract-19.ai, boards 04, 07 and 08.
const acuityArt = {
  "va-chart": [253, 301],
  "va-question": [831, 339],
  "va-examiner": [447, 339],
  "va-pointer": [276, 515],
  "va-response": [132, 862],
  "va-patient": [203, 701],
  "va-no-gain": [779, 686],
  "va-near-down": [779, 970],
  "va-distance-down": [776, 285],
  "va-pinhole": [145, 676],
  "va-distance": [145, 106],
  "va-near": [149, 947],
  "va-glasses": [929, 878],
  "va-up": [799, 872],
  "va-repeat": [203, 851],
  "va-test": [655, 219],
  "va-distance-large": [199, 215],
  "va-direction-brown": [65, 723],
};
function acuityLayer(name, at = 0) {
  const [x, y] = acuityArt[name];
  const width =
    {
      "va-pointer": 233,
      "va-examiner": 417,
      "va-patient": 349,
      "va-direction-brown": 69,
    }[name] ?? assets.get(name).w;
  return image(name, x, y, width, { o: fade(at) }).layer;
}

function distanceVision() {
  acuityLayer("va-chart");
  acuityLayer("va-examiner");
  function pivot(name, x, y, poses) {
    const layer = acuityLayer(name);
    const [left, top] = acuityArt[name];
    const scale = layer.ks.s.k[0] / 100;
    layer.ks.a = c([(x - left) / scale, (y - top) / scale, 0]);
    layer.ks.p = c([x, y, 0]);
    layer.ks.r = keys(poses);
    const lift = layer.ks.r.k.at(-2);
    lift.o = { x: [0.36], y: [0] };
    lift.i = { x: [0.64], y: [1] };
    return layer;
  }
  pivot("va-pointer", 478, 681, [
    [0, -16],
    [12, -16],
    [71, 0],
  ]);
  acuityLayer("va-question", 60);
  // Restore the original illustrated, pointing forearm and elbow pivot.
  const response = pivot("va-response", 222, 1080, [
    [0, -65],
    [117, -65],
    [189, 0],
  ]);
  // Round out the extended forearm under the original hand. Contract this
  // contour into the artwork about the same elbow as the patient lifts it.
  const contour = keys([
    [117, [100, 100, 100]],
    [189, [75, 75, 100]],
  ]);
  const lift = response.ks.r.k[1];
  Object.assign(contour.k[0], { i: lift.i, o: lift.o });
  layers.splice(1, 0, {
    ty: 4,
    ind: layers.length + 1,
    nm: "Extended forearm",
    ks: { ...response.ks, s: contour },
    shapes: [
      {
        ty: "sh",
        ks: c({
          c: true,
          v: [
            [18, 126],
            [61, 126],
            [115, 198],
            [62, 237],
          ],
          i: [
            [0, 31],
            [0, 0],
            [-19, -25],
            [26, 35],
          ],
          o: [
            [0, 0],
            [5, 14],
            [26, 35],
            [-23, -30],
          ],
        }),
      },
      { ty: "fl", c: c([179 / 255, 97 / 255, 27 / 255]), o: c(100), r: 1 },
    ],
    ip: 0,
    op: end,
    st: 0,
    sr: 1,
  });
  // The sleeve and upper arm stay fixed on the shoulder as the forearm rotates.
  // Trace the outer edge in the patient's own image coordinates.
  const patient = acuityLayer("va-patient");
  layers.unshift({
    ty: 4,
    ind: layers.length + 1,
    nm: "Patient upper arm and sleeve",
    ks: patient.ks,
    shapes: [
      {
        ty: "sh",
        ks: c({
          c: true,
          v: [
            [114, 481],
            [22, 559],
            [-20, 698],
            [108, 732],
            [100, 545],
          ],
          i: [
            [0, 0],
            [20, -45],
            [14, -48],
            [-38, -2],
            [0, 0],
          ],
          o: [
            [-44, 20],
            [-19, 42],
            [-2, 9],
            [-4, -42],
            [0, 0],
          ],
        }),
      },
      { ty: "fl", c: c([161 / 255, 75 / 255, 16 / 255]), o: c(100), r: 1 },
      {
        ty: "sh",
        ks: c({
          c: true,
          v: [
            [-11, 694],
            [103, 717],
            [38, 828],
            [-17, 770],
          ],
          i: [
            [-2, 23],
            [0, 0],
            [44, 0],
            [0, 33],
          ],
          o: [
            [0, 0],
            [-3, 66],
            [-34, 0],
            [0, -20],
          ],
        }),
      },
      { ty: "fl", c: c([179 / 255, 97 / 255, 27 / 255]), o: c(100), r: 1 },
    ],
    ip: 0,
    op: end,
    st: 0,
    sr: 1,
  });
  acuityLayer("va-direction-brown", 189);
}

// One full-size guide excerpt per spoken cue. Keep source IDs stable so a
// partial build cannot replace the images belonging to another examination.
const techniques = {
  pinhole: [{ id: 1, guide: "visualacuity/03TestWithPinholeOrGlasses/2" }],
  near: [{ id: 2, guide: "visualacuity/05NearVision/1" }],
  "front-method": [
    {
      id: 3,
      from: 180,
      guide: "frontofeye/01ObservationandMagnifiedExamination/2",
    },
    {
      id: "front-compare",
      guide: "frontofeye/01ObservationandMagnifiedExamination/1",
    },
  ],
  "pupils-method": [
    { id: 4, guide: "pupils-pec/4" },
    { id: "consensual", guide: "pupils-advanced/11" },
  ],
  "reflex-method": [
    { id: "reflex-exam", guide: "fundalreflex/exam/3" },
    { id: "reflex-findings", guide: "fundalreflex/findings/2", from: 333 },
  ],
  "fundoscopy-method": [
    // Stop at the correctly aligned approach, before the red error examples.
    {
      id: 6,
      guide: "ophths/DO/02PositioningandFlightPath/4",
      to: 249,
      holdAfter: 249,
    },
  ],
};

async function showTechnique(art, frames) {
  const excerpts = techniques[art];
  if (excerpts.length !== frames.length)
    throw Error("Missing guide excerpt for " + art);
  for (const [index, excerpt] of excerpts.entries()) {
    await reuse(excerpt, frames[index], frames[index + 1] ?? end);
  }
  if (art === "near") sourceInBox("reading-chart", [65, 118, 662, 360], 62);
}

function comparisonFrame(
  category,
  [x, y, width, height],
  at,
  size = width > 600 ? 144 : 120,
  drop = 0,
) {
  const stroke = 10;
  const colour =
    category === "cataract"
      ? [6 / 255, 253 / 255, 1 / 255]
      : [253 / 255, 3 / 255, 0];
  layers.unshift({
    ty: 4,
    ind: layers.length + 1,
    nm: "Finding: " + category,
    ks: {
      o: fade(at),
      r: c(0),
      p: c([x + width / 2, y + height / 2, 0]),
      a: c([0, 0, 0]),
      s: c([100, 100, 100]),
    },
    shapes: [
      { ty: "rc", p: c([0, 0]), s: c([width, height]), r: c(54) },
      {
        ty: "st",
        c: c(colour),
        o: c(100),
        w: c(stroke),
        lc: 2,
        lj: 2,
      },
    ],
    ip: 0,
    op: end,
    st: 0,
    sr: 1,
  });
  const badge = sourceInBox(
    "badge-" + category,
    [x + width - size * 0.77, y - size * 0.42 + drop, size, size],
    at,
  ).layer;
  // The embedded ring scales with the artwork. Trace its centreline with
  // the frame's stroke so the weight is identical even on smaller badges.
  const diameter = (size * 284) / 328;
  layers.unshift({
    ty: 4,
    ind: layers.length + 1,
    nm: "Ring: " + category,
    ks: { ...badge.ks, a: c([0, 0, 0]), s: c([100, 100, 100]) },
    shapes: [
      { ty: "el", p: c([0, 0]), s: c([diameter, diameter]), d: 1 },
      { ty: "st", c: c(colour), o: c(100), w: c(stroke), lc: 2, lj: 2 },
    ],
    ip: 0,
    op: end,
    st: 0,
    sr: 1,
  });
}

// Anchor alternatives to the upper right of the specific finding.
function causeIcons(name, right, top, size, at) {
  assets
    .get(name)
    .symbols.forEach((id, i) =>
      sourceInBox(id, [right - (i + 1) * size, top, size, size], at),
    );
}
function frontComparison(second) {
  for (const [column, kind] of ["cataract", "refer"].entries()) {
    const x = 36 + column * 582;
    const at = column ? second : 10;
    for (let i = 0; i < 2; i++) {
      const name = "front-" + kind + "-" + (i + 1);
      const y = 373 + 328 * i;
      image(name, x + 27, y, 462, { o: fade(at + i * 28) });
      if (column) causeIcons(name, x + 477, y - 68, 95, at + i * 28 + 10);
    }
    comparisonFrame(
      column ? "other-cause" : "cataract",
      [x, 258, 516, 726],
      at + 60,
    );
  }
}
// A sliver of the hair layer survives along the lighter face's left edge.
// Follow the original rounded temple in that artwork's own coordinates.
function coverTemple(x, top, scale) {
  layers.unshift({
    ty: 4,
    ind: layers.length + 1,
    nm: "Left temple",
    ks: {
      o: c(100),
      r: c(0),
      p: c([x, top - 28 * scale, 0]),
      a: c([0, 0, 0]),
      s: c([100 * scale, 100 * scale, 100]),
    },
    shapes: [
      {
        ty: "sh",
        ks: c({
          c: true,
          v: [
            [29, 55],
            [19.3, 88],
            [19.3, 108],
            [35, 108],
            [35, 55],
          ],
          i: [
            [0, 0],
            [0, -12],
            [0, 0],
            [0, 0],
            [0, 0],
          ],
          o: [
            [-6.6, 10],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
          ],
        }),
      },
      { ty: "fl", c: c([246 / 255, 200 / 255, 165 / 255]), o: c(100), r: 1 },
    ],
    ip: 0,
    op: end,
    st: 0,
    sr: 1,
  });
}

function fundusComparison(second) {
  // Two hazy views, four other findings. All six crops share one eye scale.
  for (let i = 0; i < 2; i++)
    image("fundus-hazy-" + (i + 1), 90, 375 + i * 291, 281);
  for (let i = 0; i < 4; i++)
    image(
      "fundus-view-" + (i + 1),
      487 + (i % 2) * 314,
      375 + Math.floor(i / 2) * 291,
      281,
    );
  comparisonFrame("cataract", [40, 312, 381, 662], 64);
  comparisonFrame("other-cause", [452, 312, 666, 662], second + 46, 120);
  sourceInBox("symbol-fundus-refer-1-0", [895, 261, 120, 120], second + 46);
}
async function compose(stage) {
  const art = stage.art;
  const frames = stage.cues.map((cue) => cue.offset * FPS);
  if (techniques[art]) return showTechnique(art, frames);
  switch (art) {
    case "introduction":
      return introduction(frames);
    case "history-method":
      return history("method", frames[1]);
    case "history-gradual":
      return history("cataract", frames[1]);
    case "history-urgent":
      return history("refer", frames[1]);
    case "distance":
      return distanceVision();
    case "acuity-results":
      acuityLayer("va-distance");
      acuityLayer("va-pinhole");
      acuityLayer("va-near");
      acuityLayer("va-distance-down", 26);
      acuityLayer("va-no-gain", 104);
      acuityLayer("va-near-down", 63);
      comparisonFrame("cataract", [65, 74, 1039, 1130], 158, 174, 24);
      return;
    case "refraction":
      acuityLayer("va-distance-large");
      acuityLayer("va-test");
      acuityLayer("va-repeat");
      acuityLayer("va-up", 25);
      acuityLayer("va-glasses", 94);
      comparisonFrame("other-cause", [65, 74, 1039, 1130], 152, 174, 24);
      return;
    case "front-comparison":
      return frontComparison(frames[1]);
    case "pupils-response":
      await reuse(
        {
          id: "pupil-cataract",
          guide: "pupils-pec/6",
          to: 150,
          holdAfter: frames[1] - 19,
        },
        0,
        end,
      );
      await reuse(
        { id: "pupil-referral", guide: "pupils-pec/6", from: 107, to: 404 },
        frames[1],
        end,
      );
      return;
    case "reflex-opacity":
      for (let i = 0; i < 4; i++)
        sourceInBox(
          "reflex-cataract-" + (i + 1),
          [128 + (i % 2) * 453, 264 + Math.floor(i / 2) * 389, 457, 365],
          4 + i * 16,
        );
      comparisonFrame("cataract", [93, 211, 983, 858], 99);
      return;
    case "reflex-comparison":
      for (let i = 0; i < 2; i++) {
        const name = "reflex-refer-" + (i + 1);
        // Both original faces are 721 × 255 at x=19. The top padding
        // differs between the source layers and is not part of the face.
        const top = 303 + i * 390;
        const scale = 900 / 833;
        const padding = i ? 28 : 62;
        const x = (W - 759 * scale) / 2;
        image(name, x, top - padding * scale, 900);
        if (i === 1) coverTemple(x, top, scale);
        // Both faces use the same two badges, including the same padding.
        causeIcons("reflex-refer-1", 1050, top - 75, 158, frames[1]);
      }
      comparisonFrame("other-cause", [68, 145, 1033, 990], frames[1] + 20);
      return;
    case "fundoscopy-comparison":
      return fundusComparison(frames[1]);
    default:
      throw new Error("Unknown cataract scene: " + art);
  }
}
async function main() {
  const config = await import(
    pathToFileURL(path.join(ROOT, "public/js/cataractScroll.js")).href
  );
  const historyOnly = process.argv.includes("--history-only");
  const firstTwoSections = process.argv.includes("--through-acuity");
  const examsOnly = process.argv.includes("--exams-only");
  const packagedBuild = process.argv.includes("--packaged");
  const partial = historyOnly || firstTwoSections || examsOnly || packagedBuild;
  const stages = config.CATARACT_STAGES.slice(
    0,
    historyOnly ? 4 : firstTwoSections ? 9 : undefined,
  );
  const names = [];
  if (examsOnly || packagedBuild) {
    // Reuse the packaged PDF artwork and the cause markers for each finding.
    const provenance = JSON.parse(
      await fs.readFile(path.join(OUT, "provenance.json")),
    );
    const packaged = new Set(await fs.readdir(path.join(OUT, "images")));
    for (const [id, source] of Object.entries(provenance.assets)) {
      const p = id + ".webp";
      if (!/^(front-|pupil-|reflex-|fundus-|symbol-)/.test(id)) continue;
      if (!packaged.has(p)) continue;
      const meta = await sharp(path.join(OUT, "images", p)).metadata();
      assets.set(id, {
        id,
        w: meta.width,
        h: meta.height,
        p,
        u: "../images/",
        e: 0,
        sourceBox: source.box,
        symbols: source.symbols,
        arrows: source.arrows,
      });
    }
  }
  if (partial && !examsOnly) {
    // Keep the authored wrist poses without requiring the source PDF.
    const first = JSON.parse(await fs.readFile(path.join(OUT, "1/data.json")));
    savedGesture = first.layers.find(
      (l) => l.nm === "Examiner gestures at the wrist",
    ).shapes;
  } else if (!partial) {
    gesturePaths = JSON.parse(
      await fs.readFile(path.join(INPUT, "history-gesture.json")),
    );
    const manifest = JSON.parse(
      await fs.readFile(path.join(INPUT, "manifest.json")),
    );
    await fs.mkdir(path.join(OUT, "images"), { recursive: true });
    // Convert only components referenced by the scenes. Keep source rasters
    // sharp enough for phone/iPad display and all source proportions unchanged.
    names.push(
      ...Object.keys(manifest).filter(
        (n) => !/^method-[1-6]$|^(cataract|refer)-[1-6]$/.test(n),
      ),
    );
    for (const name of names) {
      const dest = path.join(OUT, "images", name + ".webp");
      // These corrected layers are now authored directly in images/.
      const authored =
        /^(badge-(cataract|other-cause)|bubble-patient-(time|eyes)|front-(cataract|refer)-[12])$/;
      if (!authored.test(name)) {
        let raster = sharp(path.join(INPUT, name + ".svg"));
        if (name.startsWith("symbol-")) raster = raster.trim();
        await raster.webp({ quality: 94, alphaQuality: 100 }).toFile(dest);
      }
      const meta = await sharp(dest).metadata();
      assets.set(name, {
        id: name,
        w: meta.width,
        h: meta.height,
        u: "../images/",
        p: name + ".webp",
        e: 0,
        sourceBox: manifest[name].box,
        symbols: manifest[name].symbols || [],
        arrows: manifest[name].arrows || [],
      });
    }
  }
  const overlays = [
    ...Object.keys(acuityArt),
    "bubble-examiner-lower",
    "bubble-urgent-sudden",
    "bubble-urgent-pain",
    "history-front",
    "history-back",
    "history-green-top",
    "history-green-bottom",
    "history-red-top",
    "history-red-bottom",
  ];
  if (examsOnly)
    overlays.splice(0, overlays.length, "badge-cataract", "badge-other-cause");
  else if (partial)
    overlays.push(
      "symbol-glasses",
      "history-examiner",
      "history-examiner-arm",
      "history-patient",
      "bubble-examiner-time",
      "bubble-patient-time",
      "bubble-patient-eyes",
      "badge-cataract",
      "badge-other-cause",
    );
  if (!examsOnly) overlays.push("ure-flat");
  if (!firstTwoSections && !historyOnly)
    overlays.push(
      "fundus-hazy-1",
      "fundus-hazy-2",
      ...Array.from({ length: 4 }, (_, i) => "fundus-view-" + (i + 1)),
    );
  if (!examsOnly && !historyOnly) {
    const chart = path.join(
      ROOT,
      "public/scrolly/coreexam/visualacuity/05NearVision/2/images/img_6.png",
    );
    await sharp(chart)
      .resize(1324)
      .webp({ lossless: true })
      .toFile(path.join(OUT, "images/reading-chart.webp"));
    overlays.push("reading-chart");
  }
  for (const id of overlays) {
    const p = id + ".webp";
    const { width: w, height: h } = await sharp(
      path.join(OUT, "images", p),
    ).metadata();
    assets.set(id, { id, w, h, u: "../images/", p, e: 0 });
  }
  const allUsed = new Set();
  for (const [index, stage] of stages.entries()) {
    if (examsOnly && index < 9) continue;
    if (stage.source) {
      // Package the native Lottie and its original rasters for offline playback.
      const source = path.join(ROOT, "public/scrolly/coreexam", stage.source);
      const dir = path.join(OUT, String(config.CATARACT_BOARDS[index]));
      await fs.mkdir(dir, { recursive: true });
      const data = JSON.parse(
        await fs.readFile(path.join(source, "data.json")),
      );
      for (const asset of data.assets) {
        const name = "reuse-examine-" + asset.p;
        await fs.copyFile(
          path.join(source, asset.u, asset.p),
          path.join(OUT, "images", name),
        );
        asset.p = name;
        asset.u = "../images/";
      }
      await fs.writeFile(path.join(dir, "data.json"), JSON.stringify(data));
      continue;
    }
    layers = [];
    end = stage.seconds * FPS;
    if (["near", "distance", "pinhole"].includes(stage.art)) bg = "#cfc9b7";
    else if (
      stage.art === "introduction" ||
      stage.art.startsWith("history-") ||
      stage.art === "front-method" ||
      techniques[stage.art]
    )
      bg = "#e8e3d5";
    else bg = "#7b776c";
    // Extend the opaque backdrop of findings/2 across the side gutters.
    if (stage.art === "pupils-response") bg = "#5c5547";
    if (stage.art === "reflex-method") bg = "#827664";
    background(bg);
    await compose(stage);
    const used = new Set(),
      usedComps = new Set();
    function collect(list) {
      for (const l of list) {
        if (!l.refId) continue;
        if (compositions.has(l.refId)) {
          usedComps.add(l.refId);
          collect(compositions.get(l.refId).layers);
        } else used.add(l.refId);
      }
    }
    collect(layers);
    used.forEach((id) => allUsed.add(id));
    const data = {
      v: "5.13.0",
      fr: FPS,
      ip: 0,
      op: end,
      w: W,
      h: H,
      nm: `Cataract: ${stage.art}`,
      ddd: 0,
      assets: [...used]
        .map((id) => {
          const { sourceBox, symbols, arrows, ...a } = assets.get(id);
          return a;
        })
        .concat([...usedComps].map((id) => compositions.get(id))),
      layers,
      markers: [],
    };
    const dir = path.join(OUT, String(config.CATARACT_BOARDS[index]));
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, "data.json"), JSON.stringify(data));
  }
  if (packagedBuild) {
    const file = path.join(OUT, "provenance.json");
    const provenance = JSON.parse(await fs.readFile(file));
    provenance.stages = stages.map((s) => s.art);
    await fs.writeFile(file, JSON.stringify(provenance, null, 2) + "\n");
  }
  if (packagedBuild && process.argv.includes("--captions"))
    return buildCaptions(config, stages);
  if (partial) return;
  // Do not ship intermediate assets that the final scene graph does not use.
  for (const name of names)
    if (!allUsed.has(name))
      await fs.unlink(path.join(OUT, "images", name + ".webp"));
  const provenance = JSON.parse(
    await fs.readFile(path.join(INPUT, "provenance.json")),
  );
  provenance.stages = stages.map((s) => s.art);
  provenance.readingOrder =
    "Read each row from examination to the illustrated response to assessment/referral. The centre column has row-specific meaning. Row 5 shows four cataract examples.";
  await fs.writeFile(
    path.join(OUT, "provenance.json"),
    JSON.stringify(provenance, null, 2) + "\n",
  );
  await buildCaptions(config, stages);
}

async function buildCaptions(config, stages) {
  const direct = JSON.parse(
    await fs.readFile(
      path.join(
        ROOT,
        "public/narration/direct-ophthalmoscopy/full-animation/script.json",
      ),
    ),
  );
  const narration = path.join(ROOT, "public/narration/cataract/full-animation");
  await fs.mkdir(narration, { recursive: true });
  const scriptPath = path.join(narration, "script.json");
  let previous = {};
  try {
    previous = JSON.parse(await fs.readFile(scriptPath, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  // Translations of recorded cues can be authored separately from the scenes.
  // Reassociate by stable cue ID when splitting or combining replay points.
  const previousCues = new Map(
    (previous.cues || []).map((cue) => [cue.id, cue]),
  );
  const previousTitles = new Map(
    (previous.videoTitleCues || []).map((cue) => [
      cue.sourceText,
      cue.translations,
    ]),
  );
  let clock = 1;
  const cues = stages.flatMap((s) => {
    const start = clock;
    clock += s.seconds;
    if (s.art === "fundoscopy-examine") {
      return s.cues.map(({ id, offset, end }) => {
        const original = direct.cues.find((c) => c.id === id);
        const text = Object.fromEntries(
          Object.keys(config.CATARACT_LANGUAGES).map((lang) => [
            lang,
            original[lang],
          ]),
        );
        return {
          id,
          ...text,
          start: start + offset,
          end: start + end,
          endByLanguage: Object.fromEntries(
            Object.keys(text).map((lang) => [lang, start + end]),
          ),
        };
      });
    }
    return s.cues.map(({ offset, end, ...cue }, i) => ({
      ...previousCues.get(cue.id),
      ...cue,
      start: start + offset,
      end: start + end,
      endByLanguage:
        (previousCues.get(cue.id)?.start === start + offset
          ? previousCues.get(cue.id).endByLanguage
          : undefined) ??
        s.cues[i + 1]?.startByLanguage ??
        s.endByLanguage,
    }));
  });
  const script = {
    schemaVersion: 1,
    title: "Cataract",
    sourceDocument: "Cataract_Edit5.pdf",
    recordedExcerpt: {
      folder: "direct-ophthalmoscopy",
      cueIds: stages
        .find((s) => s.art === "fundoscopy-examine")
        .cues.map((c) => c.id),
      sourceStart: direct.cues.find((c) => c.id === "examine-02").start,
      sourceEnd: direct.cues.find((c) => c.id === "examine-04").end,
    },
    durationSeconds: clock,
    defaultLanguage: "en",
    languages: Object.fromEntries(
      Object.entries(config.CATARACT_LANGUAGES).map(([lang, settings]) => [
        lang,
        { ...previous.languages?.[lang], ...settings },
      ]),
    ),
    cues,
    videoTitleCues: config.CATARACT_SECTIONS.map((s, i) => ({
      sourceText: s.title,
      translations: {
        ...previousTitles.get(s.title),
        ko: config.CATARACT_SECTION_KOREAN[i],
      },
    })),
  };
  await fs.writeFile(scriptPath, JSON.stringify(script, null, 2) + "\n");
  require("./lib/pupils-caption-authoring.cjs").writeCaptions(
    script,
    narration,
  );
  console.log(
    `Built ${stages.length} original-art scenes, ${cues.length} bilingual cues, ${clock}s.`,
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
