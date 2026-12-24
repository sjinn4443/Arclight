// Front of Eye coordinates stay in the source composition until the camera zoom.
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const front = "public/scrolly/coreexam/frontofeye/";
const eye = front + "01ObservationandMagnifiedExamination/3/";
const wash = "public/scrolly/coreexam/fundalreflex/prep/1/";
const apply = "public/scrolly/eyeprocedures/apply-eye-pad-shield/images/";
const make = "public/scrolly/eyeprocedures/make-eye-pad-shield/images/";
const W = 1169,
  H = 1280;
const flat = (k) => ({ a: 0, k });
const pt = (x, y) => [x, y, 0];
const scale = (s) => [s, s, 100];
const tween = (poses, linear = false) => ({
  a: 1,
  k: poses.map(([t, s], i) =>
    i === poses.length - 1
      ? { t, s }
      : {
          t,
          s,
          e: poses[i + 1][1],
          i: { x: [0.67], y: [linear ? 0.67 : 1] },
          o: { x: [0.33], y: [linear ? 0.33 : 0] },
        },
  ),
});
const made = new Set();

module.exports = async function renderClean({
  stage,
  entries,
  sceneDir,
  sources,
  usedImages,
}) {
  const folder = path.join(sceneDir, String(stage)),
    images = path.join(sceneDir, "images");
  fs.mkdirSync(folder, { recursive: true });
  fs.mkdirSync(images, { recursive: true });
  const action = entries[0].art;
  const frame = (t) => Math.round((t - entries[0].start) * 30);
  const end = frame(entries.at(-1).end);
  const at = (i, f) =>
    Math.round(
      frame(entries[i].start) +
        (frame(entries[i].end) - frame(entries[i].start) - 1) * f,
    );
  const comp = {
    v: "5.13.0",
    fr: 30,
    ip: 0,
    op: end,
    w: W,
    h: H,
    nm: action,
    ddd: 0,
    assets: [],
    layers: [],
  };
  const source = (file) => {
    sources.add(file);
    return file;
  };
  const save = () =>
    fs.writeFileSync(path.join(folder, "data.json"), JSON.stringify(comp));
  const rel = (dir) => path.relative(folder, dir).replaceAll("\\", "/") + "/";
  if (action === "washHands") {
    const original = JSON.parse(fs.readFileSync(source(wash + "data.json")));
    for (const a of original.assets) {
      source(wash + a.u + a.p);
      a.u = rel(wash + a.u);
    }
    Object.assign(comp, { assets: original.assets, layers: original.layers });
    for (const layer of comp.layers) layer.op = end;
    return save();
  }
  function add(nm, ty = 3, x = 0, y = 0, s = 100, extra = {}) {
    const layer = {
      nm,
      ty,
      ind: comp.layers.length + 1,
      sr: 1,
      ip: 0,
      op: end,
      st: 0,
      bm: 0,
      ks: {
        p: flat(pt(x, y)),
        s: flat(scale(s)),
        o: flat(100),
        a: flat(pt(0, 0)),
        r: flat(0),
      },
      ...extra,
    };
    comp.layers.unshift(layer);
    return layer;
  }
  const background = (colour) =>
    add("Background", 1, 0, 0, 100, { sw: W, sh: H, sc: colour });
  async function image(nm, file, x, y, width, ax = 0, ay = 0) {
    const p = path.basename(file),
      u = rel(path.dirname(file));
    let asset = comp.assets.find((a) => a.p === p && a.u === u);
    if (!asset) {
      const { width: w, height: h } = await sharp(file).metadata();
      asset = { id: "img" + comp.assets.length, w, h, u, p, e: 0 };
      comp.assets.push(asset);
    }
    const l = add(nm, 2, x, y, (100 * width) / asset.w, { refId: asset.id });
    l.ks.a = flat(pt(ax, ay));
    return l;
  }
  async function raster(name, build) {
    const file = path.join(images, name + ".webp");
    usedImages.add(name + ".webp");
    if (!made.has(file)) {
      await (await build()).webp({ lossless: true }).toFile(file);
      made.add(file);
    }
    return file;
  }
  const svg = (name, w, h, body) =>
    raster(name, () =>
      sharp(
        Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`,
        ),
      ),
    );
  const move = (l, poses, linear = false) =>
    (l.ks.p = tween(
      poses.map(([t, x, y]) => [t, pt(x, y)]),
      linear,
    ));
  const turn = (l, poses) => (l.ks.r = tween(poses.map(([t, r]) => [t, [r]])));
  const opacity = (l, poses) =>
    (l.ks.o = tween(poses.map(([t, o]) => [t, [o]])));
  const parent = (l, group) => {
    l.parent = group.ind;
    return l;
  };
  const budFile = () =>
    raster("cotton-bud", () =>
      sharp(source(front + "04UpperEyelidEversion/images/img_10.png")).resize(
        1100,
      ),
    );
  async function bud(x, y, width, angle) {
    const l = await image(
      "Front of Eye cotton bud",
      await budFile(),
      x,
      y,
      width,
      43,
      436,
    );
    l.ks.r = flat(22 + angle);
    return l;
  }
  // Isolate the square of unfilled gauze from the Make equipment panel.
  async function gauze() {
    return raster("plain-gauze", async () => {
      const rotated = await sharp(source(make + "01background.webp"))
        .extract({ left: 40, top: 30, width: 430, height: 420 })
        .rotate(7)
        .png()
        .toBuffer({ resolveWithObject: true });
      const { width, height } = rotated.info;
      return sharp(rotated.data)
        .extract({
          left: Math.round(width / 2) - 177,
          top: Math.round(height / 2) - 177,
          width: 354,
          height: 354,
        })
        .composite([
          {
            input: Buffer.from(
              '<svg width="354" height="354"><rect width="354" height="354" rx="12"/></svg>',
            ),
            blend: "dest-in",
          },
        ]);
    });
  }
  // Keep the Make gauze weave inside a curved edge, with the second ply peeking out.
  async function folded(group, width, dip = false) {
    const plain = await gauze();
    const edge =
      "M14 36 Q11 8 40 9 C87 9 112 21 162 8 Q195 0 194 36 C180 125 206 232 191 326 Q187 357 155 352 C111 344 81 369 36 352 Q10 345 15 314 C30 220 2 162 14 36Z";
    const fold = await raster("fold", async () => {
      const mesh = await sharp(plain).png().toBuffer();
      return sharp(
        Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="420" height="736" viewBox="0 0 210 368">
      <defs><clipPath id="cloth"><path d="${edge}"/></clipPath>
      <linearGradient id="shade"><stop stop-color="#93b3bc" stop-opacity=".43"/><stop offset=".13" stop-color="white" stop-opacity=".12"/><stop offset=".48" stop-color="#d0e3e6" stop-opacity=".12"/><stop offset=".68" stop-color="#96afb4" stop-opacity=".31"/><stop offset=".84" stop-color="white" stop-opacity=".27"/><stop offset="1" stop-color="#94b2b9" stop-opacity=".46"/></linearGradient></defs>
      <path d="${edge}" transform="translate(8 8)" fill="#b8ccce"/>
      <path d="${edge}" transform="translate(5 4)" fill="#e1edee"/>
      <g clip-path="url(#cloth)"><rect width="210" height="368" fill="#fafcfb"/>
      <image xlink:href="data:image/png;base64,${mesh.toString("base64")}" x="-35" width="380" height="380"/>
      <rect width="210" height="368" fill="url(#shade)"/>
      <path d="M12 76Q47 91 101 54Q65 95 12 91M198 247 Q154 232 117 267 Q151 225 199 230" fill="#9cb1b6" opacity=".19"/></g></svg>`),
      );
    });
    const foldedLayer = parent(
      await image("Folded gauze", fold, 0, 0, width, 210, 718),
      group,
    );
    const wet = await svg(
      "damp-edge",
      210,
      368,
      `<defs><clipPath id="top"><path d="${edge}"/></clipPath>
      <linearGradient id="moisture" x2="0" y2="1"><stop stop-color="#69b1bf" stop-opacity=".25"/><stop offset="1" stop-color="#4595ab" stop-opacity=".62"/></linearGradient></defs>
      <path clip-path="url(#top)" fill="url(#moisture)" d="M0 206 Q23 149 57 161T106 148Q115 123 153 143T210 127V368H0Z"/>`,
    );
    const damp = parent(
      await image(
        "Moisture rising from the waterline",
        wet,
        0,
        0,
        width,
        105,
        359,
      ),
      group,
    );
    if (dip) {
      damp.ip = at(0, 0.58);
      // Grow a reveal mask so the moisture never spills past the wavy edge.
      const reveal = (y) => ({
        v: [
          [0, y],
          [210, y],
          [210, 369],
          [0, 369],
        ],
        c: true,
        i: Array(4).fill([0, 0]),
        o: Array(4).fill([0, 0]),
      });
      damp.hasMask = true;
      damp.masksProperties = [
        {
          mode: "a",
          inv: false,
          o: flat(100),
          x: flat(0),
          pt: tween([
            [damp.ip, [reveal(355)]],
            [at(0, 0.85), [reveal(117)]],
          ]),
        },
      ];
      // Hinge the two halves of the flat Preparation square at its centre.
      // The draped fabric becomes visible only when the layers meet.
      const size = 504;
      const hinge = 126;
      for (const right of [false, true]) {
        const half = parent(
          await image(
            right ? "Fold over the centre" : "Stationary half",
            plain,
            hinge,
            0,
            size,
            177,
            354,
          ),
          group,
        );
        const x = right ? 177 : 0;
        half.hasMask = true;
        half.masksProperties = [
          {
            mode: "a",
            inv: false,
            o: flat(100),
            x: flat(0),
            pt: flat({
              c: true,
              v: [
                [x, 0],
                [x + 177, 0],
                [x + 177, 354],
                [x, 354],
              ],
              i: Array(4).fill([0, 0]),
              o: Array(4).fill([0, 0]),
            }),
          },
        ];
        if (right) {
          const s = half.ks.s.k[0];
          half.ks.s = tween([
            [at(0, 0.08), scale(s)],
            [at(0, 0.34), [-s, s, 100]],
          ]);
        }
        opacity(half, [
          [at(0, 0.34), 100],
          [at(0, 0.4), 0],
        ]);
        half.op = at(0, 0.41);
      }
      opacity(foldedLayer, [
        [at(0, 0.34), 0],
        [at(0, 0.4), 100],
      ]);
    }
  }

  // The transparent cup has separate front and back walls so the gauze enters the water.
  async function cup(x, y, w, frontWall) {
    const back = `<ellipse cx="228" cy="449" rx="183" ry="42" fill="#2e1b0b" opacity=".46"/>
      <path d="M17 81L61 424C72 490 397 490 409 424L453 81Z" fill="#d6e5e7" opacity=".51"/>
      <path d="M17 81C17 -12 453 -12 453 81C453 142 17 142 17 81Z" fill="#f4f7f4" opacity=".8"/>
      <ellipse cx="235" cy="83" rx="205" ry="58" fill="#657b82" opacity=".7"/>
      <path d="M33 196L64 416C76 471 394 471 406 416L437 196" fill="#77adc5"/>
      <ellipse cx="235" cy="196" rx="202" ry="54" fill="#b5e0eb"/>
      <path d="M73 183Q127 146 261 154Q149 161 73 183" fill="#e9f9fb"/>`;
    const face = `<path d="M33 196C51 258 417 258 437 196L406 415C399 481 72 481 64 415Z" fill="#629ab7" opacity=".42"/>
      <path d="M17 81C25 164 445 164 453 81L409 424C405 485 67 485 61 424Z" fill="#dcedf2" opacity=".17"/>
      <path d="M19 89Q44 117 101 124L132 445Q86 438 74 413Z" fill="#fff" opacity=".29"/>
      <path d="M347 132Q424 126 452 88L407 419Q391 446 336 450Z" fill="#446b7e" opacity=".23"/>
      <path d="M17 81C28 155 442 155 453 81C449 176 21 176 17 81" fill="#eaf5f5"/>
      <path d="M78 420C132 457 330 462 394 421C368 474 106 470 78 420" fill="#d7edf1"/>
      <path d="M377 178L396 172L366 390Q357 404 357 388Z" fill="#f0f9fa" opacity=".51"/>`;
    const file = await svg(
      frontWall ? "cup-front" : "cup-back",
      470,
      500,
      frontWall ? face : back,
    );
    return image(
      frontWall
        ? "Clear plastic cup, near rim"
        : "Clear plastic cup with water",
      file,
      x,
      y,
      w,
    );
  }

  async function kit() {
    background("#59371c");
    const shade = await svg(
      "gauze-shadow",
      500,
      500,
      '<rect x="5" y="5" width="490" height="490" rx="25" fill="#2e1b0b" opacity=".48"/>',
    );
    for (const [name, file, x, y] of [
      ["Gauze contact shadow", shade, 305, 363],
      ["Plain gauze", await gauze(), 315, 344],
    ]) {
      const l = await image(
        name,
        file,
        x,
        y,
        452,
        name === "Plain gauze" ? 177 : 250,
        name === "Plain gauze" ? 177 : 250,
      );
      l.ks.r = flat(-7);
    }
    const shadow = await svg(
      "bud-shadow",
      72,
      700,
      '<path d="M36 28V672" stroke="#271607" stroke-width="18" opacity=".45"/><path d="M36 30V120M36 580V670" stroke="#271607" stroke-linecap="round" stroke-width="49" opacity=".45"/>',
    );
    for (const [x, angle] of [
      [715, -81],
      [872, -84],
    ]) {
      const sh = await image("Bud shadow", shadow, x - 12, 609, 57, 36, 670);
      sh.ks.r = flat(90 + angle);
      const b = await bud(x, 593, 531, angle);
      for (const l of [sh, b])
        opacity(l, [
          [at(0, 0.19), 0],
          [at(0, 0.34), 100],
        ]);
    }
    for (const wall of [false, true]) {
      const l = await cup(635, 710, 407, wall);
      opacity(l, [
        [at(0, 0.35), 0],
        [at(0, 0.49), 100],
      ]);
    }
    const vial = await svg(
      "saline",
      193,
      486,
      `
      <path d="M9 455V167Q8 143 34 124L56 97V73H34V24H148V73H126V97L164 148V458Q164 480 145 480H27Q9 480 9 455" opacity=".48" fill="#2e1b0b"/>
      <rect x="64" y="38" width="65" height="72" rx="10" fill="#acc6cf"/>
      <rect x="41" y="6" width="112" height="55" rx="12" fill="#c4d9df"/>
      <path d="M53 6H141Q153 6 153 18H41Q41 6 53 6" fill="#eaf4f4"/>
      <path d="M19 439V165C19 140 65 122 65 85H129C129 120 175 142 175 165V439Q175 462 154 462H40Q19 462 19 439Z" fill="#d4e7e8"/>
      <path d="M129 85C129 120 175 142 175 165V439Q175 462 154 462H42Q22 462 19 440H133Q151 440 151 418V168C151 141 115 111 115 85Z" fill="#9dbbc5"/>
      <path d="M37 170Q36 149 77 113Q54 143 54 178V419H37Z" fill="white" opacity=".75"/>
      <rect x="55" y="179" width="96" height="208" rx="9" fill="#fbfbf8"/>
      <path d="M55 195H151V215H55ZM55 353H151V373H55Z" fill="#5892ad"/>
      <path d="M103 235C96 259 74 274 74 300A29 29 0 0 0 132 300C132 278 110 257 103 235Z" fill="#74b1cd"/>
      <path d="M86 290Q85 312 104 316Q78 318 86 290" fill="#e3f3f7"/>`,
    );
    for (const x of [112, 328]) {
      const l = await image("Saline ampoule", vial, x, 692, 181);
      l.ks.r = flat(x === 112 ? -4 : 4);
      opacity(l, [
        [at(0, 0.48), 0],
        [at(0, 0.65), 100],
      ]);
    }
  }

  async function dip() {
    background("#aaa393");
    await cup(362, 712, 445, false);
    const g = add("Fold, dip, lift", 3);
    // The left half stays directly over the cup. One vertical dip, no rocking.
    move(g, [
      [0, 585, 614],
      [at(0, 0.41), 585, 614],
      [at(0, 0.68), 585, 1035],
      [at(0, 0.75), 585, 1035],
      [at(0, 0.97), 585, 614],
    ]);
    await folded(g, 296, true);
    await cup(362, 712, 445, true);
    const ripple = await svg(
      "ripple",
      390,
      85,
      '<path d="M64 17C-74 78 460 107 326 17" fill="none" stroke="#ddf9ff" stroke-linecap="round" stroke-width="6"/>',
    );
    const r = await image("Ripples", ripple, 585, 899, 390, 195, 42);
    r.ks.s = tween([
      [at(0, 0.58), scale(58)],
      [at(0, 0.89), scale(100)],
    ]);
    opacity(r, [
      [at(0, 0.59), 0],
      [at(0, 0.67), 100],
      [at(0, 0.89), 0],
    ]);
  }
  // Match Apply's patient framing. Coordinates here are in the 1200 x 1440
  // patient layer. The treated eye is on screen left, with the nose on its right.
  async function patient(bubble = false) {
    if (!bubble) background("#aaa393");
    const cam = add(
      "Patient portrait",
      3,
      bubble ? 374 : 502,
      bubble ? 594 : 664,
      bubble ? 101.25 : 139.725,
    );
    cam.ks.a = flat(pt(352, 443));
    parent(
      await image(
        "Original Front of Eye patient",
        source(apply + "patient-base.webp"),
        0,
        0,
        1200,
      ),
      cam,
    );
    return cam;
  }

  // Frame the same eye in each section. The pupil stays under the camera
  // anchor, so switching from positioning to a wipe does not move the face.
  function focus(cam, from, to) {
    const close = scale(288),
      centre = pt(827, 461);
    if (from === undefined) {
      cam.ks.s = flat(close);
      cam.ks.p = flat(centre);
    } else {
      cam.ks.s = tween([
        [from, cam.ks.s.k],
        [to, close],
      ]);
      cam.ks.p = tween([
        [from, cam.ks.p.k],
        [to, centre],
      ]);
    }
  }

  // Mirror the actual untreated eye layers, including the moving iris and
  // pupil. Add traction only to the eye being cleaned after the zoom.
  function fellowEye(portrait, cam, layers, upper) {
    const other = parent(add("Fellow eye", 3, 534, 450), portrait);
    other.ks.a = flat(cam.ks.a.k);
    other.ks.s = flat([-cam.ks.s.k[0], cam.ks.s.k[1], 100]);
    for (const [id, original] of layers) {
      if (id === 4 || id === 9 || id === 22) continue;
      const copy = structuredClone(original);
      copy.ind = comp.layers.length + 1;
      copy.parent = other.ind;
      copy.nm = "Fellow " + original.nm;
      if (upper && id === 15) {
        copy.ks.p = flat(pt(676.5, 580));
        copy.ks.s = flat([63, 63, 100]);
      }
      if (upper && id === 3) copy.ks.o = flat(0);
      comp.layers.unshift(copy);
    }
  }

  // Derive the tint from the actual cotton silhouette, fading it out
  // towards the shaft. The used tip keeps its colour across stage changes.
  async function yellowTip() {
    const file = await raster("tip-tint", async () => {
      const { data, info } = await sharp(await budFile())
        .extract({ left: 0, top: 287, width: 324, height: 190 })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      for (let i = 0; i < data.length; i += 4) {
        const x = (i / 4) % info.width;
        const y = Math.floor(i / 4 / info.width);
        const strength = Math.max(0, 1 - Math.hypot(x - 25, y - 150) / 213);
        data[i] = 237;
        data[i + 1] = 181;
        data[i + 2] = 55;
        data[i + 3] = Math.round(data[i + 3] * Math.sqrt(strength));
      }
      return sharp(data, { raw: info });
    });
    return image(
      "Gradual yellow tint",
      file,
      0,
      0,
      (1370 * 324) / 1100,
      43,
      149,
    );
  }

  // Restore the cropped wrists in the two Front of Eye hand poses. Work in
  // their placed orientation, keeping the original pivot under the same finger.

  async function handArt(file, asset, ind, angle) {
    const top = ind === 4;
    const fileSmall = await raster("hand-" + ind, async () => {
      const small = await sharp(file)
        .resize(Math.round(asset.w / 2), Math.round(asset.h / 2))
        .png()
        .toBuffer();
      const { data, info } = await sharp(small)
        .rotate(angle, { background: "#0000" })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      // The old cast shadow fell outside the face at this scale.
      if (top) {
        for (let i = 3; i < data.length; i += 4) if (data[i] < 130) data[i] = 0;
      }
      const extension = top
        ? `<path d="M700 327Q1160 419 1427 235L1438 680Q1398 815 1182 1024L714 1337Z" fill="#c86b00"/>
        <path d="M1360 628L1488 546L1595 689C1559 996 1214 1126 786 1443L737 1185Q1155 970 1360 628" fill="#622b04"/>`
        : `<path d="M677 535Q786 551 861 585C905 610 899 663 882 701Q902 752 846 805Q861 859 770 898Q681 940 557 1091L424 1323L-145 2190H-941L75 1234L383 825Z" fill="#c86b00"/>
        <path fill="#a95403" d="M880 701Q824 655 748 681Q820 676 880 701M846 805Q801 767 722 788Q788 784 846 805"/>`;
      const w = top ? 1850 : 2085,
        h = top ? 1510 : 2200;
      const canvas = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${top ? 717 : -1000} 0 ${w} ${h}">${extension}</svg>`,
      );
      const hand = await sharp(data, { raw: info })
        .extract(
          top
            ? { left: 717, top: 0, width: w, height: h }
            : { left: 0, top: 0, width: info.width, height: info.height },
        )
        .png()
        .toBuffer();
      const pieces = [{ input: hand, left: top ? 0 : 1000, top: 0 }];
      if (top) {
        // Continue the palm shading across the joint with a single curved edge.
        pieces.push({
          input: Buffer.from(
            `<svg xmlns="http://www.w3.org/2000/svg" width="1850" height="1510" viewBox="717 0 1850 1510"><path d="M1429 515 Q1320 779 1080 962 L1210 1140 C1460 1005 1568 918 1582 800 Q1582 705 1620 656 L1533 536Z" fill="#5c2906"/></svg>`,
          ),
          left: 0,
          top: 0,
        });
      }
      const combined = await sharp(canvas).composite(pieces).png().toBuffer();
      return sharp(combined).resize(Math.round(w / 2), h / 2);
    });
    const { width: w, height: h } = await sharp(fileSmall).metadata();
    comp.assets.push({
      ...asset,
      w,
      h,
      u: rel(images),
      p: path.basename(fileSmall),
    });
  }
  async function exam(upper, positioning) {
    const d = JSON.parse(fs.readFileSync(source(eye + "data.json")));
    // Retain the original artist's posed keys. Strip all directional and highlight layers.
    const pose = (prop, t) => {
      if (!prop.a) return prop.k;
      const key = prop.k.findLast((k) => Math.round(k.t) <= t) ?? prop.k[0];
      return key.s.length === 1 ? key.s[0] : key.s;
    };
    const portrait = await patient();
    const cam = parent(add("Treated eye", 3, 352, 443, 20.5), portrait);
    cam.ks.a = flat(pt(695, 740));
    const upperFrame = 580,
      lowerFrame = 357;
    const ready = upper ? upperFrame : lowerFrame;
    const gaze = upper ? 0 : 1,
      pull = gaze + 1;
    if (positioning) focus(portrait, at(gaze, 0.62), at(gaze, 0.99));
    else focus(portrait);
    const layers = new Map();
    const keep = upper
      ? [23, 21, 20, 19, 18, 16, 15, 14, 13, 3, 1, 4]
      : [23, 22, 21, 20, 19, 18, 16, 15, 9, 1];
    for (const ind of keep) {
      const l = d.layers.find((x) => x.ind === ind);
      if (l.refId) {
        const a = d.assets.find((x) => x.id === l.refId);
        const file = source(eye + a.u + a.p);
        if (!comp.assets.some((b) => b.id === a.id)) {
          if (ind === 4 || ind === 9) {
            await handArt(file, a, ind, pose(l.ks.r, ready));
          } else if ([13, 15, 22].includes(ind)) {
            // Remove the original surrounding face, keeping the dark lashes,
            // crease and conjunctiva. Match the skin to the portrait.
            const detail = await raster("lid-" + ind, async () => {
              const { data, info } = await sharp(file)
                .ensureAlpha()
                .raw()
                .toBuffer({ resolveWithObject: true });
              for (let i = 0; i < data.length; i += 4) {
                const r = data[i],
                  g = data[i + 1],
                  b = data[i + 2];
                const x = (i / 4) % info.width,
                  y = Math.floor(i / 4 / info.width);
                if (ind === 15 && r > 45 && (y < 260 || x < 120 || x > 725)) {
                  data[i + 3] = Math.round(
                    data[i + 3] * Math.max(0, (160 - r) / 115),
                  );
                } else if (
                  (ind === 15 && r > 100) ||
                  (r > 200 && g > 140 && b > 100)
                ) {
                  data[i] = 244;
                  data[i + 1] = 202;
                  data[i + 2] = 167;
                }
              }
              return sharp(data, { raw: info });
            });
            comp.assets.push({
              ...a,
              u: rel(images),
              p: path.basename(detail),
            });
          } else comp.assets.push({ ...a, u: rel(eye + a.u) });
        }
      }
      const ks = Object.fromEntries(
        Object.entries(l.ks).map(([k, v]) => [k, flat(pose(v, ready))]),
      );
      if (ind === 4 || ind === 9) {
        ks.s = flat(scale(ks.s.k[0] * 4));
        ks.a = flat(ind === 4 ? pt(283.25, 383.25) : pt(771.25, 378.25));
        ks.r = flat(0);
      }
      const detail = parent(
        add(l.nm, l.ty, 0, 0, 100, {
          ks,
          ...(l.refId ? { refId: l.refId } : { shapes: l.shapes }),
        }),
        cam,
      );
      layers.set(ind, detail);
      if (ind === 14 || ind === 16) {
        // Match the lower-lid mask to the skin behind the downward-looking iris.
        for (const part of detail.shapes[0].it)
          if (part.c?.k) part.c.k = [244 / 255, 202 / 255, 167 / 255, 1];
      }
      if (l.masksProperties) {
        detail.hasMask = true;
        detail.masksProperties = l.masksProperties.map((m) => ({
          ...m,
          pt: flat(m.pt.a ? m.pt.k.findLast((k) => k.t <= ready).s[0] : m.pt.k),
        }));
      }
      if (positioning && [18, 19].includes(ind)) {
        for (const k of ["s", "p", "r"]) {
          const a = pose(l.ks[k], 0),
            b = ks[k].k;
          ks[k] = tween([
            [at(gaze, 0.2), k === "r" ? [a] : a],
            [at(gaze, 0.61), k === "r" ? [b] : b],
          ]);
        }
      }
    }
    fellowEye(portrait, cam, layers, upper);
    const hand = layers.get(upper ? 4 : 9);
    // Register the near edge of the fingertip against the lid throughout traction.
    const start = upper ? [-935, 681] : [383, 1768],
      finish = upper ? [-935, 570] : [353, 1878];
    hand.ks.p = flat(pt(...finish));
    if (positioning) {
      hand.ip = at(pull, 0.02);
      const contact = at(pull, 0.36),
        settled = at(pull, 0.83);
      move(hand, [
        [at(pull, 0.02), start[0] - 2050, start[1] + (upper ? -960 : 1200)],
        [contact, ...start],
        [settled, ...finish],
      ]);
      if (upper) {
        const lid = layers.get(15);
        move(lid, [
          [contact, 676.5, 580],
          [settled, 676.5, 541],
        ]);
        lid.ks.s = tween([
          [contact, [63, 63, 100]],
          [settled, [60, 71, 100]],
        ]);
        opacity(layers.get(3), [
          [contact, 0],
          [settled, 100],
        ]);
      } else {
        const lid = layers.get(22);
        move(lid, [
          [contact, 706, 707],
          [settled, 700.5, 780],
        ]);
        lid.ks.s = tween([
          [contact, [63, 51, 100]],
          [settled, [63, 63, 100]],
        ]);
        opacity(lid, [
          [contact, 0],
          [at(pull, 0.57), 100],
        ]);
      }
    }
    if (positioning) return;
    const repeat = action.startsWith("repeat");
    // Cotton tip centres, from the nasal corner (screen right) outwards.
    const pathPoints = upper
      ? [
          [933, 805],
          [887, 725],
          [837, 652],
          [782, 590],
          [732, 548],
          [677, 513],
          [630, 498],
          [590, 500],
          [538, 520],
          [495, 570],
          [480, 652],
        ]
      : [
          [935, 846],
          [884, 876],
          [831, 903],
          [777, 929],
          [725, 950],
          [673, 966],
          [620, 980],
          [564, 974],
          [525, 950],
          [503, 909],
          [500, 852],
        ];
    const angle = upper ? -71 : 74;
    const tool = async (used) => {
      const group = parent(
        add(used ? "Discard used cotton bud" : "Fresh cotton bud"),
        cam,
      );
      parent(await bud(0, 0, 1370, angle), group);
      const stain = parent(await yellowTip(), group);
      stain.ks.r = flat(22 + angle);
      if (used) stain.ks.o = flat(88);
      else
        opacity(stain, [
          [at(0, repeat ? 0.43 : 0.22), 0],
          [at(0, 0.84), 88],
        ]);
      // Parent opacity and in/out points do not propagate to Lottie children.
      for (const child of comp.layers.filter((l) => l.parent === group.ind)) {
        child.ip = used ? 0 : at(0, repeat ? 0.26 : 0);
        child.op = used ? at(0, 0.27) : end;
        if (child !== stain && !used)
          opacity(child, [
            [child.ip, 0],
            [child.ip + 8, 100],
          ]);
      }
      return group;
    };
    const sign = upper ? -1 : 1;
    if (repeat) {
      const old = await tool(true);
      move(old, [
        [0, pathPoints.at(-1)[0], sign * 45 + pathPoints.at(-1)[1]],
        [at(0, 0.09), 320, 740 + sign * 310],
        [at(0, 0.26), -1350, 740 + sign * 1960],
      ]);
      turn(old, [
        [0, 0],
        [at(0, 0.1), sign * 40],
        [at(0, 0.26), sign * 67],
      ]);
      old.op = at(0, 0.27);
    }
    const fresh = await tool(false);
    const enter = repeat ? 0.26 : 0,
      begin = repeat ? 0.42 : 0.19;
    fresh.ip = at(0, enter);
    move(
      fresh,
      [
        [fresh.ip, 965, 740 + sign * 1220],
        ...pathPoints.map(([x, y], i) => [
          at(0, begin + ((0.84 - begin) * i) / (pathPoints.length - 1)),
          x,
          y,
        ]),
        [
          at(0, 0.97),
          repeat ? -950 : pathPoints.at(-1)[0],
          repeat ? 740 + sign * 1750 : pathPoints.at(-1)[1] + sign * 45,
        ],
      ],
      true,
    );
  }
  async function soil(x, y, w) {
    const fleck = await svg(
      "debris",
      64,
      50,
      '<path fill="#bc8d43" d="M2 20Q8 8 19 11Q34 -6 43 10Q66 9 61 31Q47 50 29 42Q13 53 2 20"/><path fill="#f3d68b" d="M6 18Q12 12 25 13Q33 1 43 12Q63 11 54 28Q32 34 26 28Q8 38 6 18"/><ellipse cx="24" cy="16" rx="10" ry="4" fill="#fff1bb"/>',
    );
    return image("Discharge", fleck, x, y, w, 32, 25);
  }
  async function lashes(bubble) {
    const cam = await patient(bubble);
    const start = at(0, 0.12),
      shut = at(0, 0.64);
    if (!bubble) focus(cam, shut, at(0, 0.99));
    for (const [side, x, y] of [
      ["left", 352, 443],
      ["right", 534, 450],
    ]) {
      if (!bubble || side === "right") {
        const open = parent(
          await image(
            side + " eye",
            source(apply + "patient-" + side + "-eye.webp"),
            x,
            y,
            1200,
            x,
            y,
          ),
          cam,
        );
        if (!bubble) {
          // The opening narrows gradually and settles onto the curved lash line.
          open.ks.s = tween([
            [start, scale(100)],
            [shut, [100, 0, 100]],
          ]);
          opacity(open, [
            [at(0, 0.48), 100],
            [shut, 0],
          ]);
        }
      }
      if (!bubble || side === "left") {
        const lid = parent(
          await image(
            "Closed " + side + " eyelid",
            source(apply + "patient-closed-lid.webp"),
            x,
            y,
            1200,
            349,
            424,
          ),
          cam,
        );
        lid.ks.s = flat([side === "right" ? -110 : 100, -70, 100]);
        if (!bubble)
          opacity(lid, [
            [at(0, 0.4), 0],
            [shut, 100],
          ]);
      }
    }
    const sweep = (f) => (bubble ? at(0, f) : at(1, f));
    const wipe = [
      [0.16, 393, 438],
      [0.3, 377, 446],
      [0.47, 353, 450],
      [0.63, 331, 448],
      [0.79, 311, 442],
    ];
    if (!bubble) {
      for (const [f, x, y, size, remains] of [
        [0.16, 392, 439, 13],
        [0.23, 384, 446, 10],
        [0.29, 376, 447, 9, true],
        [0.4, 363, 450, 12],
        [0.48, 352, 451, 8],
        [0.58, 338, 451, 10, true],
        [0.67, 325, 448, 8],
        [0.77, 313, 443, 10],
      ]) {
        const l = parent(await soil(x, y, size), cam);
        const hit = remains ? at(2, f) : sweep(f);
        // The deposits are visible on the lower lashes before the blink.
        const arch = Math.max(0, 1 - ((x - 352) / 43) ** 2);
        move(l, [
          [start, x, 444 + arch * 23],
          [shut, x, y],
        ]);
        opacity(l, [
          [hit - 2, 100],
          [hit + 3, 0],
        ]);
      }
    }
    const swab = parent(add("Folded wet gauze"), cam);
    await folded(swab, bubble ? 93 : 82);
    swab.ks.r = flat(-163);
    swab.ip = sweep(0);
    move(
      swab,
      [
        [swab.ip, 388, 552],
        ...wipe.map(([f, x, y]) => [sweep(f), x, y - 14]),
        [sweep(0.98), 197, 547],
      ],
      true,
    );
    for (const child of comp.layers.filter((l) => l.parent === swab.ind))
      opacity(child, [
        [swab.ip, 0],
        [sweep(0.12), 100],
        [sweep(0.86), 100],
        [sweep(0.98), 0],
      ]);
    if (!bubble) {
      const b = parent(await bud(0, 0, 305, 90), cam);
      b.ip = at(2, 0);
      move(
        b,
        [
          [b.ip, 388, 577],
          ...wipe.map(([f, x, y]) => [at(2, f), x, y]),
          [at(2, 0.98), 191, 551],
        ],
        true,
      );
      opacity(b, [
        [b.ip, 0],
        [at(2, 0.12), 100],
        [at(2, 0.86), 100],
        [at(2, 0.98), 0],
      ]);
    }
  }

  async function consent() {
    // Reuse Apply's actors, gestures, bubble and exact inset mask. Replace only
    // the procedure inside the bubble, excluding all dressing and tape layers.
    const scene = JSON.parse(
      fs.readFileSync(
        source("public/scrolly/eyeprocedures/apply-eye-pad-shield/2/data.json"),
      ),
    );
    const [inset, ...outer] = scene.layers;
    inset.nm = "Demonstrating lash cleaning";
    for (const layer of scene.layers) layer.op = end;
    comp.layers = outer;
    for (const a of scene.assets.filter((a) =>
      outer.some((l) => l.refId === a.id),
    )) {
      source(apply + a.p);
      comp.assets.push({ ...a, u: rel(apply) });
    }
    const count = outer.length;
    await lashes(true);
    const layers = comp.layers.splice(0, comp.layers.length - count);
    comp.assets.push({ id: inset.refId, w: W, h: H, layers });
    comp.layers.unshift(inset);
  }
  switch (action) {
    case "cleanKit":
      await kit();
      break;
    case "moisten":
      await dip();
      break;
    case "consent":
      await consent();
      break;
    case "close":
      await lashes(false);
      break;
    case "avoidCornea":
    case "wipeLower":
    case "repeatLower":
      await exam(false, action === "avoidCornea");
      break;
    case "lookDown":
    case "wipeUpper":
    case "repeatUpper":
      await exam(true, action === "lookDown");
      break;
    default:
      throw Error("Unknown Clean an Eye stage " + action);
  }
  save();
};
