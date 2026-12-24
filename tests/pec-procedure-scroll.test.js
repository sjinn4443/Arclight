/** @jest-environment node */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { procedureScrollLessons } from "../public/js/pecProcedureScroll.js";
import { EYE_CARE_PROCEDURES } from "../public/js/eyeCareProcedureData.js";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
test("each remaining procedure video owns a distinct lesson and page", () => {
  const keys = Object.entries(EYE_CARE_PROCEDURES)
    .filter(([route]) => route !== "eyePadShield")
    .flatMap(([, proc]) => proc.videos);
  expect(procedureScrollLessons.map((l) => l.key).sort()).toEqual(keys.sort());
  expect(new Set(procedureScrollLessons.map((l) => l.pageId)).size).toBe(
    keys.length,
  );
});
test("Clean an Eye groups continuous actions and uses the examination voices", () => {
  const lesson = procedureScrollLessons.find((l) => l.key === "clean_eye");
  expect(lesson.config.sections.map((s) => s.startIndex)).toEqual([0, 3, 5, 8]);
  expect(lesson.stages.map((s) => s[3].length)).toEqual([
    1, 1, 1, 1, 3, 3, 1, 1, 2, 1, 1,
  ]);
  const root = "public/narration/lid-hygiene-clean/full-animation/";
  const script = read(root + "script.json");
  const reference = read(
    "public/narration/front-of-eye/full-animation/script.json",
  );
  for (const [lang, track] of Object.entries(
    read(root + "manifest.json").tracks,
  )) {
    expect(track.voice).toBe(reference.languages[lang].voice);
  }
  expect(script.cues[0].en).toBe("Wash your hands and don PPE.");
  expect(script.cues[7].en).toBe(
    "Clean the lid margins next, being careful to avoid touching the cornea.",
  );
  const scene = (i) => read("public" + lesson.config.paths[i - 1]);
  expect(scene(1).layers.map((l) => l.nm)).toEqual(
    read("public/scrolly/coreexam/fundalreflex/prep/1/data.json").layers.map(
      (l) => l.nm,
    ),
  );
  expect(scene(2).assets.some((a) => a.p === "tray.webp")).toBe(false);
  for (const i of [2, 4])
    expect(scene(i).assets.map((a) => a.p)).toEqual(
      expect.arrayContaining(["cup-back.webp", "cup-front.webp"]),
    );
  expect(scene(4).assets.map((a) => a.p)).toEqual(
    expect.arrayContaining(["plain-gauze.webp", "fold.webp"]),
  );
  const layer = (i, name) => scene(i).layers.find((l) => l.nm === name);
  expect(layer(4, "Fold, dip, lift").ks.r.a).toBe(0);
  for (const i of [5, 6, 9]) {
    const zoom = layer(i, "Patient portrait").ks;
    const tool =
      i === 5
        ? layer(i, "Folded wet gauze")
        : scene(i).layers.find((l) => /^hand[34]\//.test(l.nm));
    expect(zoom.s.k.at(-1).t).toBeLessThanOrEqual(tool.ip);
    expect(zoom.s.k.at(-1).s[0]).toBeGreaterThan(zoom.s.k[0].s[0]);
    if (i === 5) continue;
    const fellow = layer(i, "Fellow eye");
    const own = layer(i, "Treated eye");
    const data = scene(i);
    const iris = (eye) =>
      data.layers.find((l) => l.parent === eye.ind && l.nm.includes("iris1/"));
    expect(iris(fellow).refId).toBe(iris(own).refId);
    expect(iris(fellow).ks).toEqual(iris(own).ks);
    for (const stroke of [i + 1, i + 2]) {
      const camera = layer(stroke, "Patient portrait").ks;
      expect(camera.s.k).toEqual(zoom.s.k.at(-1).s);
      expect(camera.p.k).toEqual(zoom.p.k.at(-1).s);
      expect(scene(stroke).assets.some((a) => a.p === "debris.webp")).toBe(
        false,
      );
      const fresh = layer(stroke, "Fresh cotton bud");
      const tint = scene(stroke).layers.find(
        (l) => l.parent === fresh.ind && l.nm === "Gradual yellow tint",
      );
      expect(tint.ks.o.k[0].s).toEqual([0]);
      expect(tint.ks.o.k.at(-1).t - tint.ks.o.k[0].t).toBeGreaterThan(
        scene(stroke).fr,
      );
    }
  }
  // The treated eye is on the viewer's left. Ignore entry and withdrawal.
  function nasalToOuter(layers, name) {
    const positions = layers.find((l) => l.nm === name).ks.p.k.slice(1, -1);
    expect(positions[0].s[0]).toBeGreaterThan(positions.at(-1).s[0]);
  }
  nasalToOuter(
    scene(3).assets.find((a) => a.layers).layers,
    "Folded wet gauze",
  );
  nasalToOuter(scene(5).layers, "Folded wet gauze");
  nasalToOuter(scene(5).layers, "Front of Eye cotton bud");
  for (const i of [7, 8, 10, 11])
    nasalToOuter(scene(i).layers, "Fresh cotton bud");
  for (let i = 5; i <= 11; i++) {
    expect(scene(i).assets.some((a) => a.p === "patient-base.webp")).toBe(true);
    expect(scene(i).assets.some((a) => a.p === "upper-rim.webp")).toBe(false);
  }
  for (const i of [6, 7, 8, 9, 10, 11])
    expect(scene(i).layers.some((l) => /arrow|highlight/i.test(l.nm))).toBe(
      false,
    );
  for (const i of [8, 11])
    expect(scene(i).layers.map((l) => l.nm)).toEqual(
      expect.arrayContaining(["Discard used cotton bud", "Fresh cotton bud"]),
    );
});
for (const lesson of procedureScrollLessons) {
  test(
    lesson.title + " resolves all scene assets and four synchronised tracks",
    async () => {
      expect(EYE_CARE_PROCEDURES[lesson.route].videos).toContain(lesson.key);
      const dir = path.join("public/narration", lesson.slug, "full-animation");
      const script = read(path.join(dir, "script.json")),
        manifest = read(path.join(dir, "manifest.json"));
      expect(
        lesson.config.narrationClipsByFile.flatMap((c) => c.cueIds),
      ).toEqual(script.cues.map((c) => c.id));
      expect(fs.existsSync(path.join("public", script.sourceVideo))).toBe(true);
      for (const [lang, track] of Object.entries(manifest.tracks)) {
        const bytes = fs.readFileSync(path.join(dir, track.src));
        expect(createHash("sha256").update(bytes).digest("hex")).toBe(
          track.sha256,
        );
        const captions = fs.readFileSync(
          path.join(dir, track.captions),
          "utf8",
        );
        for (const cue of script.cues)
          expect(captions).toContain(cue[lang] + "\n");
        expect(lesson.config.narrationTracks[lang].src).toMatch(
          new RegExp(lang + "\\.m4a$"),
        );
      }
      const checked = new Set();
      for (const [i, url] of lesson.config.paths.entries()) {
        const file = path.join("public", url),
          data = read(file);
        const clip = lesson.config.narrationClipsByFile[i];
        const cues = clip.cueIds.map((id) =>
          script.cues.find((c) => c.id === id),
        );
        expect([cues[0].start, cues.at(-1).end]).toEqual([
          clip.start,
          clip.end,
        ]);
        if (lesson.key === "clean_eye") {
          expect([data.w, data.h]).toEqual([1169, 1280]);
          expect(lesson.config.stageAspectRatioByFile[i]).toBe("1169 / 1280");
        } else expect(clip.cueIds).toHaveLength(1);
        expect(data.layers.some((l) => l.ty === 2)).toBe(true);
        expect(data.layers.some((l) => l.nm === "Source motion study")).toBe(
          false,
        );
        expect(
          data.assets.some((a) => /^stage-\d+-.*-\d{3}\.webp$/.test(a.p || "")),
        ).toBe(false);
        expect(data.op - 1).toBe(lesson.config.completionHoldFrameByFile[i]);
        const ids = new Set(data.assets.map((a) => a.id));
        for (const layer of [
          ...data.layers,
          ...data.assets.flatMap((a) => a.layers || []),
        ]) {
          if (layer.refId) expect(ids.has(layer.refId)).toBe(true);
        }
        for (const asset of data.assets.filter((a) => a.p)) {
          const raster = path.resolve(path.dirname(file), asset.u, asset.p);
          if (checked.has(raster)) continue;
          checked.add(raster);
          const meta = await sharp(raster).metadata();
          expect([meta.width, meta.height]).toEqual([asset.w, asset.h]);
        }
      }
    },
  );
}
