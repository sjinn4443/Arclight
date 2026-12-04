/** @jest-environment node */

import fs from "node:fs";
import { expect, test } from "@jest/globals";

const catalogs = ["app-video-subtitles", "childhood-eye-screening"];
const languages = ["ny", "ur"];
const pupilsVoices = JSON.parse(
  fs.readFileSync(
    "public/narration/pupils-pec/full-animation/script.json",
    "utf8",
  ),
).languages;

function readCues(url) {
  return new Map(
    fs
      .readFileSync(`public${url}`, "utf8")
      .trim()
      .split(/\r?\n\r?\n/)
      .slice(1)
      .map((block) => {
        const [id, timing, ...lines] = block.split(/\r?\n/);
        return [id, { timing, text: lines.join(" ").trim() }];
      }),
  );
}

test("Full Animations offer every app subtitle language with the authored cue timing", async () => {
  const { NATIVE_LANGUAGE_NAMES } =
    await import("../public/js/language-names.js");
  const catalog = JSON.parse(
    fs.readFileSync(
      "public/video-localization/childhood-eye-screening.json",
      "utf8",
    ),
  );
  const lessons = Object.entries(catalog).filter(([id]) =>
    id.endsWith("FullAnimationVideoPage"),
  );
  const localeCodes = Object.keys(NATIVE_LANGUAGE_NAMES);
  expect(lessons.length).toBeGreaterThanOrEqual(8);

  for (const [id, entry] of lessons) {
    expect(Object.keys(entry.subtitles)).toEqual(
      expect.arrayContaining(localeCodes),
    );
    if (entry.iosHls) {
      expect(entry.iosHls.subtitleLanguages).toEqual(
        expect.arrayContaining(localeCodes),
      );
    }
    const speech = readCues(entry.subtitles.en);
    const titles = [...readCues(entry.subtitles.ko)].filter(
      ([cueId]) =>
        cueId.startsWith("video-title-") || cueId.startsWith("section-"),
    );
    const expected = new Map([...speech, ...titles]);
    for (const language of localeCodes) {
      const file = entry.subtitles[language];
      expect(fs.existsSync(`public${file}`)).toBe(true);
      const audioLanguage = language === "es" ? "es-419" : language;
      if (entry.audioVariants[audioLanguage]) continue;

      const cues = readCues(file);
      expect([id, language, cues.size]).toEqual([id, language, expected.size]);
      for (const [cueId, cue] of expected) {
        const actual = cues.get(cueId);
        expect([id, language, cueId, actual?.timing]).toEqual([
          id,
          language,
          cueId,
          cue.timing,
        ]);
        expect(actual.text).toMatch(/\p{L}/u);
        expect(actual.text).not.toMatch(/\uFFFD|ï¿½|\?\?\?/);
        if (speech.has(cueId)) expect(actual.text).not.toBe(cue.text);
      }
    }
  }
});

test.each(catalogs)(
  "%s delivers Chichewa and Urdu captions and narration",
  (name) => {
    const catalog = JSON.parse(
      fs.readFileSync(`public/video-localization/${name}.json`, "utf8"),
    );
    const missing = [];
    const checked = new Map();

    for (const [id, entry] of Object.entries(catalog)) {
      for (const language of languages) {
        const subtitle = entry.subtitles[language];
        const narration = entry.audioVariants?.[language]?.src;
        if (!checked.has(subtitle)) {
          checked.set(
            subtitle,
            Boolean(
              subtitle &&
              fs.existsSync(`public${subtitle}`) &&
              fs.readFileSync(`public${subtitle}`, "utf8").includes("-->"),
            ),
          );
        }
        if (!checked.has(narration)) {
          checked.set(
            narration,
            Boolean(
              narration &&
              fs.existsSync(`public${narration}`) &&
              fs.statSync(`public${narration}`).size > 0,
            ),
          );
        }
        if (!checked.get(subtitle)) missing.push(`${id} ${language} subtitles`);
        if (!checked.get(narration))
          missing.push(`${id} ${language} narration`);
      }
    }

    expect(missing).toEqual([]);
  },
);

test.each(catalogs)(
  "%s uses the Pupils PEC voice for each synthetic dub",
  (name) => {
    const catalog = JSON.parse(
      fs.readFileSync(`public/video-localization/${name}.json`, "utf8"),
    );
    const mismatches = [];
    for (const [id, entry] of Object.entries(catalog)) {
      for (const [language, variant] of Object.entries(
        entry.audioVariants ?? {},
      )) {
        const scriptPath = variant.src.replace(/\/[^/]+\.m4a$/, "/script.json");
        const voice = variant.src.startsWith("/narration/")
          ? JSON.parse(fs.readFileSync(`public${scriptPath}`, "utf8"))
              .languages[language]?.voice
          : variant.voice;
        if (!voice || voice !== pupilsVoices[language]?.voice) {
          mismatches.push([id, language, voice]);
        }
      }
    }
    expect(mismatches).toEqual([]);
  },
);
