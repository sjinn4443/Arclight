import { procedureTimeline } from "./pecProcedureTimeline.js";

const languageLabels = {
  en: "English",
  ko: "한국어",
  ur: "اردو",
  ny: "Chichewa",
};

export const procedureScrollLessons = procedureTimeline.map((lesson) => {
  const engineKey =
    lesson.key.replace(/_([a-z])/g, (_, c) => c.toUpperCase()) + "Scroll";
  const pageId = engineKey + "Page";
  const narrationRoot = "/narration/" + lesson.slug + "/full-animation/";
  const lastFrames = lesson.stages.map(
    ([, start, end]) => Math.round((end - start) * 30) - 1,
  );
  const timing = {
    folder: lesson.slug,
    route: lesson.route,
    languages: Object.keys(languageLabels),
    captionMode: "replace",
    stages: lesson.stages.map(([, start, end], i) => [
      [start, 0],
      [end, lastFrames[i]],
    ]),
  };
  const config = {
    pageId,
    label: lesson.title,
    playMode: "stageAutoplay",
    requireStageAdvance: true,
    enableReplay: true,
    segmentTextToggleOnTitle: true,
    fitCaptionsInViewport: true,
    showAllCaptionsOnCompletion: true,
    narrationCompletionPauseSeconds: 0.7,
    strictFrameLockNoFallback: true,
    strictFrameRemountOnBlank: true,
    persistentSettleSnapshotOverlay: true,
    lazyLoadStageAnimations: true,
    lazyInitialStageCount: 1,
    skipRouteImageWarmup: true,
    progressStoragePrefix: "lessonProgress:",
    stageAspectRatioByFile: lesson.stages.map(() =>
      lesson.key === "clean_eye" ? "1169 / 1280" : "4 / 3",
    ),
    paths: lesson.stages.map(
      (_, i) =>
        "/scrolly/eyeprocedures/" + lesson.slug + "/" + (i + 1) + "/data.json",
    ),
    sections: lesson.stages.flatMap(([title], startIndex) =>
      startIndex === 0 || lesson.stages[startIndex - 1][0] !== title
        ? [{ startIndex, title }]
        : [],
    ),
    segmentRanges: lastFrames.map((to) => [{ from: 0, to }]),
    completionHoldFrameByFile: lastFrames,
    narrationTracks: Object.fromEntries(
      Object.entries(languageLabels).map(([lang, label]) => [
        lang,
        { label, src: narrationRoot + lang + ".m4a" },
      ]),
    ),
    narrationClipsByFile: lesson.stages.map(([, start, end, cueIds]) => ({
      start,
      end,
      cueIds,
    })),
  };
  return { ...lesson, engineKey, pageId, config, timing };
});
