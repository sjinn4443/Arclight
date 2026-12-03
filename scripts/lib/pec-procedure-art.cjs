// Rebuild learner-controlled illustrations from original Arclight artwork and individual props.
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const { guidingPose, setting } = require("./pec-guidance-art.cjs");
const illustrate = require("./pec-illustrated-actions.cjs");
const W = 640,
  H = 480,
  FPS = 30;
const rendered = new Set();
const apply = "public/scrolly/eyeprocedures/apply-eye-pad-shield/images/";
const make = "public/scrolly/eyeprocedures/make-eye-pad-shield/images/";
const flat = (k) => ({ a: 0, k });
const point = (x, y) => [x, y, 0];
const transform = () => ({
  o: flat(100),
  r: flat(0),
  p: flat(point(0, 0)),
  a: flat(point(0, 0)),
  s: flat([100, 100, 100]),
});
function motion(points) {
  return {
    a: 1,
    k: points.map(([t, s], i) =>
      i === points.length - 1
        ? { t, s }
        : {
            t,
            s,
            e: points[i + 1][1],
            i: { x: [0.67], y: [1] },
            o: { x: [0.33], y: [0] },
          },
    ),
  };
}
const drawings = {
  ...require("./pec-procedure-props.cjs"),
  lowerMargin:
    '<path d="M1 2Q49 51 103 2Q67 48 47 41Q18 33 1 2Z" fill="#c38579"/><path d="M4 6Q47 43 99 6" fill="none" stroke="#efb4a4" stroke-width="3"/>',
  upperMargin: '<path d="M1 30Q42 -22 103 29Q48 -1 1 30Z" fill="#ca9281"/>',
  speck: '<path d="M2 7L6 2l6 2 3 5-5 5-6-1Z" fill="#715038"/>',
  bud: '<path d="M20 17L181 61" stroke="#b39168" stroke-width="8" stroke-linecap="round"/><path d="M3 13Q2 5 12 7L36 13Q43 16 40 22Q37 27 28 24L9 20Q3 19 3 13Z" fill="#fffaf0"/><path d="M5 17Q18 22 36 22" fill="none" stroke="#d6d9d3" stroke-width="3"/>',
  dropper:
    '<g transform="rotate(21 84 65)"><rect x="58" y="3" width="59" height="71" rx="12" fill="#e4eff1"/><rect x="60" y="21" width="55" height="36" rx="3" fill="#528d94"/><path d="M67 74h40l-7 13H78Z" fill="#c5d8da"/><path d="M78 86h22l-7 20h-8Z" fill="#f5f5ee"/></g>',
  drop: '<path d="M12 0Q24 19 20 24Q14 32 6 26Q-1 21 12 0Z" fill="#6cbeda"/>',
  tube: '<g transform="rotate(28 75 64)"><path d="M44 4h72l-11 70-13 12H70L56 72Z" fill="#f7f1dc"/><path d="M50 27h62l-4 22H53Z" fill="#63969b"/><path d="M68 85h24l-9 23h-8Z" fill="#e3d1ac"/><path d="M45 6h70" stroke="#ccba9b" stroke-width="5"/></g>',
  ointment:
    '<path d="M4 6Q31 19 77 6" fill="none" stroke="#ede7b8" stroke-width="7" stroke-linecap="round"/>',
  tweezers:
    '<path d="M5 123L153 8Q163 1 168 9L181 25Q184 31 179 36L20 127L14 128L165 31L157 21L10 124Z" fill="#bccbd0"/><path d="M11 122L155 14" stroke="#f8faf6" stroke-width="3"/><path d="M20 127L175 32" stroke="#76878b" stroke-width="3"/>',
  lash: '<path d="M9 30Q22 12 7 4" fill="none" stroke="#453023" stroke-width="4" stroke-linecap="round"/>',
  bowl: '<ellipse cx="79" cy="25" rx="73" ry="20" fill="#c0d6d4"/><ellipse cx="79" cy="26" rx="64" ry="13" fill="#92c5d0"/><path d="M6 26Q14 93 77 96Q143 92 152 26Q80 56 6 26Z" fill="#6b959b"/>',
};
async function renderStage({ stage, entries, sceneDir, sources, usedImages }) {
  const sceneStart = entries[0].start,
    frames = (t) => Math.round((t - sceneStart) * FPS);
  const end = frames(entries.at(-1).end),
    layers = [],
    assets = [],
    assetCache = new Map();
  const images = path.join(sceneDir, "images"),
    folder = path.join(sceneDir, String(stage));
  fs.mkdirSync(images, { recursive: true });
  fs.mkdirSync(folder, { recursive: true });
  let start = 0,
    stop = end;
  function layer(nm, type, extra = {}) {
    const obj = {
      ty: type,
      ind: layers.length + 1,
      nm,
      sr: 1,
      ks: transform(),
      ip: start,
      op: stop,
      st: 0,
      bm: 0,
      ...extra,
    };
    layers.unshift(obj);
    return obj;
  }
  function solid(colour) {
    return layer("Scene background", 1, { sc: colour, sw: W, sh: H });
  }
  function img(name, w, h, base = "../images/") {
    usedImages.add(name);
    if (!assetCache.has(name)) {
      const id = "image" + assets.length;
      assets.push({ id, w, h, u: base, p: name, e: 0 });
      assetCache.set(name, id);
    }
    return assetCache.get(name);
  }
  function place(name, id, w, h, x, y, drawWidth) {
    const l = layer(name, 2, { refId: id });
    l.ks.p = flat(point(x, y));
    l.ks.s = flat([(100 * drawWidth) / w, (100 * drawWidth) / w, 100]);
    return l;
  }
  async function original(file, name, x, y, width) {
    sources.add(file);
    const base = path.basename(file);
    const shared =
      path.relative(folder, path.dirname(file)).split(path.sep).join("/") + "/";
    const { width: w, height: h } = await sharp(file).metadata();
    return place(name, img(base, w, h, shared), w, h, x, y, width);
  }
  async function drawing(name, w, h, x, y, width) {
    const file = name + ".webp",
      dest = path.join(images, file);
    if (!rendered.has(dest)) {
      await sharp(
        Buffer.from(
          '<svg xmlns="http://www.w3.org/2000/svg" width="' +
            w +
            '" height="' +
            h +
            '" viewBox="0 0 ' +
            w +
            " " +
            h +
            '">' +
            drawings[name] +
            "</svg>",
        ),
        { density: 144 },
      )
        .webp({ lossless: true })
        .toFile(dest);
      rendered.add(dest);
    }
    const { width: a, height: b } = await sharp(dest).metadata();
    return place(name, img(file, a, b), a, b, x, y, width);
  }
  function move(l, poses) {
    l.ks.p = motion(
      poses.map(([fraction, x, y]) => [
        Math.round(start + fraction * (stop - start - 1)),
        point(x, y),
      ]),
    );
  }
  function show(l, from = 0, to = 1) {
    l.ip = Math.round(start + from * (stop - start));
    l.op = Math.min(
      stop,
      Math.max(l.ip + 1, Math.round(start + to * (stop - start))),
    );
  }
  function turn(l, poses) {
    l.ks.r = motion(
      poses.map(([fraction, degree]) => [
        Math.round(start + fraction * (stop - start - 1)),
        [degree],
      ]),
    );
  }
  function fade(l, from, opacity = 1) {
    l.ks.o = motion([
      [start, [0]],
      [start + Math.max(1, Math.round(from * (stop - start - 1))), [0]],
      [
        start + Math.max(2, Math.round((from + 0.15) * (stop - start - 1))),
        [opacity * 100],
      ],
    ]);
  }
  function attach(parts, pivot, target, degrees, scale, mirror = false) {
    const parent = layer("Registered illustration pivot", 3);
    parent.ks.a = flat(point(...pivot));
    parent.ks.p = flat(point(...target));
    parent.ks.s = flat([(mirror ? -1 : 1) * scale * 100, scale * 100, 100]);
    parent.ks.r = flat(degrees);
    for (const part of parts) part.parent = parent.ind;
    return parent;
  }
  function openDoor(l) {
    const scale = l.ks.s.k[0];
    l.ks.a = flat(point(290, 0));
    l.ks.p = flat(point(353 + (290 * scale) / 100, 63));
    l.ks.s = motion([
      [start, [scale, scale, 100]],
      [Math.round(start + 0.63 * (stop - start)), [0.44 * scale, scale, 100]],
      [stop - 1, [0.44 * scale, scale, 100]],
    ]);
  }
  async function people() {
    solid("#aaa393");
    // The seated derivative extends the original head canvas by 640 px to its left.
    const x = 259,
      y = 62,
      s = 0.186;
    await original(
      apply + "patient-seated.webp",
      "Patient seated in the original chair",
      x,
      y,
      2000 * s,
    );
    for (const side of ["left", "right"])
      await original(
        apply + "patient-" + side + "-eye.webp",
        side + " eye",
        x + 640 * s,
        y,
        1200 * s,
      );
    const clinicianX = -8,
      clinicianY = 90,
      clinicianWidth = 355;
    await original(
      apply + "examiner.webp",
      "Explaining clinician",
      clinicianX,
      clinicianY,
      clinicianWidth,
    );
    const arm = await original(
      apply + "examiner-arm.webp",
      "Clinician gesturing",
      clinicianX,
      clinicianY,
      clinicianWidth,
    );
    arm.ks.a = flat(point(280, 358));
    const scale = clinicianWidth / 560;
    arm.ks.p = flat(point(clinicianX + 280 * scale, clinicianY + 358 * scale));
    arm.ks.r = motion([
      [start, [0]],
      [Math.round((start + stop) / 2), [-6]],
      [stop - 1, [0]],
    ]);
  }
  async function face(closed, action) {
    solid("#aaa393");
    const x = -297,
      y = -230,
      s = 1.12;
    await original(
      apply + "patient-base.webp",
      "Front of Eye patient",
      x,
      y,
      1200 * s,
    );
    for (const side of ["left", "right"]) {
      const eye = await original(
        apply + "patient-" + side + "-eye.webp",
        side + " eye",
        x,
        y,
        1200 * s,
      );
      if (closed && action === "close") show(eye, 0, 0.18);
      else if (closed) eye.ks.o = flat(0);
      if (
        [
          "wipeLower",
          "wipeUpper",
          "drops",
          "ointment",
          "pluck",
          "upperPluck",
          "lashApproach",
        ].includes(action)
      ) {
        // Keep the source upper lash contour. Shift its original iris and pupil
        // within the visible sclera rather than translating the whole eye.
        const direction = ["wipeUpper", "upperPluck"].includes(action) ? 1 : -1;
        const name =
          "gaze-" + side + "-" + (direction === 1 ? "down" : "up") + ".webp";
        const dest = path.join(images, name);
        if (!rendered.has(dest)) {
          const { data, info } = await sharp(
            apply + "patient-" + side + "-eye.webp",
          )
            .trim()
            .ensureAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true });
          const { width: w, height: h } = info,
            out = Buffer.from(data);
          const iris = new Uint8Array(w * h);
          for (let col = 0; col < w; col++) {
            let min = h,
              max = -1;
            for (let row = 0; row < h; row++) {
              const p = (row * w + col) * 4;
              if (
                data[p + 3] > 100 &&
                data[p + 1] > data[p] + 32 &&
                data[p + 1] > data[p + 2] + 32
              ) {
                min = Math.min(row, min);
                max = row;
              }
            }
            for (let row = min; row <= max; row++) iris[row * w + col] = 1;
          }
          for (let n = 0; n < w * h; n++) {
            const p = n * 4;
            if (iris[n]) out.fill(250, p, p + 3);
            const source = n - direction * Math.round(h * 0.16) * w;
            if (iris[source] && (iris[n] || data[p] > 140) && data[p + 3] > 0)
              data.copy(out, p, source * 4, source * 4 + 3);
          }
          await sharp(out, { raw: { width: w, height: h, channels: 4 } })
            .webp({ lossless: true })
            .toFile(dest);
          rendered.add(dest);
        }
        const meta = await sharp(dest).metadata();
        const [left, top] = side === "left" ? [307, 404] : [488, 412];
        eye.ks.o = flat(0);
        place(
          "Original eye looking " + (direction === 1 ? "down" : "up"),
          img(name, meta.width, meta.height),
          meta.width,
          meta.height,
          x + left * s,
          y + top * s,
          meta.width * s,
        );
      }
    }
    if (closed) {
      for (const [left, top, flip] of [
        [307, 430, false],
        [496, 440, true],
      ]) {
        const lid = await original(
          apply + "patient-closed-lid.webp",
          "Closed eyelid",
          x + left * s,
          y + top * s,
          1200 * s,
        );
        lid.ks.a = flat(point(flip ? 391 : 307, 404));
        lid.ks.s = flat([(flip ? -1 : 1) * s * 100, -s * 62, 100]);
        if (action === "close") show(lid, 0.18);
      }
    }
    const inner = 252,
      outer = 361;
    if (action.startsWith("wipe") || action === "budLift") {
      if (action === "budLift") {
        const grit = await drawing("speck", 18, 17, 311, 274, 12);
        move(grit, [
          [0, 311, 274],
          [0.6, 311, 274],
          [0.88, 349, 238],
          [1, 448, 230],
        ]);
      }
      const lower = action === "wipeLower",
        upper = action === "wipeUpper";
      if (lower) await drawing("lowerMargin", 105, 44, 250, 259, 113);
      if (upper) await drawing("upperMargin", 106, 35, 249, 217, 115);
      const y0 = lower ? 270 : upper ? 231 : 245;
      const bud = await drawing("bud", 195, 75, inner, y0, 216);
      if (action === "budLift")
        move(bud, [
          [0, 477, 312],
          [0.42, 311, 260],
          [0.64, 311, 260],
          [0.88, 349, 224],
          [1, 448, 216],
        ]);
      else
        move(bud, [
          [0, inner - 55, y0 + 52],
          [0.22, inner, y0],
          [0.55, 302, y0 + (lower ? 7 : -6)],
          [0.81, outer, y0 - 3],
          [1, outer + 48, y0 - 32],
        ]);
    }
    if (action === "compress") {
      // Lay the folded gauze on the nearer closed lid. The bridge stays
      // visible on the left, with no foreground skin matte across the cloth.
      const cloth = await original(
        make + "03and04foldedgauze.webp",
        "Folded warm cloth",
        202,
        176,
        226,
      );
      move(cloth, [
        [0, 219, 52],
        [0.42, 202, 176],
        [1, 202, 176],
      ]);
    }
    if (action === "shield") {
      const shield = await original(
        apply + "applied-shield.webp",
        "Rigid protective shield",
        183,
        126,
        251,
      );
      move(shield, [
        [0, 83, 80],
        [0.55, 183, 126],
        [1, 183, 126],
      ]);
    }
    if (action === "rust") await drawing("speck", 18, 17, 308, 268, 13);
    if (["drops", "ointment"].includes(action)) {
      await drawing("lowerMargin", 105, 44, 249, 259, 114);
      const bottle = action === "drops";
      const tool = await drawing(
        bottle ? "dropper" : "tube",
        150,
        114,
        238,
        78,
        196,
      );
      move(tool, [
        [0, 337, 47],
        [0.35, 246, 96],
        [0.7, bottle ? 246 : 278, 96],
        [1, 342, 48],
      ]);
      if (bottle) {
        const drop = await drawing("drop", 24, 32, 340, 223, 13);
        move(drop, [
          [0.45, 340, 224],
          [0.62, 329, 285],
        ]);
        show(drop, 0.45, 0.63);
      } else {
        const line = await drawing("ointment", 82, 24, 275, 280, 65);
        show(line, 0.58);
      }
    }
    if (["lashApproach", "pluck", "upperPluck"].includes(action)) {
      const upper = action === "upperPluck";
      const y = upper ? 230 : 270;
      const exitY = upper ? -29 : 37;
      const tool = await drawing("tweezers", 186, 133, 429, y - 169, 183);
      move(tool, [
        [0, 429, y - 169],
        [0.55, 318, y - 112],
        [0.69, 318, y - 112],
        [1, 368, y - 112 + exitY],
      ]);
      const lash = await drawing("lash", 30, 34, 324, y, 22);
      if (action !== "lashApproach")
        move(lash, [
          [0, 324, y],
          [0.69, 324, y],
          [1, 374, y + exitY],
        ]);
    }
    if (action !== "compress")
      await original(
        apply + "patient-nose.webp",
        "Original foreground nose",
        x,
        y,
        1200 * s,
      );
  }
  async function guidance(pose) {
    const backdrop = "guidance-" + pose + "-setting.webp",
      dest = path.join(images, backdrop);
    if (!rendered.has(dest)) {
      await sharp(
        Buffer.from(
          '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">' +
            setting(pose) +
            "</svg>",
        ),
      )
        .webp({ lossless: true })
        .toFile(dest);
      rendered.add(dest);
    }
    place("Route and surroundings", img(backdrop, W, H), W, H, 0, 0, W);
    if (pose === "chair") await drawing("chair", 160, 130, 374, 208, 252);
    if (pose === "opening")
      openDoor(await drawing("doorLeaf", 145, 305, 353, 63, 145));
    const still = [
      "opening",
      "elbow",
      "door",
      "offer",
      "kerb",
      "landing",
      "chair",
      "greeting",
    ].includes(pose);
    const figurePose =
      { opening: "door", cross: "walk", kerb: "elbow", landing: "elbow" }[
        pose
      ] || pose;
    const poses = still ? 1 : 8;
    for (let i = 0; i < poses; i++) {
      const phase = i % 4;
      const file = "guidance-" + figurePose + "-" + phase + ".webp";
      const bytes = await guidingPose(figurePose, phase, apply, sources);
      const output = path.join(images, file);
      if (!rendered.has(output)) {
        fs.writeFileSync(output, bytes);
        rendered.add(output);
      }
      const { width: w, height: h } = await sharp(bytes).metadata();
      const across = ["door", "opening", "chair"].includes(pose)
        ? 88
        : still
          ? 56
          : 30 + (112 * i) / poses;
      const level = pose === "steps" ? 8 - (17 * i) / poses : 29;
      const l = place(
        "Guided person holding the guide’s arm",
        img(file, w, h),
        w,
        h,
        across,
        level,
        491,
      );
      show(l, i / poses, (i + 1) / poses);
      if (!still) {
        l.ks.p = motion([
          [l.ip, point(across, level)],
          [
            l.op - 1,
            point(
              across + 112 / poses,
              level - (pose === "steps" ? 17 / poses : 0),
            ),
          ],
        ]);
      }
    }
  }
  async function kit(action) {
    solid("#59391c");
    await drawing("bowl", 160, 100, 360, 190, 213);
    const cloth = await original(
      make + "03and04foldedgauze.webp",
      "Original gauze",
      48,
      102,
      260,
    );
    if (action === "moisten")
      move(cloth, [
        [0, 48, 102],
        [0.72, 339, 112],
        [1, 339, 112],
      ]);
    if (action === "cleanKit") await drawing("bud", 195, 75, 74, 313, 257);
  }
  async function bookPanels(art) {
    const gaze = "eye-examination";
    const panels = {
      illumination: [["illumination", 0.42, 0, 0.58, 1]],
      lower: [[gaze, 0, 0.5, 0.5, 0.5]],
      upper: [[gaze, 0.5, 0.5, 0.5, 0.5]],
      differentGazes: [
        [gaze, 0, 0, 0.5, 0.5],
        [gaze, 0.5, 0, 0.5, 0.5],
        [gaze, 0, 0.5, 0.5, 0.5],
        [gaze, 0.5, 0.5, 0.5, 0.5],
      ],
      evert: [
        ["eversion-1", 0, 0, 1, 1],
        ["eversion-2", 0, 0, 1, 1],
        ["eversion-3", 0, 0, 1, 1],
        ["eversion-4", 0, 0, 1, 1],
      ],
      fluorescein: [
        ["fluorescein", 0, 0, 1, 0.5],
        ["blue-light", 0, 0, 1, 1],
        ["staining", 0.5, 0, 0.5, 0.5],
      ],
    }[art];
    solid("#aaa393");
    for (const [i, [name, x, y, width, height]] of panels.entries()) {
      const file =
        "public/images/pdf/Workshop/CoreExamination/front-of-eye-book/" +
        name +
        "-hd.webp";
      sources.add(file);
      const meta = await sharp(file).metadata();
      const dst =
        name + "-" + x + "-" + y + "-" + width + "-" + height + ".webp";
      const output = path.join(images, dst);
      if (!rendered.has(output)) {
        await sharp(file)
          .extract({
            left: Math.round(meta.width * x),
            top: Math.round(meta.height * y),
            width: Math.floor(meta.width * width),
            height: Math.floor(meta.height * height),
          })
          .resize({ width: 450, height: 385, fit: "inside" })
          .webp({ quality: 76 })
          .toFile(output);
        rendered.add(output);
      }
      const m = await sharp(output).metadata();
      const w = Math.min(600, (440 * m.width) / m.height);
      const left = (W - w) / 2,
        top = (H - (w * m.height) / m.width) / 2;
      const l = place(
        "Original Front of Eye illustration: " + name,
        img(dst, m.width, m.height),
        m.width,
        m.height,
        left,
        top,
        w,
      );
      show(l, i / panels.length, (i + 1) / panels.length);
      const scale = (w / m.width) * 100;
      l.ks.a = flat(point(m.width / 2, m.height / 2));
      l.ks.p = flat(point(W / 2, H / 2));
      l.ks.s = motion([
        [l.ip, [scale * 0.95, scale * 0.95, 100]],
        [l.op - 1, [scale, scale, 100]],
      ]);
    }
  }
  for (const c of entries) {
    start = frames(c.start);
    stop = frames(c.end);
    const art = c.art;
    if (["walk", "elbow", "door", "narrow", "steps", "cross"].includes(art))
      await guidance(art);
    else if (art === "consent" || art === "intro") await people();
    else if (["cleanKit", "clothKit", "moisten"].includes(art)) await kit(art);
    else if (
      ["upper", "lower", "evert", "differentGazes", "fluorescein"].includes(art)
    )
      await bookPanels(art);
    else if (
      [
        "close",
        "compress",
        "wipeClosed",
        "wipeLower",
        "wipeUpper",
        "drops",
        "ointment",
        "pluck",
        "lashApproach",
        "upperPluck",
        "budLift",
        "shield",
        "rust",
      ].includes(art)
    )
      await face(["close", "compress", "wipeClosed"].includes(art), art);
    else if (
      !(await illustrate(art, {
        solid,
        original,
        drawing,
        move,
        show,
        turn,
        fade,
        attach,
        people,
        face,
        bookPanels,
        guidance,
        apply,
        make,
        openDoor,
      }))
    )
      throw Error("Unknown illustrated action " + art);
  }
  fs.writeFileSync(
    path.join(folder, "data.json"),
    JSON.stringify({
      v: "5.13.0",
      fr: FPS,
      ip: 0,
      op: end,
      w: W,
      h: H,
      nm: entries[0].id,
      ddd: 0,
      assets,
      layers,
    }),
  );
}
module.exports = { renderStage };
