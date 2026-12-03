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
        expect(lesson.config.narrationClipsByFile[i].cueIds).toHaveLength(1);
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
