/**
 * @jest-environment jsdom
 */

import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import fs from "node:fs";
import path from "node:path";

describe("language-specific offline narration", () => {
  let languageInstall;

  beforeEach(async () => {
    jest.resetModules();
    localStorage.clear();
    document.documentElement.lang = "en";
    window.I18N = {
      getLanguage: () => localStorage.getItem("prefLang") || "en",
      translateLiteral: (text) => text,
    };

    await jest.isolateModulesAsync(async () => {
      languageInstall = await import("../public/js/languageinstall.js");
    });
  });

  it("includes every scene image and the selected narration in each procedure pack", async () => {
    const { procedureScrollLessons } =
      await import("../public/js/pecProcedureScroll.js");
    const sections = {
      lidHygiene: "lid-hygiene",
      eyeIrrigation: "irrigation",
      eyelashRemoval: "eyelash-removal",
      foreignBodyRemoval: "foreign-body",
      dropsOintment: "drops",
      sightLossGuidance: "sight-loss",
    };
    for (const lesson of procedureScrollLessons) {
      const base = "/narration/" + lesson.slug + "/full-animation/";
      const required = new Set([
        base + "script.json",
        base + "ny.m4a",
        base + "ny.vtt",
      ]);
      for (const url of lesson.config.paths) {
        required.add(url);
        const data = JSON.parse(fs.readFileSync("public" + url, "utf8"));
        for (const image of data.assets.filter((a) => a.p))
          required.add(
            path.posix.join(path.posix.dirname(url), image.u, image.p),
          );
      }
      const urls = [...required, base + "en.m4a", base + "en.vtt"];
      const selected = languageInstall.resolveOfflineDownloadSelection(
        { assets: urls.map((url) => ({ url, bytes: 100 })) },
        {
          mode: "select",
          catalogId: "procedure-" + sections[lesson.route],
          language: "ny",
        },
      );
      expect(new Set(selected.urls)).toEqual(required);
    }
  });

  const manifest = {
    assets: [
      { bytes: 800000, url: "/narration/fundal-reflex/full-animation/en.m4a" },
      {
        bytes: 880000,
        url: "/narration/fundal-reflex/full-animation/es-419.m4a",
      },
      { bytes: 890000, url: "/narration/fundal-reflex/full-animation/ko.m4a" },
      { bytes: 4000, url: "/narration/fundal-reflex/full-animation/en.vtt" },
      {
        bytes: 4500,
        url: "/narration/fundal-reflex/full-animation/es-419.vtt",
      },
      { bytes: 3500, url: "/narration/fundal-reflex/full-animation/ko.vtt" },
      {
        bytes: 1300000,
        url: "/videos/FullAnim/FundalReflexFullAnim_220p.mp4",
      },
      { bytes: 1000, url: "/js/main.js" },
    ],
  };

  it.each(["ar", "sw", "es-419"])(
    "includes %s captions with English audio for caption-only Full Animations",
    (language) => {
      const base = "/narration/pupils-advanced/full-animation/video/";
      const assets = [
        "en.m4a",
        "en.vtt",
        "ko.m4a",
        "ko.vtt",
        language + ".vtt",
        "pt.vtt",
      ].map((file) => ({ url: base + file, bytes: 100 }));
      const selection = languageInstall.resolveOfflineDownloadSelection(
        { assets },
        { language, mode: "select", catalogId: "core-pupils" },
      );

      expect(selection.narrationLanguage).toBe("en");
      expect(selection.urls).toEqual([
        base + "en.m4a",
        base + "en.vtt",
        base + language + ".vtt",
      ]);
    },
  );

  it.each(["low", "high"])(
    "downloads the eye pad animation with English fallback at %s quality",
    (videoQuality) => {
      const base = "/narration/make-eye-pad-shield/full-animation/";
      const media = "/videos/FullAnim/MakeEyePadShieldFullAnim_";
      const urls = [
        base + "en.m4a",
        base + "en.vtt",
        media + "240p.mp4",
        media + "720p.mp4",
      ];
      const selection = languageInstall.resolveOfflineDownloadSelection(
        { assets: urls.map((url) => ({ url, bytes: 1000 })) },
        {
          language: "ko",
          mode: "select",
          catalogId: "procedure-eye-pad",
          videoQuality,
        },
      );
      expect(selection.urls).toEqual(
        expect.arrayContaining([
          base + "en.m4a",
          base + "en.vtt",
          media + (videoQuality === "low" ? "240p.mp4" : "720p.mp4"),
        ]),
      );
      expect(selection.urls).not.toContain(
        media + (videoQuality === "low" ? "720p.mp4" : "240p.mp4"),
      );
    },
  );

  it.each(
    ["en", "es-419", "ko", "ne", "fr", "lg", "ha", "yo", "ig", "ur"].flatMap(
      (language) => ["low", "high"].map((quality) => [language, quality]),
    ),
  )(
    "keeps both procedure timelines in %s at %s quality",
    (language, videoQuality) => {
      const base = "/narration/make-eye-pad-shield/full-animation/";
      const tracks = [
        "en",
        "es-419",
        "ko",
        "ne",
        "fr",
        "lg",
        "ha",
        "yo",
        "ig",
        "ur",
      ].flatMap((code) =>
        ["", "video/"].flatMap((folder) =>
          ["m4a", "vtt"].map((ext) => `${base}${folder}${code}.${ext}`),
        ),
      );
      const media = "/videos/FullAnim/MakeEyePadShieldFullAnim_";
      const selection = languageInstall.resolveOfflineDownloadSelection(
        {
          assets: [...tracks, media + "240p.mp4", media + "720p.mp4"].map(
            (url) => ({ url, bytes: 1000 }),
          ),
        },
        {
          language,
          mode: "select",
          catalogId: "procedure-eye-pad",
          videoQuality,
        },
      );
      expect(
        selection.urls.filter((url) => url.startsWith(base)).sort(),
      ).toEqual(
        ["", "video/"]
          .flatMap((folder) =>
            ["m4a", "vtt"].map((ext) => `${base}${folder}${language}.${ext}`),
          )
          .sort(),
      );
      expect(selection.urls).toContain(
        media + (videoQuality === "low" ? "240p.mp4" : "720p.mp4"),
      );
      expect(selection.urls).not.toContain(
        media + (videoQuality === "low" ? "720p.mp4" : "240p.mp4"),
      );
    },
  );

  it.each(["low", "high"])(
    "includes Visual Acuity English fallback with %s video",
    (videoQuality) => {
      const base = "/narration/visual-acuity/full-animation/";
      const media = "/videos/FullAnim/VisualAcuityFullAnim_";
      const urls = [
        base + "en.m4a",
        base + "en.vtt",
        media + "220p.mp4",
        media + "720p.mp4",
      ];
      const selection = languageInstall.resolveOfflineDownloadSelection(
        { assets: urls.map((url) => ({ url, bytes: 1000 })) },
        {
          language: "ko",
          mode: "select",
          catalogId: "core-visual-acuity",
          videoQuality,
        },
      );
      expect(selection.urls).toEqual(
        expect.arrayContaining([
          base + "en.m4a",
          base + "en.vtt",
          media + (videoQuality === "low" ? "220p.mp4" : "720p.mp4"),
        ]),
      );
      expect(selection.urls).not.toContain(
        media + (videoQuality === "low" ? "720p.mp4" : "220p.mp4"),
      );
    },
  );

  it.each(
    [
      "direct-ophthalmoscopy",
      "front-of-eye",
      "binocular-indirect-ophthalmoscopy",
    ].flatMap((lesson) =>
      ["en", "es-419", "ko", "ne", "fr", "lg", "ha", "yo", "ig", "ur"].map(
        (language) => [lesson, language],
      ),
    ),
  )(
    "includes only the selected %s %s audio and captions offline",
    (lesson, language) => {
      const root = `public/narration/${lesson}/full-animation`;
      const tracks = JSON.parse(
        fs.readFileSync(`${root}/manifest.json`, "utf8"),
      ).tracks;
      const assets = Object.entries(tracks).flatMap(([code, track]) =>
        [track.src, track.captions].map((file) => ({
          url: `/narration/${lesson}/full-animation/${file}`,
          bytes: fs.statSync(`${root}/${file}`).size,
        })),
      );
      const selection = languageInstall.resolveOfflineDownloadSelection(
        { assets },
        {
          language: language === "es-419" ? "es" : language,
          mode: "full",
          videoQuality: "low",
        },
      );
      expect(
        selection.urls
          .filter((url) => url.includes(`/narration/${lesson}/`))
          .sort(),
      ).toEqual(
        ["m4a", "vtt"]
          .map(
            (ext) => `/narration/${lesson}/full-animation/${language}.${ext}`,
          )
          .sort(),
      );
    },
  );

  it("downloads only the Spanish narration when Spanish is selected", () => {
    const selection = languageInstall.resolveOfflineDownloadSelection(
      manifest,
      {
        language: "es",
        mode: "select",
        catalogId: "core-fundal-reflex",
        videoQuality: "low",
      },
    );

    expect(selection.narrationLanguage).toBe("es-419");
    expect(selection.urls).toContain(
      "/narration/fundal-reflex/full-animation/es-419.m4a",
    );
    expect(selection.urls).toContain(
      "/narration/fundal-reflex/full-animation/es-419.vtt",
    );
    expect(selection.urls).not.toContain(
      "/narration/fundal-reflex/full-animation/en.m4a",
    );
    expect(selection.urls).not.toContain(
      "/narration/fundal-reflex/full-animation/en.vtt",
    );
  });

  it("falls back to English narration for languages without an audio track", () => {
    const selection = languageInstall.resolveOfflineDownloadSelection(
      manifest,
      {
        language: "fr",
        mode: "full",
        videoQuality: "low",
      },
    );

    expect(selection.narrationLanguage).toBe("en");
    expect(selection.urls).toContain(
      "/narration/fundal-reflex/full-animation/en.m4a",
    );
    expect(selection.urls).not.toContain(
      "/narration/fundal-reflex/full-animation/es-419.m4a",
    );
  });

  it.each(["ne", "fr", "lg", "ha", "yo", "ig"])(
    "downloads %s with English fallback for untranslated videos",
    (language) => {
      const added = ["ne", "fr", "lg", "ha", "yo", "ig"].flatMap((code) =>
        ["m4a", "vtt"].map((ext) => ({
          bytes: 1000,
          url: `/narration/fundal-reflex/full-animation/${code}.${ext}`,
        })),
      );
      const englishOnly =
        "/narration/direct-ophthalmoscopy/full-animation/en.m4a";
      const selection = languageInstall.resolveOfflineDownloadSelection(
        {
          assets: [
            ...manifest.assets,
            ...added,
            { bytes: 1000, url: englishOnly },
          ],
        },
        { language, mode: "full", videoQuality: "low" },
      );
      expect(selection.narrationLanguage).toBe(language);
      expect(selection.urls).toContain(
        `/narration/fundal-reflex/full-animation/${language}.m4a`,
      );
      expect(selection.urls).toContain(
        `/narration/fundal-reflex/full-animation/${language}.vtt`,
      );
      expect(selection.urls).toContain(englishOnly);
      expect(selection.urls).not.toContain(
        "/narration/fundal-reflex/full-animation/en.m4a",
      );
    },
  );

  it("downloads the Korean narration when Korean is selected", () => {
    const selection = languageInstall.resolveOfflineDownloadSelection(
      manifest,
      {
        language: "ko",
        mode: "select",
        catalogId: "core-fundal-reflex",
        videoQuality: "low",
      },
    );

    expect(selection.narrationLanguage).toBe("ko");
    expect(selection.urls).toContain(
      "/narration/fundal-reflex/full-animation/ko.m4a",
    );
    expect(selection.urls).not.toContain(
      "/narration/fundal-reflex/full-animation/en.m4a",
    );
    expect(selection.urls).not.toContain(
      "/narration/fundal-reflex/full-animation/es-419.m4a",
    );
  });

  it("keeps all narration assets out of an app-only download", () => {
    const selection = languageInstall.resolveOfflineDownloadSelection(
      manifest,
      {
        language: "es",
        mode: "app-only",
      },
    );

    expect(selection.urls).toEqual(["/js/main.js"]);
  });

  it.each(
    ["en", "ko", "fr"].flatMap((language) =>
      ["low", "high"].map((videoQuality) => [language, videoQuality]),
    ),
  )(
    "includes Pupils PEC artwork, narration and video with %s fallback at %s quality",
    (language, videoQuality) => {
      const base = "/narration/pupils-pec/full-animation/";
      const artwork = "/scrolly/coreexam/pupils-pec/1/data.json";
      const media = "/videos/FullAnim/PupilsPecFullAnim_";
      const urls = [
        artwork,
        media + "240p.mp4",
        media + "720p.mp4",
        base + "script.json",
        base + "video/script.json",
        ...["en", "ko"].flatMap((lang) => [
          base + lang + ".m4a",
          base + lang + ".vtt",
          base + "video/" + lang + ".m4a",
          base + "video/" + lang + ".vtt",
        ]),
        "/narration/unrelated/en.m4a",
      ];
      const selection = languageInstall.resolveOfflineDownloadSelection(
        { assets: urls.map((url) => ({ url, bytes: 1000 })) },
        { language, mode: "select", catalogId: "core-pupils", videoQuality },
      );
      const expectedLanguage = language === "ko" ? "ko" : "en";
      expect(selection.urls).toEqual(
        expect.arrayContaining([
          artwork,
          media + (videoQuality === "low" ? "240p.mp4" : "720p.mp4"),
          base + "script.json",
          base + expectedLanguage + ".m4a",
          base + expectedLanguage + ".vtt",
          base + "video/script.json",
          base + "video/" + expectedLanguage + ".m4a",
          base + "video/" + expectedLanguage + ".vtt",
        ]),
      );
      expect(selection.urls).not.toContain("/narration/unrelated/en.m4a");
      expect(selection.urls).not.toContain(
        media + (videoQuality === "low" ? "720p.mp4" : "240p.mp4"),
      );
    },
  );
});
