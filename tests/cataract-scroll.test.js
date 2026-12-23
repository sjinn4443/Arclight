/** @jest-environment node */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { JSDOM } from "jsdom";
import {
  CATARACT_SCROLL_CONFIG as cfg,
  CATARACT_SCROLL_TIMING as timing,
  CATARACT_STAGES as stages,
} from "../public/js/cataractScroll.js";
import {
  EXAMINATION_SCROLL_TIMING,
  frameAtNarrationTime,
} from "../public/js/examinationScrollTiming.js";

test("Primary Cataract scrolly is immediately above Simulator and has a named progress bar", () => {
  const doc = new JSDOM(fs.readFileSync("public/html/videos.html", "utf8"))
    .window.document;
  const row = doc.querySelector(
    `#cataractPage .pupil-level--primary [data-target="${cfg.pageId}"]`,
  );
  expect(row.classList.contains("lesson-row--scrollytelling")).toBe(true);
  expect(row.nextElementSibling.dataset.target).toBe("cataractSimulatorPage");
  const bar = row.querySelector('[role="progressbar"]');
  expect(
    doc.getElementById(bar.getAttribute("aria-labelledby")).textContent,
  ).toBe("Cataract");
  expect(
    doc.querySelector(`#${cfg.pageId} .childhood-fundal-prep-list`).children,
  ).toHaveLength(0);
});

test("all original-art scenes have valid local dependencies and exact narration endpoints", () => {
  expect(cfg.paths).toHaveLength(19);
  expect(cfg.sections.map((s) => s.title)).toEqual([
    "History Taking",
    "Visual Acuity",
    "Front of Eye",
    "Pupils",
    "Fundal Reflex",
    "Fundoscopy",
  ]);
  expect(cfg.sections.map((s) => s.startIndex)).toEqual([1, 4, 9, 11, 13, 16]);
  cfg.paths.forEach((file, i) => {
    const data = JSON.parse(fs.readFileSync(`public${file}`));
    if (i === 17) {
      const folder = "public/scrolly/coreexam/ophths/DO/03HowtoExamine/2";
      const original = JSON.parse(fs.readFileSync(folder + "/data.json"));
      const assets = data.assets.map((a, k) => {
        const src = original.assets[k];
        if (!src.p) return a;
        expect(
          fs
            .readFileSync(path.join("public", path.dirname(file), a.u, a.p))
            .equals(fs.readFileSync(path.resolve(folder, src.u, src.p))),
        ).toBe(true);
        return { ...a, u: src.u, p: src.p };
      });
      expect({ ...data, assets }).toEqual(original);
      expect(cfg.completionHoldFrameByFile[i]).toBe(
        Math.floor(data.op - data.ip) - 1,
      );
      return;
    }
    const ids = new Set(data.assets.map((a) => a.id));
    for (const layer of [
      ...data.layers,
      ...data.assets.flatMap((a) => a.layers || []),
    ]) {
      if (layer.refId) expect(ids.has(layer.refId)).toBe(true);
    }
    for (const layer of data.layers.filter((l) =>
      l.refId?.startsWith("symbol-reflex-refer"),
    )) {
      const asset = data.assets.find((a) => a.id === layer.refId);
      expect(
        Math.max(asset.w * layer.ks.s.k[0], asset.h * layer.ks.s.k[1]) / 100,
      ).toBeCloseTo(158);
    }
    expect([data.w, data.h, data.fr, data.op]).toEqual([
      1169,
      1280,
      30,
      stages[i].seconds * 30,
    ]);
    expect(cfg.completionHoldFrameByFile[i]).toBe(data.op - 1);
    expect(
      frameAtNarrationTime(timing.stages[i], cfg.narrationClipsByFile[i].end),
    ).toBe(data.op - 1);
    expect(
      data.layers.some(
        (l) => l.ty === 0 || l.ks.o.a || l.masksProperties?.length,
      ),
    ).toBe(true);
    data.assets
      .filter((a) => a.p)
      .forEach((a) => {
        expect(a.u.startsWith("/")).toBe(false);
        expect(
          fs.statSync(path.join("public", path.dirname(file), a.u, a.p)).size,
        ).toBeGreaterThan(0);
        if (!a.id.startsWith("reuse-"))
          expect(Math.max(a.w, a.h)).toBeLessThanOrEqual(1600);
      });
    for (const layer of data.layers.filter((l) => l.masksProperties)) {
      // Lottie skips tangent conversion without this flag, bending rectangles
      // into diagonal wedges although its numeric completion state still passes.
      expect(layer.hasMask).toBe(true);
      expect(
        layer.masksProperties.every((m) => m.pt.k.every((k) => k.s[0].c)),
      ).toBe(true);
    }
  });
});

test("all four cataract reflexes are described in both languages and every cue has a slot", () => {
  const script = JSON.parse(
    fs.readFileSync("public/narration/cataract/full-animation/script.json"),
  );
  expect(script.cues).toHaveLength(34);
  expect(script.durationSeconds).toBe(cfg.narrationClipsByFile.at(-1).end);
  expect(script.cues.find((c) => c.id === "reflex-opacity").en).toMatch(
    /four fundal reflexes.*cataract/,
  );
  expect(script.cues.find((c) => c.id === "reflex-opacity").ko).toMatch(
    /네 가지 모두 백내장/,
  );
  for (const language of Object.keys(script.languages)) {
    expect(script.cues.every((c) => c[language] && c.end > c.start)).toBe(true);
    expect(
      fs
        .readFileSync(
          `public/narration/cataract/full-animation/${language}.vtt`,
          "utf8",
        )
        .match(/-->/g),
    ).toHaveLength(34);
  }
});

test("packaged narration matches the manifest and lesson clock", () => {
  const folder = "public/narration/cataract/full-animation";
  const manifest = JSON.parse(fs.readFileSync(`${folder}/manifest.json`));
  for (const [language, track] of Object.entries(manifest.tracks)) {
    expect(
      crypto
        .createHash("sha256")
        .update(fs.readFileSync(`${folder}/${language}.m4a`))
        .digest("hex"),
    ).toBe(track.sha256);
    expect(
      Math.abs(track.durationSeconds - manifest.durationSeconds),
    ).toBeLessThan(0.25);
  }
});

test("History Taking keeps both original actors and the revised spoken meaning", () => {
  for (const i of [1, 2, 3]) {
    const data = JSON.parse(fs.readFileSync(`public${cfg.paths[i]}`));
    const ids = data.layers.map((l) => l.refId);
    expect(ids).toContain("history-examiner");
    expect(ids).toContain("history-patient");
    expect(ids.filter((id) => id?.startsWith("bubble-"))).toHaveLength(2);
  }
  expect(stages[1].cues[0].en).toMatch(/^Ask if the vision/);
  expect(stages[3].cues[0].en).toMatch(/front or back of the eye/);
  expect(stages[3].cues[1].en).toMatch(/front of the eye/);
});

test("the gesture leaves the clipboard and cuff fixed, and the full-body art has clear edges", async () => {
  const scene = JSON.parse(fs.readFileSync(`public${cfg.paths[1]}`));
  const body = scene.layers.find((l) => l.refId === "history-examiner");
  const gesture = scene.layers.find(
    (l) => l.nm === "Examiner gestures at the wrist",
  );
  expect(gesture.ks).toEqual(body.ks);
  const dir = "public/scrolly/conditions/cataract";
  const { assets } = JSON.parse(fs.readFileSync(dir + "/provenance.json"));
  const { box, width } = assets["history-examiner"];
  const wristX = ((215 - box[0]) * width) / box[2];
  let movingFingers = false;
  for (const group of gesture.shapes) {
    const poses = group.it.find((it) => it.ty === "sh").ks.k;
    const resting = poses[0].s[0];
    for (const pose of poses.slice(1)) {
      resting.v.forEach((point, i) => {
        const next = pose.s[0].v[i];
        if (point[0] <= wristX) expect(next).toEqual(point);
        else if (Math.abs(next[1] - point[1]) > 2) movingFingers = true;
      });
    }
  }
  expect(movingFingers).toBe(true);
  for (const name of [
    "history-examiner",
    "history-examiner-arm",
    "history-patient",
  ]) {
    const { data, info } = await sharp(`${dir}/images/${name}.webp`)
      .extractChannel("alpha")
      .raw()
      .toBuffer({ resolveWithObject: true });
    let left = info.width,
      top = info.height,
      right = 0,
      bottom = 0;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (data[y * info.width + x] < 128) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    expect(
      Math.min(left, top, info.width - 1 - right, info.height - 1 - bottom),
    ).toBeGreaterThan(3);
    if (name.endsWith("-arm")) expect(bottom).toBeLessThan(info.height / 2);
    else expect(bottom).toBeGreaterThan(info.height * 0.9);
  }
});

test("the introduction explains the symbols before the first chapter", () => {
  const intro = JSON.parse(fs.readFileSync("public" + cfg.paths[0]));
  expect(intro.layers.map((l) => l.refId)).toEqual(
    expect.arrayContaining([
      "va-examiner",
      "badge-cataract",
      "badge-other-cause",
      "history-front",
      "history-back",
      "ure-flat",
    ]),
  );
  expect(stages[3].cues[1].en).toMatch(/Refer\.$/);
  expect(cfg.repeatSectionShortcut).toBe(true);
  expect(cfg.narrationCompletionPauseSeconds ?? 0).toBe(0);
});
test("findings reveal their matching badges together with the borders", () => {
  const frames = {
    "history-gradual": ["history-green-top"],
    "history-urgent": [null, "history-red-top"],
    "acuity-results": ["Finding: cataract"],
    refraction: [null, "Finding: other-cause"],
    "front-comparison": ["Finding: cataract", "Finding: other-cause"],
    "reflex-opacity": ["Finding: cataract"],
    "reflex-comparison": [null, "Finding: other-cause"],
    "fundoscopy-comparison": ["Finding: cataract", "Finding: other-cause"],
  };
  for (const [art, names] of Object.entries(frames)) {
    const index = stages.findIndex((stage) => stage.art === art);
    const scene = JSON.parse(fs.readFileSync("public" + cfg.paths[index]));
    names.forEach((name, j) => {
      if (!name) return;
      const badge = scene.layers.find(
        (l) => l.refId === (j ? "badge-other-cause" : "badge-cataract"),
      );
      const frame = scene.layers.find((l) => l.nm === name);
      expect(frame.ks.o).toEqual(badge.ks.o);
      expect(frame.ks.o.k.at(-1).t).toBeLessThan(scene.op);
      if (art === "acuity-results")
        for (const id of ["va-near-down", "va-distance-down", "va-no-gain"])
          expect(
            scene.layers.find((l) => l.refId === id).ks.o.k.at(-1).t,
          ).toBeLessThan(frame.ks.o.k[1].t);
      if (art === "front-comparison" || art === "fundoscopy-comparison")
        expect(frame.shapes[0].s.k[1]).toBeLessThan(800);
      if (frame.shapes) {
        const ring = scene.layers.find(
          (l) => l.nm === "Ring: " + (j ? "other-cause" : "cataract"),
        );
        expect(ring.ks.p).toEqual(badge.ks.p);
        expect(ring.ks.o).toEqual(frame.ks.o);
        expect(ring.shapes[1].w).toEqual(frame.shapes[1].w);
        const stroke = frame.shapes[1];
        expect(stroke.w.k).toBe(10);
        expect(stroke.c.k.map((v) => Math.round(v * 255))).toEqual(
          j ? [253, 3, 0] : [6, 253, 1],
        );
      }
    });
  }
  const reflex = JSON.parse(fs.readFileSync("public" + cfg.paths[14]));
  expect(
    reflex.layers.filter((l) => l.refId?.startsWith("reflex-cataract-")),
  ).toHaveLength(4);
});
test("History replies appear before their outlines and keep the second cue separate", () => {
  for (const i of [2, 3]) {
    const { layers, fr } = JSON.parse(fs.readFileSync("public" + cfg.paths[i]));
    const start = (layer) => layer.ks.o.k[1].t;
    const bubbles = layers
      .filter((l) => l.refId?.startsWith("bubble-"))
      .sort((a, b) => start(a) - start(b));
    expect(start(bubbles[1])).toBe(fr * stages[i].cues[1].offset);
    for (const side of ["top", "bottom"]) {
      const border = layers.find(
        (l) =>
          l.refId === "history-" + (i === 2 ? "green" : "red") + "-" + side,
      );
      expect(start(border)).toBeGreaterThan(bubbles[1].ks.o.k.at(-1).t);
      expect(border.ks.o).toEqual(
        layers.find((l) => l.refId?.startsWith("badge-")).ks.o,
      );
    }
  }
});

test("Fundoscopy preserves How to Examine 2 captions and holds in each language", () => {
  const readCues = (slug) =>
    JSON.parse(
      fs.readFileSync(
        "public/narration/" + slug + "/full-animation/script.json",
      ),
    ).cues;
  const original = readCues("direct-ophthalmoscopy"),
    lesson = readCues("cataract");
  const reference =
    EXAMINATION_SCROLL_TIMING.directOphthalmoscopyScrollPage.stages[12];
  const shift = cfg.narrationClipsByFile[17].start - reference[0][0];
  for (const [lang, timelines] of Object.entries(
    cfg.narrationTimelineByLanguage,
  )) {
    expect(timelines[17]).toEqual(
      reference.map(([time, frame]) => [
        Number((time + shift).toFixed(2)),
        frame,
      ]),
    );
    for (const id of ["examine-02", "examine-03", "examine-04"]) {
      const cue = lesson.find((c) => c.id === id),
        src = original.find((c) => c.id === id);
      expect(cue[lang]).toBe(src[lang]);
      expect(cue.start).toBeCloseTo(src.start + shift);
      expect(cue.end).toBeCloseTo(src.end + shift);
    }
  }
});
test("all dubs advance on each recorded cue and finish on the last frame", () => {
  const script = JSON.parse(
    fs.readFileSync("public/narration/cataract/full-animation/script.json"),
  );
  for (const [lang, timelines] of Object.entries(
    cfg.narrationTimelineByLanguage,
  )) {
    stages.forEach((stage, i) => {
      const clip = cfg.narrationClipsByFile[i],
        points = timelines[i];
      for (const cue of stage.cues) {
        const actual = script.cues.find((c) => c.id === cue.id);
        const at = actual.startByLanguage?.[lang] ?? actual.start;
        expect(frameAtNarrationTime(points, at)).toBe(
          i === 17 ? [0, 98, 670][stage.cues.indexOf(cue)] : cue.offset * 30,
        );
      }
      expect(points.at(-1)).toEqual([
        clip.endByLanguage[lang],
        (stage.frames ?? stage.seconds * 30) - 1,
      ]);
      expect(clip.endByLanguage[lang]).toBeLessThanOrEqual(clip.end);
      expect(points.every(([time], n) => !n || time > points[n - 1][0])).toBe(
        true,
      );
      if (stage.art === "history-urgent") {
        const [a, b] = points.slice(1, 3);
        expect([a[1], b[1]]).toEqual([78, 93]);
        expect(points.at(-2)[1]).toBe(354);
      }
    });
  }
});
test("Visual Acuity uses the authored response sequence and two full-size guide scenes", () => {
  const [distance, pinhole, near] = cfg.paths
    .slice(4, 7)
    .map((file) => JSON.parse(fs.readFileSync("public" + file)));
  const layer = (id) => distance.layers.find((l) => l.refId === id);
  expect(layer("va-pointer").ks.r.k.at(-1).t).toBeLessThan(
    layer("va-response").ks.r.k[1].t,
  );
  expect(layer("va-response").ks.r.k.map((k) => k.s[0])).toEqual([-65, -65, 0]);
  expect(stages[4].cues[0].en).toMatch(
    /three metres.*one eye at a time.*glasses/i,
  );
  expect(layer("va-direction-brown").ks.o.k.at(-1).s).toEqual([100]);
  expect(layer("va-direction")).toBeUndefined();
  expect(distance.layers.some((l) => l.nm === "Correct E")).toBe(false);
  expect(near.layers.some((l) => l.refId === "reading-chart")).toBe(true);
  expect(
    near.assets
      .find((a) => a.id === "reuse-2-scene")
      .layers.some((l) => l.nm.includes("1insert")),
  ).toBe(false);
  for (const [stage, name] of [
    [pinhole, "03TestWithPinholeOrGlasses/2"],
    [near, "05NearVision/1"],
  ]) {
    const guide = stage.layers.find((l) => l.ty === 0);
    expect(guide.nm).toContain(name);
    expect(guide.ks.s.k).toEqual([100, 100, 100]);
    expect(stage.layers.filter((l) => l.ty === 2)).toHaveLength(
      stage === near ? 1 : 0,
    );
  }
});
test.each([
  [
    9,
    [
      "frontofeye/01ObservationandMagnifiedExamination/2",
      "frontofeye/01ObservationandMagnifiedExamination/1",
    ],
  ],
  [11, ["pupils-pec/4", "pupils-advanced/11"]],
  [12, ["pupils-pec/6", "pupils-pec/6"]],
  [13, ["fundalreflex/exam/3", "fundalreflex/findings/2"]],
  [16, ["ophths/DO/02PositioningandFlightPath/4"]],
])("exam %i uses the selected original guide excerpts", (index, guides) => {
  const scene = JSON.parse(fs.readFileSync("public" + cfg.paths[index]));
  const parts = scene.layers
    .filter((l) => l.ty === 0)
    .sort((a, b) => a.ip - b.ip);
  expect(parts).toHaveLength(guides.length);
  guides.forEach((guide, i) => {
    const layer = parts[i],
      source = "/scrolly/coreexam/" + guide + "/data.json";
    expect(layer.nm).toBe("Detailed guide: " + source);
    expect(layer.ip).toBe(stages[index].cues[i].offset * scene.fr);
    expect(layer.tm.k[0].t).toBe(layer.ip);
    expect(layer.tm.k.at(-1).t).toBe(
      (index === 12 ? scene.op : (parts[i + 1]?.ip ?? scene.op)) - 1,
    );
    const original = JSON.parse(fs.readFileSync("public" + source));
    expect(layer.ks.s.k[0]).toBeCloseTo(
      Math.min(1169 / original.w, 1280 / original.h) *
        (index === 12 ? 88 : 100),
    );
    const nested = scene.assets.find((a) => a.id === layer.refId);
    expect(nested.layers.length).toBeGreaterThan(0);
    const expected = original.layers.filter((l) => {
      if (index === 9 && i === 0) return l.nm.startsWith("3");
      if (index === 12) return i === 0 ? l.ind <= 6 : l.ind >= 7;
      if (index === 13 && i === 1)
        return [7, 9, 10, 11, 12, 13].includes(l.ind);
      if (index === 16) return l.nm !== "fundus/fundus.ai";
      return true;
    });
    expect(nested.layers.map((l) => l.nm)).toEqual(expected.map((l) => l.nm));
    if (index === 12) expect(layer.ks.p.k[1]).toBe(scene.h / 2);
    if (index === 12 && i === 0) {
      expect(layer.tm.k.at(-2).s).toEqual(layer.tm.k.at(-1).s);
      expect(layer.tm.k.at(-2).t).toBeLessThan(parts[1].ip);
    }
    if (index === 16) {
      // Match the narration clock one-to-one until the last source frame.
      expect(layer.tm.k[1].t).toBe(249);
      expect(layer.tm.k[1].s[0] * scene.fr).toBeCloseTo(249);
      expect(layer.tm.k.at(-1).s).toEqual(layer.tm.k[1].s);
    }
    if (index === 13 && i === 0) {
      expect(layer.tm.k[1].s[0] * scene.fr).toBe(layer.tm.k[1].t);
      expect(layer.tm.k[2].s[0] * scene.fr).toBeCloseTo(432);
      expect(layer.tm.k[2].t).toBe(350);
    }
    if (index === 13 && i === 1) {
      expect(layer.ks.o).toEqual({ a: 0, k: 100 });
      for (const l of nested.layers) expect(l.ks.o).toEqual({ a: 0, k: 100 });
      const alert = nested.layers.find((l) => l.ind === 7);
      expect(alert.ks.p.k[0]).toEqual(
        nested.layers.find((l) => l.ind === 10).ks.p.k[0],
      );
      expect(scene.layers.at(-1).sc).toBe("#827664");
    }
  });
  if (index === 9) expect(parts[0].tm.k[0].s[0] * scene.fr).toBe(180);
});

test("the two comparison grids use evenly sized, aligned crops", () => {
  for (const [index, prefix, expected] of [
    [10, "front-", 4],
    [18, "fundus-", 6],
  ]) {
    const scene = JSON.parse(fs.readFileSync("public" + cfg.paths[index]));
    const tiles = scene.layers.filter((l) => l.refId?.startsWith(prefix));
    expect(tiles).toHaveLength(expected);
    const sizes = tiles.map((l) => {
      const a = scene.assets.find((a) => a.id === l.refId);
      return [a.w * l.ks.s.k[0], a.h * l.ks.s.k[1]];
    });
    expect(
      sizes.every((d) => d[0] === sizes[0][0] && d[1] === sizes[0][1]),
    ).toBe(true);
    expect(new Set(tiles.map((l) => l.ks.p.k[1])).size).toBe(2);
  }
});
test("fundal examination and fundoscopy play at the original speed", () => {
  for (const lang of Object.keys(cfg.narrationTimelineByLanguage)) {
    const timelines = cfg.narrationTimelineByLanguage[lang];
    expect(timelines[13][1][0] - timelines[13][0][0]).toBeCloseTo(15, 1);
    expect(timelines[16].at(-1)[0] - timelines[16][0][0]).toBeCloseTo(
      250 / 30,
      1,
    );
  }
});

test("both faces precede the cause icons in the reflex comparison", () => {
  const scene = JSON.parse(fs.readFileSync("public" + cfg.paths[15]));
  const faces = scene.layers.filter((l) =>
    l.refId?.startsWith("reflex-refer-"),
  );
  expect(faces).toHaveLength(2);
  for (const face of faces) expect(face.ks.o.k).toBe(100);
  const icons = scene.layers.filter((l) =>
    l.refId?.startsWith("symbol-reflex-refer-"),
  );
  expect(icons).toHaveLength(4);
  expect(new Set(icons.map((l) => l.refId)).size).toBe(2);
  for (const icon of icons)
    expect(icon.ks.o.k[1].t).toBe(stages[15].cues[1].offset * scene.fr);
});

test("fundus images are already visible before the finding overlays", () => {
  const scene = JSON.parse(fs.readFileSync("public" + cfg.paths[18]));
  const fundi = scene.layers.filter((l) => l.refId?.startsWith("fundus-"));
  expect(fundi).toHaveLength(6);
  for (const layer of fundi) {
    expect(layer.ip).toBe(0);
    expect(layer.ks.o).toEqual({ a: 0, k: 100 });
  }
  const second = stages[18].cues[1].offset * scene.fr;
  for (const [id, t] of [
    ["badge-cataract", 64],
    ["badge-other-cause", second + 46],
    ["symbol-fundus-refer-1-0", second + 46],
  ]) {
    expect(scene.layers.find((l) => l.refId === id).ks.o.k[1].t).toBe(t);
  }
});
