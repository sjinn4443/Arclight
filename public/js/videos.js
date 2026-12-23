import { examinationCatalogs } from "./examinationCatalogs.js";
/**
 * @fileoverview This file contains videos related functions and logic.
 */

import { setLessonProgress } from "./lessonProgress.js";
import { NATIVE_LANGUAGE_NAMES } from "./language-names.js";
import "../video-localization/video-quality.js";
import { rememberDiabeticConditionLesson } from "./diabeticConditionContext.js";
import {
  checkConnectivity,
  isOffline,
  updateOfflineVideoControls,
  wireVideoFeedback,
} from "./offlineExperience.js";
import { primeExaminationNarration } from "./examinationScrollTiming.js";
import { initializeVideoPlayers, initializeToolbar } from "./videoplayer.js";
import { loadPage, syncRouteHash, getRouteFromHash } from "./navigation.js";
import { showExperimentalMiniAppNoticeForPage } from "./experimentalMiniAppNotice.js";
import { syncLessonCompletionTick } from "./lessonCompletionTick.js";
import { initializeInteractiveLearningTopicQuizzes } from "./interactiveLearningTopicQuizzes.js";
import {
  releaseAppVideoNarration,
  syncLocalizedVideoSubtitles,
  syncVideoSubtitleLanguageControl,
} from "./videoSubtitles.js";
import { createVideoDubAudio } from "./videoDubAudio.js";
import { initializeEyeExaminationConnectGame } from "./eyeExaminationConnect.js";
import { FULL_PUPIL_PAGE_ID, syncFullPupilLesson } from "./fullPupilLesson.js";
import {
  initializeCataractCaseQuiz,
  syncCataractCaseQuiz,
} from "./cataractCaseQuiz.js";

// Keep track of the currently active subpage element within videos.html
let currentPageElement = null;

const __videosGlobalBoundKey = "__videosGlobalBound";
if (window[__videosGlobalBoundKey] == null) {
  window[__videosGlobalBoundKey] = false;
}

const EXTERNAL_GLAUCOMA_SCROLL_TARGETS = new Set([
  "glaucomaACDInteractive",
  "glaucomaRAPDFullSwingInteractive",
]);
let externalGlaucomaNavInFlight = false;
const CHILDHOOD_WORKSHOP_PROGRESS_PREFIX = "childhoodWorkshop:progress:";
const DIABETIC_WORKSHOP_PROGRESS_PREFIX = "diabeticWorkshop:progress:";
const GLAUCOMA_WORKSHOP_PROGRESS_PREFIX = "glaucomaWorkshop:progress:";
const LESSON_PROGRESS_PREFIX = "lessonProgress:";
const INTERACTIVE_LEARNING_RETURN_KEY = "interactiveLearning:returnTarget";
const INTERACTIVE_TEST_RETURN_KEY = "interactiveLearning:returnToForTest";
const INTERACTIVE_TEST_FOLDER_KEY = "interactiveLearning:testFolderOpen";
const ACD_FOLDER_RETURN_KEY = "interactiveLearning:acdFolderOpen";
const FULL_PUPIL_FOLDER_RETURN_KEY = "interactiveLearning:fullPupilReturn";
const CHILDHOOD_WORKSHOP_PROGRESS_EVENT = "childhoodWorkshop:progress-changed";
const DIABETIC_WORKSHOP_PROGRESS_EVENT = "diabeticWorkshop:progress-changed";
const LESSON_PROGRESS_EVENT = "arclight:lesson-progress-changed";
const CHILDHOOD_WORKSHOP_ROUTE_COMPLETE_EVENT =
  "childhoodWorkshop:route-complete";
const VISUAL_ACUITY_EXAMINATION_SCROLL_PAGE_ID =
  "visualAcuityExaminationScrollPage";
const FRONT_OF_EYE_EXAMINATION_SCROLL_PAGE_ID =
  "frontOfEyeExaminationScrollPage";
const PUPILS_PEC_SCROLL_PAGE_ID = "pupilsPecScrollPage";
const PUPILS_ADVANCED_SCROLL_PAGE_ID = "pupilsAdvancedScrollPage";
const CATARACT_SCROLL_PAGE_ID = "cataractScrollPage";
const FUNDAL_REFLEX_EXAMINATION_SCROLL_PAGE_ID =
  "fundalReflexExaminationScrollPage";
const FUNDAL_REFLEX_EXAMINATION_SCROLL_ROUTE = "fundalReflexExaminationScroll";
const DIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID = "directOphthalmoscopyScrollPage";
const DIRECT_OPHTHALMOSCOPY_SCROLL_ROUTE = "directOphthalmoscopyScroll";
const BINOCULAR_INDIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID =
  "binocularIndirectOphthalmoscopyScrollPage";
const BINOCULAR_INDIRECT_OPHTHALMOSCOPY_SCROLL_ROUTE =
  "binocularIndirectOphthalmoscopyScroll";
const FUNDAL_REFLEX_EXAMINATION_PROGRESS_CAP = 95;
const VIDEO_PROGRESS_COMPLETION_WINDOW_MIN_SECONDS = 5;
const VIDEO_PROGRESS_COMPLETION_WINDOW_MAX_SECONDS = 15;
const VIDEO_PROGRESS_COMPLETION_WINDOW_RATIO = 0.1;
const VIDEO_PROGRESS_COMPLETION_MIN_WATCH_RATIO = 0.8;

// -------------------------
// Video progress (Pupils)
// -------------------------
const VIDEO_PROGRESS_KEYS = {
  pupilFullExamVideo: "videoProgress:pupilFullExamVideo",
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function readVideoProgress(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

function clampStoredProgressPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, num));
}

function clampStoredProgressTimestamp(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.round(num);
}

function getVideoProgressCompletionTargetTime(duration) {
  const safeDuration = Number(duration);
  if (!Number.isFinite(safeDuration) || safeDuration <= 0) return 0;

  const completionWindow = Math.min(
    VIDEO_PROGRESS_COMPLETION_WINDOW_MAX_SECONDS,
    Math.max(
      VIDEO_PROGRESS_COMPLETION_WINDOW_MIN_SECONDS,
      safeDuration * VIDEO_PROGRESS_COMPLETION_WINDOW_RATIO,
    ),
  );

  return Math.max(
    0,
    Math.max(
      safeDuration - completionWindow,
      safeDuration * VIDEO_PROGRESS_COMPLETION_MIN_WATCH_RATIO,
    ),
  );
}

function calculateVideoProgressPercent(maxTime, duration) {
  const safeDuration = Number(duration);
  if (!Number.isFinite(safeDuration) || safeDuration <= 0) return 0;

  const safeMaxTime = Math.max(0, Math.min(safeDuration, Number(maxTime) || 0));

  if (safeMaxTime >= getVideoProgressCompletionTargetTime(safeDuration)) {
    return 100;
  }

  return Math.min(100, (safeMaxTime / safeDuration) * 100);
}

function normalizeProgressRecord(record) {
  return {
    percent: clampStoredProgressPercent(record?.percent),
    updatedAt: clampStoredProgressTimestamp(record?.updatedAt),
  };
}

function writeVideoProgress(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}

function workshopProgressKeyForTarget(targetPageId) {
  return `${CHILDHOOD_WORKSHOP_PROGRESS_PREFIX}${targetPageId}`;
}

function readWorkshopProgressForTarget(targetPageId) {
  return normalizeProgressRecord(
    readVideoProgress(workshopProgressKeyForTarget(targetPageId)),
  );
}

function diabeticWorkshopProgressKeyForTarget(targetPageId) {
  return `${DIABETIC_WORKSHOP_PROGRESS_PREFIX}${targetPageId}`;
}

function readDiabeticWorkshopProgressForTarget(targetPageId) {
  return normalizeProgressRecord(
    readVideoProgress(diabeticWorkshopProgressKeyForTarget(targetPageId)),
  );
}

function glaucomaWorkshopProgressKeyForTarget(targetPageId) {
  return `${GLAUCOMA_WORKSHOP_PROGRESS_PREFIX}${targetPageId}`;
}

function readGlaucomaWorkshopProgressForTarget(targetPageId) {
  return normalizeProgressRecord(
    readVideoProgress(glaucomaWorkshopProgressKeyForTarget(targetPageId)),
  );
}

function lessonProgressKeyForTarget(targetPageId) {
  return `${LESSON_PROGRESS_PREFIX}${targetPageId}`;
}

function readLessonProgressForTarget(targetPageId) {
  return normalizeProgressRecord(
    readVideoProgress(lessonProgressKeyForTarget(targetPageId)),
  );
}

function writeWorkshopProgressForTarget(
  targetPageId,
  percent,
  { mode = "max" } = {},
) {
  if (!targetPageId) return 0;

  const storageKey = workshopProgressKeyForTarget(targetPageId);
  const previousRaw = readVideoProgress(storageKey);
  const previous = normalizeProgressRecord(previousRaw);
  const next = clampStoredProgressPercent(percent);
  const finalPercent =
    mode === "replace" ? next : Math.max(previous.percent, next);

  if (
    finalPercent !== previous.percent ||
    !Number.isFinite(Number(previousRaw?.percent))
  ) {
    writeVideoProgress(storageKey, {
      percent: finalPercent,
      updatedAt: Date.now(),
    });
  }

  document.dispatchEvent(
    new CustomEvent(CHILDHOOD_WORKSHOP_PROGRESS_EVENT, {
      detail: { target: targetPageId, percent: finalPercent },
    }),
  );

  return finalPercent;
}

function writeDiabeticWorkshopProgressForTarget(
  targetPageId,
  percent,
  { mode = "max" } = {},
) {
  if (!targetPageId) return 0;

  const storageKey = diabeticWorkshopProgressKeyForTarget(targetPageId);
  const previousRaw = readVideoProgress(storageKey);
  const previous = normalizeProgressRecord(previousRaw);
  const next = clampStoredProgressPercent(percent);
  const finalPercent =
    mode === "replace" ? next : Math.max(previous.percent, next);

  if (
    finalPercent !== previous.percent ||
    !Number.isFinite(Number(previousRaw?.percent))
  ) {
    writeVideoProgress(storageKey, {
      percent: finalPercent,
      updatedAt: Date.now(),
    });
  }

  document.dispatchEvent(
    new CustomEvent(DIABETIC_WORKSHOP_PROGRESS_EVENT, {
      detail: { target: targetPageId, percent: finalPercent },
    }),
  );

  return finalPercent;
}

function dispatchWorkshopProgressChanged(targetPageId) {
  if (!targetPageId) return;
  document.dispatchEvent(
    new CustomEvent(DIABETIC_WORKSHOP_PROGRESS_EVENT, {
      detail: { target: targetPageId },
    }),
  );
  document.dispatchEvent(
    new CustomEvent("glaucomaWorkshop:progress-changed", {
      detail: { target: targetPageId },
    }),
  );
}

function wirePupilFullExamProgress() {
  const video = document.getElementById("pupilFullExamVideo");
  if (!video || video.dataset.progressWired === "1") return;

  video.dataset.progressWired = "1";

  const storageKey = progressKeyForTarget("pupilFullExamPage");

  const save = () => {
    const duration = video.duration || 0;
    if (!duration) return;

    const prev = readVideoProgress(storageKey) || {};
    const maxTime = Math.max(prev.maxTime || 0, video.currentTime || 0);

    writeVideoProgress(storageKey, {
      maxTime,
      duration,
      percent: calculateVideoProgressPercent(maxTime, duration),
      updatedAt: Date.now(),
    });

    updateLessonProgressBars();
    dispatchWorkshopProgressChanged("pupilFullExamPage");
  };

  video.addEventListener("loadedmetadata", save);
  video.addEventListener("timeupdate", save);
  video.addEventListener("ended", () => {
    if (!video.duration) return;
    writeVideoProgress(storageKey, {
      maxTime: video.duration,
      duration: video.duration,
      percent: 100,
      updatedAt: Date.now(),
    });
    updateLessonProgressBars();
    dispatchWorkshopProgressChanged("pupilFullExamPage");
  });
}

// -------------------------
// Video progress (Generic: all toggle video pages)
// -------------------------
function progressKeyForTarget(targetPageId) {
  return `videoProgress:${targetPageId}`;
}

function readProgressForTarget(targetPageId) {
  const progressRecords = [
    readLessonProgressForTarget(targetPageId),
    normalizeProgressRecord(
      readVideoProgress(progressKeyForTarget(targetPageId)),
    ),
    readWorkshopProgressForTarget(targetPageId),
    readDiabeticWorkshopProgressForTarget(targetPageId),
    readGlaucomaWorkshopProgressForTarget(targetPageId),
  ];

  return progressRecords.reduce((best, current) => {
    if (current.percent > best.percent) return current;
    if (current.percent < best.percent) return best;

    return {
      percent: best.percent,
      updatedAt: Math.max(best.updatedAt, current.updatedAt),
    };
  });
}

function writeProgressForTarget(targetPageId, data) {
  writeVideoProgress(progressKeyForTarget(targetPageId), data);
}

function getWindowScrollMetrics() {
  const doc = document.documentElement;
  const body = document.body;
  return {
    scrollTop: window.scrollY ?? doc?.scrollTop ?? body?.scrollTop ?? 0,
    viewport: window.innerHeight ?? doc?.clientHeight ?? 0,
    fullHeight: Math.max(doc?.scrollHeight || 0, body?.scrollHeight || 0),
  };
}

function getPreferredScrollMetrics() {
  const windowMetrics = getWindowScrollMetrics();
  const pageContent = document.getElementById("page-content");
  if (!pageContent) return windowMetrics;

  const pageMetrics = {
    scrollTop: pageContent.scrollTop || 0,
    viewport: pageContent.clientHeight || 0,
    fullHeight: pageContent.scrollHeight || 0,
  };

  const pageRange = Math.max(0, pageMetrics.fullHeight - pageMetrics.viewport);
  const windowRange = Math.max(
    0,
    windowMetrics.fullHeight - windowMetrics.viewport,
  );

  if (pageRange > 1 && windowRange <= 1) return pageMetrics;
  if (windowRange > 1 && pageRange <= 1) return windowMetrics;
  if (pageMetrics.scrollTop > 0 && windowMetrics.scrollTop <= 0) {
    return pageMetrics;
  }
  if (windowMetrics.scrollTop > 0 && pageMetrics.scrollTop <= 0) {
    return windowMetrics;
  }

  const pageProgress = pageRange > 0 ? pageMetrics.scrollTop / pageRange : 0;
  const windowProgress =
    windowRange > 0 ? windowMetrics.scrollTop / windowRange : 0;

  return pageProgress >= windowProgress ? pageMetrics : windowMetrics;
}

function syncScrollProgressForTarget(targetPageId, writeProgressForTarget) {
  const page = document.getElementById(targetPageId);
  if (!page) return;
  if (
    currentPageElement?.id !== targetPageId &&
    page.style.display === "none"
  ) {
    return;
  }

  const { scrollTop, viewport, fullHeight } = getPreferredScrollMetrics();
  const scrollRange = Math.max(0, fullHeight - viewport);
  if (scrollRange <= 1) return;

  const percent = Math.min(
    FUNDAL_REFLEX_EXAMINATION_PROGRESS_CAP,
    (Math.max(0, scrollTop) / scrollRange) *
      FUNDAL_REFLEX_EXAMINATION_PROGRESS_CAP,
  );

  writeProgressForTarget(targetPageId, percent);
}

function syncFrontOfEyeExaminationScrollProgress() {
  syncScrollProgressForTarget(
    FRONT_OF_EYE_EXAMINATION_SCROLL_PAGE_ID,
    setLessonProgress,
  );
}

function syncPupilsPecScrollProgress() {
  syncScrollProgressForTarget(PUPILS_PEC_SCROLL_PAGE_ID, setLessonProgress);
}

function syncPupilsAdvancedScrollProgress() {
  syncScrollProgressForTarget(
    PUPILS_ADVANCED_SCROLL_PAGE_ID,
    setLessonProgress,
  );
}

function syncCataractScrollProgress() {
  syncScrollProgressForTarget(CATARACT_SCROLL_PAGE_ID, setLessonProgress);
}

const pendingCataractPages = new WeakMap();
let cataractInitialization = Promise.resolve();
function initializeCataractScrollGuide() {
  const page = document.getElementById(CATARACT_SCROLL_PAGE_ID);
  if (!page) return;
  if (pendingCataractPages.has(page)) return pendingCataractPages.get(page);
  const task = cataractInitialization
    .catch(() => {})
    .then(async () => {
      const { initializeChildhoodFundalReflexScrollPage } =
        await import("./childhoodFundalPreparation.js");
      if (
        document.body.dataset.currentRoute !== "videos" ||
        document.getElementById(CATARACT_SCROLL_PAGE_ID) !== page ||
        page.style.display === "none"
      )
        return;
      await initializeChildhoodFundalReflexScrollPage("cataractScroll");
      requestAnimationFrame(syncCataractScrollProgress);
    })
    .catch((error) => console.error("[videos] Cataract guide failed", error));
  cataractInitialization = task;
  pendingCataractPages.set(page, task);
  return task.finally(() => pendingCataractPages.delete(page));
}

const pendingPupilsAdvancedPages = new WeakMap();
let pupilsAdvancedInitialization = Promise.resolve();
function initializePupilsAdvancedScrollGuide() {
  const page = document.getElementById(PUPILS_ADVANCED_SCROLL_PAGE_ID);
  if (!page) return;
  if (pendingPupilsAdvancedPages.has(page))
    return pendingPupilsAdvancedPages.get(page);
  const task = pupilsAdvancedInitialization
    .catch(() => {})
    .then(async () => {
      const { initializeChildhoodFundalReflexScrollPage } =
        await import("./childhoodFundalPreparation.js");
      if (
        document.body.dataset.currentRoute !== "videos" ||
        document.getElementById(PUPILS_ADVANCED_SCROLL_PAGE_ID) !== page ||
        page.style.display === "none"
      )
        return;
      await initializeChildhoodFundalReflexScrollPage("pupilsAdvancedScroll");
      requestAnimationFrame(syncPupilsAdvancedScrollProgress);
    })
    .catch((error) =>
      console.error("[videos] Pupils Advanced guide failed", error),
    );
  pupilsAdvancedInitialization = task;
  pendingPupilsAdvancedPages.set(page, task);
  return task.finally(() => pendingPupilsAdvancedPages.delete(page));
}

// Coalesce only the same live page; discard work after a hash refresh or exit.
const pendingPupilsPecPages = new WeakMap();
let pupilsPecInitialization = Promise.resolve();
function initializePupilsPecScrollGuide() {
  const page = document.getElementById(PUPILS_PEC_SCROLL_PAGE_ID);
  if (!page) return;
  if (pendingPupilsPecPages.has(page)) return pendingPupilsPecPages.get(page);
  const task = pupilsPecInitialization
    .catch(() => {})
    .then(async () => {
      const { initializeChildhoodFundalReflexScrollPage } =
        await import("./childhoodFundalPreparation.js");
      if (
        document.body.dataset.currentRoute !== "videos" ||
        document.getElementById(PUPILS_PEC_SCROLL_PAGE_ID) !== page ||
        page.style.display === "none"
      )
        return;
      await initializeChildhoodFundalReflexScrollPage("pupilsPecScroll");
      requestAnimationFrame(syncPupilsPecScrollProgress);
    })
    .catch((error) => console.error("[videos] Pupils PEC guide failed", error));
  pupilsPecInitialization = task;
  pendingPupilsPecPages.set(page, task);
  return task.finally(() => pendingPupilsPecPages.delete(page));
}

function syncFundalReflexExaminationScrollProgress() {
  syncScrollProgressForTarget(
    FUNDAL_REFLEX_EXAMINATION_SCROLL_PAGE_ID,
    writeWorkshopProgressForTarget,
  );
}

function syncDirectOphthalmoscopyScrollProgress() {
  syncScrollProgressForTarget(
    DIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID,
    writeDiabeticWorkshopProgressForTarget,
  );
}

function syncBinocularIndirectOphthalmoscopyScrollProgress() {
  syncScrollProgressForTarget(
    BINOCULAR_INDIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID,
    writeDiabeticWorkshopProgressForTarget,
  );
}

function scheduleFundalReflexExaminationScrollProgressSync() {
  requestAnimationFrame(() => {
    syncFundalReflexExaminationScrollProgress();
  });
}

function scheduleDirectOphthalmoscopyScrollProgressSync() {
  requestAnimationFrame(() => {
    syncDirectOphthalmoscopyScrollProgress();
  });
}

function scheduleBinocularIndirectOphthalmoscopyScrollProgressSync() {
  requestAnimationFrame(() => {
    syncBinocularIndirectOphthalmoscopyScrollProgress();
  });
}

// Get a colour that matches the level cap (Primary/Intermediate) for the row
function getLevelColourForRow(row) {
  const level = row.closest(".pupil-level");
  if (!level) return "";

  const levelStyles = getComputedStyle(level);
  const capFrom = levelStyles.getPropertyValue("--cap-from").trim();
  const accent = levelStyles.getPropertyValue("--accent").trim();

  if (level.classList?.contains("pupil-level--primary")) {
    return capFrom || "#15e115";
  }

  const cap = level.querySelector(".pupil-level__cap");
  if (!cap) return accent;

  const bg = getComputedStyle(cap).backgroundColor;
  // ignore transparent
  if (!bg || bg === "rgba(0, 0, 0, 0)" || bg === "transparent") {
    return accent;
  }
  return bg;
}

function updateLessonProgressBars() {
  // Update ALL lesson rows that point to a video page
  const rows = document.querySelectorAll(".lesson-row[data-target]");
  rows.forEach((row) => {
    const target = row.getAttribute("data-target");
    if (!target) return;

    const fill = row.querySelector(".lesson-progress__fill");
    if (!fill) return;

    const prog = readProgressForTarget(target);
    const percent = prog?.percent ?? 0;

    fill.style.width = `${percent}%`;
    fill.setAttribute("aria-valuenow", String(Math.round(percent)));
    row
      .querySelector('.lesson-progress[role="progressbar"]')
      ?.setAttribute("aria-valuenow", String(Math.round(percent)));
    fill.title = `${Math.round(percent)}% watched`;

    // Colour match: Primary uses its green, Intermediate uses its orange
    const c = getLevelColourForRow(row);
    if (c) fill.style.backgroundColor = c;

    syncLessonCompletionTick(row, percent, c);
  });
}

const INTERACTIVE_FOLDER_ITEM_COUNTS_ENABLED = false;

document.addEventListener("page:shown", (event) => {
  if (event.detail?.id !== "interactiveLearningPage") return;

  // The route navigator can show the fragment before the videos initializer
  // reveals it. Restore the scroll position after that last reveal.
  requestAnimationFrame(() => {
    try {
      if (window.__videosPendingTarget === "interactiveLearningPage") return;
      if (sessionStorage.getItem(INTERACTIVE_TEST_RETURN_KEY) !== "1") return;
      const section = document.querySelector(
        "#interactiveLearningPage .pupil-level--for-test",
      );
      if (!section?.getClientRects().length) return;
      sessionStorage.removeItem(INTERACTIVE_TEST_RETURN_KEY);
      section.scrollIntoView({ block: "start", behavior: "instant" });
    } catch {}
  });
});

function rememberInteractiveLearningReturnTarget(row) {
  const targetPageId = row?.getAttribute?.("data-target") || "";
  const targetPage = targetPageId
    ? document.getElementById(targetPageId)
    : null;
  const isInteractiveSubappTarget =
    targetPage?.classList?.contains("interactive-subapp-page") === true;
  const topicPage = row?.closest?.(".interactive-topic-page");
  const sourcePage = row?.closest?.("#videos .page");
  const subPageId =
    topicPage?.id ||
    (row?.closest?.("#interactiveLearningPage")
      ? "interactiveLearningPage"
      : isInteractiveSubappTarget
        ? sourcePage?.id
        : null);

  if (!subPageId) return;

  try {
    if (row.closest(".pupil-level--for-test")) {
      sessionStorage.setItem(INTERACTIVE_TEST_RETURN_KEY, "1");
    } else {
      sessionStorage.removeItem(INTERACTIVE_TEST_RETURN_KEY);
    }
    const level = ["primary", "intermediate", "advanced"].find((tier) =>
      row.closest(`.pupil-level--${tier}`),
    );
    sessionStorage.setItem(
      INTERACTIVE_LEARNING_RETURN_KEY,
      JSON.stringify({
        routeName: "videos",
        subPageId,
        level,
      }),
    );
  } catch {}
}

function clearInteractiveFolderItemBadges(page) {
  page.querySelectorAll(".diabetic-folder-item-count").forEach((badge) => {
    badge.remove();
  });
  page
    .querySelectorAll(".interactive-folder-row[data-item-count]")
    .forEach((row) => {
      row.removeAttribute("data-item-count");
    });
}

function updateInteractiveFolderItemBadges(page) {
  if (!INTERACTIVE_FOLDER_ITEM_COUNTS_ENABLED) {
    clearInteractiveFolderItemBadges(page);
    return;
  }

  const folderRows = page.querySelectorAll(
    ".interactive-folder-row[data-folder]",
  );

  folderRows.forEach((row) => {
    const sectionKey = row.getAttribute("data-folder");
    if (!sectionKey) return;

    const section = page.querySelector(
      `.interactive-section-card[data-section="${sectionKey}"]`,
    );
    if (!section) return;

    const itemCount = section.querySelectorAll(
      ".lesson-row[data-lesson], .lesson-row[data-target]",
    ).length;
    const thumb = row.querySelector(".thumb");
    if (!thumb) return;

    let badge = thumb.querySelector(".diabetic-folder-item-count");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "diabetic-folder-item-count";
      thumb.appendChild(badge);
    }

    badge.textContent = String(itemCount);
    row.setAttribute("data-item-count", String(itemCount));
  });
}

function setupInteractiveLearningFolders() {
  const page = document.getElementById("interactiveLearningPage");
  if (!page) return;

  const folders = page.querySelectorAll(".interactive-folder-row");
  const sectionCards = page.querySelectorAll(".interactive-section-card");
  const foldersContainers = page.querySelectorAll(
    ".interactive-folders, #interactiveDemoQuizzesFolders",
  );
  if (!folders.length || !foldersContainers.length) return;

  updateInteractiveFolderItemBadges(page);

  const hideAllSectionCards = () => {
    folders.forEach((row) => row.setAttribute("aria-expanded", "false"));
    sectionCards.forEach((card) => {
      card.style.display = "none";
      const titleEl = card.querySelector("h3");
      titleEl?.querySelector(".see-all-toggle")?.remove();
    });
  };

  const showSectionByKey = (key) => {
    const card = page.querySelector(
      `.interactive-section-card[data-section="${key}"]`,
    );
    const openFolderRow = page.querySelector(
      `.interactive-folder-row[data-folder="${key}"]`,
    );
    if (!card || !openFolderRow) return;

    hideAllSectionCards();
    folders.forEach((row) => {
      row.style.display = "";
    });

    openFolderRow.style.display = "none";
    openFolderRow.setAttribute("aria-expanded", "true");
    try {
      if (openFolderRow.closest(".pupil-level--for-test")) {
        sessionStorage.setItem(INTERACTIVE_TEST_FOLDER_KEY, key);
      } else {
        sessionStorage.removeItem(INTERACTIVE_TEST_FOLDER_KEY);
      }
      if (key === "cataract") {
        sessionStorage.setItem("interactiveLearning:cataractFolderOpen", "1");
      } else {
        sessionStorage.removeItem("interactiveLearning:cataractFolderOpen");
      }
      if (key === "acd") sessionStorage.setItem(ACD_FOLDER_RETURN_KEY, "1");
      else sessionStorage.removeItem(ACD_FOLDER_RETURN_KEY);
    } catch {}
    page.classList.add("diabetic-folder-open");
    page.dataset.interactiveOpenFolder = key;
    openFolderRow.insertAdjacentElement("afterend", card);
    card.style.display = "";

    const titleEl = card.querySelector("h3");
    if (!titleEl) return;

    titleEl.style.display = "flex";
    titleEl.style.alignItems = "center";

    const toggle = document.createElement("span");
    toggle.className = "see-all-toggle";
    toggle.setAttribute("role", "button");
    toggle.setAttribute("tabindex", "0");
    toggle.setAttribute("aria-expanded", "true");
    toggle.textContent = "Close ^";
    toggle.setAttribute("data-i18n", "i18nLiteral.Close ^");
    toggle.style.whiteSpace = "nowrap";

    const closeNow = (event) => {
      event.preventDefault();
      event.stopPropagation();
      card.style.display = "none";
      toggle.remove();
      openFolderRow.style.display = "";
      page.classList.remove("diabetic-folder-open");
      delete page.dataset.interactiveOpenFolder;
      openFolderRow.setAttribute("aria-expanded", "false");
      try {
        sessionStorage.removeItem(INTERACTIVE_TEST_FOLDER_KEY);
        if (key === "acd") sessionStorage.removeItem(ACD_FOLDER_RETURN_KEY);
        if (key === "cataract") {
          sessionStorage.removeItem("interactiveLearning:cataractFolderOpen");
        }
      } catch {}
      openFolderRow.focus();
    };

    toggle.addEventListener("click", closeNow);
    toggle.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") closeNow(event);
    });

    titleEl.appendChild(toggle);
    window.I18N?.applyTranslations?.(toggle);
  };

  hideAllSectionCards();
  folders.forEach((row) => {
    row.style.display = "";
  });
  foldersContainers.forEach((container) => {
    container.style.display = "flex";
  });
  page.classList.remove("diabetic-folder-open");
  delete page.dataset.interactiveOpenFolder;

  folders.forEach((row) => {
    if (row.dataset.interactiveFolderWired === "1") return;
    row.dataset.interactiveFolderWired = "1";

    const key = row.getAttribute("data-folder");
    if (!key) return;

    const openNow = (event) => {
      event.preventDefault();
      event.stopPropagation();
      showSectionByKey(key);
    };

    row.addEventListener("click", openNow);
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") openNow(event);
    });
  });
  try {
    if (sessionStorage.getItem(FULL_PUPIL_FOLDER_RETURN_KEY) === "1") {
      sessionStorage.removeItem(FULL_PUPIL_FOLDER_RETURN_KEY);
      showSectionByKey("pupilApp");
    } else {
      const testFolder = sessionStorage.getItem(INTERACTIVE_TEST_FOLDER_KEY);
      if (["testCataract", "testPupilApp", "testAcd"].includes(testFolder)) {
        showSectionByKey(testFolder);
      } else if (sessionStorage.getItem(ACD_FOLDER_RETURN_KEY) === "1") {
        showSectionByKey("acd");
      } else if (
        sessionStorage.getItem("interactiveLearning:cataractFolderOpen") === "1"
      ) {
        showSectionByKey("cataract");
      }
    }
  } catch {}
}

// Wire progress tracking for a given pageId's local <video> (low/high only)
function wireProgressForVideoElement(videoEl, targetPageId) {
  if (!videoEl) return;

  const wiredKey = `progressWired_${String(targetPageId).replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  if (videoEl.dataset[wiredKey] === "1") return;
  videoEl.dataset[wiredKey] = "1";

  const save = () => {
    const duration = videoEl.duration || 0;
    if (!duration) return;

    const storageKey = progressKeyForTarget(targetPageId);
    const prev = readVideoProgress(storageKey) || {};
    const maxTime = Math.max(prev.maxTime || 0, videoEl.currentTime || 0);

    writeVideoProgress(storageKey, {
      maxTime,
      duration,
      percent: calculateVideoProgressPercent(maxTime, duration),
      updatedAt: Date.now(),
    });

    updateLessonProgressBars();
    dispatchWorkshopProgressChanged(targetPageId);
  };

  videoEl.addEventListener("loadedmetadata", save);
  videoEl.addEventListener("timeupdate", save);
  videoEl.addEventListener("ended", () => {
    if (!videoEl.duration) return;
    writeVideoProgress(progressKeyForTarget(targetPageId), {
      maxTime: videoEl.duration,
      duration: videoEl.duration,
      percent: 100,
      updatedAt: Date.now(),
    });
    updateLessonProgressBars();
    dispatchWorkshopProgressChanged(targetPageId);
  });
}

function wireTimedPlaybackHolds(videoEl, targetPageId, holds = []) {
  if (!videoEl || !Array.isArray(holds) || !holds.length) return;

  const wiredKey = `timedHoldsWired_${String(targetPageId).replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  if (videoEl.dataset[wiredKey] === "1") return;
  videoEl.dataset[wiredKey] = "1";

  const completedHolds = new Set();
  let lastTime = Number(videoEl.currentTime || 0);
  let resumeTimer = null;
  let snappingToHold = false;
  let resumingFromHold = false;
  let narrationCatchUpAt = null;
  let narrationWaitingForVideo = false;

  const setNarrationHoldActive = (active) => {
    if (active) {
      videoEl.dataset.timedNarrationHoldActive = "1";
      return;
    }
    delete videoEl.dataset.timedNarrationHoldActive;
  };

  const pauseNarration = () => {
    videoNarrationStates.get(videoEl)?.audio?.pause();
  };

  const setNarrationLeadActive = (active) => {
    if (active) {
      videoEl.dataset.timedNarrationLeadActive = "1";
      return;
    }
    delete videoEl.dataset.timedNarrationLeadActive;
    delete videoEl.dataset.timedNarrationCatchupActive;
    narrationCatchUpAt = null;
    narrationWaitingForVideo = false;
  };

  const clearResumeTimer = () => {
    if (resumeTimer === null) return;
    window.clearTimeout(resumeTimer);
    resumeTimer = null;
  };

  videoEl.addEventListener("seeking", () => {
    if (snappingToHold) {
      lastTime = Number(videoEl.currentTime || 0);
      return;
    }
    clearResumeTimer();
    setNarrationHoldActive(false);
    setNarrationLeadActive(false);
    pauseNarration();
    lastTime = Number(videoEl.currentTime || 0);
    holds.forEach((hold) => {
      if (lastTime < Number(hold?.at || 0) - 0.5) {
        completedHolds.delete(hold.at);
      }
    });
  });

  videoEl.addEventListener("timeupdate", () => {
    const currentTime = Number(videoEl.currentTime || 0);
    if (!Number.isFinite(currentTime)) return;

    if (
      videoEl.dataset.timedNarrationLeadActive === "1" &&
      Number.isFinite(narrationCatchUpAt)
    ) {
      const narrationState = videoNarrationStates.get(videoEl);
      const audio = narrationState?.audio;
      const audioTime = Number(audio?.currentTime || 0);
      if (
        audio &&
        !narrationWaitingForVideo &&
        audioTime >= narrationCatchUpAt
      ) {
        narrationWaitingForVideo = true;
        videoEl.dataset.timedNarrationCatchupActive = "1";
        audio.pause();
        try {
          audio.currentTime = narrationCatchUpAt;
        } catch {
          /* Media metadata may not be ready yet. */
        }
      }
      if (
        audio &&
        narrationWaitingForVideo &&
        currentTime >= narrationCatchUpAt
      ) {
        setNarrationLeadActive(false);
        setVideoNarrationAudioTime(videoEl, audio, { force: true });
        if (!videoEl.paused && narrationState.enabled) {
          playVideoNarrationState(narrationState);
        }
      }
    }

    const hold = holds.find((candidate) => {
      const holdAt = Number(candidate?.at);
      return (
        Number.isFinite(holdAt) &&
        !completedHolds.has(candidate.at) &&
        lastTime < holdAt &&
        currentTime >= holdAt
      );
    });
    lastTime = currentTime;
    if (!hold) return;

    completedHolds.add(hold.at);
    const continueNarration = hold.continueNarration === true;
    setNarrationHoldActive(continueNarration);
    videoEl.pause();
    const holdAt = Number(hold.at);
    if (Math.abs(currentTime - holdAt) > 0.01) {
      snappingToHold = true;
      videoEl.currentTime = holdAt;
    }
    if (continueNarration) {
      const narrationState = videoNarrationStates.get(videoEl);
      const narrationIsWaitingForVideo =
        videoEl.dataset.timedNarrationCatchupActive === "1";
      if (
        narrationState?.enabled &&
        narrationState.audio?.src &&
        !(hold.respectNarrationCatchup === true && narrationIsWaitingForVideo)
      ) {
        setVideoNarrationAudioTime(videoEl, narrationState.audio, {
          force: true,
        });
        narrationState.audio.playbackRate = videoEl.playbackRate || 1;
        narrationState.audio.volume = videoEl.volume;
        narrationState.audio.muted = videoEl.muted;
        const narrationPlayResult = narrationState.audio.play();
        if (
          narrationPlayResult &&
          typeof narrationPlayResult.catch === "function"
        ) {
          narrationPlayResult.catch(() => {});
        }
      }
    }
    const durationMs = Math.max(0, Number(hold.durationMs) || 0);
    const resumePlayback = () => {
      const page = document.getElementById(targetPageId);
      if (!page || page.style.display === "none" || videoEl.ended) {
        setNarrationHoldActive(false);
        pauseNarration();
        return;
      }
      if (continueNarration) {
        if (
          hold.preserveMediaPosition === true ||
          hold.preserveNarrationProgress === true
        ) {
          setNarrationHoldActive(false);
          const configuredCatchUpAt = Number(hold.narrationCatchUpAt);
          if (Number.isFinite(configuredCatchUpAt)) {
            narrationCatchUpAt = configuredCatchUpAt;
            narrationWaitingForVideo = false;
            videoEl.dataset.timedNarrationLeadActive = "1";
            delete videoEl.dataset.timedNarrationCatchupActive;
          }
          const configuredResumeAt = Number(hold.resumeAt);
          if (
            hold.preserveMediaPosition !== true &&
            Number.isFinite(configuredResumeAt)
          ) {
            snappingToHold = true;
            videoEl.currentTime = Math.min(
              configuredResumeAt,
              Number.isFinite(videoEl.duration)
                ? videoEl.duration
                : configuredResumeAt,
            );
          }
        } else {
          const configuredResumeAt = Number(hold.resumeAt);
          const resumeAt = Number.isFinite(configuredResumeAt)
            ? configuredResumeAt
            : holdAt + durationMs / 1000;
          resumingFromHold = true;
          snappingToHold = true;
          videoEl.currentTime = Math.min(
            resumeAt,
            Number.isFinite(videoEl.duration) ? videoEl.duration : resumeAt,
          );
        }
      } else {
        setNarrationHoldActive(false);
      }
      const playResult = videoEl.play();
      if (playResult && typeof playResult.catch === "function") {
        playResult.catch(() => {});
      }
    };
    const narrationResumeAt = Number(hold.narrationResumeAt);
    const waitStartedAt = Date.now();
    const resumeWhenNarrationIsReady = () => {
      resumeTimer = null;
      const audio = videoNarrationStates.get(videoEl)?.audio;
      if (
        continueNarration &&
        Number.isFinite(narrationResumeAt) &&
        audio &&
        Number(audio.currentTime || 0) < narrationResumeAt &&
        Date.now() - waitStartedAt < durationMs + 3000
      ) {
        resumeTimer = window.setTimeout(resumeWhenNarrationIsReady, 50);
        return;
      }
      resumePlayback();
    };
    resumeTimer = window.setTimeout(resumeWhenNarrationIsReady, durationMs);
  });

  videoEl.addEventListener("seeked", () => {
    snappingToHold = false;
    if (!resumingFromHold) return;
    resumingFromHold = false;
    setNarrationHoldActive(false);
    const narrationState = videoNarrationStates.get(videoEl);
    if (!videoEl.paused && narrationState) {
      playVideoNarrationState(narrationState, { forceSync: true });
    }
  });

  videoEl.addEventListener("ended", () => {
    clearResumeTimer();
    completedHolds.clear();
    lastTime = 0;
    snappingToHold = false;
    resumingFromHold = false;
    setNarrationHoldActive(false);
    setNarrationLeadActive(false);
  });
}

// -------------------------
// Lesson durations (Auto-fill | 00:00)
// -------------------------
const __durationCache = new Map();

function setLessonMetaForTarget(targetPageId, text) {
  document
    .querySelectorAll(`.lesson-row[data-target="${targetPageId}"] .lesson-meta`)
    .forEach((el) => {
      el.textContent = `| ${text}`;
    });
}

function getLowSrcForTarget(targetPageId) {
  // 1) toggle-driven pages: use VIDEO_PAGE_SOURCES low
  const cfg = VIDEO_PAGE_SOURCES[targetPageId];
  if (cfg?.sources?.low) return cfg.sources.low;

  // 2) fallback: look for a <video><source src="..."> inside that page
  const page = document.getElementById(targetPageId);
  if (!page) return "";
  const srcEl = page.querySelector("video source[src]");
  return srcEl?.getAttribute("src") || "";
}

function probeDuration(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(0);

    // Cache by src
    if (__durationCache.has(src)) return resolve(__durationCache.get(src));

    const v = document.createElement("video");
    v.preload = "metadata";
    v.muted = true;
    v.playsInline = true;

    const done = (d) => {
      const dur = Number.isFinite(d) ? d : 0;
      __durationCache.set(src, dur);
      resolve(dur);
      // cleanup
      v.removeAttribute("src");
      v.load();
    };

    v.addEventListener("loadedmetadata", () => done(v.duration || 0), {
      once: true,
    });
    v.addEventListener("error", () => done(0), { once: true });

    v.src = src;
  });
}

async function updateAllLessonDurations() {
  const rows = Array.from(
    document.querySelectorAll(".lesson-row[data-target]"),
  );
  const uniqueTargets = Array.from(
    new Set(rows.map((r) => r.getAttribute("data-target")).filter(Boolean)),
  );

  for (const target of uniqueTargets) {
    const lowSrc = getLowSrcForTarget(target);
    if (!lowSrc) continue;

    // Only fill if currently placeholder-like (00:00 etc) or empty
    // (optional: you can remove this guard to always overwrite)
    const dur = await probeDuration(lowSrc);
    if (dur > 0) setLessonMetaForTarget(target, formatTime(dur));
  }
}

function showPageFallback(id) {
  document.querySelectorAll(".page").forEach((p) => {
    p.style.display = "none";
  });
  const el = document.getElementById(id);
  if (el) el.style.display = "block";
  document.dispatchEvent(new CustomEvent("page:shown", { detail: { id } }));

  if (id === "fundalReflexPage") {
    removeFundalReflexListFlowButtons();
    requestAnimationFrame(() => removeFundalReflexListFlowButtons());
    window.setTimeout(() => removeFundalReflexListFlowButtons(), 0);
  }

  if (id === VISUAL_ACUITY_EXAMINATION_SCROLL_PAGE_ID) {
    void initializeVisualAcuityExaminationScrollGuide();
  }

  if (id === PUPILS_PEC_SCROLL_PAGE_ID) {
    void initializePupilsPecScrollGuide();
  }

  if (id === PUPILS_ADVANCED_SCROLL_PAGE_ID) {
    void initializePupilsAdvancedScrollGuide();
  }

  if (id === CATARACT_SCROLL_PAGE_ID) {
    void initializeCataractScrollGuide();
  }

  if (id === FRONT_OF_EYE_EXAMINATION_SCROLL_PAGE_ID) {
    void initializeFrontOfEyeExaminationScrollGuide();
  }

  if (id === FUNDAL_REFLEX_EXAMINATION_SCROLL_PAGE_ID) {
    syncFundalReflexExaminationTopbar();
    void initializeFundalReflexExaminationScrollGuide();
    scheduleFundalReflexExaminationScrollProgressSync();
  }

  if (id === DIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID) {
    syncDirectOphthalmoscopyTopbar();
    void initializeDirectOphthalmoscopyScrollGuide();
    scheduleDirectOphthalmoscopyScrollProgressSync();
  }

  if (id === BINOCULAR_INDIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID) {
    syncBinocularIndirectOphthalmoscopyTopbar();
    void initializeBinocularIndirectOphthalmoscopyScrollGuide();
    scheduleBinocularIndirectOphthalmoscopyScrollProgressSync();
  }
}

async function openExternalGlaucomaInteractive(targetId) {
  if (!EXTERNAL_GLAUCOMA_SCROLL_TARGETS.has(targetId)) return;
  if (externalGlaucomaNavInFlight) return;
  externalGlaucomaNavInFlight = true;

  try {
    try {
      sessionStorage.removeItem("glaucomaWorkshop:nextFlowEnabled");
      sessionStorage.removeItem("glaucomaWorkshop:nextFlowIndex");
    } catch {}

    document
      .querySelectorAll(".glaucoma-next-wrap")
      .forEach((el) => el.remove());

    await loadPage("glaucomaScrollImages");

    if (typeof window.showPage === "function") window.showPage(targetId);
    else showPageFallback(targetId);
    showExperimentalMiniAppNoticeForPage(targetId);

    try {
      const { initializeGlaucomaScrollInteractiveTarget } =
        await import("./glaucomaWorkshop.js");
      initializeGlaucomaScrollInteractiveTarget?.(targetId);
    } catch {}

    try {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } catch {}
  } finally {
    externalGlaucomaNavInFlight = false;
  }
}

function removeFundalReflexListFlowButtons() {
  const page = document.getElementById("fundalReflexPage");
  if (!page || !page.closest("#videos")) return;

  page
    .querySelectorAll(".childhood-next-wrap, .glaucoma-next-wrap")
    .forEach((el) => el.remove());
  page
    .querySelectorAll(".childhood-next-host, .glaucoma-next-host")
    .forEach((el) => {
      el.classList.remove("childhood-next-host", "glaucoma-next-host");
    });
}

function syncVisualAcuityExaminationScrollProgress() {
  syncScrollProgressForTarget(
    VISUAL_ACUITY_EXAMINATION_SCROLL_PAGE_ID,
    setLessonProgress,
  );
}

async function initializeVisualAcuityExaminationScrollGuide() {
  try {
    const { initializeChildhoodFundalReflexScrollPage } =
      await import("./childhoodFundalPreparation.js");
    await initializeChildhoodFundalReflexScrollPage(
      "visualAcuityExaminationScroll",
    );
    requestAnimationFrame(syncVisualAcuityExaminationScrollProgress);
  } catch (err) {
    console.error("[videos] failed to initialize Visual Acuity guide", err);
  }
}

async function initializeFrontOfEyeExaminationScrollGuide() {
  try {
    const { initializeChildhoodFundalReflexScrollPage } =
      await import("./childhoodFundalPreparation.js");
    await initializeChildhoodFundalReflexScrollPage(
      "frontOfEyeExaminationScroll",
    );
    requestAnimationFrame(syncFrontOfEyeExaminationScrollProgress);
  } catch (err) {
    console.error(
      "[videos] failed to initialize Front of Eye Examination guide",
      err,
    );
  }
}

function syncFundalReflexExaminationTopbar() {
  const page = document.getElementById(
    FUNDAL_REFLEX_EXAMINATION_SCROLL_PAGE_ID,
  );
  if (!page) return;

  const titleEl = page.querySelector(".eyes-topbar__title");
  if (titleEl) {
    titleEl.setAttribute("data-i18n", "auto.videos.fundal_reflex_examination");
    titleEl.textContent = "Fundal Reflex Examination";
  }

  const menuBtn = page.querySelector(".icon.menuBtn");
  if (menuBtn) {
    menuBtn.textContent = "\u2630";
  }

  const pageSubtitle = page.querySelector(
    ":scope > .container.pupils-container > .pupils-subtitle",
  );
  if (pageSubtitle) {
    pageSubtitle.style.display = "";
  }

  window.I18N?.applyTranslations?.(page.querySelector(".eyes-topbar"));
}

async function initializeFundalReflexExaminationScrollGuide() {
  syncFundalReflexExaminationTopbar();
  try {
    const { initializeChildhoodFundalReflexScrollPage } =
      await import("./childhoodFundalPreparation.js");
    await initializeChildhoodFundalReflexScrollPage?.(
      FUNDAL_REFLEX_EXAMINATION_SCROLL_ROUTE,
    );
    scheduleFundalReflexExaminationScrollProgressSync();
  } catch (err) {
    console.error(
      "[videos] failed to initialize Fundal Reflex Examination guide",
      err,
    );
  }
}

function syncDirectOphthalmoscopyTopbar() {
  const page = document.getElementById(DIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID);
  if (!page) return;

  const titleEl = page.querySelector(".eyes-topbar__title");
  if (titleEl) {
    titleEl.textContent = "Direct Ophthalmoscopy";
  }

  const menuBtn = page.querySelector(".icon.menuBtn");
  if (menuBtn) {
    menuBtn.textContent = "\u2630";
  }

  const pageSubtitle = page.querySelector(
    ":scope > .container.pupils-container > .pupils-subtitle",
  );
  if (pageSubtitle) {
    pageSubtitle.style.display = "";
  }

  window.I18N?.applyTranslations?.(page.querySelector(".eyes-topbar"));
}

async function initializeDirectOphthalmoscopyScrollGuide() {
  syncDirectOphthalmoscopyTopbar();
  try {
    const { initializeChildhoodFundalReflexScrollPage } =
      await import("./childhoodFundalPreparation.js");
    await initializeChildhoodFundalReflexScrollPage?.(
      DIRECT_OPHTHALMOSCOPY_SCROLL_ROUTE,
    );
    scheduleDirectOphthalmoscopyScrollProgressSync();
  } catch (err) {
    console.error(
      "[videos] failed to initialize Direct Ophthalmoscopy guide",
      err,
    );
  }
}

function syncBinocularIndirectOphthalmoscopyTopbar() {
  const page = document.getElementById(
    BINOCULAR_INDIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID,
  );
  if (!page) return;

  const titleEl = page.querySelector(".eyes-topbar__title");
  if (titleEl) {
    titleEl.textContent = "Binocular Indirect Ophthalmoscopy";
  }

  const menuBtn = page.querySelector(".icon.menuBtn");
  if (menuBtn) {
    menuBtn.textContent = "\u2630";
  }

  const pageSubtitle = page.querySelector(
    ":scope > .container.pupils-container > .pupils-subtitle",
  );
  if (pageSubtitle) {
    pageSubtitle.style.display = "";
  }

  window.I18N?.applyTranslations?.(page.querySelector(".eyes-topbar"));
}

async function initializeBinocularIndirectOphthalmoscopyScrollGuide() {
  syncBinocularIndirectOphthalmoscopyTopbar();
  try {
    const { initializeChildhoodFundalReflexScrollPage } =
      await import("./childhoodFundalPreparation.js");
    await initializeChildhoodFundalReflexScrollPage?.(
      BINOCULAR_INDIRECT_OPHTHALMOSCOPY_SCROLL_ROUTE,
    );
    scheduleBinocularIndirectOphthalmoscopyScrollProgressSync();
  } catch (err) {
    console.error(
      "[videos] failed to initialize Binocular Indirect Ophthalmoscopy guide",
      err,
    );
  }
}

// ----- Internal helper to show a specific videos subpage -----
// -------------------------
// 3-way toggle state (Pupil Full Exam)
// -------------------------
const PUPIL_MODE_KEY = "pupilFullExam:mode";
const PUPIL_MODES = ["low", "high", "online"];

function readPupilMode() {
  const m = localStorage.getItem(PUPIL_MODE_KEY);
  return PUPIL_MODES.includes(m) ? m : "low";
}

function writePupilMode(mode) {
  if (!PUPIL_MODES.includes(mode)) mode = "low";
  localStorage.setItem(PUPIL_MODE_KEY, mode);
}

function setTriToggleUI(root, mode) {
  if (!root) return;
  root.dataset.active = mode;
  const btns = root.querySelectorAll(".tri-toggle__btn");
  btns.forEach((btn) => {
    const isActive = btn.dataset.mode === mode;
    btn.setAttribute("aria-checked", isActive ? "true" : "false");
  });
}

// -------------------------
// Apply Pupil Full Exam mode (low/high/online)
// -------------------------
const PUPIL_VIDEO_SOURCES = {
  low: "videos/Core/Pupils/Pupils_Full_220p.mp4",
  high: "videos/Core/Pupils/Pupils_Full_720p.mp4",
  online: "https://www.youtube.com/embed/19pN7jSYHMw",
};

// -------------------------
// 3-way toggle state (Generic video pages)
// -------------------------
const GENERIC_VIDEO_MODES = ["low", "high", "online"];
const LANGUAGE_SPECIFIC_ONLINE_VIDEO_SOURCES = Object.freeze({
  vaWhoPage: {
    ne: "https://www.youtube.com/watch?v=xT3YChTq9Hw&list=PLGgJeAmXVYhYrF4j14zMBzhbdLmyWlHUQ&index=9",
  },
  vaNearVisionPage: {
    ne: "https://youtu.be/eU6zyT-SGTg?si=B-rLyEm95eyZEP6m",
  },
  assessmentVisionPage: {
    ne: "https://youtu.be/eU6zyT-SGTg?si=B-rLyEm95eyZEP6m",
  },
});

const VIDEO_PAGE_LANGUAGE_ALIASES = Object.freeze({
  english: "en",
  amharic: "am",
  arabic: "ar",
  bangla: "bn",
  chichewa: "ny",
  chinese: "zh",
  french: "fr",
  hausa: "ha",
  hindi: "hi",
  nepali: "ne",
  igbo: "ig",
  indonesian: "id",
  kinyarwanda: "rw",
  korean: "ko",
  telugu: "te",
  lingala: "ln",
  luganda: "lg",
  persian: "fa",
  portuguese: "pt",
  shona: "sn",
  spanish: "es",
  swahili: "sw",
  urdu: "ur",
  yoruba: "yo",
  zulu: "zu",
  lao: "lo",
});

function normalizeVideoPageLanguage(lang) {
  const normalized = String(lang || "")
    .trim()
    .toLowerCase();
  return VIDEO_PAGE_LANGUAGE_ALIASES[normalized] || normalized;
}

function getCurrentAppLanguage() {
  try {
    const fromI18n = window.I18N?.getLanguage?.();
    if (fromI18n) return normalizeVideoPageLanguage(fromI18n);
  } catch {
    /* ignore */
  }

  try {
    const fromStorage = localStorage.getItem("prefLang");
    if (fromStorage) return normalizeVideoPageLanguage(fromStorage);
  } catch {
    /* ignore */
  }

  return normalizeVideoPageLanguage(
    document.documentElement.getAttribute("lang") || "en",
  );
}

function resolveVideoPageOnlineSource(pageId, fallbackSource = "") {
  const language = getCurrentAppLanguage();
  return (
    LANGUAGE_SPECIFIC_ONLINE_VIDEO_SOURCES[pageId]?.[language] || fallbackSource
  );
}

// Per-page sources for toggle-driven video pages
const VIDEO_PAGE_SOURCES = {
  // --- Visual Acuity subpages (NEW) ---
  vaWhoPage: {
    key: "videoMode:vaWhoPage",
    containerSelector: "#vaWhoContainer",
    videoSelector: "#vaWhoVideo",
    sources: {
      low: "videos/Core/VisualAcuity/VA_PEC1_220p.mp4",
      high: "videos/Core/VisualAcuity/VA_PEC1_720p.mp4",
      online: "https://youtu.be/R7z8_VxOO1U?si=v8Ft8bIZwaHIyXFl",
    },
    onlineTitle: "WHO Visual Acuity (online)",
    iframeClass: "videos-yt-va-who",
  },

  vaNearVisionPage: {
    key: "videoMode:vaNearVisionPage",
    containerSelector: "#vaNearVisionContainer",
    videoSelector: "#vaNearVisionVideo",
    sources: {
      low: "videos/Core/VisualAcuity/VA_NearDIst_220p.mp4",
      high: "videos/Core/VisualAcuity/VA_NearDIst_720p.mp4",
      online: "https://youtu.be/ji-ddMKnBa0?si=eW_M4JGarrFvGNi2",
    },
    onlineTitle: "Near Vision (online)",
    iframeClass: "videos-yt-va-near",
  },

  assessmentVisionPage: {
    key: "videoMode:assessmentVisionPage",
    containerSelector: "#assessmentVisionContainer",
    videoSelector: "#assessmentVisionVideo",
    sources: {
      low: "videos/Core/VisualAcuity/VA_Assessment_220p.mp4",
      high: "videos/Core/VisualAcuity/VA_Assessment_720p.mp4",
      online: "https://youtu.be/y1FIuL0lsPI?si=wpZZPIgtArTmY8Vi",
    },
    onlineTitle: "Assessment of Eyes and Vision (online)",
    iframeClass: "videos-yt-assess",
  },

  mumVisionPage: {
    key: "videoMode:mumVisionPage",
    containerSelector: "#mumVisionContainer",
    videoSelector: "#mumVisionVideo",
    sources: {
      low: "videos/Core/VisualAcuity/VA_Mum_220p.mp4",
      high: "videos/Core/VisualAcuity/VA_Mum_720p.mp4",
      online: "https://www.youtube.com/watch?v=OU8ueHEyfBA",
    },
    onlineTitle: "Visual Development (online)",
    iframeClass: "videos-yt-mum",
  },

  assessingVisualFunctionPage: {
    key: "videoMode:assessingVisualFunctionPage",
    containerSelector: "#assessingVisualFunctionPage .video-container",
    videoSelector: "#assessingVisualFunctionVideo",
    // This page is single-video (no toggle); keep low/high identical so
    // shared progress wiring can still track it by target id.
    sources: {
      low: "images/pdf/Workshop/Childhood/VisualDevelopment/01_ios.mp4",
      high: "images/pdf/Workshop/Childhood/VisualDevelopment/01_ios.mp4",
    },
    onlineTitle: "Assessing Visual Function (online)",
    iframeClass: "videos-yt-assessing-visual-function",
  },

  // --- Pupils: make these toggle-driven too (optional but aligns with your goal) ---
  pupilExamPECPage: {
    key: "videoMode:pupilExamPECPage",
    containerSelector: "#pupilExamPECPage .video-container",
    videoSelector: "#pupilExamPECVideo",
    sources: {
      low: "videos/Core/Pupils/Pupils_PEC_220p.mp4",
      high: "videos/Core/Pupils/Pupils_PEC_720p.mp4",
    },
    onlineTitle: "Pupil Exam PEC (online)",
    iframeClass: "videos-yt-pec",
  },

  rapdTestVideoPage: {
    key: "videoMode:rapdTestVideoPage",
    containerSelector: "#rapdTestVideoPage .video-container",
    videoSelector: "#rapdTestVideo",
    sources: {
      low: "videos/Core/Pupils/Pupils_RAPD24_220p.mp4",
      high: "videos/Core/Pupils/Pupils_RAPD24_720p.mp4",
      // online optional
    },
    onlineTitle: "RAPD Test Video (online)",
    iframeClass: "videos-yt-rapd",
  },

  fundalExamPage: {
    key: "videoMode:fundalExamPage",
    containerSelector: "#fundalExamContainer",
    videoSelector: "#fundalExamVideo",
    sources: {
      low: "videos/Core/FundalReflex/FR_Scotland_220p.mp4",
      high: "videos/Core/FundalReflex/FR_Scotland_720p.mp4",
      online:
        "https://www.youtube.com/watch?v=wCdbRxsWa6U&list=PLkZBIZv_vTvnjaOebDsMcV2c9sRzXkyU-&index=3",
    },
    onlineTitle: "Fundal Reflex Examination (online)",
    iframeClass: "videos-yt-fundal-exam",
  },

  visualAcuityFullAnimationVideoPage: {
    key: "videoMode:visualAcuityFullAnimationVideoPage",
    containerSelector: "#visualAcuityFullAnimationVideoContainer",
    videoSelector: "#visualAcuityFullAnimationVideo",
    sources: {
      low: "videos/FullAnim/VisualAcuityFullAnim_220p.mp4",
      high: "videos/FullAnim/VisualAcuityFullAnim_720p.mp4",
    },
  },

  fundalReflexFullAnimationVideoPage: {
    key: "videoMode:fundalReflexFullAnimationVideoPage",
    containerSelector: "#fundalReflexFullAnimationVideoContainer",
    videoSelector: "#fundalReflexFullAnimationVideo",
    sources: {
      low: "videos/FullAnim/FundalReflexFullAnim_220p.mp4",
      high: "videos/FullAnim/FundalReflexFullAnim_720p.mp4",
    },
    playbackHolds: [
      { at: 19.19, durationMs: 1000 },
      { at: 52.12, durationMs: 2000 },
      { at: 99.39, durationMs: 1000 },
      { at: 114.34, durationMs: 1000 },
      { at: 179, durationMs: 2000 },
    ],
  },

  fePecAnteriorSegmentPage: {
    key: "videoMode:fePecAnteriorSegmentPage",
    containerSelector: "#fePecAnteriorSegmentContainer",
    videoSelector: "#fePecAnteriorSegmentVideo",
    sources: {
      low: "videos/Core/FrontofEye/FE_PEC_220p.mp4",
      high: "videos/Core/FrontofEye/FE_PEC_720p.mp4",
    },
    onlineTitle: "PEC Anterior Segment (online)",
    iframeClass: "videos-yt-fe-pec",
  },

  feFullAnteriorSegmentPage: {
    key: "videoMode:feFullAnteriorSegmentPage",
    containerSelector: "#feFullAnteriorSegmentContainer",
    videoSelector: "#feFullAnteriorSegmentVideo",
    sources: {
      low: "videos/Core/FrontofEye/FE_Full_220p.mp4",
      high: "videos/Core/FrontofEye/FE_Full_720p.mp4",
    },
    onlineTitle: "Full Anterior Segment (online)",
    iframeClass: "videos-yt-fe-full",
  },

  pupilsAdvancedFullAnimationVideoPage: {
    key: "videoMode:pupilsAdvancedFullAnimationVideoPage",
    containerSelector: "#pupilsAdvancedFullAnimationVideoContainer",
    videoSelector: "#pupilsAdvancedFullAnimationVideo",
    sources: {
      low: "videos/FullAnim/PupilsAdvancedFullAnim_240p.mp4",
      high: "videos/FullAnim/PupilsAdvancedFullAnim_720p.mp4",
    },
  },

  pupilsPecFullAnimationVideoPage: {
    key: "videoMode:pupilsPecFullAnimationVideoPage",
    containerSelector: "#pupilsPecFullAnimationVideoContainer",
    videoSelector: "#pupilsPecFullAnimationVideo",
    sources: {
      low: "videos/FullAnim/PupilsPecFullAnim_240p.mp4",
      high: "videos/FullAnim/PupilsPecFullAnim_720p.mp4",
    },
  },

  makeEyePadShieldFullAnimationVideoPage: {
    key: "videoMode:makeEyePadShieldFullAnimationVideoPage",
    containerSelector: "#makeEyePadShieldFullAnimationVideoContainer",
    videoSelector: "#makeEyePadShieldFullAnimationVideo",
    sources: {
      low: "videos/FullAnim/MakeEyePadShieldFullAnim_240p.mp4",
      high: "videos/FullAnim/MakeEyePadShieldFullAnim_720p.mp4",
    },
  },

  frontOfEyeFullAnimationVideoPage: {
    key: "videoMode:frontOfEyeFullAnimationVideoPage",
    containerSelector: "#frontOfEyeFullAnimationVideoContainer",
    videoSelector: "#frontOfEyeFullAnimationVideo",
    sources: {
      low: "videos/FullAnim/FrontofEyeFullAnim_timed_220p.mp4",
      high: "videos/FullAnim/FrontofEyeFullAnim_timed_720p.mp4",
    },
    // Holds are encoded into the MP4 so seeking never depends on timer history.
  },

  fundalStillPage: {
    key: "videoMode:fundalStillPage",
    containerSelector: "#fundalStillContainer",
    videoSelector: "#fundalStillVideo",
    sources: {
      low: "videos/Core/FundalReflex/FRT Testing Tools/FR_Stillimg_220p.mp4",
      high: "videos/Core/FundalReflex/FRT Testing Tools/FR_Stillimg_720p.mp4",
    },
    onlineTitle: "Still Images (online)",
    iframeClass: "videos-yt-fundal-still",
  },

  fundalRealPage: {
    key: "videoMode:fundalRealPage",
    containerSelector: "#fundalRealContainer",
    videoSelector: "#fundalRealVideo",
    sources: {
      low: "videos/Core/FundalReflex/FRT Testing Tools/FR_SREN_220p.mp4",
      high: "videos/Core/FundalReflex/FRT Testing Tools/FR_SREN_720p.mp4",
    },
    onlineTitle: "Real Fundal Reflex Examinations (online)",
    iframeClass: "videos-yt-fundal-real",
  },

  // --- Direct Ophthalmoscopy video page (NEW id) ---
  directOphthalmoscopyVideoPage: {
    key: "videoMode:directOphthalmoscopyVideoPage",
    containerSelector: "#directOphthalmoscopyContainer",
    videoSelector: "#customVideo",
    sources: {
      low: "videos/Core/Ophthalmoscopy/DirectOphth_220p.mp4",
      high: "videos/Core/Ophthalmoscopy/DirectOphth_720p.mp4",
      online: "https://www.youtube.com/watch?v=rG99iRufXfU&t=41s",
    },
    onlineTitle: "Direct Ophthalmoscopy (online)",
    iframeClass: "videos-yt-do",
  },

  directOphthalmoscopyFullAnimationVideoPage: {
    key: "videoMode:directOphthalmoscopyFullAnimationVideoPage",
    containerSelector: "#directOphthalmoscopyFullAnimationVideoContainer",
    videoSelector: "#directOphthalmoscopyFullAnimationVideo",
    sources: {
      low: "videos/FullAnim/DOFullAnim_220p.mp4",
      high: "videos/FullAnim/DOFullAnim_720p.mp4",
    },
    playbackHolds: [
      {
        at: 46,
        continueNarration: true,
        durationMs: 3000,
        preserveMediaPosition: true,
        narrationResumeAt: 49.1,
        narrationCatchUpAt: 55.2,
      },
      {
        at: 52.2,
        continueNarration: true,
        durationMs: 5000,
        preserveMediaPosition: true,
        respectNarrationCatchup: true,
      },
      {
        at: 141,
        continueNarration: true,
        durationMs: 4000,
        preserveNarrationProgress: true,
        resumeAt: 142,
        narrationCatchUpAt: 144.95,
      },
    ],
  },

  howToUseArclightVideoPage: {
    key: "videoMode:howToUseArclightVideoPage",
    containerSelector: "#howToUseArclightVideoPage .video-container",
    videoSelector: "#howToUseArclightVideo",
    sources: {
      low: "videos/USAID Childhood eye screening/1. How to use the Arclight - ENGLISH - HD_220p.mp4",
      high: "videos/USAID Childhood eye screening/1. How to use the Arclight - ENGLISH - HD_220p.mp4",
    },
  },

  phoneAttachmentVideoPage: {
    key: "videoMode:phoneAttachmentVideoPage",
    containerSelector: "#phoneAttachmentVideoPage .video-container",
    videoSelector: "#phoneAttachmentVideo",
    sources: {
      low: "videos/Arclight/PhoneAttach.mp4",
      high: "videos/Arclight/PhoneAttach.mp4",
    },
  },

  usaidHowToUseArclightPage: {
    key: "videoMode:usaidHowToUseArclightPage",
    containerSelector: "#usaidHowToUseArclightContainer",
    videoSelector: "#usaidHowToUseArclightVideo",
    sources: {
      low: "videos/USAID Childhood eye screening/1. How to use the Arclight - ENGLISH - HD_220p.mp4",
      high: "videos/USAID Childhood eye screening/1. How to use the Arclight - ENGLISH - HD_720p.mp4",
      online: "https://youtu.be/ibzvXsRfLiI?si=DI2MKpa0nuCgGz-k",
    },
    onlineTitle: "How to use the Arclight (online)",
    iframeClass: "videos-yt-usaid-howto",
  },

  usaidFundalReflexExamPage: {
    key: "videoMode:usaidFundalReflexExamPage",
    containerSelector: "#usaidFundalReflexExamContainer",
    videoSelector: "#usaidFundalReflexExamVideo",
    sources: {
      low: "videos/USAID Childhood eye screening/FundalReflexUSAID_220p.mp4",
      high: "videos/USAID Childhood eye screening/FundalReflexUSAID_720p.mp4",
    },
    onlineTitle: "Fundal Reflex Exam (online)",
    iframeClass: "videos-yt-usaid-fundal",
  },

  usaidNormalAbnormalPage: {
    key: "videoMode:usaidNormalAbnormalPage",
    containerSelector: "#usaidNormalAbnormalContainer",
    videoSelector: "#usaidNormalAbnormalVideo",
    sources: {
      low: "videos/USAID Childhood eye screening/4. Normal and Abnormal findings - ENGLISH - HD_220p.mp4",
      high: "videos/USAID Childhood eye screening/4. Normal and Abnormal findings - ENGLISH - HD_720p.mp4",
      online: "https://youtu.be/n837_zt_Vaw?si=VnQDItAVB1tZx-M0",
    },
    onlineTitle: "Normal and Abnormal findings (online)",
    iframeClass: "videos-yt-usaid-normal",
  },

  diabeticIntroductionToArclightVideoPage: {
    key: "videoMode:diabeticIntroductionToArclightVideoPage",
    containerSelector: "#diabeticIntroductionToArclightVideoContainer",
    videoSelector: "#diabeticIntroductionToArclightVideo",
    sources: {
      low: "videos/Workshop/Diabetic/1.ArclightIntroduction_eyesOnly_220p.mp4",
      high: "videos/Workshop/Diabetic/1.ArclightIntroduction_eyesOnly_720p.mp4",
    },
  },

  diabeticCausesOfVisionLossVideoPage: {
    key: "videoMode:diabeticCausesOfVisionLossVideoPage",
    containerSelector: "#diabeticCausesOfVisionLossVideoContainer",
    videoSelector: "#diabeticCausesOfVisionLossVideo",
    sources: {
      low: "videos/Workshop/Diabetic/3.DR_LossofVisionCause_220p.mp4",
      high: "videos/Workshop/Diabetic/3.DR_LossofVisionCause_720p.mp4",
    },
  },

  diabeticSimpleSafeScalableVideoPage: {
    key: "videoMode:diabeticSimpleSafeScalableVideoPage",
    containerSelector: "#diabeticSimpleSafeScalableVideoContainer",
    videoSelector: "#diabeticSimpleSafeScalableVideo",
    sources: {
      low: "videos/Workshop/Diabetic/4.DRSinNCDClinicflow_220p.mp4",
      high: "videos/Workshop/Diabetic/4.DRSinNCDClinicflow_720p.mp4",
    },
  },

  binocularIndirectOphthalmoscopyVideoPage: {
    key: "videoMode:binocularIndirectOphthalmoscopyVideoPage",
    containerSelector: "#binocularIndirectOphthalmoscopyVideoContainer",
    videoSelector: "#binocularIndirectOphthalmoscopyVideo",
    sources: {
      low: "videos/Tools/BIOvideo_220p.mp4",
      high: "videos/Tools/BIOvideo_720p.mp4",
      online: "https://www.youtube.com/watch?v=XrczPv4HkwY",
    },
    onlineTitle: "Binocular Indirect Ophthalmoscopy (online)",
    iframeClass: "videos-yt-bio",
  },

  binocularIndirectOphthalmoscopyFullAnimationVideoPage: {
    key: "videoMode:binocularIndirectOphthalmoscopyFullAnimationVideoPage",
    containerSelector:
      "#binocularIndirectOphthalmoscopyFullAnimationVideoContainer",
    videoSelector: "#binocularIndirectOphthalmoscopyFullAnimationVideo",
    sources: {
      low: "videos/FullAnim/BIOFullAnim_220p.mp4",
      high: "videos/FullAnim/BIOFullAnim_720p.mp4",
    },
    playbackHolds: [
      {
        at: 43.7,
        continueNarration: true,
        durationMs: 4000,
        preserveMediaPosition: true,
        narrationCatchUpAt: 130.68,
      },
      {
        at: 103.6,
        continueNarration: true,
        durationMs: 7000,
        preserveMediaPosition: true,
        narrationCatchUpAt: 130.68,
      },
    ],
  },

  glaucomaPupilReactionsVideoPage: {
    key: "videoMode:glaucomaPupilReactionsVideoPage",
    videoMode: "triToggle",
    containerSelector: "#glaucomaPupilReactionsVideoContainer",
    videoSelector: "#glaucomaPupilReactionsVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/pupilreaction_220p.mp4",
      high: "videos/Workshop/Glaucoma/pupilreaction_720p.mp4",
    },
  },

  glaucomaSignsOfGlaucomaVideoPage: {
    key: "videoMode:glaucomaSignsOfGlaucomaVideoPage",
    videoMode: "triToggle",
    containerSelector: "#glaucomaSignsOfGlaucomaVideoContainer",
    videoSelector: "#glaucomaSignsOfGlaucomaVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/FRsignsglaucoma_220p.mp4",
      high: "videos/Workshop/Glaucoma/FRsignsglaucoma_720p.mp4",
    },
  },

  glaucomaAnteriorChamberDepthVideoPage: {
    key: "videoMode:glaucomaAnteriorChamberDepthVideoPage",
    videoMode: "triToggle",
    containerSelector: "#glaucomaAnteriorChamberDepthVideoContainer",
    videoSelector: "#glaucomaAnteriorChamberDepthVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/FRACD_220p.mp4",
      high: "videos/Workshop/Glaucoma/FRACD_720p.mp4",
    },
  },

  glaucomaACAGCaseWorkshopVideoPage: {
    key: "videoMode:glaucomaACAGCaseWorkshopVideoPage",
    videoMode: "triToggle",
    containerSelector: "#glaucomaACAGCaseWorkshopVideoContainer",
    videoSelector: "#glaucomaACAGCaseWorkshopVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/FRACAG_220p.mp4",
      high: "videos/Workshop/Glaucoma/FRACAG_720p.mp4",
    },
  },

  glaucomaFundalReflexDiseaseVideoPage: {
    key: "videoMode:glaucomaFundalReflexDiseaseVideoPage",
    videoMode: "triToggle",
    containerSelector: "#glaucomaFundalReflexDiseaseVideoContainer",
    videoSelector: "#glaucomaFundalReflexDiseaseVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/FRDisease_220p.mp4",
      high: "videos/Workshop/Glaucoma/FRDisease_720p.mp4",
    },
  },

  glaucomaOtherOpticNerveDiseasesVideoPage: {
    key: "videoMode:glaucomaOtherOpticNerveDiseasesVideoPage",
    videoMode: "triToggle",
    containerSelector: "#glaucomaOtherOpticNerveDiseasesVideoContainer",
    videoSelector: "#glaucomaOtherOpticNerveDiseasesVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/opticdiseases_220p.mp4",
      high: "videos/Workshop/Glaucoma/opticdiseases_720p.mp4",
    },
  },

  glaucomaVisualFieldExamVideoPage: {
    key: "videoMode:glaucomaVisualFieldExamVideoPage",
    videoMode: "triToggle",
    containerSelector: "#glaucomaVisualFieldExamVideoContainer",
    videoSelector: "#glaucomaVisualFieldExamVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/opticdiseases_220p.mp4",
      high: "videos/Workshop/Glaucoma/opticdiseases_720p.mp4",
    },
  },

  glaucomaDirectOphthalmoscopyDiscsAnnotatedVideoPage: {
    key: "videoMode:glaucomaDirectOphthalmoscopyDiscsAnnotatedVideoPage",
    videoMode: "triToggle",
    containerSelector: "#directOphthalmoscopyDiscsAnnotatedVideoContainer",
    videoSelector: "#directOphthalmoscopyDiscsAnnotatedVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/DO_discsannotated_220p.mp4",
      high: "videos/Workshop/Glaucoma/DO_discsannotated_720p.mp4",
    },
  },

  glaucomaOpticDiscAnatomyVideoPage: {
    key: "videoMode:glaucomaOpticDiscAnatomyVideoPage",
    videoMode: "triToggle",
    containerSelector: "#opticDiscAnatomyVideoContainer",
    videoSelector: "#opticDiscAnatomyVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/BE_opticdiscanatomy_220p.mp4",
      high: "videos/Workshop/Glaucoma/BE_opticdiscanatomy_720p.mp4",
    },
  },

  glaucomaMarginVideoPage: {
    key: "videoMode:glaucomaMarginVideoPage",
    videoMode: "triToggle",
    containerSelector: "#marginVideoContainer",
    videoSelector: "#marginVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/BE_Margin_220p.mp4",
      high: "videos/Workshop/Glaucoma/BE_Margin_720p.mp4",
    },
  },

  glaucomaDiscCuppingVideoPage: {
    key: "videoMode:glaucomaDiscCuppingVideoPage",
    videoMode: "triToggle",
    containerSelector: "#discCuppingVideoContainer",
    videoSelector: "#discCuppingVideo",
    sources: {
      low: "videos/Workshop/Glaucoma/BE_disccuppingonly_220p.mp4",
      high: "videos/Workshop/Glaucoma/BE_disccuppingonly_720p.mp4",
    },
  },
};

// Resolve legacy names and single-source pages through the download quality map.
for (const config of Object.values(VIDEO_PAGE_SOURCES)) {
  for (const quality of ["low", "high"]) {
    const wasRelative = !config.sources[quality]?.startsWith("/");
    const resolved = globalThis.ArclightVideoQuality.resolve(
      config.sources[quality],
      quality,
    );
    config.sources[quality] = wasRelative
      ? resolved?.replace(/^\//, "")
      : resolved;
  }
}

const CHILDHOOD_EYE_SCREENING_SUBTITLE_CATALOG_URL =
  "/video-localization/childhood-eye-screening.json";
const VIDEO_PAGE_ACTION_ROW_SELECTOR = "[data-video-page-actions='true']";
const CHILDHOOD_EYE_SCREENING_SUBTITLE_PAGE_IDS = new Set(
  Object.keys(VIDEO_PAGE_SOURCES),
);
const DEDICATED_SUBTITLE_PANEL_PAGE_IDS = new Set([
  "pupilsAdvancedFullAnimationVideoPage",
  "pupilsPecFullAnimationVideoPage",
  "makeEyePadShieldFullAnimationVideoPage",
  "visualAcuityFullAnimationVideoPage",
  "fundalReflexFullAnimationVideoPage",
  "directOphthalmoscopyFullAnimationVideoPage",
  "binocularIndirectOphthalmoscopyFullAnimationVideoPage",
  "frontOfEyeFullAnimationVideoPage",
]);
const DEDICATED_VIDEO_FULLSCREEN_BODY_CLASS =
  "dedicated-video-fullscreen-active";
const IOS_HLS_PREFERRED_SUBTITLE_PAGE_IDS = new Set([
  "assessmentVisionPage",
  "mumVisionPage",
  "usaidHowToUseArclightPage",
  "usaidFundalReflexExamPage",
  "usaidNormalAbnormalPage",
]);
const CHILDHOOD_EYE_SCREENING_HLS_MIME_TYPE = "application/vnd.apple.mpegurl";
const VIDEO_NARRATION_SYNC_TOLERANCE_SECONDS = 0.2;
const VIDEO_NARRATION_STORAGE_PREFIX = "videoNarration:";
const VIDEO_NARRATION_LANGUAGE_STORAGE_PREFIX = "videoNarrationLanguage:";

let childhoodEyeScreeningSubtitleCatalogPromise = null;
const childhoodPilotSubtitleCueCache = new Map();
const childhoodPilotSubtitleOverlayStates = new WeakMap();
const childhoodPilotIosHlsStates = new WeakMap();
const videoNarrationStates = new WeakMap();
const dedicatedVideoFullscreenStates = new WeakMap();

function isVideosRootDataPageElement(element) {
  return (
    element?.id === "videos" &&
    element?.getAttribute?.("data-page") === "videos"
  );
}

function normalizeChildhoodPilotSubtitleLanguage(lang) {
  const normalized = String(lang || "")
    .trim()
    .toLowerCase();
  const base = normalized.split("-")[0];
  return Object.prototype.hasOwnProperty.call(NATIVE_LANGUAGE_NAMES, normalized)
    ? normalized
    : Object.prototype.hasOwnProperty.call(NATIVE_LANGUAGE_NAMES, base)
      ? base
      : "en";
}

function normalizeVideoNarrationLanguageTag(lang) {
  return String(lang || "")
    .trim()
    .toLowerCase()
    .replaceAll("_", "-");
}

function resolveVideoNarrationLanguage(
  availableLanguages,
  { prefLang = getCurrentUiLanguage(), defaultLang = "en" } = {},
) {
  const available = Array.from(
    new Set(
      (availableLanguages || [])
        .map((lang) => normalizeVideoNarrationLanguageTag(lang))
        .filter(Boolean),
    ),
  );
  if (!available.length) return "";

  const candidates = [prefLang, defaultLang, "en"]
    .map((lang) => normalizeVideoNarrationLanguageTag(lang))
    .filter(Boolean);

  for (const candidate of candidates) {
    if (available.includes(candidate)) return candidate;
    const base = candidate.split("-")[0];
    const regionalMatch = available.find((lang) => lang.split("-")[0] === base);
    if (regionalMatch) return regionalMatch;
  }

  return available[0];
}

function isChildhoodEyeScreeningSubtitlePilotPage(pageId) {
  return CHILDHOOD_EYE_SCREENING_SUBTITLE_PAGE_IDS.has(
    String(pageId || "").trim(),
  );
}

function shouldKeepChildhoodPilotInlinePlayback(pageId) {
  return (
    isIOSChildhoodPilotDevice() &&
    isChildhoodEyeScreeningSubtitlePilotPage(pageId)
  );
}

function syncChildhoodPilotInlinePlaybackPreference(video, pageId) {
  if (!video) return;

  if (
    shouldUseDedicatedSubtitlePanel(pageId) ||
    shouldKeepChildhoodPilotInlinePlayback(pageId)
  ) {
    video.dataset.preventAutoFullscreen = "true";
    video.dataset.preferContainerFullscreen = "true";
    return;
  }

  delete video.dataset.preventAutoFullscreen;
  delete video.dataset.preferContainerFullscreen;
}

function getCurrentUiLanguage() {
  try {
    const fromI18n = window.I18N?.getLanguage?.();
    if (fromI18n) {
      return normalizeChildhoodPilotSubtitleLanguage(fromI18n);
    }
  } catch {
    /* ignore */
  }

  try {
    const stored = localStorage.getItem("prefLang");
    if (stored) {
      return normalizeChildhoodPilotSubtitleLanguage(stored);
    }
  } catch {
    /* ignore */
  }

  return normalizeChildhoodPilotSubtitleLanguage(
    document.documentElement.getAttribute("lang") || "en",
  );
}

function getChildhoodPilotSubtitleLabel(lang) {
  return (
    NATIVE_LANGUAGE_NAMES[normalizeChildhoodPilotSubtitleLanguage(lang)] ||
    "English"
  );
}

function resolveChildhoodPilotSubtitleLanguage(
  availableLanguages,
  { prefLang = getCurrentUiLanguage(), defaultLang = "en" } = {},
) {
  const available = Array.from(
    new Set(
      (availableLanguages || [])
        .map((lang) => normalizeChildhoodPilotSubtitleLanguage(lang))
        .filter(Boolean),
    ),
  );

  if (!available.length) {
    return normalizeChildhoodPilotSubtitleLanguage(defaultLang);
  }

  const candidates = [prefLang, defaultLang, "en"]
    .map((lang) => {
      const raw = String(lang || "").trim();
      return raw ? normalizeChildhoodPilotSubtitleLanguage(raw) : "";
    })
    .filter(Boolean);

  for (const candidate of candidates) {
    if (available.includes(candidate)) return candidate;
  }

  return available[0];
}

function sanitizeChildhoodEyeScreeningSubtitleCatalog(rawCatalog = {}) {
  const sanitized = {};

  CHILDHOOD_EYE_SCREENING_SUBTITLE_PAGE_IDS.forEach((pageId) => {
    const entry = rawCatalog?.[pageId];
    if (!entry || typeof entry !== "object") return;

    const subtitles = {};
    Object.entries(entry.subtitles || {}).forEach(([lang, src]) => {
      if (typeof src !== "string" || !src.trim()) return;
      subtitles[normalizeChildhoodPilotSubtitleLanguage(lang)] = src;
    });

    const audioVariants = {};
    Object.entries(entry.audioVariants || {}).forEach(([lang, variant]) => {
      const normalizedLang = normalizeVideoNarrationLanguageTag(lang);
      const normalizedVariant =
        typeof variant === "string" ? { src: variant } : variant;
      if (
        !normalizedLang ||
        !normalizedVariant ||
        typeof normalizedVariant !== "object" ||
        typeof normalizedVariant.src !== "string" ||
        !normalizedVariant.src.trim()
      ) {
        return;
      }
      audioVariants[normalizedLang] = {
        label:
          typeof normalizedVariant.label === "string"
            ? normalizedVariant.label
            : "",
        src: normalizedVariant.src,
      };
    });

    if (!Object.keys(subtitles).length && !Object.keys(audioVariants).length) {
      return;
    }

    const defaultSubtitleLang = resolveChildhoodPilotSubtitleLanguage(
      Object.keys(subtitles),
      {
        prefLang: normalizeChildhoodPilotSubtitleLanguage(
          entry.defaultSubtitleLang || "en",
        ),
        defaultLang: "en",
      },
    );

    const iosHlsLanguages = Array.from(
      new Set(
        (entry.iosHls?.subtitleLanguages || Object.keys(subtitles))
          .map((lang) => normalizeChildhoodPilotSubtitleLanguage(lang))
          .filter((lang) => Boolean(subtitles[lang])),
      ),
    );

    sanitized[pageId] = {
      subtitles,
      audioVariants,
      replaceSourceAudio: entry.replaceSourceAudio === true,
      defaultSubtitleLang,
      defaultAudioLang: normalizeVideoNarrationLanguageTag(
        entry.defaultAudioLang || "en",
      ),
      iosHls:
        entry.iosHls && typeof entry.iosHls === "object"
          ? {
              masterManifest:
                typeof entry.iosHls.masterManifest === "string"
                  ? entry.iosHls.masterManifest
                  : "",
              preferredMode:
                entry.iosHls.preferredMode === "online" ? "online" : "low",
              offlineFallbackMode:
                entry.iosHls.offlineFallbackMode === "high" ? "high" : "low",
              subtitleLanguages: iosHlsLanguages,
            }
          : {
              masterManifest: "",
              preferredMode: "low",
              offlineFallbackMode: "low",
              subtitleLanguages: Object.keys(subtitles),
            },
      localSources:
        entry.localSources && typeof entry.localSources === "object"
          ? entry.localSources
          : {},
    };
  });

  return sanitized;
}

async function loadChildhoodEyeScreeningSubtitleCatalog() {
  if (!childhoodEyeScreeningSubtitleCatalogPromise) {
    childhoodEyeScreeningSubtitleCatalogPromise = (async () => {
      try {
        const response = await fetch(
          CHILDHOOD_EYE_SCREENING_SUBTITLE_CATALOG_URL,
          { cache: "no-store" },
        );
        if (!response.ok) {
          throw new Error(
            `failed to load subtitle catalog: ${response.status}`,
          );
        }
        const rawCatalog = await response.json();
        return sanitizeChildhoodEyeScreeningSubtitleCatalog(rawCatalog);
      } catch (err) {
        console.warn("[videos] subtitle catalog unavailable", err);
        return {};
      }
    })();
  }

  return childhoodEyeScreeningSubtitleCatalogPromise;
}

async function getChildhoodPilotCatalogEntry(pageId) {
  if (!isChildhoodEyeScreeningSubtitlePilotPage(pageId)) return null;
  const catalog = await loadChildhoodEyeScreeningSubtitleCatalog();
  return catalog?.[pageId] || null;
}

function getVideoPageElement(pageId) {
  return document.getElementById(pageId);
}

function getVideoPageLocalVideoElement(pageId) {
  const page = getVideoPageElement(pageId);
  if (!page) return null;

  const selector = VIDEO_PAGE_SOURCES[pageId]?.videoSelector;
  return selector ? page.querySelector(selector) : page.querySelector("video");
}

function getVideoPageContainer(pageId) {
  const page = getVideoPageElement(pageId);
  if (!page) return null;

  const selector = VIDEO_PAGE_SOURCES[pageId]?.containerSelector;
  return selector
    ? page.querySelector(selector)
    : page.querySelector(".video-container");
}

function getVisibleVideoPageMediaElement(page) {
  const container = page?.querySelector(".video-container");
  if (!container) return null;

  const candidates = Array.from(container.querySelectorAll("video, iframe"));
  return (
    candidates.find((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && element.offsetParent !== null;
    }) ||
    candidates[0] ||
    null
  );
}

function alignVideoPageShareButton(pageId) {
  const page = getVideoPageElement(pageId);
  if (!page || page.style.display === "none") return;

  const shareButton = page.querySelector(".video-container + .video-share-btn");
  if (!shareButton) return;

  const mediaElement = getVisibleVideoPageMediaElement(page);
  if (!mediaElement) return;

  const navButtons = Array.from(
    page.querySelectorAll(
      ".childhood-next-btn, .glaucoma-next-btn, .diabetic-next-btn, .childhood-prev-btn, .glaucoma-prev-btn, .diabetic-prev-btn",
    ),
  ).filter((element) => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && element.offsetParent !== null;
  });
  if (!navButtons.length) return;

  if (!shareButton.dataset.baseMarginTop) {
    shareButton.dataset.baseMarginTop = String(
      parseFloat(getComputedStyle(shareButton).marginTop) || 0,
    );
  }

  const baseMarginTop = parseFloat(shareButton.dataset.baseMarginTop) || 0;
  shareButton.style.marginTop = `${baseMarginTop}px`;

  const mediaRect = mediaElement.getBoundingClientRect();
  const shareRect = shareButton.getBoundingClientRect();
  const navTop = Math.min(
    ...navButtons.map((element) => element.getBoundingClientRect().top),
  );
  const availableSpace = navTop - mediaRect.bottom - shareRect.height;
  if (!Number.isFinite(availableSpace)) return;

  const desiredGap = Math.max(0, availableSpace / 2);
  const desiredTop = mediaRect.bottom + desiredGap;
  const adjustedMarginTop = baseMarginTop + (desiredTop - shareRect.top);
  shareButton.style.marginTop = `${adjustedMarginTop}px`;
}

function scheduleVideoPageShareButtonAlignment(pageId) {
  if (!pageId) return;

  const run = () => alignVideoPageShareButton(pageId);
  run();
  window.requestAnimationFrame(run);
  window.setTimeout(run, 0);
  window.setTimeout(run, 120);
}

function alignVisibleVideoPageShareButtons() {
  document.querySelectorAll("#videos .page").forEach((page) => {
    if (page.style.display === "none") return;
    scheduleVideoPageShareButtonAlignment(page.id);
  });
}

function getVideoPageActionRow(page) {
  return page?.querySelector(VIDEO_PAGE_ACTION_ROW_SELECTOR) || null;
}

function ensureVideoPageMenuButtonForPage(pageId) {
  const page = getVideoPageElement(pageId);
  if (!page || page.querySelector(".eyes-topbar")) return null;
  if (page.classList?.contains("interactive-subapp-page")) return null;

  const host =
    page.querySelector(".tri-toggle") ||
    page.querySelector(".video-header") ||
    page.querySelector(".video-container");
  if (!host?.parentNode) return null;

  let actionRow = getVideoPageActionRow(page);
  if (!actionRow) {
    actionRow = document.createElement("div");
    actionRow.className = "video-page-actions";
    actionRow.setAttribute("data-video-page-actions", "true");
    host.parentNode.insertBefore(actionRow, host);
  }

  const triToggle = page.querySelector(".tri-toggle");
  if (triToggle && triToggle.parentNode !== actionRow) {
    actionRow.appendChild(triToggle);
  }

  let menuBtn = actionRow.querySelector(".menuBtn");
  if (!menuBtn) {
    menuBtn = document.createElement("span");
    menuBtn.className = "icon menuBtn video-page-menu-btn";
    menuBtn.setAttribute("aria-label", "Menu");
    menuBtn.setAttribute("data-i18n", "i18nExtra.menu_aria_label:aria-label");
    menuBtn.setAttribute("role", "button");
    menuBtn.setAttribute("tabindex", "0");
    menuBtn.textContent = "\u2630";
    actionRow.appendChild(menuBtn);
    window.I18N?.applyTranslations?.(menuBtn);
  }

  return actionRow;
}

function isVideoPageCurrentlyOnline(pageId) {
  const page = getVideoPageElement(pageId);
  if (page?.dataset?.currentVideoMode) {
    return page.dataset.currentVideoMode === "online";
  }
  const container = getVideoPageContainer(pageId);
  const iframe = container?.querySelector("iframe");
  return Boolean(iframe && iframe.style.display !== "none");
}

function refreshLanguageSpecificOnlineVideoSources() {
  Object.keys(LANGUAGE_SPECIFIC_ONLINE_VIDEO_SOURCES).forEach((pageId) => {
    if (!isVideoPageCurrentlyOnline(pageId)) return;
    void applyVideoPageMode(pageId, "online", { preserveTime: false });
  });
}

function prepareVideoForChildhoodPilotSubtitles(video) {
  if (!video) return;

  try {
    video.playsInline = true;
  } catch {
    /* ignore */
  }

  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");

  if (!video.getAttribute("crossorigin")) {
    video.setAttribute("crossorigin", "anonymous");
  }
  if (video.getAttribute("controlslist") === "nofullscreen noremoteplayback") {
    video.removeAttribute("controlslist");
  }
}

function isIOSChildhoodPilotDevice() {
  const nav = window.navigator;
  const userAgent = String(nav?.userAgent || "");
  const platform = String(nav?.platform || "");
  const maxTouchPoints = Number(nav?.maxTouchPoints || 0);

  return (
    /iP(hone|od|ad)/i.test(userAgent) ||
    (/Mac/i.test(platform) && maxTouchPoints > 1)
  );
}

function isDesktopSafariBrowser() {
  const nav = window.navigator;
  const userAgent = String(nav?.userAgent || "");
  const platform = String(nav?.platform || "");
  const maxTouchPoints = Number(nav?.maxTouchPoints || 0);
  return (
    /Safari/i.test(userAgent) &&
    !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Android|Mobile|iP(hone|od|ad)/i.test(
      userAgent,
    ) &&
    (/Macintosh/i.test(userAgent) ||
      (/Mac/i.test(platform) && maxTouchPoints === 0))
  );
}

function shouldUseDedicatedSubtitlePanel(pageId) {
  return DEDICATED_SUBTITLE_PANEL_PAGE_IDS.has(String(pageId || "").trim());
}

function shouldUseChildhoodPilotSubtitlePanel(pageId = "") {
  return shouldUseDedicatedSubtitlePanel(pageId) || isDesktopSafariBrowser();
}

function getDocumentFullscreenElement() {
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement ||
    null
  );
}

function isDedicatedVideoContainerFullscreen(video) {
  if (!video) return false;
  const pageId = video.closest(".page")?.id || "";
  if (!shouldUseDedicatedSubtitlePanel(pageId)) return false;
  const container = video.closest(".video-container");
  if (!container) return false;
  return (
    getDocumentFullscreenElement() === container ||
    container.classList.contains("is-app-fullscreen")
  );
}

function videoControlText(key, fallback) {
  return window.I18N?.t?.(key, fallback) || fallback;
}

function setVideoControlLabel(element, key, fallback, includeTitle = false) {
  const label = videoControlText(key, fallback);
  const spec = includeTitle
    ? key + ":aria-label;" + key + ":title"
    : key + ":aria-label";
  if (element.dataset.i18n !== spec) element.dataset.i18n = spec;
  if (element.getAttribute("aria-label") !== label)
    element.setAttribute("aria-label", label);
  if (includeTitle && element.title !== label) element.title = label;
}

function formatDedicatedVideoTime(seconds) {
  const safeSeconds = Math.max(0, Number(seconds) || 0);
  const wholeSeconds = Math.floor(safeSeconds);
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const remainingSeconds = wholeSeconds % 60;
  const mmss = `${String(minutes).padStart(hours ? 2 : 1, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
  return hours ? `${hours}:${mmss}` : mmss;
}

function updateDedicatedVideoPlaybackUi(video) {
  const state = dedicatedVideoFullscreenStates.get(video);
  if (!state) return;

  const duration = Number.isFinite(video.duration) ? video.duration : 0;
  const currentTime = Math.min(
    Math.max(0, Number(video.currentTime) || 0),
    duration || Number.MAX_SAFE_INTEGER,
  );
  const isPaused = video.paused || video.ended;

  setVideoControlLabel(
    state.controls,
    "videoControls.controls",
    "Video controls",
  );
  state.playButton.textContent = isPaused ? "▶" : "❚❚";
  if (isPaused)
    setVideoControlLabel(state.playButton, "videoControls.play", "Play", true);
  else
    setVideoControlLabel(
      state.playButton,
      "videoControls.pause",
      "Pause",
      true,
    );
  state.timeLabel.textContent = `${formatDedicatedVideoTime(
    currentTime,
  )} / ${formatDedicatedVideoTime(duration)}`;
  state.timeline.max = String(duration || 0);
  state.timeline.value = String(currentTime);
  setVideoControlLabel(state.timeline, "videoControls.seek", "Video position");
  state.timeline.setAttribute(
    "aria-valuetext",
    `${formatDedicatedVideoTime(currentTime)} / ${formatDedicatedVideoTime(
      duration,
    )}`,
  );
  state.muteButton.textContent =
    video.muted || video.volume === 0 ? "🔇" : "🔊";
  if (video.muted || video.volume === 0) {
    setVideoControlLabel(
      state.muteButton,
      "videoControls.unmute",
      "Unmute",
      true,
    );
  } else {
    setVideoControlLabel(state.muteButton, "videoControls.mute", "Mute", true);
  }
}

function updateDedicatedVideoFullscreenUi(video) {
  const state = dedicatedVideoFullscreenStates.get(video);
  if (!state) return;

  const active = isDedicatedVideoContainerFullscreen(video);
  state.fullscreenButton.setAttribute(
    "aria-pressed",
    active ? "true" : "false",
  );
  if (active) {
    setVideoControlLabel(
      state.fullscreenButton,
      "videoControls.exit",
      "Exit full screen",
      true,
    );
  } else {
    setVideoControlLabel(
      state.fullscreenButton,
      "videoControls.enter",
      "Full screen",
      true,
    );
  }

  showChildhoodPilotSubtitleTrack(
    video,
    getChildhoodPilotSubtitleOverlayState(video).lang,
  );
  renderChildhoodPilotSubtitleOverlay(video);
  updateDedicatedVideoPlaybackUi(video);
}

function setDedicatedVideoFallbackFullscreen(video, enabled) {
  const container = video?.closest(".video-container");
  if (!container) return;
  container.classList.toggle("is-app-fullscreen", enabled);
  document.body?.classList.toggle(
    DEDICATED_VIDEO_FULLSCREEN_BODY_CLASS,
    enabled,
  );
  updateDedicatedVideoFullscreenUi(video);
}

async function enterDedicatedVideoFullscreen(video) {
  const container = video?.closest(".video-container");
  if (!container || isDedicatedVideoContainerFullscreen(video)) return;

  const requestFullscreen =
    container.requestFullscreen ||
    container.webkitRequestFullscreen ||
    container.msRequestFullscreen;

  if (typeof requestFullscreen === "function") {
    try {
      await requestFullscreen.call(container);
      if (getDocumentFullscreenElement() === container) {
        updateDedicatedVideoFullscreenUi(video);
        return;
      }
    } catch {
      /* Fall back to a fixed, viewport-filling player below. */
    }
  }

  setDedicatedVideoFallbackFullscreen(video, true);
}

async function exitDedicatedVideoFullscreen(video) {
  const container = video?.closest(".video-container");
  if (!container) return;

  if (container.classList.contains("is-app-fullscreen")) {
    setDedicatedVideoFallbackFullscreen(video, false);
    return;
  }

  if (getDocumentFullscreenElement() !== container) return;
  const exitFullscreen =
    document.exitFullscreen ||
    document.webkitExitFullscreen ||
    document.msExitFullscreen;
  if (typeof exitFullscreen === "function") {
    try {
      await exitFullscreen.call(document);
    } catch {
      /* The browser may already be leaving full screen. */
    }
  }
}

function ensureDedicatedVideoFullscreenControl(pageId, video) {
  if (!video || !shouldUseDedicatedSubtitlePanel(pageId)) return null;

  const existingState = dedicatedVideoFullscreenStates.get(video);
  if (existingState) {
    updateDedicatedVideoFullscreenUi(video);
    return existingState;
  }

  const container = video.closest(".video-container");
  if (!container) return null;

  video.controls = false;
  video.removeAttribute("controls");
  video.setAttribute("tabindex", "0");
  container.classList.add("dedicated-video-player");

  const controls = document.createElement("div");
  controls.className = "dedicated-video-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("data-dedicated-video-controls", "true");

  const timeline = document.createElement("input");
  timeline.type = "range";
  timeline.className = "dedicated-video-controls__timeline";
  timeline.min = "0";
  timeline.max = "0";
  timeline.step = "0.01";
  timeline.value = "0";
  controls.appendChild(timeline);

  const controlRow = document.createElement("div");
  controlRow.className = "dedicated-video-controls__row";
  controls.appendChild(controlRow);

  const playButton = document.createElement("button");
  playButton.type = "button";
  playButton.className =
    "dedicated-video-controls__button dedicated-video-controls__play";
  playButton.setAttribute("data-video-play-toggle", "true");
  controlRow.appendChild(playButton);

  const timeLabel = document.createElement("span");
  timeLabel.className = "dedicated-video-controls__time";
  timeLabel.setAttribute("aria-live", "off");
  controlRow.appendChild(timeLabel);

  const controlSpacer = document.createElement("span");
  controlSpacer.className = "dedicated-video-controls__spacer";
  controlSpacer.setAttribute("aria-hidden", "true");
  controlRow.appendChild(controlSpacer);

  const muteButton = document.createElement("button");
  muteButton.type = "button";
  muteButton.className =
    "dedicated-video-controls__button dedicated-video-controls__mute";
  muteButton.setAttribute("data-video-mute-toggle", "true");
  controlRow.appendChild(muteButton);

  const fullscreenButton = document.createElement("button");
  fullscreenButton.type = "button";
  fullscreenButton.className =
    "dedicated-video-controls__button dedicated-video-controls__fullscreen";
  fullscreenButton.setAttribute("data-video-fullscreen-toggle", "true");
  fullscreenButton.setAttribute("aria-pressed", "false");
  fullscreenButton.textContent = "⛶";
  controlRow.appendChild(fullscreenButton);
  container.appendChild(controls);

  const state = {
    container,
    controls,
    fullscreenButton,
    muteButton,
    playButton,
    timeLabel,
    timeline,
  };
  dedicatedVideoFullscreenStates.set(video, state);

  const togglePlayback = () => {
    if (video.paused || video.ended) {
      if (video.ended) video.currentTime = 0;
      try {
        const playPromise = video.play();
        playPromise?.catch?.(() => {});
      } catch {
        /* Playback can be blocked until the next user gesture. */
      }
      return;
    }
    video.pause();
  };

  playButton.addEventListener("click", togglePlayback);
  video.addEventListener("click", togglePlayback);
  video.addEventListener("keydown", (event) => {
    if (event.key !== " " && event.key.toLowerCase() !== "k") return;
    event.preventDefault();
    togglePlayback();
  });
  timeline.addEventListener("input", () => {
    const nextTime = Number(timeline.value);
    if (Number.isFinite(nextTime)) video.currentTime = nextTime;
    updateDedicatedVideoPlaybackUi(video);
  });
  muteButton.addEventListener("click", () => {
    video.muted = !video.muted;
    updateDedicatedVideoPlaybackUi(video);
  });
  fullscreenButton.addEventListener("click", () => {
    if (isDedicatedVideoContainerFullscreen(video)) {
      void exitDedicatedVideoFullscreen(video);
    } else {
      void enterDedicatedVideoFullscreen(video);
    }
  });
  video.addEventListener("dblclick", () => {
    if (isDedicatedVideoContainerFullscreen(video)) {
      void exitDedicatedVideoFullscreen(video);
    } else {
      void enterDedicatedVideoFullscreen(video);
    }
  });
  [
    "durationchange",
    "ended",
    "loadedmetadata",
    "pause",
    "play",
    "playing",
    "ratechange",
    "seeked",
    "timeupdate",
    "volumechange",
  ].forEach((eventName) => {
    video.addEventListener(eventName, () =>
      updateDedicatedVideoPlaybackUi(video),
    );
  });
  document.addEventListener("fullscreenchange", () =>
    updateDedicatedVideoFullscreenUi(video),
  );
  document.addEventListener("webkitfullscreenchange", () =>
    updateDedicatedVideoFullscreenUi(video),
  );
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      container.classList.contains("is-app-fullscreen")
    ) {
      setDedicatedVideoFallbackFullscreen(video, false);
    }
  });

  updateDedicatedVideoPlaybackUi(video);
  updateDedicatedVideoFullscreenUi(video);
  window.I18N?.applyTranslations?.(controls);
  return state;
}

function shouldUseChildhoodPilotSubtitleOverlay() {
  return isIOSChildhoodPilotDevice();
}

function shouldUseIOSChildhoodPilotHls(pageId, entry = null) {
  const iosHls = entry?.iosHls || null;
  return Boolean(
    isIOSChildhoodPilotDevice() &&
    isChildhoodEyeScreeningSubtitlePilotPage(pageId) &&
    iosHls?.masterManifest,
  );
}

function shouldPreferOnlineIOSChildhoodPilotMode(pageId) {
  return (
    isIOSChildhoodPilotDevice() &&
    IOS_HLS_PREFERRED_SUBTITLE_PAGE_IDS.has(String(pageId || "").trim())
  );
}

function isNavigatorOnline() {
  return !isOffline();
}

async function canReachOnlineVideo() {
  return checkConnectivity();
}

function getChildhoodPilotIosHlsState(video) {
  let state = childhoodPilotIosHlsStates.get(video);
  if (state) return state;
  state = {
    fallbackTimer: 0,
    requestToken: 0,
    subtitleSelection: null,
    trackList: null,
    trackListHandler: null,
  };
  childhoodPilotIosHlsStates.set(video, state);
  return state;
}

function clearChildhoodPilotIosHlsFallback(video) {
  const state = childhoodPilotIosHlsStates.get(video);
  if (!state?.fallbackTimer) return;
  window.clearTimeout(state.fallbackTimer);
  state.fallbackTimer = 0;
}

function detachChildhoodPilotIosHlsTrackList(video) {
  const state = childhoodPilotIosHlsStates.get(video);
  if (!state?.trackList || !state.trackListHandler) return;
  try {
    state.trackList.removeEventListener("addtrack", state.trackListHandler);
    state.trackList.removeEventListener("change", state.trackListHandler);
  } catch {
    /* ignore */
  }
  state.trackList = null;
  state.trackListHandler = null;
}

function resetChildhoodPilotIosHlsState(video) {
  clearChildhoodPilotIosHlsFallback(video);
  detachChildhoodPilotIosHlsTrackList(video);
  const state = childhoodPilotIosHlsStates.get(video);
  if (state) state.subtitleSelection = null;
}

function selectChildhoodPilotIosHlsSubtitleTrack(
  video,
  availableLanguages,
  preferredLang = getCurrentUiLanguage(),
) {
  if (!video) return "";

  const targetLang = resolveChildhoodPilotSubtitleLanguage(availableLanguages, {
    prefLang: preferredLang,
    defaultLang: "en",
  });

  try {
    let matched = false;
    const activeMode = getChildhoodPilotSubtitleActiveTrackMode(video);
    Array.from(video.textTracks || []).forEach((track) => {
      const kind = String(track.kind || "").toLowerCase();
      if (kind !== "subtitles" && kind !== "captions") return;
      const trackLang = normalizeChildhoodPilotSubtitleLanguage(
        track.language || track.srclang || "",
      );
      const shouldShow = trackLang === targetLang;
      track.mode = shouldShow ? activeMode : "disabled";
      if (shouldShow) matched = true;
    });

    if (!matched) {
      const firstSubtitleTrack = Array.from(video.textTracks || []).find(
        (track) => {
          const kind = String(track.kind || "").toLowerCase();
          return kind === "subtitles" || kind === "captions";
        },
      );
      if (firstSubtitleTrack) {
        firstSubtitleTrack.mode = activeMode;
      }
    }
  } catch {
    /* ignore */
  }

  return targetLang;
}

function scheduleChildhoodPilotIosHlsSubtitleSelection(
  video,
  availableLanguages,
  preferredLang,
) {
  if (!video) return;

  const state = getChildhoodPilotIosHlsState(video);
  const selection = { availableLanguages, preferredLang };
  state.subtitleSelection = selection;
  const apply = () => {
    if (state.subtitleSelection !== selection) return;
    selectChildhoodPilotIosHlsSubtitleTrack(
      video,
      availableLanguages,
      preferredLang,
    );
  };

  [0, 120, 500, 1200, 2500].forEach((delay) => {
    window.setTimeout(apply, delay);
  });

  const events = [
    "loadedmetadata",
    "loadeddata",
    "canplay",
    "play",
    "playing",
    "webkitbeginfullscreen",
  ];
  events.forEach((eventName) => {
    video.addEventListener(eventName, apply, { once: true });
  });

  detachChildhoodPilotIosHlsTrackList(video);

  if (
    video.textTracks &&
    typeof video.textTracks.addEventListener === "function"
  ) {
    state.trackList = video.textTracks;
    state.trackListHandler = apply;
    state.trackList.addEventListener("addtrack", apply);
    state.trackList.addEventListener("change", apply);
  }
}

function armChildhoodPilotIosHlsFallback(
  video,
  pageId,
  fallbackMode,
  requestToken,
) {
  if (!video) return;

  const state = getChildhoodPilotIosHlsState(video);
  clearChildhoodPilotIosHlsFallback(video);
  state.requestToken = requestToken;

  const clear = () => clearChildhoodPilotIosHlsFallback(video);
  ["loadedmetadata", "loadeddata", "canplay", "playing"].forEach(
    (eventName) => {
      video.addEventListener(eventName, clear, { once: true });
    },
  );

  state.fallbackTimer = window.setTimeout(() => {
    const page = getVideoPageElement(pageId);
    if (!page) return;
    if (page.dataset.videoModeRequestToken !== requestToken) return;
    if (page.dataset.currentVideoMode !== "online") return;
    void applyVideoPageMode(pageId, fallbackMode, { preserveTime: true });
  }, 8000);

  video.addEventListener(
    "error",
    () => {
      const page = getVideoPageElement(pageId);
      if (!page) return;
      if (page.dataset.videoModeRequestToken !== requestToken) return;
      if (page.dataset.currentVideoMode !== "online") return;
      clearChildhoodPilotIosHlsFallback(video);
      void applyVideoPageMode(pageId, fallbackMode, { preserveTime: true });
    },
    { once: true },
  );
}

function getChildhoodPilotSubtitleOverlayState(video) {
  let state = childhoodPilotSubtitleOverlayStates.get(video);
  if (state) return state;

  state = {
    currentText: "",
    cues: [],
    enabled: false,
    fullscreen: false,
    lang: "en",
    overlay: null,
    panel: null,
    requestToken: 0,
    wired: false,
  };
  childhoodPilotSubtitleOverlayStates.set(video, state);
  return state;
}

function wireChildhoodPilotSubtitleSurface(video, container) {
  const state = getChildhoodPilotSubtitleOverlayState(video);
  if (state.wired) return;

  const render = () => renderChildhoodPilotSubtitleOverlay(video);
  const syncFullscreenState = () => {
    const fullscreenElement =
      document.fullscreenElement || document.webkitFullscreenElement || null;
    const nextState = getChildhoodPilotSubtitleOverlayState(video);
    nextState.fullscreen = Boolean(
      fullscreenElement &&
      (fullscreenElement === video ||
        fullscreenElement === container ||
        container.contains(fullscreenElement)),
    );
    showChildhoodPilotSubtitleTrack(video, nextState.lang);
    renderChildhoodPilotSubtitleOverlay(video);
    updateDedicatedVideoFullscreenUi(video);
  };

  [
    "timeupdate",
    "seeking",
    "seeked",
    "loadedmetadata",
    "play",
    "pause",
    "ended",
  ].forEach((eventName) => {
    video.addEventListener(eventName, render);
  });
  document.addEventListener("fullscreenchange", syncFullscreenState);
  document.addEventListener("webkitfullscreenchange", syncFullscreenState);
  video.addEventListener("webkitbeginfullscreen", () => {
    const nextState = getChildhoodPilotSubtitleOverlayState(video);
    nextState.fullscreen = true;
    showChildhoodPilotSubtitleTrack(video, nextState.lang);
    renderChildhoodPilotSubtitleOverlay(video);
  });
  video.addEventListener("webkitendfullscreen", () => {
    const nextState = getChildhoodPilotSubtitleOverlayState(video);
    nextState.fullscreen = false;
    showChildhoodPilotSubtitleTrack(video, nextState.lang);
    renderChildhoodPilotSubtitleOverlay(video);
  });
  state.wired = true;
}

function ensureChildhoodPilotSubtitleOverlay(video) {
  if (!video) return null;

  const state = getChildhoodPilotSubtitleOverlayState(video);
  const container = video.closest(".video-container") || video.parentElement;
  if (!container) return null;

  container.classList.add("childhood-pilot-subtitle-host");

  let overlay = state.overlay;
  if (!overlay || !overlay.isConnected) {
    overlay = document.createElement("div");
    overlay.className = "childhood-pilot-subtitle-overlay";
    overlay.setAttribute("data-childhood-pilot-subtitle-overlay", "true");
    overlay.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    container.appendChild(overlay);
    state.overlay = overlay;
  }

  wireChildhoodPilotSubtitleSurface(video, container);

  return overlay;
}

function ensureChildhoodPilotSubtitlePanel(video) {
  if (!video) return null;

  const state = getChildhoodPilotSubtitleOverlayState(video);
  const container = video.closest(".video-container") || video.parentElement;
  if (!container) return null;

  let panel = state.panel;
  const needsInsert =
    !panel ||
    !panel.isConnected ||
    panel.parentElement !== container ||
    panel.previousElementSibling !== video;

  if (!panel || !panel.isConnected) {
    panel = document.createElement("div");
    panel.className = "childhood-pilot-subtitle-panel";
    panel.setAttribute("data-childhood-pilot-subtitle-panel", "true");
    panel.setAttribute("aria-live", "polite");
    panel.setAttribute("aria-atomic", "true");
    state.panel = panel;
  }

  if (needsInsert) {
    video.insertAdjacentElement("afterend", panel);
  }

  wireChildhoodPilotSubtitleSurface(video, container);

  return panel;
}

function resetChildhoodPilotSubtitleOverlay(video) {
  if (!video) return;

  const state = childhoodPilotSubtitleOverlayStates.get(video);
  if (!state) return;

  state.currentText = "";
  state.cues = [];
  state.enabled = false;
  state.requestToken += 1;

  if (state.overlay) {
    state.overlay.hidden = true;
    state.overlay.textContent = "";
  }

  if (state.panel) {
    state.panel.hidden = true;
    state.panel.textContent = "";
  }
}

function getChildhoodPilotSubtitleActiveTrackMode(video) {
  const state = childhoodPilotSubtitleOverlayStates.get(video);
  const panelOwnsFullscreen = isDedicatedVideoContainerFullscreen(video);
  return state?.enabled && (!state.fullscreen || panelOwnsFullscreen)
    ? "hidden"
    : "showing";
}

function parseChildhoodPilotSubtitleTimestamp(rawValue) {
  const value = String(rawValue || "").trim();
  if (!value) return Number.NaN;

  const parts = value.split(":");
  if (parts.length < 2 || parts.length > 3) return Number.NaN;

  const secondsParts = String(parts.pop() || "").split(".");
  if (secondsParts.length !== 2) return Number.NaN;

  const seconds = Number(secondsParts[0]);
  const milliseconds = Number(secondsParts[1].padEnd(3, "0").slice(0, 3));
  const minutes = Number(parts.pop() || 0);
  const hours = Number(parts.pop() || 0);

  if (
    [hours, minutes, seconds, milliseconds].some(
      (part) => !Number.isFinite(part),
    )
  ) {
    return Number.NaN;
  }

  return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
}

function parseChildhoodPilotSubtitleVtt(vttText) {
  const normalized = String(vttText || "")
    .replace(/\uFEFF/g, "")
    .replace(/\r\n?/g, "\n")
    .trim();

  if (!normalized) return [];

  const cues = [];

  normalized.split(/\n{2,}/).forEach((block) => {
    const lines = block
      .split("\n")
      .map((line) => line.trimEnd())
      .filter(Boolean);

    if (!lines.length) return;
    if (/^WEBVTT\b/i.test(lines[0])) return;
    if (/^(NOTE|STYLE|REGION)\b/i.test(lines[0])) return;

    const timeLineIndex = lines.findIndex((line) => line.includes("-->"));
    if (timeLineIndex === -1) return;

    const timeLine = lines[timeLineIndex];
    const [startRaw, endWithSettings] = timeLine.split("-->");
    if (!startRaw || !endWithSettings) return;

    const start = parseChildhoodPilotSubtitleTimestamp(startRaw);
    const end = parseChildhoodPilotSubtitleTimestamp(
      endWithSettings.trim().split(/\s+/)[0],
    );

    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      return;
    }

    const text = lines
      .slice(timeLineIndex + 1)
      .map((line) => line.trim())
      .filter(Boolean)
      .join("\n");

    if (!text) return;
    const videoTitle =
      timeLineIndex > 0 && /^video-title-/.test(lines[timeLineIndex - 1]);
    cues.push({ start, end, text, videoTitle });
  });

  return cues;
}

async function loadChildhoodPilotSubtitleCues(src) {
  const normalizedSrc = String(src || "").trim();
  if (!normalizedSrc) return [];

  if (!childhoodPilotSubtitleCueCache.has(normalizedSrc)) {
    childhoodPilotSubtitleCueCache.set(
      normalizedSrc,
      fetch(normalizedSrc)
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`failed to load subtitles: ${response.status}`);
          }
          return parseChildhoodPilotSubtitleVtt(await response.text());
        })
        .catch((err) => {
          childhoodPilotSubtitleCueCache.delete(normalizedSrc);
          console.warn("[videos] subtitle cue overlay unavailable", err);
          return [];
        }),
    );
  }

  return childhoodPilotSubtitleCueCache.get(normalizedSrc);
}

function renderChildhoodPilotSubtitleOverlay(video) {
  if (!video) return;

  const state = childhoodPilotSubtitleOverlayStates.get(video);
  const overlay = state?.overlay;
  const panel = state?.panel;
  if (!state || (!overlay && !panel)) return;

  if (!state.enabled || video.style.display === "none" || !state.cues.length) {
    state.currentText = "";
    if (overlay) {
      overlay.hidden = true;
      overlay.textContent = "";
    }
    if (panel) {
      panel.hidden = true;
      panel.textContent = "";
    }
    return;
  }

  const narrationState = videoNarrationStates.get(video);
  const useNarrationTime =
    narrationState?.enabled &&
    (video.dataset.timedNarrationHoldActive === "1" ||
      video.dataset.timedNarrationLeadActive === "1");
  const currentTime = Math.max(
    0,
    Number(
      useNarrationTime ? narrationState.audio?.currentTime : video.currentTime,
    ) || 0,
  );
  // Silent title cards follow the picture even during an audio lead or a seek.
  const videoTime = Math.max(0, Number(video.currentTime) || 0);
  const activeTitles = state.cues.filter(
    (cue) => cue.videoTitle && videoTime >= cue.start && videoTime < cue.end,
  );
  const activeCues = activeTitles.length
    ? activeTitles
    : state.cues.filter(
        (cue) =>
          !cue.videoTitle && currentTime >= cue.start && currentTime < cue.end,
      );
  const activeText = activeCues.map((cue) => cue.text).join("\n");

  state.currentText = activeText;

  if (overlay) {
    if (state.fullscreen || !activeText) {
      overlay.hidden = true;
      overlay.textContent = "";
    } else {
      overlay.textContent = "";
      const cueNode = document.createElement("span");
      cueNode.className = "childhood-pilot-subtitle-overlay__cue";
      cueNode.dataset.i18nSkip = "true";
      cueNode.lang = state.lang;
      cueNode.dir = "auto";
      cueNode.textContent = activeText;
      overlay.appendChild(cueNode);
      overlay.hidden = false;
    }
  }

  if (panel) {
    if (state.fullscreen && !isDedicatedVideoContainerFullscreen(video)) {
      panel.hidden = true;
      panel.textContent = "";
      return;
    }

    panel.hidden = false;
    panel.textContent = "";

    if (activeText) {
      const cueNode = document.createElement("span");
      cueNode.className = "childhood-pilot-subtitle-panel__cue";
      cueNode.dataset.i18nSkip = "true";
      cueNode.lang = state.lang;
      cueNode.dir = "auto";
      cueNode.textContent = activeText;
      panel.appendChild(cueNode);
    }
  }
}

async function syncChildhoodPilotSubtitleOverlay(video, { lang, src }) {
  if (!video) return;

  const normalizedLang = normalizeChildhoodPilotSubtitleLanguage(lang);
  const state = getChildhoodPilotSubtitleOverlayState(video);
  state.lang = normalizedLang;
  const pageId = video.closest(".page")?.id || "";
  const usePanel = shouldUseChildhoodPilotSubtitlePanel(pageId);
  const useOverlay = shouldUseChildhoodPilotSubtitleOverlay();

  if (!usePanel && !useOverlay) {
    resetChildhoodPilotSubtitleOverlay(video);
    showChildhoodPilotSubtitleTrack(video, normalizedLang);
    return;
  }

  const surface = usePanel
    ? ensureChildhoodPilotSubtitlePanel(video)
    : ensureChildhoodPilotSubtitleOverlay(video);
  if (!surface) return;

  if (usePanel && state.overlay) {
    state.overlay.hidden = true;
    state.overlay.textContent = "";
  }
  if (useOverlay && state.panel) {
    state.panel.hidden = true;
    state.panel.textContent = "";
  }

  const token = state.requestToken + 1;
  state.requestToken = token;

  const cues = await loadChildhoodPilotSubtitleCues(src);
  if (state.requestToken !== token) return;

  if (!cues.length) {
    resetChildhoodPilotSubtitleOverlay(video);
    showChildhoodPilotSubtitleTrack(video, normalizedLang);
    return;
  }

  state.cues = cues;
  state.currentText = "";
  state.enabled = true;
  showChildhoodPilotSubtitleTrack(video, normalizedLang);
  renderChildhoodPilotSubtitleOverlay(video);
}

function scheduleChildhoodPilotSubtitleResync(video, track) {
  const sync = () => {
    if (video.contains(track)) {
      showChildhoodPilotSubtitleTrack(video, track.srclang);
    }
  };

  [0, 120, 360, 900].forEach((delay) => {
    window.setTimeout(sync, delay);
  });

  ["loadedmetadata", "canplay", "play", "loadeddata"].forEach((eventName) => {
    video.addEventListener(eventName, sync, { once: true });
  });

  video.addEventListener("webkitbeginfullscreen", sync, { once: true });
}

function primeChildhoodPilotNativeTrack(video, lang) {
  if (!video || !shouldUseChildhoodPilotSubtitleOverlay()) return;
  if (video.dataset.preventAutoFullscreen === "true") return;
  if (!video.paused) return;
  if ((Number(video.currentTime) || 0) > 0.1) return;

  const restoreTrack = () => {
    delete video.dataset.childhoodPilotNativeTrackPriming;
    showChildhoodPilotSubtitleTrack(video, lang);
  };

  if (video.dataset.childhoodPilotNativeTrackPriming === "1") return;
  video.dataset.childhoodPilotNativeTrackPriming = "1";

  video.addEventListener("loadedmetadata", restoreTrack, { once: true });
  video.addEventListener("loadeddata", restoreTrack, { once: true });

  try {
    video.load();
  } catch {
    restoreTrack();
  }
}

function removeChildhoodPilotSubtitleTracks(video) {
  if (!video) return;

  resetChildhoodPilotSubtitleOverlay(video);

  video
    .querySelectorAll(
      "track[data-childhood-pilot-subtitle='true'], track[data-localized-video-subtitle='true']",
    )
    .forEach((trackEl) => trackEl.remove());

  try {
    Array.from(video.textTracks || []).forEach((track) => {
      track.mode = "disabled";
    });
  } catch {
    /* ignore */
  }
}

function showChildhoodPilotSubtitleTrack(video, lang) {
  if (!video) return;

  const activeLang = normalizeChildhoodPilotSubtitleLanguage(lang);
  let matched = false;

  try {
    Array.from(video.textTracks || []).forEach((track) => {
      const trackLang = normalizeChildhoodPilotSubtitleLanguage(
        track.language || track.srclang || "",
      );
      const shouldShow = trackLang === activeLang;
      track.mode = shouldShow
        ? getChildhoodPilotSubtitleActiveTrackMode(video)
        : "disabled";
      if (shouldShow) matched = true;
    });

    if (!matched && video.textTracks?.[0]) {
      video.textTracks[0].mode =
        getChildhoodPilotSubtitleActiveTrackMode(video);
    }
  } catch {
    /* ignore */
  }
}

function applyChildhoodPilotSubtitleTrack(video, { lang, src }) {
  if (!video || !src) return;

  prepareVideoForChildhoodPilotSubtitles(video);
  removeChildhoodPilotSubtitleTracks(video);

  const trackEl = document.createElement("track");
  trackEl.kind = "captions";
  trackEl.label = getChildhoodPilotSubtitleLabel(lang);
  trackEl.srclang = normalizeChildhoodPilotSubtitleLanguage(lang);
  trackEl.src = src;
  trackEl.default = true;
  trackEl.setAttribute("kind", "captions");
  trackEl.setAttribute("default", "");
  trackEl.setAttribute("data-childhood-pilot-subtitle", "true");
  trackEl.addEventListener(
    "load",
    () => {
      if (!video.contains(trackEl)) return;
      showChildhoodPilotSubtitleTrack(video, lang);
      try {
        if (trackEl.track) {
          trackEl.track.mode = getChildhoodPilotSubtitleActiveTrackMode(video);
        }
      } catch {
        /* ignore */
      }
    },
    { once: true },
  );

  video.appendChild(trackEl);
  showChildhoodPilotSubtitleTrack(video, lang);
  scheduleChildhoodPilotSubtitleResync(video, trackEl);
  primeChildhoodPilotNativeTrack(video, lang);
  return syncChildhoodPilotSubtitleOverlay(video, { lang, src });
}

function getVideoNarrationStorageKey(pageId) {
  return `${VIDEO_NARRATION_STORAGE_PREFIX}${String(pageId || "").trim()}`;
}

function getVideoNarrationLanguageStorageKey(pageId) {
  return `${VIDEO_NARRATION_LANGUAGE_STORAGE_PREFIX}${String(pageId || "").trim()}`;
}

function readVideoNarrationSelection(pageId) {
  try {
    const stored = normalizeVideoNarrationLanguageTag(
      localStorage.getItem(getVideoNarrationLanguageStorageKey(pageId)),
    );
    if (stored === "off" || stored === "auto" || stored) return stored;
    return localStorage.getItem(getVideoNarrationStorageKey(pageId)) === "off"
      ? "off"
      : "auto";
  } catch {
    return "auto";
  }
}

function writeVideoNarrationSelection(pageId, selection) {
  const normalized = normalizeVideoNarrationLanguageTag(selection) || "auto";
  try {
    localStorage.setItem(
      getVideoNarrationStorageKey(pageId),
      normalized === "off" ? "off" : "on",
    );
    if (normalized === "auto") {
      localStorage.removeItem(getVideoNarrationLanguageStorageKey(pageId));
    } else {
      localStorage.setItem(
        getVideoNarrationLanguageStorageKey(pageId),
        normalized,
      );
    }
  } catch {
    /* ignore */
  }
}

function getVideoNarrationVariant(
  audioVariants,
  { prefLang = getCurrentUiLanguage(), defaultLang = "en" } = {},
) {
  if (!audioVariants || typeof audioVariants !== "object") return null;
  const language = resolveVideoNarrationLanguage(Object.keys(audioVariants), {
    prefLang,
    defaultLang,
  });
  if (!language) return null;

  const rawVariant = audioVariants[language];
  const variant =
    typeof rawVariant === "string" ? { src: rawVariant } : rawVariant;
  if (!variant || typeof variant.src !== "string" || !variant.src.trim()) {
    return null;
  }

  return {
    label:
      typeof variant.label === "string" && variant.label.trim()
        ? variant.label.trim()
        : language,
    language,
    src: variant.src.trim(),
  };
}

function setVideoNarrationAudioTime(video, audio, { force = false } = {}) {
  if (!video || !audio) return;
  if (video.dataset.timedNarrationLeadActive === "1") return;
  const videoTime = Number(video.currentTime || 0);
  const audioTime = Number(audio.currentTime || 0);
  if (!Number.isFinite(videoTime) || !Number.isFinite(audioTime)) return;
  if (
    !force &&
    Math.abs(videoTime - audioTime) <= VIDEO_NARRATION_SYNC_TOLERANCE_SECONDS
  ) {
    return;
  }
  try {
    audio.currentTime = Math.max(0, videoTime);
  } catch {
    /* Media metadata may not be ready yet. */
  }
}

function playVideoNarrationState(state, { forceSync = false } = {}) {
  if (
    !state?.enabled ||
    !state.audio?.src ||
    state.video?.paused ||
    state.video.style.display === "none"
  )
    return;
  if (state.video.dataset.timedNarrationCatchupActive === "1") return;
  setVideoNarrationAudioTime(state.video, state.audio, { force: forceSync });
  state.audio.playbackRate = state.video.playbackRate || 1;
  state.dubOutput.enable(state.entry?.replaceSourceAudio === true);
  state.dubOutput.updateVolume();
  try {
    const playResult = state.audio.play();
    if (playResult && typeof playResult.catch === "function") {
      playResult.catch(() => {
        state.dubOutput.enable(false);
        state.button?.setAttribute("data-narration-playback-blocked", "true");
      });
    }
  } catch {
    state.dubOutput.enable(false);
    state.button?.setAttribute("data-narration-playback-blocked", "true");
  }
}

function updateVideoNarrationButton(
  state,
  uiLanguage = getCurrentUiLanguage(),
) {
  const button = state?.button;
  if (!button) return;
  const uiBase = normalizeVideoNarrationLanguageTag(uiLanguage).split("-")[0];
  const copy = {
    active: videoControlText("videoControls.narration", "Narration"),
    auto: videoControlText(
      "videoControls.use_app_language",
      "Use app language",
    ),
    off: state.entry?.replaceSourceAudio
      ? `${getChildhoodPilotSubtitleLabel(state.entry.defaultAudioLang)} · ${videoControlText("videoControls.originalAudio", "Original audio")}`
      : videoControlText("videoControls.narration_off", "Narration off"),
  };
  const label = state.enabled
    ? `${copy.active} · ${state.variant?.label || state.variant?.language || ""}`
    : copy.off;

  button.textContent = label;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.dataset.narrationLanguage = state.variant?.language || "";
  button.classList.toggle("is-off", !state.enabled);

  const menu = state.menu;
  if (!menu || !state.entry) return;
  setVideoControlLabel(menu, "videoControls.narration", "Narration");
  menu.replaceChildren();

  const autoVariant = getVideoNarrationVariant(state.entry.audioVariants, {
    prefLang: uiLanguage,
    defaultLang: state.entry.defaultAudioLang,
  });
  const appLanguageLabel =
    state.entry.replaceSourceAudio && autoVariant?.language !== uiBase
      ? getChildhoodPilotSubtitleLabel(state.entry.defaultAudioLang)
      : autoVariant?.label || getChildhoodPilotSubtitleLabel(uiLanguage);
  const offOption = { label: copy.off, value: "off" };
  const options = [
    {
      label: `${copy.auto} · ${appLanguageLabel}`,
      value: "auto",
    },
    ...(state.entry.replaceSourceAudio ? [offOption] : []),
    ...Object.entries(state.entry.audioVariants || {}).map(
      ([language, variant]) => ({
        label:
          typeof variant?.label === "string" && variant.label.trim()
            ? variant.label.trim()
            : language,
        value: normalizeVideoNarrationLanguageTag(language),
      }),
    ),
    ...(state.entry.replaceSourceAudio ? [] : [offOption]),
  ];

  options.forEach((option) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "video-narration-menu__item";
    item.setAttribute("role", "menuitemradio");
    item.setAttribute(
      "aria-checked",
      state.selection === option.value ? "true" : "false",
    );
    item.dataset.narrationSelection = option.value;
    if (option.value === "off" && state.entry.replaceSourceAudio) {
      item.dataset.narrationOriginal = "";
    }
    item.textContent = option.label;
    item.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      writeVideoNarrationSelection(state.pageId, option.value);
      state.selection = option.value;
      state.menu.hidden = true;
      state.button.setAttribute("aria-expanded", "false");
      delete state.button.dataset.narrationPlaybackBlocked;
      syncVideoNarrationForPage(state.pageId, state.entry, {
        preferredLang: getCurrentUiLanguage(),
      });
      void refreshChildhoodPilotNarrationAndSubtitles(state.pageId);
    });
    menu.appendChild(item);
  });
}

function ensureVideoNarrationState(pageId, video) {
  if (!video) return null;
  let state = videoNarrationStates.get(video);
  if (state) return state;

  const page = getVideoPageElement(pageId);
  if (!page) return null;
  const actionRow =
    getVideoPageActionRow(page) || ensureVideoPageMenuButtonForPage(pageId);
  if (!actionRow) return null;

  const audio = document.createElement("audio");
  audio.hidden = true;
  // The narration file is small, and loading it ahead avoids iOS WebKit
  // starving the secondary media element while the much larger video loads.
  audio.preload = "auto";
  audio.setAttribute("aria-hidden", "true");
  audio.setAttribute("data-video-narration-audio", "true");
  page.appendChild(audio);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "video-narration-toggle";
  button.setAttribute("data-video-narration-toggle", "true");
  button.setAttribute("aria-haspopup", "menu");
  button.setAttribute("aria-expanded", "false");
  const menuButton = actionRow.querySelector(".video-page-menu-btn");
  actionRow.insertBefore(button, menuButton || null);

  const menu = document.createElement("div");
  menu.className = "video-narration-menu";
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  menu.setAttribute("data-video-narration-menu", "true");
  actionRow.appendChild(menu);

  state = {
    audio,
    dubOutput: createVideoDubAudio(video, audio),
    button,
    enabled: true,
    entry: null,
    menu,
    pageId,
    selection: readVideoNarrationSelection(pageId),
    variant: null,
    video,
  };
  videoNarrationStates.set(video, state);

  video.addEventListener("play", () =>
    playVideoNarrationState(state, { forceSync: true }),
  );
  video.addEventListener("playing", () => {
    // `play` already starts and aligns the narration in the user-initiated
    // playback path. Avoid a second immediate seek on iOS once audio is live.
    if (audio.paused) {
      playVideoNarrationState(state, { forceSync: true });
    }
  });
  video.addEventListener("pause", () => {
    if (video.dataset.timedNarrationHoldActive === "1") return;
    audio.pause();
  });
  video.addEventListener("waiting", () => audio.pause());
  video.addEventListener("ended", () => audio.pause());
  video.addEventListener("seeking", () => {
    if (
      video.dataset.timedNarrationHoldActive === "1" ||
      video.dataset.timedNarrationLeadActive === "1"
    ) {
      return;
    }
    audio.pause();
    setVideoNarrationAudioTime(video, audio, { force: true });
  });
  video.addEventListener("seeked", () => {
    if (
      video.dataset.timedNarrationHoldActive === "1" ||
      video.dataset.timedNarrationLeadActive === "1"
    ) {
      return;
    }
    playVideoNarrationState(state, { forceSync: true });
  });
  video.addEventListener("timeupdate", () => {
    if (!state.enabled || video.paused) return;
    // Reassigning currentTime performs a media seek. iPhone WebKit can report
    // small clock differences between separate video/audio elements, so the
    // old 200 ms correction repeatedly sought the narration and sounded like
    // drop-outs. Both tracks still receive hard syncs on play, seek and after
    // buffering; only continuous corrective seeks are skipped on iOS.
    if (!isIOSChildhoodPilotDevice()) {
      setVideoNarrationAudioTime(video, audio);
    }
    if (audio.paused) playVideoNarrationState(state);
  });
  video.addEventListener("ratechange", () => {
    audio.playbackRate = video.playbackRate || 1;
  });
  audio.addEventListener("error", () => state.dubOutput.enable(false));
  audio.addEventListener("timeupdate", () => {
    if (
      video.dataset.timedNarrationHoldActive === "1" ||
      video.dataset.timedNarrationLeadActive === "1"
    ) {
      renderChildhoodPilotSubtitleOverlay(video);
    }
  });

  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const open = menu.hidden;
    menu.hidden = !open;
    button.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      menu
        .querySelector('[aria-checked="true"]')
        ?.focus({ preventScroll: true });
    }
  });

  menu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.focus({ preventScroll: true });
  });

  document.addEventListener("click", (event) => {
    if (menu.hidden || actionRow.contains(event.target)) return;
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
  });

  return state;
}

function syncVideoNarrationForPage(
  pageId,
  entry,
  { preferredLang = getCurrentUiLanguage() } = {},
) {
  const video = getVideoPageLocalVideoElement(pageId);
  if (!video) return "";
  const selection = readVideoNarrationSelection(pageId);
  const requestedLanguage =
    selection === "auto" || selection === "off" ? preferredLang : selection;
  const hasVariants = Object.keys(entry?.audioVariants || {}).length > 0;
  const preferred = normalizeVideoNarrationLanguageTag(requestedLanguage);
  const variant = getVideoNarrationVariant(entry?.audioVariants, {
    prefLang: requestedLanguage,
    defaultLang: entry?.defaultAudioLang || "en",
  });
  const existingState = videoNarrationStates.get(video);
  if (!hasVariants) {
    if (existingState) {
      existingState.enabled = false;
      existingState.audio.pause();
      existingState.dubOutput.enable(false);
      existingState.button.hidden = true;
    }
    return "";
  }

  const state = existingState || ensureVideoNarrationState(pageId, video);
  if (!state) return "";
  state.button.hidden = false;
  state.enabled = Boolean(
    variant &&
    selection !== "off" &&
    (!entry.replaceSourceAudio || variant.language === preferred),
  );
  state.entry = entry;
  state.selection = selection;
  state.variant = variant;

  const currentSource = state.audio.getAttribute("src") || "";
  if (state.enabled && currentSource !== variant.src) {
    state.audio.pause();
    state.audio.setAttribute("src", variant.src);
    state.audio.setAttribute("lang", variant.language);
    try {
      state.audio.load();
    } catch {
      /* ignore */
    }
  }

  state.video.dataset.narrationLanguage = variant.language;
  state.video.dataset.narrationSelection = selection;
  updateVideoNarrationButton(state, preferredLang);
  if (state.enabled) {
    playVideoNarrationState(state, { forceSync: true });
    return variant.language;
  }
  state.audio.pause();
  state.dubOutput.enable(false);
  return "";
}

async function syncChildhoodPilotSubtitlesForPage(
  pageId,
  { preferredLang, subtitlesOnly = false } = {},
) {
  if (!isChildhoodEyeScreeningSubtitlePilotPage(pageId)) return "";

  const page = getVideoPageElement(pageId);
  if (!page) return "";

  const video = getVideoPageLocalVideoElement(pageId);
  if (video) {
    video.dataset.pageLevelVideoLocalization = "true";
    releaseAppVideoNarration(video);
    prepareVideoForChildhoodPilotSubtitles(video);
    syncChildhoodPilotInlinePlaybackPreference(video, pageId);
    ensureDedicatedVideoFullscreenControl(pageId, video);
  }

  const entry = await getChildhoodPilotCatalogEntry(pageId);
  if (!entry) return "";

  const narration = videoNarrationStates.get(video);
  const narrationLanguage = subtitlesOnly
    ? narration?.enabled && narration.variant?.language
    : syncVideoNarrationForPage(pageId, entry, {
        preferredLang: preferredLang || getCurrentUiLanguage(),
      });
  const narrationSelection = readVideoNarrationSelection(pageId);
  const selectedSubtitleLanguage =
    narrationSelection !== "auto" && narrationSelection !== "off"
      ? narrationLanguage
      : "";

  const availableLanguages = Object.keys(entry.subtitles || {});
  const isOnline = isVideoPageCurrentlyOnline(pageId);
  const usesHls =
    isOnline &&
    shouldUseIOSChildhoodPilotHls(pageId, entry) &&
    !resolveVideoPageOnlineSource(pageId);
  const automaticLanguage = resolveChildhoodPilotSubtitleLanguage(
    availableLanguages,
    {
      prefLang:
        selectedSubtitleLanguage || preferredLang || getCurrentUiLanguage(),
      defaultLang: entry.defaultSubtitleLang || "en",
    },
  );
  const resolvedLang = video
    ? syncVideoSubtitleLanguageControl(
        video,
        isOnline && !usesHls ? [] : availableLanguages,
        automaticLanguage,
        () =>
          void syncChildhoodPilotSubtitlesForPage(pageId, {
            subtitlesOnly: true,
          }),
      )
    : automaticLanguage;
  if (!availableLanguages.length) return "";

  const trackSrc =
    entry.subtitles[resolvedLang] ||
    entry.subtitles[entry.defaultSubtitleLang] ||
    entry.subtitles.en ||
    "";

  const useSubtitlePanel = shouldUseChildhoodPilotSubtitlePanel(pageId);
  const useSubtitleOverlay = shouldUseChildhoodPilotSubtitleOverlay();

  if (!video) {
    return resolvedLang;
  }

  if (usesHls) {
    removeChildhoodPilotSubtitleTracks(video);
    scheduleChildhoodPilotIosHlsSubtitleSelection(
      video,
      entry.iosHls?.subtitleLanguages || availableLanguages,
      resolvedLang,
    );
    if (trackSrc) {
      await syncChildhoodPilotSubtitleOverlay(video, {
        lang: resolvedLang,
        src: trackSrc,
      });
    }
    return resolvedLang;
  }

  if (isOnline) {
    removeChildhoodPilotSubtitleTracks(video);
    resetChildhoodPilotSubtitleOverlay(video);
    return resolvedLang;
  }

  if (useSubtitlePanel) {
    if (shouldUseDedicatedSubtitlePanel(pageId) && trackSrc) {
      await applyChildhoodPilotSubtitleTrack(video, {
        lang: resolvedLang,
        src: trackSrc,
      });
      return resolvedLang;
    }

    removeChildhoodPilotSubtitleTracks(video);
    if (trackSrc) {
      await syncChildhoodPilotSubtitleOverlay(video, {
        lang: resolvedLang,
        src: trackSrc,
      });
    } else {
      resetChildhoodPilotSubtitleOverlay(video);
    }
    return resolvedLang;
  }

  if (useSubtitleOverlay) {
    prepareVideoForChildhoodPilotSubtitles(video);

    if (!trackSrc) {
      resetChildhoodPilotSubtitleOverlay(video);
      return resolvedLang;
    }

    await applyChildhoodPilotSubtitleTrack(video, {
      lang: resolvedLang,
      src: trackSrc,
    });
    return resolvedLang;
  }

  prepareVideoForChildhoodPilotSubtitles(video);

  if (!trackSrc) {
    resetChildhoodPilotSubtitleOverlay(video);
    return resolvedLang;
  }

  await applyChildhoodPilotSubtitleTrack(video, {
    lang: resolvedLang,
    src: trackSrc,
  });

  return resolvedLang;
}

async function ensureChildhoodPilotSubtitleControlsForPage(pageId) {
  return syncChildhoodPilotSubtitlesForPage(pageId);
}

function hasSelectedReplacementNarration(pageId, entry) {
  if (!entry?.replaceSourceAudio) return false;
  const selection = readVideoNarrationSelection(pageId);
  const language = normalizeVideoNarrationLanguageTag(
    selection === "auto" ? getCurrentUiLanguage() : selection,
  );
  return Boolean(entry.audioVariants[language]);
}

async function refreshChildhoodPilotNarrationAndSubtitles(pageId) {
  if (isVideoPageCurrentlyOnline(pageId)) {
    const entry = await getChildhoodPilotCatalogEntry(pageId);
    if (
      hasSelectedReplacementNarration(pageId, entry) &&
      (!shouldUseIOSChildhoodPilotHls(pageId, entry) ||
        resolveVideoPageOnlineSource(pageId, ""))
    ) {
      await applyVideoPageMode(pageId, "online");
      return;
    }
  }
  await syncChildhoodPilotSubtitlesForPage(pageId);
}

async function refreshChildhoodPilotSubtitlesForLanguageChange() {
  for (const pageId of CHILDHOOD_EYE_SCREENING_SUBTITLE_PAGE_IDS) {
    // A previous manual voice choice must not pin a newly selected app language.
    if (readVideoNarrationSelection(pageId) !== "off") {
      writeVideoNarrationSelection(pageId, "auto");
    }
    const page = getVideoPageElement(pageId);
    if (!page) continue;
    await refreshChildhoodPilotNarrationAndSubtitles(pageId);
  }
}

function resetChildhoodPilotSubtitleCatalogForTests() {
  childhoodEyeScreeningSubtitleCatalogPromise = null;
}

function readGenericVideoMode(storageKey) {
  try {
    const m = localStorage.getItem(storageKey);
    return GENERIC_VIDEO_MODES.includes(m) ? m : "low";
  } catch {
    return "low";
  }
}

function writeGenericVideoMode(storageKey, mode) {
  try {
    if (!GENERIC_VIDEO_MODES.includes(mode)) mode = "low";
    localStorage.setItem(storageKey, mode);
  } catch {
    /* ignore */
  }
}

function toYouTubeEmbed(url) {
  // Accept youtu.be/<id>, youtube.com/watch?v=<id>, or already-embed URLs.
  // Return an embed URL without extra query params.
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");

    // Already embed
    if (host === "youtube.com" && u.pathname.startsWith("/embed/")) {
      return `https://www.youtube.com${u.pathname}`;
    }

    // youtu.be/<id>
    if (host === "youtu.be") {
      const id = u.pathname.replace(/^\//, "");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }

    // youtube.com/watch?v=<id>
    const id = u.searchParams.get("v");
    if (id) return `https://www.youtube.com/embed/${id}`;
  } catch {
    /* ignore */
  }

  // fallback: return as-is
  return url;
}

async function applyVideoPageMode(pageId, mode, { preserveTime = true } = {}) {
  const cfg = VIDEO_PAGE_SOURCES[pageId];
  if (!cfg) return;
  if (!GENERIC_VIDEO_MODES.includes(mode)) mode = "low";
  if (mode === "online" && !isNavigatorOnline()) mode = "low";

  const page = document.getElementById(pageId);
  if (!page) return;
  const requestToken = String(
    (Number(page.dataset.videoModeRequestToken || 0) || 0) + 1,
  );
  page.dataset.videoModeRequestToken = requestToken;
  const availability = await updateOfflineVideoControls(page, cfg.sources);
  if (availability?.offline && (mode === "online" || !availability[mode]))
    mode = availability.low ? "low" : availability.high ? "high" : "low";
  const childhoodPilotEntry =
    mode === "online" ? await getChildhoodPilotCatalogEntry(pageId) : null;
  const canUseIosHls = shouldUseIOSChildhoodPilotHls(
    pageId,
    childhoodPilotEntry,
  );
  if (
    mode === "online" &&
    hasSelectedReplacementNarration(pageId, childhoodPilotEntry) &&
    (!canUseIosHls || resolveVideoPageOnlineSource(pageId, ""))
  ) {
    mode = cfg.sources.high ? "high" : "low";
  }
  if (mode === "online" && !cfg.sources?.online && !canUseIosHls) mode = "low";
  if (mode === "online" && !(await canReachOnlineVideo())) mode = "low";
  if (page.dataset.videoModeRequestToken !== requestToken) return;
  const iosHlsFallbackMode =
    childhoodPilotEntry?.iosHls?.offlineFallbackMode || "low";
  if (canUseIosHls && mode === "high") mode = iosHlsFallbackMode;
  if (canUseIosHls && mode === "online" && !isNavigatorOnline()) {
    mode = iosHlsFallbackMode;
  }
  page.dataset.currentVideoMode = mode;

  const toggle = page.querySelector(".tri-toggle");
  if (toggle) setTriToggleUI(toggle, mode);

  const container = page.querySelector(cfg.containerSelector);
  if (!container) return;

  const video = container.querySelector(cfg.videoSelector);
  const existingIframe = container.querySelector(`iframe.${cfg.iframeClass}`);
  syncChildhoodPilotInlinePlaybackPreference(video, pageId);

  let currentTime = 0;
  if (preserveTime && video) {
    currentTime = video.currentTime || 0;
  }

  if (mode === "online") {
    const languageSpecificOnlineSource = resolveVideoPageOnlineSource(
      pageId,
      "",
    );
    const iosHlsManifest = childhoodPilotEntry?.iosHls?.masterManifest || "";
    if (canUseIosHls && iosHlsManifest && !languageSpecificOnlineSource) {
      if (existingIframe) {
        existingIframe.remove();
      }

      if (!video) return;
      video.style.display = "block";
      resetChildhoodPilotIosHlsState(video);
      removeChildhoodPilotSubtitleTracks(video);

      const sourceEl = video.querySelector("source");
      if (sourceEl) {
        sourceEl.src = iosHlsManifest;
        sourceEl.type = CHILDHOOD_EYE_SCREENING_HLS_MIME_TYPE;
      } else {
        const source = document.createElement("source");
        source.src = iosHlsManifest;
        source.type = CHILDHOOD_EYE_SCREENING_HLS_MIME_TYPE;
        video.prepend(source);
      }

      const resolvedLang = await syncChildhoodPilotSubtitlesForPage(pageId, {
        preferredLang: getCurrentUiLanguage(),
      });
      if (page.dataset.videoModeRequestToken !== requestToken) return;

      armChildhoodPilotIosHlsFallback(
        video,
        pageId,
        iosHlsFallbackMode,
        requestToken,
      );

      try {
        video.load();
      } catch {}

      scheduleChildhoodPilotIosHlsSubtitleSelection(
        video,
        childhoodPilotEntry?.iosHls?.subtitleLanguages || [resolvedLang, "en"],
        resolvedLang,
      );

      const restore = () => {
        if (!preserveTime) return;
        const prog = readProgressForTarget(pageId);
        const savedTime = prog?.maxTime ?? 0;
        const targetTime = savedTime > 0 ? savedTime : currentTime;
        try {
          if (video.currentTime < 0.5 && targetTime > 0) {
            video.currentTime = Math.min(
              targetTime,
              Math.max(0, (video.duration || targetTime) - 1),
            );
          }
        } catch {}
      };

      if (video.readyState >= 1) restore();
      else video.addEventListener("loadedmetadata", restore, { once: true });
      return;
    }

    if (!cfg.sources?.online) {
      console.warn(`[videos] ${pageId}: no online source, falling back to low`);
      mode = "low";
      page.dataset.currentVideoMode = mode;
      if (toggle) setTriToggleUI(toggle, mode);
    }

    // Pause and hide local video
    if (video) {
      resetChildhoodPilotIosHlsState(video);
      try {
        video.pause();
      } catch {}
      video.style.display = "none";
    }

    const embedUrl = toYouTubeEmbed(
      languageSpecificOnlineSource || cfg.sources.online,
    );

    if (!existingIframe) {
      const iframe = document.createElement("iframe");
      iframe.className = cfg.iframeClass;
      iframe.width = "100%";
      iframe.height = "100%";
      iframe.style.width = "100%";
      iframe.style.minHeight = "45vh";
      iframe.style.border = "none";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.title = cfg.onlineTitle || `${pageId} (online)`;
      iframe.src = embedUrl;
      container.appendChild(iframe);
    } else {
      existingIframe.src = embedUrl;
      existingIframe.style.display = "block";
    }

    void syncChildhoodPilotSubtitlesForPage(pageId);
    return;
  }

  // low / high modes
  if (existingIframe) {
    existingIframe.remove();
  }

  if (!video) return;
  video.style.display = "block";
  resetChildhoodPilotIosHlsState(video);

  if (isChildhoodEyeScreeningSubtitlePilotPage(pageId)) {
    prepareVideoForChildhoodPilotSubtitles(video);
  }

  const sourceEl = video.querySelector("source");
  const src = cfg.sources[mode];
  if (sourceEl) {
    sourceEl.src = src;
    sourceEl.type = "video/mp4";
  } else {
    const s = document.createElement("source");
    s.src = src;
    s.type = "video/mp4";
    video.prepend(s);
  }

  if (isChildhoodEyeScreeningSubtitlePilotPage(pageId)) {
    void syncChildhoodPilotSubtitlesForPage(pageId);
  } else {
    removeChildhoodPilotSubtitleTracks(video);
  }

  try {
    video.load();
  } catch {}
  void syncLocalizedVideoSubtitles(video);

  const restore = () => {
    if (!preserveTime) return;

    // Prefer stored progress if available
    const prog = readProgressForTarget(pageId);
    const savedTime = prog?.maxTime ?? 0;

    // If we have a saved time, use that, otherwise use carried currentTime
    const targetTime = savedTime > 0 ? savedTime : currentTime;

    try {
      if (video.currentTime < 0.5 && targetTime > 0) {
        video.currentTime = Math.min(
          targetTime,
          Math.max(0, (video.duration || targetTime) - 1),
        );
      }
    } catch {}
  };

  if (video.readyState >= 1) restore();
  else video.addEventListener("loadedmetadata", restore, { once: true });
}

function wireVideoPageTriToggle(pageId) {
  const cfg = VIDEO_PAGE_SOURCES[pageId];
  if (!cfg) return;

  const page = document.getElementById(pageId);
  if (!page) return;

  const toggle = page.querySelector(".tri-toggle");
  if (!toggle) {
    void applyVideoPageMode(pageId, "low", { preserveTime: false });
    return;
  }
  if (toggle.dataset.wired === "1") return;
  toggle.dataset.wired = "1";
  // ---- tri-toggle button count(2 or 3) + initial mode clamp ----
  const preferIosHls = shouldPreferOnlineIOSChildhoodPilotMode(pageId);
  const highBtn = toggle.querySelector('.tri-toggle__btn[data-mode="high"]');
  const onlineBtn = toggle.querySelector(
    '.tri-toggle__btn[data-mode="online"]',
  );
  const hasOnline = !!(cfg.sources && cfg.sources.online) || preferIosHls;

  if (highBtn) {
    highBtn.hidden = preferIosHls;
  }

  if (onlineBtn) {
    // online 소스 없으면 버튼 자체를 숨김
    onlineBtn.hidden = !hasOnline;
  }

  // visible 버튼 개수(2 or 3) 계산해서 CSS 변수로 전달
  const visibleCount = Array.from(
    toggle.querySelectorAll(".tri-toggle__btn"),
  ).filter((b) => !b.hidden).length;

  // CSS는 --tri-cols 로 폭 계산함 (base.css에서 var(--tri-cols) 사용) :contentReference[oaicite:3]{index=3}
  toggle.style.setProperty("--tri-cols", String(Math.max(1, visibleCount)));

  // ---- initial mode ----
  let initialMode = preferIosHls
    ? isNavigatorOnline()
      ? "online"
      : "low"
    : readGenericVideoMode(cfg.key);

  // online 없는데 localStorage에 online 저장돼있으면 high로 강제
  if (initialMode === "online" && !hasOnline) {
    initialMode = "high";
    writeGenericVideoMode(cfg.key, initialMode);
  }

  if (preferIosHls) {
    writeGenericVideoMode(cfg.key, initialMode);
  }

  setTriToggleUI(toggle, initialMode);
  applyVideoPageMode(pageId, initialMode, { preserveTime: false });

  // ---- bind interactions (click / keyboard) ----
  const onPickMode = (mode) => {
    if (!mode) return;
    if (preferIosHls && mode === "high") mode = "low";

    // online 버튼이 숨김이면 무시
    const btn = toggle.querySelector(`.tri-toggle__btn[data-mode="${mode}"]`);
    if (btn && (btn.hidden || btn.disabled)) return;

    writeGenericVideoMode(cfg.key, mode);
    setTriToggleUI(toggle, mode);
    // 클릭으로 바꿀 때는 재생 위치 유지하는 편이 UX가 좋음
    applyVideoPageMode(pageId, mode, { preserveTime: true });
  };

  toggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".tri-toggle__btn");
    if (!btn || !toggle.contains(btn)) return;

    e.preventDefault();
    e.stopPropagation();

    onPickMode(btn.dataset.mode);
  });

  // 접근성: Enter/Space로도 토글 변경
  toggle.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;

    const btn = e.target.closest(".tri-toggle__btn");
    if (!btn || !toggle.contains(btn)) return;

    e.preventDefault();
    e.stopPropagation();

    onPickMode(btn.dataset.mode);
  });
}

async function applyPupilMode(mode, { preserveTime = true } = {}) {
  if (!PUPIL_MODES.includes(mode)) mode = "low";
  if (mode === "online" && !isNavigatorOnline()) mode = "low";

  const page = document.getElementById("pupilFullExamPage");
  if (!page) return;
  const requestToken = String(
    (Number(page.dataset.videoModeRequestToken || 0) || 0) + 1,
  );
  page.dataset.videoModeRequestToken = requestToken;
  const availability = await updateOfflineVideoControls(
    page,
    PUPIL_VIDEO_SOURCES,
  );
  if (availability?.offline && (mode === "online" || !availability[mode]))
    mode = availability.low ? "low" : availability.high ? "high" : "low";
  if (mode === "online" && !(await canReachOnlineVideo())) mode = "low";
  if (page.dataset.videoModeRequestToken !== requestToken) return;

  const toggle = page.querySelector(".tri-toggle");
  if (toggle) setTriToggleUI(toggle, mode);

  const container = page.querySelector("#pupilFullExamContainer");
  if (!container) return;

  const video = container.querySelector("#pupilFullExamVideo");
  const existingIframe = container.querySelector("iframe.pupil-full-yt");

  // Save current time if we’re on a local video and switching away
  let currentTime = 0;
  if (preserveTime && video && !video.paused) {
    currentTime = video.currentTime || 0;
  } else if (preserveTime && video) {
    currentTime = video.currentTime || 0;
  }
  if (mode === "online") {
    if (!PUPIL_VIDEO_SOURCES.online) {
      console.warn(
        "[videos] pupilFullExamPage: no online source, falling back to low",
      );
      mode = "low";
    }

    // Pause and hide local video
    if (video) {
      try {
        video.pause();
      } catch {}
      video.style.display = "none";
    }

    // Create iframe if not present
    if (!existingIframe) {
      const iframe = document.createElement("iframe");
      iframe.className = "pupil-full-yt";
      iframe.width = "100%";
      iframe.height = "100%";
      iframe.style.width = "100%";
      iframe.style.minHeight = "45vh";
      iframe.style.border = "none";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.title = "Pupil Full Examination (online)";
      window.I18N?.applyTranslations?.(iframe);
      iframe.src = PUPIL_VIDEO_SOURCES.online;
      container.appendChild(iframe);
    } else {
      existingIframe.src = PUPIL_VIDEO_SOURCES.online;
      existingIframe.style.display = "block";
    }

    return;
  }

  // low / high modes:
  // Remove/hide iframe if we’re leaving online
  if (existingIframe) {
    existingIframe.remove();
  }

  if (!video) return;

  // Show video element
  video.style.display = "block";

  // Swap mp4 source
  const sourceEl = video.querySelector("source");
  if (sourceEl) {
    sourceEl.src = PUPIL_VIDEO_SOURCES[mode];
  } else {
    // fallback: if source missing, create one
    const s = document.createElement("source");
    s.src = PUPIL_VIDEO_SOURCES[mode];
    s.type = "video/mp4";
    video.prepend(s);
  }

  // Reload and restore time
  try {
    video.load();
  } catch {}

  const restore = () => {
    if (!preserveTime) return;

    // Prefer stored maxTime if it exists, else use carried currentTime
    const prog = readProgressForTarget("pupilFullExamPage");
    const targetTime = (prog?.maxTime ?? currentTime) || 0;

    try {
      if (video.currentTime < 0.5 && targetTime > 0) {
        video.currentTime = Math.min(
          targetTime,
          Math.max(0, (video.duration || targetTime) - 1),
        );
      }
    } catch {}
  };

  if (video.readyState >= 1) {
    restore();
  } else {
    video.addEventListener("loadedmetadata", restore, { once: true });
  }
}

window.addEventListener("arclight:connectivity", () => {
  for (const [id, cfg] of Object.entries(VIDEO_PAGE_SOURCES)) {
    const page = document.getElementById(id);
    if (!page || page.style.display === "none") continue;
    if (
      isOffline() &&
      ["high", "online"].includes(page.dataset.currentVideoMode)
    )
      void applyVideoPageMode(id, page.dataset.currentVideoMode);
    else void updateOfflineVideoControls(page, cfg.sources);
  }
  const pupil = document.getElementById("pupilFullExamPage");
  if (pupil && pupil.style.display !== "none")
    void updateOfflineVideoControls(pupil, PUPIL_VIDEO_SOURCES);
});

function wireTriToggle() {
  const page = document.getElementById("pupilFullExamPage");
  if (!page) return;

  const toggle = page.querySelector(".tri-toggle");
  if (!toggle || toggle.dataset.wired === "1") return;
  toggle.dataset.wired = "1";

  // init UI to stored mode
  const initialMode = readPupilMode();
  setTriToggleUI(toggle, initialMode);

  toggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".tri-toggle__btn");
    if (!btn) return;

    const mode = btn.dataset.mode;
    writePupilMode(mode);
    setTriToggleUI(toggle, mode);

    // NEW: swap the video/iframe
    applyPupilMode(mode);

    // broadcast in case other code wants to swap sources etc.
    document.dispatchEvent(
      new CustomEvent("pupil:mode-changed", {
        detail: { mode },
      }),
    );
  });
}

function resumePupilFullExamIfNeeded() {
  const video = document.getElementById("pupilFullExamVideo");
  if (!video || video.dataset.autoResumed === "1") return;

  const prog = readProgressForTarget("pupilFullExamPage");
  const startAt = prog?.maxTime ?? 0;

  if (startAt <= 0) {
    video.dataset.autoResumed = "1";
    return;
  }

  const seekToSavedTime = () => {
    const duration = video.duration || 0;
    if (!duration) return;

    // Don’t jump right to the very end
    const safeTime = Math.min(startAt, Math.max(0, duration - 1));

    // Only seek if we're basically at the start
    if (video.currentTime < 0.5) {
      try {
        video.currentTime = safeTime;
      } catch {}
    }

    video.dataset.autoResumed = "1";
  };

  if (video.readyState >= 1) {
    seekToSavedTime();
  } else {
    video.addEventListener("loadedmetadata", seekToSavedTime, { once: true });
  }
}

// ----- Internal helper to show a specific videos subpage -----
function show(id, origin = currentPageElement) {
  if (id === PUPILS_ADVANCED_SCROLL_PAGE_ID && !document.getElementById(id)) {
    syncRouteHash("videos", { subPageId: "pupilsPage", replace: true });
    show("pupilsPage");
    return;
  }
  if (
    EXTERNAL_GLAUCOMA_SCROLL_TARGETS.has(id) &&
    !document.getElementById(id)
  ) {
    void openExternalGlaucomaInteractive(id);
    return;
  }

  if (String(id || "").trim() === "videos") {
    if (
      currentPageElement &&
      !isVideosRootDataPageElement(currentPageElement)
    ) {
      currentPageElement.style.display = "block";
    }
    return;
  }

  const newPageElement = document.getElementById(id);
  if (!newPageElement) {
    console.warn(`[videos.js] Page element with ID "${id}" not found.`);
    return;
  }

  // [ADD] Always close the global video share panel when switching subpages
  const sharePanel = document.querySelector("[data-video-share-panel]");
  if (sharePanel) sharePanel.hidden = true;

  const nativeShareBtn = document.querySelector("[data-video-share-native]");
  if (nativeShareBtn) nativeShareBtn.hidden = true;

  // Lazy-load any iframes inside the page the first time it is shown
  newPageElement.querySelectorAll("iframe[data-src]").forEach((f) => {
    if (!f.src) {
      f.src = f.getAttribute("data-src");
    }
  });

  // Pause any videos that are NOT inside the target page
  document.querySelectorAll("video").forEach((v) => {
    if (!newPageElement.contains(v) && !v.paused) {
      try {
        v.pause();
      } catch {}
    }
  });

  // Hide the currently active page, if any
  if (
    [
      DIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID,
      BINOCULAR_INDIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID,
    ].includes(id) &&
    ["directOphthalmoscopy", "arclightPage", "holoOverviewPage"].includes(
      currentPageElement?.id,
    )
  ) {
    try {
      sessionStorage.setItem(
        "videos:contextualReturn:v1",
        JSON.stringify({
          from: currentPageElement.id,
          target: id,
        }),
      );
    } catch {
      // Structural navigation remains available when storage is unavailable.
    }
  }
  if (currentPageElement && currentPageElement !== newPageElement) {
    currentPageElement.style.display = "none";
    currentPageElement.removeAttribute("data-lesson-catalog-entry");
  }

  // The global router can reveal a launcher without updating currentPageElement.
  if (
    newPageElement.classList.contains("interactive-subapp-page") &&
    newPageElement.parentElement?.id === "videos"
  ) {
    for (const page of newPageElement.parentElement.children) {
      if (
        page !== newPageElement &&
        page.matches(".page") &&
        page.getClientRects().length
      ) {
        page.style.display = "none";
        page.classList.remove("active");
      }
    }
  }

  // Show the new page
  const index = document.getElementById("mobileVideosIndex");
  if (index) index.hidden = true;
  if (origin && newPageElement !== origin) {
    newPageElement.toggleAttribute(
      "data-lesson-catalog-entry",
      examinationCatalogs.has(origin.id) &&
        newPageElement.querySelector("video") !== null,
    );
  }
  newPageElement.style.display = "block";
  wireVideoFeedback(newPageElement);
  currentPageElement = newPageElement;
  syncCataractCaseQuiz(id);
  syncFullPupilLesson(id, () => showVideosPageById("interactiveLearningPage"));
  if (id === FULL_PUPIL_PAGE_ID) {
    try {
      // For Test already remembers its open folder across route changes.
      if (
        sessionStorage.getItem(INTERACTIVE_TEST_FOLDER_KEY) === "testPupilApp"
      ) {
        sessionStorage.removeItem(FULL_PUPIL_FOLDER_RETURN_KEY);
      } else {
        sessionStorage.setItem(FULL_PUPIL_FOLDER_RETURN_KEY, "1");
      }
    } catch {}
  }
  syncRouteHash("videos", { replace: true, subPageId: id });
  showExperimentalMiniAppNoticeForPage(id);
  document.dispatchEvent(new CustomEvent("page:shown", { detail: { id } }));

  if (id === "fundalReflexPage") {
    removeFundalReflexListFlowButtons();
    requestAnimationFrame(() => removeFundalReflexListFlowButtons());
    window.setTimeout(() => removeFundalReflexListFlowButtons(), 0);
  }

  if (id === VISUAL_ACUITY_EXAMINATION_SCROLL_PAGE_ID) {
    void initializeVisualAcuityExaminationScrollGuide();
  }

  if (id === PUPILS_PEC_SCROLL_PAGE_ID) {
    void initializePupilsPecScrollGuide();
  }

  if (id === PUPILS_ADVANCED_SCROLL_PAGE_ID) {
    void initializePupilsAdvancedScrollGuide();
  }

  if (id === CATARACT_SCROLL_PAGE_ID) {
    void initializeCataractScrollGuide();
  }

  if (id === FRONT_OF_EYE_EXAMINATION_SCROLL_PAGE_ID) {
    void initializeFrontOfEyeExaminationScrollGuide();
  }

  if (id === FUNDAL_REFLEX_EXAMINATION_SCROLL_PAGE_ID) {
    syncFundalReflexExaminationTopbar();
    void initializeFundalReflexExaminationScrollGuide();
    scheduleFundalReflexExaminationScrollProgressSync();
  }

  if (id === DIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID) {
    syncDirectOphthalmoscopyTopbar();
    void initializeDirectOphthalmoscopyScrollGuide();
    scheduleDirectOphthalmoscopyScrollProgressSync();
  }

  if (id === BINOCULAR_INDIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID) {
    syncBinocularIndirectOphthalmoscopyTopbar();
    void initializeBinocularIndirectOphthalmoscopyScrollGuide();
    scheduleBinocularIndirectOphthalmoscopyScrollProgressSync();
  }

  // ✅ ensure we start at the top when switching video subpages
  try {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  } catch {}

  ensureVideoPageMenuButtonForPage(id);

  // Auto-resume full pupil exam video from last watched time
  if (id === "pupilFullExamPage") {
    wireTriToggle();

    const mode = readPupilMode();
    applyPupilMode(mode, { preserveTime: false });

    // Only auto-resume for local video modes
    if (mode !== "online") {
      resumePupilFullExamIfNeeded();
    }
  }

  // Toggle-driven video pages (Visual Acuity / Ant Seg / Fundal Reflex / DO)
  if (Object.prototype.hasOwnProperty.call(VIDEO_PAGE_SOURCES, id)) {
    wireVideoPageTriToggle(id);

    const cfg = VIDEO_PAGE_SOURCES[id];
    const page = document.getElementById(id);
    const videoEl = page?.querySelector(cfg?.videoSelector || "");
    wireProgressForVideoElement(videoEl, id);
    wireTimedPlaybackHolds(videoEl, id, cfg?.playbackHolds);
  }

  if (!Object.prototype.hasOwnProperty.call(VIDEO_PAGE_SOURCES, id)) {
    void ensureChildhoodPilotSubtitleControlsForPage(id);
  }

  // Refresh lesson progress bars when switching sections
  updateLessonProgressBars(id);
  updateAllLessonDurations();

  // [ADD] Re-bind video/share UI now that the target subpage is in the DOM
  initializeVideoPlayers();
  scheduleVideoPageShareButtonAlignment(id);
}

// ----- Public initializer: called by router when 'videos' is loaded -----
// videos.js
export async function initializeVideos() {
  document.getElementById("diabeticRetinopathyPage")?.removeAttribute("inert");
  const advancedLesson = document.getElementById(
    PUPILS_ADVANCED_SCROLL_PAGE_ID,
  );
  if (advancedLesson) {
    const [lesson, engine] = await Promise.all([
      import("./pupilsAdvancedScroll.js"),
      import("./childhoodFundalPreparation.js"),
    ]);
    if (!advancedLesson.isConnected) return;
    engine.registerExaminationScrollRoute(
      "pupilsAdvancedScroll",
      lesson.PUPILS_ADVANCED_SCROLL_CONFIG,
      lesson.PUPILS_ADVANCED_SCROLL_TIMING,
    );
  }
  const holoLessons = document.querySelector(
    "#holoOverviewPage .pupil-level--intermediate",
  );
  const arclightHoloLevel = document.querySelector(
    "#arclightPage .pupil-level--intermediate",
  );
  if (
    holoLessons &&
    arclightHoloLevel &&
    !arclightHoloLevel.querySelector(".pupil-card")
  ) {
    holoLessons.querySelectorAll(".pupil-card").forEach((card) => {
      const copy = card.cloneNode(true);
      copy.querySelectorAll("[id]").forEach((element) => {
        const originalId = element.id;
        element.id = `arclight-${originalId}`;
        copy
          .querySelectorAll(`[aria-labelledby="${originalId}"]`)
          .forEach((labelled) => {
            labelled.setAttribute("aria-labelledby", element.id);
          });
      });
      arclightHoloLevel.appendChild(copy);
    });
  }

  const extendedFolder = document.querySelector(
    '#extendedExaminationPage .lesson-row--folder[data-folder="squint"]',
  );
  const extendedLessons = document.getElementById("extendedSquintLessons");
  if (extendedFolder && extendedLessons) {
    if (!extendedLessons.querySelector(".lesson-row")) {
      document
        .querySelectorAll("#squintPalsyPage .lesson-row[data-target]")
        .forEach((row) => {
          const copy = row.cloneNode(true);
          const sourceLevel = row.closest(".pupil-level");
          copy.dataset.sourceLevel = sourceLevel?.classList.contains(
            "pupil-level--advanced",
          )
            ? "advanced"
            : sourceLevel?.classList.contains("pupil-level--intermediate")
              ? "intermediate"
              : "primary";
          extendedLessons.appendChild(copy);
        });
    }
    if (extendedFolder.dataset.wired !== "1") {
      extendedFolder.dataset.wired = "1";
      const openFolder = (event) => {
        event.preventDefault();
        extendedFolder.style.display = "none";
        extendedFolder.setAttribute("aria-expanded", "true");
        extendedFolder.insertAdjacentElement("afterend", extendedLessons);
        extendedLessons.style.display = "block";
      };
      const closeFolder = (event) => {
        event.preventDefault();
        event.stopPropagation();
        extendedLessons.style.display = "none";
        extendedFolder.style.display = "";
        extendedFolder.setAttribute("aria-expanded", "false");
        extendedFolder.focus();
      };
      extendedFolder.addEventListener("click", openFolder);
      extendedFolder.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") openFolder(event);
      });
      extendedLessons
        .querySelector(".extended-folder-close")
        ?.addEventListener("click", closeFolder);
    }
  }
  // Root of the Videos route
  const root =
    document.getElementById("videos") ||
    document.querySelector('[data-page="videos"]') ||
    document.body;

  // Always hide first; we’ll reveal only when the target section exists.
  if (root) root.style.visibility = "visible";

  // [ADD] videos route 들어올 때, videos 안의 모든 subpage를 일단 숨김 (기본으로 떠있는 visualAcuityPage 방지)
  const videosRoot =
    document.getElementById("videos") ||
    document.querySelector('[data-page="videos"]');

  if (videosRoot) {
    videosRoot.querySelectorAll(".page").forEach((p) => {
      p.style.display = "none";
    });
  }

  // [ADD] 첫 show()에서 기존 페이지를 확실히 새로 잡도록 초기화
  currentPageElement = null;

  // Wire video progress tracking (safe to call even if DOM not ready yet)
  wirePupilFullExamProgress();
  setupInteractiveLearningFolders();
  initializeCataractCaseQuiz({ showPage: show });
  initializeInteractiveLearningTopicQuizzes({ showPage: show });
  initializeEyeExaminationConnectGame();

  // Resolve the target (global → sessionStorage)
  let pending = window.__videosPendingTarget || "";
  if (!pending) {
    try {
      pending = sessionStorage.getItem("gotoSubPage") || "";
    } catch (_e) {}
  }
  if (!pending) {
    const deepLink = getRouteFromHash();
    if (deepLink?.routeName === "videos" && deepLink.subPageId) {
      pending = deepLink.subPageId;
    }
  }

  // Utility: wait until an element with this id exists (then resolve).
  if (
    pending === PUPILS_ADVANCED_SCROLL_PAGE_ID &&
    !document.getElementById(pending)
  ) {
    pending = "pupilsPage";
    syncRouteHash("videos", { subPageId: pending, replace: true });
  }
  const waitForId = (id, { timeout = 4000 } = {}) =>
    new Promise((resolve, reject) => {
      const start = performance.now();
      (function tick() {
        if (document.getElementById(id)) return resolve();
        if (performance.now() - start > timeout)
          return reject(new Error("timeout waiting for " + id));
        requestAnimationFrame(tick);
      })();
    });

  const reveal = () => {
    try {
      sessionStorage.removeItem("gotoSubPage");
    } catch (_e) {}
    window.__videosPendingTarget = "";
    window.__videosSuppressFlash = false;

    // Update bars when the route becomes visible
    updateLessonProgressBars();
    updateAllLessonDurations();

    if (root) {
      requestAnimationFrame(() => {
        root.style.visibility = "visible";
      });
    }
  };
  if (pending) {
    // Show nothing until the requested section exists.
    waitForId(pending)
      .then(() => {
        show(pending);
        reveal();
      })
      .catch(() => {
        // If the target never appears, stay blank (as requested) but still unfreeze UI.
        reveal();
      });
  } else {
    const index = document.getElementById("mobileVideosIndex");
    if (index) index.hidden = false;
    reveal();
  }
}

if (!window[__videosGlobalBoundKey]) {
  window[__videosGlobalBoundKey] = true;

  // Delegate: elements with data-page can jump within videos
  const pc = document.getElementById("page-content") || document;
  pc.addEventListener(
    "click",
    (e) => {
      const hit = e.target && e.target.closest("[data-page]");
      if (!hit) return;
      const lessonRow = e.target.closest(".lesson-row[data-target]");
      if (lessonRow && examinationCatalogs.has(lessonRow.closest(".page")?.id))
        return;
      const target = hit.getAttribute("data-page");
      if (!target || isVideosRootDataPageElement(hit)) return;
      primeExaminationNarration(
        target,
        window.I18N?.getLanguage?.() ||
          localStorage.getItem("prefLang") ||
          "en",
      );
      show(target);
    },
    { passive: true },
  );

  // --- delegated listener on the card (ID is case-sensitive) ---
  document.addEventListener("click", (e) => {
    if (e.target.closest("#caseBasedLearningCard")) {
      openAnteriorSegmentQuiz().catch((err) =>
        console.error("Failed to open Anterior Segment Quiz:", err),
      );
    }
  });

  // Make lesson rows act like carousel cards (deep-link to a video page)
  document.addEventListener("click", (e) => {
    // ✅ videos route가 DOM에 없으면 아무 것도 하지 않기
    if (!document.getElementById("videos")) return;

    const row = e.target.closest(".lesson-row[data-target]");
    if (!row) return;

    const target = row.getAttribute("data-target");
    if (!target) return;

    const origin = row.closest(".page");
    if (examinationCatalogs.has(origin?.id)) {
      if (origin.id !== "extendedExaminationPage") {
        if (row.dataset.route) {
          // This row owns the route change, including its target subpage.
          e.stopPropagation();
        } else if (window.__videosPendingTarget === origin.id) {
          // A fast second click can precede the asynchronous route initializer.
          window.__videosPendingTarget = target;
        }
      }
      if (origin.id !== "diabeticRetinopathyPage") {
        try {
          sessionStorage.setItem(
            "videos:contextualReturn:v1",
            JSON.stringify({ from: origin.id, target }),
          );
        } catch {}
      }
    }

    if (row.closest("#diabeticRetinopathyPage")) {
      // This handler supplies the lesson ID. The window-level data-route
      // handler would otherwise open the route again without its subpage.
      e.stopPropagation();
      rememberDiabeticConditionLesson(row);
    }

    primeExaminationNarration(
      target,
      window.I18N?.getLanguage?.() || localStorage.getItem("prefLang") || "en",
    );

    const rapdLaunchMode = row.getAttribute("data-rapd-launch-mode");
    if (target === "glaucomaACDInteractive") {
      try {
        sessionStorage.setItem(
          "acdExperience:launchMode",
          row.dataset.acdLaunchMode || "practice",
        );
      } catch {}
    }
    if (rapdLaunchMode) {
      try {
        sessionStorage.setItem("rapdExperience:launchMode", rapdLaunchMode);
      } catch {}
    }

    if (!row.closest("#diabeticRetinopathyPage")) {
      rememberInteractiveLearningReturnTarget(row);
    }

    const routeName = row.getAttribute("data-route");
    if (routeName && routeName !== "videos") {
      e.preventDefault();
      void loadPage(routeName, { subPageId: target });
      return;
    }

    show(target, row.closest(".page"));
  });

  // Keyboard activation (Enter/Space)
  document.addEventListener("keydown", (e) => {
    const row = e.target.closest(".lesson-row[data-target]");
    if (!row) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      row.click();
    }
  });

  // Ensure video players are initialized after load
  document.addEventListener("DOMContentLoaded", () => {
    try {
      initializeVideoPlayers();
    } catch (_e) {}
  });

  // Initialize on first load (in case the page starts here)
  document.addEventListener(
    "DOMContentLoaded",
    bindDirectOphthalmoscopyToolbar,
  );

  document.addEventListener(CHILDHOOD_WORKSHOP_PROGRESS_EVENT, () => {
    updateLessonProgressBars();
  });

  document.addEventListener(DIABETIC_WORKSHOP_PROGRESS_EVENT, () => {
    updateLessonProgressBars();
  });

  document.addEventListener(LESSON_PROGRESS_EVENT, () => {
    updateLessonProgressBars();
  });

  document.addEventListener(CHILDHOOD_WORKSHOP_ROUTE_COMPLETE_EVENT, (e) => {
    const target = e?.detail?.target;
    if (target === VISUAL_ACUITY_EXAMINATION_SCROLL_PAGE_ID) {
      setLessonProgress(target, 100, { mode: "replace" });
      return;
    }
    if (
      target === PUPILS_PEC_SCROLL_PAGE_ID ||
      target === PUPILS_ADVANCED_SCROLL_PAGE_ID ||
      target === CATARACT_SCROLL_PAGE_ID
    ) {
      setLessonProgress(target, 100);
      return;
    }
    if (target === FRONT_OF_EYE_EXAMINATION_SCROLL_PAGE_ID) {
      setLessonProgress(target, 100, { mode: "replace" });
      return;
    }
    if (target === FUNDAL_REFLEX_EXAMINATION_SCROLL_PAGE_ID) {
      writeWorkshopProgressForTarget(target, 100, { mode: "replace" });
      return;
    }

    if (target === DIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID) {
      writeDiabeticWorkshopProgressForTarget(target, 100, { mode: "replace" });
      return;
    }

    if (target === BINOCULAR_INDIRECT_OPHTHALMOSCOPY_SCROLL_PAGE_ID) {
      writeDiabeticWorkshopProgressForTarget(target, 100, { mode: "replace" });
    }
  });

  window.addEventListener("i18n:languageChanged", () => {
    void refreshChildhoodPilotSubtitlesForLanguageChange();
    refreshLanguageSpecificOnlineVideoSources();
  });

  window.addEventListener(
    "scroll",
    () => {
      syncVisualAcuityExaminationScrollProgress();
      syncFrontOfEyeExaminationScrollProgress();
      syncPupilsPecScrollProgress();
      syncPupilsAdvancedScrollProgress();
      syncCataractScrollProgress();
      syncFundalReflexExaminationScrollProgress();
      syncDirectOphthalmoscopyScrollProgress();
      syncBinocularIndirectOphthalmoscopyScrollProgress();
    },
    { passive: true },
  );

  window.addEventListener(
    "resize",
    () => {
      requestAnimationFrame(syncVisualAcuityExaminationScrollProgress);
      requestAnimationFrame(syncFrontOfEyeExaminationScrollProgress);
      requestAnimationFrame(syncPupilsPecScrollProgress);
      requestAnimationFrame(syncPupilsAdvancedScrollProgress);
      requestAnimationFrame(syncCataractScrollProgress);
      scheduleFundalReflexExaminationScrollProgressSync();
      scheduleDirectOphthalmoscopyScrollProgressSync();
      scheduleBinocularIndirectOphthalmoscopyScrollProgressSync();
      alignVisibleVideoPageShareButtons();
    },
    { passive: true },
  );

  window.addEventListener("arclight:video-fullscreen-exit", (e) => {
    const pageId = String(e?.detail?.pageId || "").trim();
    if (!pageId) return;

    const videosRoot = document.getElementById("videos");
    const page = document.getElementById(pageId);
    if (!videosRoot || !page || !videosRoot.contains(page)) return;

    window.requestAnimationFrame(() => {
      if (currentPageElement?.id === pageId && page.style.display !== "none") {
        return;
      }
      show(pageId);
    });
  });

  const pageContent = document.getElementById("page-content");
  pageContent?.addEventListener(
    "scroll",
    () => {
      syncVisualAcuityExaminationScrollProgress();
      syncFrontOfEyeExaminationScrollProgress();
      syncPupilsPecScrollProgress();
      syncPupilsAdvancedScrollProgress();
      syncCataractScrollProgress();
      syncFundalReflexExaminationScrollProgress();
      syncDirectOphthalmoscopyScrollProgress();
      syncBinocularIndirectOphthalmoscopyScrollProgress();
    },
    { passive: true },
  );

  // Re-run on page transitions; also pause the video when leaving this page
  window.addEventListener("page:loaded", (e) => {
    const pageId = e?.detail?.pageId;

    if (pageId === "directOphthalmoscopyVideoPage") {
      bindDirectOphthalmoscopyToolbar();
    } else {
      const vid = document.querySelector("#directOphthalmoscopy #customVideo");
      if (vid && !vid.paused) vid.pause();
    }
  });

  // Boot on hard refresh / first load
  document.addEventListener("DOMContentLoaded", () => {
    initializeToolbar();
    initializeVideoPlayers();
  });

  // Re-run on route changes and pause when leaving the page
  window.addEventListener("page:loaded", (e) => {
    const pageId = e?.detail?.pageId;
    if (pageId === "directOphthalmoscopyVideoPage") {
      initializeToolbar();
      initializeVideoPlayers();
    } else {
      const vid = document.querySelector("#directOphthalmoscopy #customVideo");
      if (vid && !vid.paused) vid.pause();
    }
  });
}

// Baseline-style direct card IDs inside Core Clinical Ophthalmic Examination
const byId = (id) => document.getElementById(id);
const bindings = {
  visualacuityCard: "visualAcuityPage",
  pupilsCard: "pupilsPage",
  anteriorSegmentCard: "anteriorSegmentVideoPage",
  ophthalmoscopyCard: "directOphthalmoscopy",
  interactiveLearningCard: "interactiveLearningPage",
};
Object.entries(bindings).forEach(([cardId, pageId]) => {
  const el = byId(cardId);
  if (el) el.onclick = () => show(pageId);
});

// Section buttons at top of the "intermediate" videos page
const showCoreBtn = document.getElementById(
  "showCoreClinicalOphthalmicExaminationBtn",
);
const showDiseasesBtn = document.getElementById("showDiseasesBtn");
const showArclightBtn = document.getElementById("showArclightBtn");

if (showCoreBtn)
  showCoreBtn.onclick = () => show("coreClinicalOphthalmicExamination");
if (showDiseasesBtn) showDiseasesBtn.onclick = () => show("diseasesPage");
if (showArclightBtn) showArclightBtn.onclick = () => show("arclightPage");

// ----- Called from eyes.js after loadPage('videos') -----
export function goToVideosSection(sectionId, opts = {}) {
  const { skipDefault = false } = opts;

  // If section exists, show it immediately
  if (sectionId && document.getElementById(sectionId)) {
    show(sectionId);
  } else if (!skipDefault && document.getElementById("learningModules")) {
    // Only show default if not skipping
    show("learningModules");
  }

  // Clear the pending hint once we navigated
  try {
    delete window.__videosPendingTarget;
  } catch {
    window.__videosPendingTarget = null;
  }
}

export function showVideosPageById(sectionId) {
  if (!sectionId) return;
  show(sectionId);
}

// Reuse the full-animation player in procedure routes without changing their hash.
export function initializeFullAnimationVideoPage(pageId) {
  const cfg = VIDEO_PAGE_SOURCES[pageId];
  const page = document.getElementById(pageId);
  if (!cfg || !page) return;
  ensureVideoPageMenuButtonForPage(pageId);
  wireVideoPageTriToggle(pageId);
  wireProgressForVideoElement(page.querySelector(cfg.videoSelector), pageId);
  initializeVideoPlayers();
  scheduleVideoPageShareButtonAlignment(pageId);
}

export {
  calculateVideoProgressPercent,
  ensureChildhoodPilotSubtitleControlsForPage,
  ensureVideoPageMenuButtonForPage,
  getVideoNarrationVariant,
  isChildhoodEyeScreeningSubtitlePilotPage,
  loadChildhoodEyeScreeningSubtitleCatalog,
  refreshChildhoodPilotSubtitlesForLanguageChange,
  resolveChildhoodPilotSubtitleLanguage,
  resolveVideoNarrationLanguage,
  sanitizeChildhoodEyeScreeningSubtitleCatalog,
  setVideoNarrationAudioTime,
  syncChildhoodPilotSubtitlesForPage,
  syncVideoNarrationForPage,
  wireTimedPlaybackHolds,
  resetChildhoodPilotSubtitleCatalogForTests,
};

// --- Direct Ophthalmoscopy toolbar wiring + nav-aware pausing ---
function bindDirectOphthalmoscopyToolbar() {
  const page = document.getElementById("directOphthalmoscopyVideoPage");
  if (!page || page.style.display === "none") return;

  const video = page.querySelector("#customVideo");
  const tsBtn = page.querySelector("#timestampBtn");
  const noteBtn = page.querySelector("#noteBtn");
  const folderBtn = page.querySelector("#folderBtn");

  const wire = (el, handler) => {
    if (!el || el.__wired) return;
    el.__wired = true;
    el.addEventListener("click", (e) => {
      e.preventDefault();
      if (video) video.pause(); // ensure button actions pause the video first
      handler();
    });
  };

  wire(tsBtn, () => {
    if (!video) return;
    const t = Math.floor(video.currentTime || 0);
    console.warn("Timestamp:", t);
    try {
      if (navigator.clipboard) navigator.clipboard.writeText(String(t));
    } catch {
      /* ignore */
    }
  });

  wire(noteBtn, () => {
    alert("Note-taking feature coming soon.");
  });

  wire(folderBtn, () => {
    alert("Learning folder feature coming soon.");
  });
}

// Util: wait for an element to appear
function _waitForEl(selector, timeout = 4000) {
  return new Promise((resolve, reject) => {
    const el = document.querySelector(selector);
    if (el) return resolve(el);
    const obs = new MutationObserver(() => {
      const node = document.querySelector(selector);
      if (node) {
        obs.disconnect();
        resolve(node);
      }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => {
      obs.disconnect();
      reject(new Error(`Timed out waiting for ${selector}`));
    }, timeout);
  });
}

// --- util: HEAD-probe a few path variants to find the quiz index ---
async function resolveQuizUrl() {
  const base = window.location.pathname.replace(/\/[^/]*$/, "/");
  const candidates = [
    "AnteriorSegmentQuiz/html/index.html",
    "./AnteriorSegmentQuiz/html/index.html",
    base + "AnteriorSegmentQuiz/html/index.html",
    "/AnteriorSegmentQuiz/html/index.html",
  ];
  for (const url of candidates) {
    try {
      const r = await fetch(url, { method: "HEAD" });
      if (r.ok) return url;
    } catch {
      /* ignore */
    }
  }
  return null;
}

// --- util: try several fragment keys; ignore failures ---
async function tryLoadQuizFragment() {
  if (typeof window.loadPage !== "function") return;
  const keys = ["quizzes", "quiz", "quizzes.html", "quizPage"];
  for (const key of keys) {
    try {
      await window.loadPage(key);
      // tiny breath for DOM injection
      await new Promise((r) => setTimeout(r, 0));
      if (document.getElementById("anteriorSegmentQuizPage")) return;
    } catch {
      // keep trying the next key
    }
  }
}

// --- util: find a reasonable container to append a .page section into ---
function findPagesHost() {
  return (
    document.querySelector("#pages") ||
    document.querySelector("#app") ||
    (document.querySelector(".page") &&
      document.querySelector(".page").parentElement) ||
    document.body
  );
}

// --- ensure we have the quiz page in the DOM; create it if missing ---
function ensureQuizPage() {
  let page = document.getElementById("anteriorSegmentQuizPage");
  if (!page) {
    page = document.createElement("section");
    page.id = "anteriorSegmentQuizPage";
    page.className = "page";
    page.style.height = "100vh";
    page.style.display = "none";
    page.innerHTML = `
      <iframe id="anteriorQuizFrame"
              title="Anterior Segment Quiz"
              data-i18n="quizzes.anteriorSegmentQuizTitle:title"
              style="width:100%;height:100%;border:none;"></iframe>
    `;
    const host = findPagesHost();
    host.appendChild(page);
  }
  const iframe =
    page.querySelector("#anteriorQuizFrame") || page.querySelector("iframe");
  return { page, iframe };
}

// --- main: open the quiz page reliably ---
async function openAnteriorSegmentQuiz() {
  await tryLoadQuizFragment();

  const { page, iframe } = ensureQuizPage();

  const quizUrl = await resolveQuizUrl();
  if (!quizUrl) {
    const box = document.createElement("div");
    box.style.padding = "16px";
    box.appendChild(document.createTextNode("Couldn't find "));
    const codePath = document.createElement("code");
    codePath.textContent = "AnteriorSegmentQuiz/html/index.html";
    box.appendChild(codePath);
    box.appendChild(document.createTextNode(" from here."));
    box.appendChild(document.createElement("br"));
    box.appendChild(document.createTextNode("Make sure the "));
    const codeFolder = document.createElement("code");
    codeFolder.textContent = "AnteriorSegmentQuiz/";
    box.appendChild(codeFolder);
    box.appendChild(
      document.createTextNode(" folder is deployed next to your app root."),
    );
    page.replaceChildren(box);
  } else {
    iframe.onload = () => console.warn("Quiz iframe loaded:", quizUrl);
    iframe.onerror = () => console.error("Quiz iframe failed:", quizUrl);
    iframe.src = quizUrl;
  }

  if (typeof window.showPage === "function") {
    window.showPage("anteriorSegmentQuizPage");
  } else {
    // fallback: manual show/hide
    document
      .querySelectorAll(".page")
      .forEach((p) => (p.style.display = "none"));
    page.style.display = "block";
  }
}

// Debug helpers (safe to keep, or remove later)
window.initializeVideos = initializeVideos;
window.__videosShow = (id) => {
  try {
    window.__videosPendingTarget = id;
  } catch {}
  // 내부 show는 스코프 안이라 직접 노출이 필요하면 아래도 같이 붙일 수 있음
};
