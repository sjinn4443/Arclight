// Scene coordinates match the 640 × 480 Apply player. A tool's first visible
// contact, not its transparent canvas edge, determines its registered position.
const nativeSizes = {
  bud: [195, 75],
  dropper: [150, 114],
  tube: [150, 114],
  bowl: [160, 100],
  tweezers: [186, 133],
  lash: [30, 34],
  speck: [18, 17],
  drop: [24, 32],
};
const kits = {
  irrigationKit: ["dropper", "ph", "speculum", "gauze", "bowl", "bud", "jug"],
  fluidKit: ["syringe", "fluid", "saline"],
  lashKit: ["tweezers", "lamp"],
  foreignKit: ["dropper", "saline", "jug", "bud", "needle"],
  medKit: ["dropper", "tube", "gauze", "pen", "record"],
  needleKit: ["bud", "needle"],
  medication: ["dropper", "tube"],
  hygiene: ["tap", "glove", "mask"],
};
module.exports = async function illustrate(action, ctx) {
  const {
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
  } = ctx;
  const prop = (name, x, y, width) =>
    name === "gauze"
      ? original(make + "03and04foldedgauze.webp", "Folded gauze", x, y, width)
      : name === "finger"
        ? drawing(name, 480, 130, x, y, width * 3)
        : drawing(name, ...(nativeSizes[name] || [160, 130]), x, y, width);
  async function table(items) {
    solid("#59391c");
    const cols =
      items.length > 4
        ? Math.ceil(items.length / 2)
        : items.length > 3
          ? 2
          : items.length;
    const rows = Math.ceil(items.length / cols),
      cell = 570 / cols;
    for (const [i, name] of items.entries()) {
      const width = Math.min(cell * 0.92, rows === 1 ? 230 : 164);
      const x = 35 + ((i % cols) + 0.5) * cell - width / 2;
      const y = rows === 1 ? 162 : 67 + Math.floor(i / cols) * 190;
      const l = await prop(name, x, y, width);
      fade(l, Math.min(0.04 + i * 0.065, 0.55), 0.92);
    }
  }
  if (kits[action]) {
    await table(kits[action]);
    return true;
  }
  if (action === "pressCorner") {
    await face(true, "rest");
    const finger = await prop("finger", 405, 282, 330);
    move(finger, [
      [0, 405, 282],
      [0.42, 221, 173],
      [0.84, 221, 173],
      [1, 260, 193],
    ]);
    return true;
  }
  async function eyes(angle = 0, size = 1, at = [310, 248]) {
    // Parent native head and eye layers together to retain the PDF registration.
    const parts = [];
    for (const name of [
      "patient-base",
      "patient-left-eye",
      "patient-right-eye",
    ])
      parts.push(await original(apply + name + ".webp", name, 0, 0, 1200));
    return attach(parts, [550, 435], at, angle, size);
  }
  async function bed(angle = 65, initial = angle) {
    solid("#aaa393");
    await prop("pillow", 288, 146, 299);
    const head = await eyes(angle, 0.52, [345, 213]);
    if (initial !== angle)
      turn(head, [
        [0, initial],
        [0.6, angle],
        [1, angle],
      ]);
  }
  async function settle(name, from, to, width, arrival = 0.52) {
    const l = await prop(name, ...from, width);
    move(l, [
      [0, ...from],
      [arrival, ...to],
      [1, ...to],
    ]);
    return l;
  }
  const sprinkle = async (x, y, dx, dy, width) => {
    for (let i = 0; i < 3; i++) {
      const l = await prop("drop", x, y, width);
      const begin = 0.24 + i * 0.17;
      move(l, [
        [begin, x, y],
        [begin + 0.25, x + dx, y + dy],
      ]);
      show(l, begin, begin + 0.25);
    }
  };
  async function flush() {
    await bed(32);
    await prop("towel", 291, 302, 243);
    await prop("bowl", 340, 298, 184);
    if (action === "collectFluid") return;
    if (action === "lensAndDrops") {
      await settle("dropper", [131, 23], [206, 63], 155);
      await sprinkle(302, 172, 35, 38, 9);
      const lens = await prop("lens", 315, 192, 54);
      move(lens, [
        [0.64, 315, 192],
        [0.92, 383, 144],
        [1, 383, 144],
      ]);
      show(lens, 0.64);
      return;
    }
    const syringe = action === "flushSyringe";
    if (syringe) await prop("speculum", 307, 174, 91);
    else if (action === "upperFlush") await prop("finger", 334, 155, 124);
    else await prop("pocket", 307, 188, 85);
    const tool = await prop(
      syringe ? "syringe" : "jug",
      0,
      0,
      syringe ? 183 : 139,
    );
    // Reflect around the spout/nozzle to feed from the inner side of the eye.
    attach(
      [tool],
      syringe
        ? [(10 * 183) / 160, (69 * 183) / 160]
        : [(11 * 139) / 160, (22 * 139) / 160],
      [288, 146],
      syringe ? 195 : 42,
      1,
      !syringe,
    );
    const flow = await prop("stream", 288, 146, 70);
    fade(flow, 0.18, 1);
    const runoff = await prop("stream", 354, 196, 103);
    fade(runoff, 0.27, 1);
    await sprinkle(453, 270, 2, 44, 8);
    if (action === "timedFlush" || action === "urgentFlush")
      await prop("clock", 37, 48, 120);
    if (action === "upperFlush") {
      const b = await settle("bud", [547, 188], [350, 194], 149, 0.75);
      show(b, 0.58);
    }
  }
  if (
    [
      "pour",
      "urgentFlush",
      "flushSyringe",
      "timedFlush",
      "collectFluid",
      "upperFlush",
      "lensAndDrops",
    ].includes(action)
  ) {
    await flush();
    return true;
  }
  if (action === "gazeFlush") {
    await bookPanels("differentGazes");
    const jet = await prop("stream", 165, 192, 133);
    fade(jet, 0.18, 1);
    return true;
  }
  if (["recline", "supine", "stillHead", "tiltBack"].includes(action)) {
    await bed(action === "tiltBack" ? 27 : 66, action === "stillHead" ? 66 : 7);

    return true;
  }
  if (action === "slitLamp") {
    solid("#aaa393");
    await eyes(0, 0.5, [389, 192]);
    // Brow rest and chin cradle sit in front of the seated patient's profile.
    await prop("lamp", 83, 9, 480);
    return true;
  }
  if (action === "phTest") {
    await bed(32);
    await prop("scaleCard", 66, 304, 188);
    await settle("phStrip", [502, 306], [357, 234], 151);
    return true;
  }
  if (
    [
      "wetBud",
      "soakCloth",
      "freshBud",
      "checkBottle",
      "dispose",
      "leaflet",
      "record",
    ].includes(action)
  ) {
    solid("#59391c");
    if (action === "checkBottle") {
      const b = await prop("dropper", 184, 85, 220);
      turn(b, [
        [0, -8],
        [0.25, 4],
        [0.4, -7],
        [0.55, 4],
        [1, 0],
      ]);
      await prop("record", 370, 143, 155);
    } else if (action === "dispose") {
      await prop("sharps", 210, 184, 230);
      const n = await settle("needle", [258, 117], [254, 192], 155, 0.68);
      show(n, 0, 0.7);
    } else if (action === "record") {
      await prop("record", 137, 39, 375);
      const p = await prop("pen", 315, 138, 129);
      move(p, [
        [0, 315, 138],
        [0.28, 346, 138],
        [0.42, 311, 164],
        [0.75, 350, 165],
        [1, 350, 165],
      ]);
    } else if (action === "leaflet") {
      await settle("leaflet", [74, 118], [196, 107], 259);
    } else if (action === "freshBud") {
      const old = await prop("bud", 116, 149, 333);
      move(old, [
        [0, 116, 149],
        [0.42, -405, 147],
      ]);
      show(old, 0, 0.44);
      await settle("bud", [653, 194], [141, 194], 350);
    } else {
      await prop("bowl", 218, 210, 285);
      const cloth = action === "soakCloth";
      const n = await prop(cloth ? "gauze" : "bud", 102, 79, cloth ? 192 : 269);
      move(n, [
        [0, 102, 79],
        [0.4, cloth ? 252 : 298, cloth ? 156 : 236],
        [0.63, cloth ? 252 : 298, cloth ? 156 : 236],
        [1, cloth ? 203 : 258, cloth ? 68 : 144],
      ]);
      await sprinkle(302, 222, 0, 48, 12);
    }
    return true;
  }
  if (["askGuide", "offerHelp", "cane"].includes(action)) {
    await guidance("greeting");
    if (action === "cane") await prop("cane", 104, 226, 257);
    return true;
  }
  if (["mirror", "practise", "refer", "regrowth"].includes(action)) {
    await people();
    if (action === "practise") return true;
    const name = { mirror: "mirror", refer: "badge", regrowth: "clock" }[
      action
    ];
    await settle(name, [231, 43], [232, 59], 129);
    return true;
  }
  if (
    [
      "offerArm",
      "armBehind",
      "doorOpen",
      "doorHandle",
      "doorDirection",
      "chairFeatures",
      "findChair",
      "seatPatient",
      "stairRail",
      "lastStep",
      "kerb",
      "pauseKerb",
    ].includes(action)
  ) {
    if (action === "seatPatient") {
      await guidance("chair");
      const backdrop = solid("#aaa393");
      show(backdrop, 0.54);
      const seated = await original(
        apply + "patient-seated.webp",
        "Patient settled in the chair",
        117,
        69,
        322,
      );
      const portrait = [seated];
      for (const side of ["left", "right"])
        portrait.push(
          await original(
            apply + "patient-" + side + "-eye.webp",
            "Seated eye",
            117 + 640 * 0.161,
            69,
            1200 * 0.161,
          ),
        );
      for (const l of portrait) {
        show(l, 0.54);
        fade(l, 0.54);
      }
      return true;
    }
    if (action === "chairFeatures") {
      solid("#aaa393");
      await prop("chair", 82, 52, 361);
      const brake = await prop("chairBrake", 406, 214, 150);
      fade(brake, 0.3, 1);
      return true;
    }
    if (action === "findChair") {
      await guidance("chair");
      return true;
    }

    if (action === "offerArm") {
      await guidance("offer");
      return true;
    }
    if (action === "armBehind") {
      await guidance("narrow");
      return true;
    }
    if (action === "kerb" || action === "pauseKerb") {
      await guidance("kerb");
      return true;
    }
    if (action === "stairRail" || action === "lastStep") {
      await guidance(action === "lastStep" ? "landing" : "steps");
      return true;
    }
    await guidance(action === "doorOpen" ? "opening" : "door");
    if (action === "doorOpen" || action === "doorDirection") {
      const arrow = await prop("swing", 365, 122, 122);
      fade(arrow, 0.25, 1);
    }
    if (action === "doorHandle") {
      const handle = await prop("handle", 375, 118, 120);
      fade(handle, 0.3, 1);
    }
    return true;
  }
  if (["illumination", "seriousSigns", "chemicalSigns"].includes(action)) {
    if (action === "illumination") {
      await bookPanels("illumination");
      return true;
    }
    solid("#f4caa7");
    await eyes(0, 3.5, [319, 246]);
    if (action === "chemicalSigns") {
      const sign = await prop("cornealVeil", 142, 140, 320);
      fade(sign, 0.12, 0.78);
    } else {
      for (const [i, name] of [
        "bloodLevel",
        "whiteLevel",
        "peakedIris",
      ].entries()) {
        const sign = await prop(name, 118, 125, 330);
        show(sign, i / 3, (i + 1) / 3);
      }
    }
    return true;
  }
  if (
    [
      "needleTip",
      "parallelNeedle",
      "approachNeedle",
      "magnifiedNeedle",
      "liftSpeck",
      "liftRust",
    ].includes(action)
  ) {
    solid("#afa797");
    // Oblique clinical detail. The needle moves tangentially across the raised
    // surface; the near limbus and rust ring stay visible as landmarks.
    await prop("corneaSection", 25, 153, 540);
    const isRust = action === "liftRust";
    const grit = await prop(
      isRust ? "ring" : "speck",
      isRust ? 280 : 306,
      isRust ? 196 : 225,
      isRust ? 65 : 18,
    );
    const lifting = ["liftSpeck", "liftRust"].includes(action);
    const n = await prop("needle", 490, 112, 281);
    const stopX = action === "approachNeedle" ? 379 : 313;
    move(n, [
      [0, 482, 111],
      [0.48, action === "needleTip" ? 357 : stopX, 111],
      [0.7, stopX, 109],
      [1, lifting ? 350 : stopX, lifting ? 81 : 109],
    ]);
    if (action === "needleTip" || action === "parallelNeedle") {
      const hint = await prop("tangent", 249, 181, 163);
      fade(hint, 0.36);
    }
    if (action === "magnifiedNeedle") {
      const mark = await prop("detail", 235, 159, 158);
      fade(mark, 0.32);
    }
    if (lifting)
      move(grit, [
        [0, isRust ? 280 : 306, isRust ? 196 : 225],
        [0.7, isRust ? 280 : 306, isRust ? 196 : 225],
        [1, isRust ? 318 : 344, isRust ? 168 : 197],
      ]);
    return true;
  }
  if (
    [
      "findSpeck",
      "inspectLash",
      "magnifiedLash",
      "approachBud",
      "magnifiedBud",
      "infiltrate",
      "reviewRust",
      "clearRust",
      "massage",
      "wipeExcess",
    ].includes(action)
  ) {
    if (action === "massage" || action === "wipeExcess") {
      await face(true, "rest");
      const l = await prop(
        action === "massage" ? "finger" : "gauze",
        265,
        163,
        action === "massage" ? 179 : 145,
      );
      move(
        l,
        action === "massage"
          ? [
              [0, 265, 154],
              [0.32, 265, 191],
              [0.5, 265, 268],
              [0.82, 265, 232],
              [1, 265, 232],
            ]
          : [
              [0, 262, 247],
              [0.64, 355, 255],
              [1, 408, 267],
            ],
      );
      return true;
    }
    solid("#f4caa7");
    const zoom = [
      "magnifiedLash",
      "magnifiedBud",
      "clearRust",
      "infiltrate",
      "reviewRust",
    ].includes(action);
    await eyes(0, zoom ? 3 : 1.8, [320, 242]);
    if (action === "inspectLash" || action === "magnifiedLash") {
      await prop("lash", 368, 243, 33);
      if (zoom) await settle("tweezers", [523, 72], [370, 101], 228);
      return true;
    }
    if (action === "reviewRust" || action === "clearRust")
      await prop("ring", 311, 220, 67);
    else if (action === "infiltrate") {
      await prop("haze", 300, 224, 62);
      await settle("dropper", [78, 32], [156, 63], 155);
    } else await prop("speck", 330, 250, 18);
    if (["approachBud", "magnifiedBud", "clearRust"].includes(action))
      await settle("bud", [516, 275], [330, 242], 243);
    if (action === "reviewRust") await prop("clock", 55, 47, 113);
    return true;
  }
  return false;
};
