import { EYE_CARE_PROCEDURES } from "./eyeCareProcedureData.js";
import { procedureScrollLessons } from "./pecProcedureScroll.js";
import { getRouteFromHash, loadPage } from "./navigation.js";
import { openMenu } from "./menu.js";
import { renderProcedureVideo } from "./pecWorkshop.js";
import {
  EYE_PAD_SHIELD_SCROLL_PAGE,
  EYE_PAD_SHIELD_SCROLL_ROUTE,
} from "./eyePadShieldScroll.js";
import { primeExaminationNarration } from "./examinationScrollTiming.js";
import {
  APPLY_EYE_PAD_SHIELD_SCROLL_PAGE,
  APPLY_EYE_PAD_SHIELD_SCROLL_ROUTE,
} from "./applyEyePadShieldScroll.js";
import {
  setLessonProgress,
  updateLessonProgressRows,
  LESSON_PROGRESS_EVENT,
} from "./lessonProgress.js";

let procedureScrollInitialization = Promise.resolve();
const PAD_SHIELD_FULL_ANIMATION_PAGE = "makeEyePadShieldFullAnimationVideoPage";
let padShieldFullAnimationPage = null;

function pausePadShieldFullAnimation() {
  padShieldFullAnimationPage
    ?.querySelectorAll("video, audio")
    .forEach((media) => media.pause());
}

document.addEventListener("page:shown", (event) => {
  if (event.detail?.id !== PAD_SHIELD_FULL_ANIMATION_PAGE)
    pausePadShieldFullAnimation();
});
window.addEventListener("page:loaded", () => {
  if (
    !padShieldFullAnimationPage?.isConnected ||
    document.body.dataset.currentRoute !== "eyePadShield"
  )
    pausePadShieldFullAnimation();
});

async function initializePadShieldFullAnimation() {
  const { initializeFullAnimationVideoPage } = await import("./videos.js");
  if (document.body.dataset.currentRoute !== "eyePadShield") return;
  const page = document.getElementById(PAD_SHIELD_FULL_ANIMATION_PAGE);
  if (padShieldFullAnimationPage !== page) pausePadShieldFullAnimation();
  padShieldFullAnimationPage = page;
  initializeFullAnimationVideoPage(PAD_SHIELD_FULL_ANIMATION_PAGE);
}

const pendingProcedurePages = new WeakMap();
const procedureScrollPages = new Map([
  [
    EYE_PAD_SHIELD_SCROLL_PAGE,
    { route: "eyePadShield", engineKey: EYE_PAD_SHIELD_SCROLL_ROUTE },
  ],
  [
    APPLY_EYE_PAD_SHIELD_SCROLL_PAGE,
    { route: "eyePadShield", engineKey: APPLY_EYE_PAD_SHIELD_SCROLL_ROUTE },
  ],
  ...procedureScrollLessons.map((lesson) => [lesson.pageId, lesson]),
]);
function initializeProcedureScroll(pageId = EYE_PAD_SHIELD_SCROLL_PAGE) {
  const page = document.getElementById(pageId);
  if (!page) return Promise.resolve();
  if (pendingProcedurePages.has(page)) return pendingProcedurePages.get(page);
  // A WebKit hash refresh can replace the fragment while imports are pending.
  // Serialise initialisation and coalesce requests for the same live page.
  const task = procedureScrollInitialization
    .catch(() => {})
    .then(async () => {
      const { initializeChildhoodFundalReflexScrollPage } =
        await import("./childhoodFundalPreparation.js");
      if (
        document.body.dataset.currentRoute !==
          procedureScrollPages.get(pageId)?.route ||
        document.getElementById(pageId) !== page ||
        page.style.display === "none"
      )
        return;
      await initializeChildhoodFundalReflexScrollPage(
        procedureScrollPages.get(pageId).engineKey,
      );
    });
  procedureScrollInitialization = task;
  pendingProcedurePages.set(page, task);
  return task.finally(() => pendingProcedurePages.delete(page));
}

// The engine owns playback and cleanup; this route owns earned progress.
document.addEventListener("childhoodWorkshop:route-complete", (event) => {
  if (procedureScrollPages.has(event.detail?.target))
    setLessonProgress(event.detail.target, 100);
});
document.addEventListener(LESSON_PROGRESS_EVENT, () => {
  const route = document.body.dataset.currentRoute;
  if (EYE_CARE_PROCEDURES[route])
    updateLessonProgressRows(document.getElementById(route));
});
let scrollUpdateQueued = false;
function syncProcedureScrollProgress() {
  if (scrollUpdateQueued) return;
  scrollUpdateQueued = true;
  requestAnimationFrame(() => {
    scrollUpdateQueued = false;
    const page = Array.from(procedureScrollPages.keys())
      .map((id) => document.getElementById(id))
      .find((node) => node && node.style.display !== "none");
    if (
      document.body.dataset.currentRoute !==
        procedureScrollPages.get(page?.id)?.route ||
      !page ||
      page.style.display === "none"
    )
      return;
    const host = document.getElementById("page-content");
    const containerScrolls = host && host.scrollHeight > host.clientHeight + 1;
    const scrollTop = containerScrolls ? host.scrollTop : window.scrollY;
    const range = containerScrolls
      ? host.scrollHeight - host.clientHeight
      : document.documentElement.scrollHeight - window.innerHeight;
    if (range > 1)
      setLessonProgress(page.id, Math.min(95, (95 * scrollTop) / range));
  });
}
window.addEventListener("scroll", syncProcedureScrollProgress, {
  passive: true,
});
window.addEventListener("resize", syncProcedureScrollProgress, {
  passive: true,
});
document.addEventListener("scroll", syncProcedureScrollProgress, {
  passive: true,
  capture: true,
});

function showProcedurePage(id) {
  if (typeof window.showPage === "function") window.showPage(id);
  else {
    window.minimalShowPage(id);
    document.dispatchEvent(new CustomEvent("page:shown", { detail: { id } }));
  }
}

function translatedSpan(key, fallback, className) {
  const span = document.createElement("span");
  span.dataset.i18n = key;
  span.textContent = window.I18N?.t?.(key, fallback) || fallback;
  span.className = className;
  return span;
}

function lessonRow(key, type, activate) {
  const row = document.createElement("button");
  row.type = "button";
  row.className = `lesson-row lesson-row--${type}`;
  row.dataset.lesson = `pec-${key.replaceAll("_", "-")}`;
  const thumb = document.createElement("div");
  thumb.className = "thumb";
  thumb.setAttribute("aria-hidden", "true");
  const main = document.createElement("div");
  main.className = "lesson-main";
  const top = document.createElement("div");
  top.className = "lesson-top";
  top.append(
    translatedSpan(
      `pecWorkshop.${key}`,
      key.replaceAll("_", " "),
      "lesson-type",
    ),
  );
  main.append(top);
  row.append(
    thumb,
    main,
    translatedSpan(
      `pecWorkshop.${type === "folder" ? "see_all" : "watch"}`,
      type === "folder" ? "See all >" : "Watch >",
      "lesson-cta",
    ),
  );
  row.addEventListener("click", activate);
  return row;
}

// Reuse the procedure folder's in-place expansion and focus restoration.
function appendProcedureFolder(host, { key, label, rows, titleKey, remember }) {
  const storageKey = `eyeCareProcedure:${document.body.dataset.currentRoute}:${key}:open`;
  const rememberOpen = (open) => {
    if (!remember) return;
    try {
      if (open) sessionStorage.setItem(storageKey, "1");
      else sessionStorage.removeItem(storageKey);
    } catch {
      // Folder controls also work when browser storage is unavailable.
    }
  };
  const open = (focus = false) => {
    folder.hidden = true;
    folder.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    rememberOpen(true);
    if (focus) close.focus({ preventScroll: true });
  };
  const folder = lessonRow(key, "folder", () => open(true));
  folder.dataset.nestedFolder = key;
  folder.setAttribute("aria-expanded", "false");
  const panel = document.createElement("div");
  panel.id = `eyeCareFolder-${key}`;
  panel.className = "eye-care-procedure-folder-content";
  panel.dataset.nestedSection = key;
  panel.hidden = true;
  folder.setAttribute("aria-controls", panel.id);
  const title = (className) => {
    if (titleKey) return translatedSpan(titleKey, label, className);
    const span = document.createElement("span");
    span.className = className;
    span.textContent = label;
    return span;
  };
  folder.querySelector(".lesson-type").replaceWith(title("lesson-type"));
  const heading = document.createElement("h2");
  heading.append(title(""));
  const close = document.createElement("button");
  close.type = "button";
  close.className = "see-all-toggle";
  close.append(translatedSpan("pecWorkshop.close", "Close ^", ""));
  close.addEventListener("click", () => {
    panel.hidden = true;
    folder.hidden = false;
    folder.setAttribute("aria-expanded", "false");
    rememberOpen(false);
    folder.focus({ preventScroll: true });
  });
  heading.append(close);
  panel.append(heading, rows);
  host.append(folder, panel);
  if (remember) {
    try {
      if (sessionStorage.getItem(storageKey) === "1") open();
    } catch {
      // Storage is optional.
    }
  }
  return { open };
}

export async function initializeEyeCareProcedure(route) {
  const procedure = EYE_CARE_PROCEDURES[route];
  const root = document.getElementById("eyeCareProcedurePage");
  if (!procedure || !root || document.body.dataset.currentRoute !== route)
    return;
  root.id = route;
  const cap = root.querySelector(".eye-care-procedure-cap");
  cap.dataset.i18n = procedure.titleKey;
  cap.textContent = procedure.label;
  const lessons = root.querySelector(".eye-care-procedure-lessons");
  const videoTemplate = document.getElementById(
    "eyeCareProcedureVideoTemplate",
  );
  const videoRows = document.createElement("div");
  videoRows.className = "eye-care-procedure-video-rows";
  procedure.videos.forEach((key) => {
    const videoPage = videoTemplate.content.firstElementChild.cloneNode(true);
    videoPage.id = `eyeCareVideo-${key}`;
    const category = videoPage.querySelector(
      ".eye-care-procedure-video-category",
    );
    category.dataset.i18n = procedure.titleKey;
    category.textContent = procedure.label;
    root.parentElement.append(videoPage);
    const row = lessonRow(key, "video", async () => {
      await loadPage(route, { subPageId: videoPage.id });
      renderProcedureVideo(key, videoPage.id);
    });
    row.dataset.pecVideo = key;
    videoRows.append(row);
    const lesson = procedureScrollLessons.find(
      (item) => item.key === key && item.route === route,
    );
    if (lesson || (route === "eyePadShield" && key === "apply_eye_pad")) {
      const pageId = lesson?.pageId ?? APPLY_EYE_PAD_SHIELD_SCROLL_PAGE;
      const slug = lesson?.slug ?? "apply-eye-pad-shield";
      const label = lesson?.title ?? "Apply an Eye Pad and Eye Shield";
      const page = document
        .getElementById("eyePadShieldScrollTemplate")
        .content.firstElementChild.cloneNode(true);
      page.id = pageId;
      page.classList.add("eye-care-scroll-page");
      if (lesson) page.classList.add("pec-video-scroll");
      const heading = page.querySelector(".eyes-topbar__title");
      heading.removeAttribute("data-i18n");
      heading.textContent = label;
      if (lesson) heading.dataset.i18n = "pecWorkshop." + key;
      page
        .querySelector(".childhood-fundal-prep-list")
        .setAttribute("aria-label", label + " guide");
      root.parentElement.append(page);
      const applyRow = lessonRow(key, "scroll", async () => {
        primeExaminationNarration(
          pageId,
          window.I18N?.getLanguage?.() ||
            localStorage.getItem("prefLang") ||
            "en",
        );
        await loadPage(route, { subPageId: pageId });
        await initializeProcedureScroll(pageId);
      });
      applyRow.classList.add("lesson-row--scrollytelling");
      applyRow.dataset.lesson = slug + "-scroll";
      applyRow.dataset.target = pageId;
      applyRow.dataset.page = pageId;
      const title = applyRow.querySelector(".lesson-type");
      title.removeAttribute("data-i18n");
      title.textContent = label;
      if (lesson) title.dataset.i18n = "pecWorkshop." + key;
      title.id = slug + "-lesson-title";
      const cta = applyRow.querySelector(".lesson-cta");
      cta.removeAttribute("data-i18n");
      cta.replaceChildren(
        translatedSpan("auto.diabeticretinopathyworkshop.scroll", "scroll", ""),
        document.createTextNode(" >"),
      );
      const progress = document.createElement("div");
      progress.className = "lesson-progress";
      progress.setAttribute("role", "progressbar");
      progress.setAttribute("aria-labelledby", title.id);
      progress.setAttribute("aria-valuemin", "0");
      progress.setAttribute("aria-valuemax", "100");
      progress.setAttribute("aria-valuenow", "0");
      const fill = document.createElement("div");
      fill.className = "lesson-progress__fill";
      progress.append(fill);
      applyRow.querySelector(".lesson-main").append(progress);
      videoRows.append(applyRow);
    }
    if (route === "eyePadShield" && key === "make_eye_pad") {
      const scrollTemplate = document.getElementById(
        "eyePadShieldScrollTemplate",
      );
      root.parentElement.append(
        scrollTemplate.content.firstElementChild.cloneNode(true),
      );
      const scrollRow = lessonRow(key, "scroll", async () => {
        primeExaminationNarration(
          EYE_PAD_SHIELD_SCROLL_PAGE,
          window.I18N?.getLanguage?.() ||
            localStorage.getItem("prefLang") ||
            "en",
        );
        await loadPage(route, { subPageId: EYE_PAD_SHIELD_SCROLL_PAGE });
        await initializeProcedureScroll();
      });
      scrollRow.dataset.lesson = "make-eye-pad-shield-scroll";
      scrollRow.dataset.target = EYE_PAD_SHIELD_SCROLL_PAGE;
      const title = scrollRow.querySelector(".lesson-type");
      title.id = "eyePadShield-scroll-lesson-title";
      const cta = scrollRow.querySelector(".lesson-cta");
      cta.removeAttribute("data-i18n");
      cta.replaceChildren(
        translatedSpan("auto.diabeticretinopathyworkshop.scroll", "scroll", ""),
        document.createTextNode(" >"),
      );
      const progress = document.createElement("div");
      progress.className = "lesson-progress";
      progress.setAttribute("role", "progressbar");
      progress.setAttribute("aria-labelledby", title.id);
      progress.setAttribute("aria-valuemin", "0");
      progress.setAttribute("aria-valuemax", "100");
      progress.setAttribute("aria-valuenow", "0");
      const fill = document.createElement("div");
      fill.className = "lesson-progress__fill";
      progress.append(fill);
      scrollRow.querySelector(".lesson-main").append(progress);
      videoRows.append(scrollRow);
      const fullAnimationRow = lessonRow(
        "full_animation",
        "video",
        async () => {
          await loadPage(route, { subPageId: PAD_SHIELD_FULL_ANIMATION_PAGE });
          await initializePadShieldFullAnimation();
        },
      );
      fullAnimationRow.dataset.lesson = "make-eye-pad-shield-full-animation";
      fullAnimationRow.dataset.target = PAD_SHIELD_FULL_ANIMATION_PAGE;
      const animationTitle = fullAnimationRow.querySelector(".lesson-type");
      animationTitle.removeAttribute("data-i18n");
      animationTitle.textContent = "Full animation";
      animationTitle.id = "eyePadShield-full-animation-lesson-title";
      const animationProgress = progress.cloneNode(true);
      animationProgress.setAttribute("aria-labelledby", animationTitle.id);
      fullAnimationRow.querySelector(".lesson-main").append(animationProgress);
      videoRows.append(fullAnimationRow);
    }
  });

  const padShieldFolders = new Map();
  if (route === "eyePadShield") {
    const makeRows = document.createElement("div");
    const applyRows = document.createElement("div");
    makeRows.className = applyRows.className = "eye-care-procedure-video-rows";
    [...videoRows.children].forEach((row) => {
      const isApply =
        row.dataset.pecVideo === "apply_eye_pad" ||
        row.dataset.target === APPLY_EYE_PAD_SHIELD_SCROLL_PAGE;
      (isApply ? applyRows : makeRows).append(row);
    });
    for (const [key, label, rows] of [
      ["make", "Make", makeRows],
      ["apply", "Apply", applyRows],
    ]) {
      padShieldFolders.set(
        key,
        appendProcedureFolder(lessons, {
          key,
          label,
          rows,
          remember: true,
        }),
      );
    }
  } else if (procedure.folder) {
    appendProcedureFolder(lessons, {
      key: "lidHygiene",
      label: procedure.label,
      rows: videoRows,
      titleKey: `pecWorkshop.${procedure.folder}`,
      remember: true,
    });
  } else lessons.append(videoRows);

  root.parentElement.querySelectorAll(".menuBtn").forEach((button) => {
    button.addEventListener("click", openMenu);
    button.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      button.click();
    });
  });
  window.I18N?.applyTranslations?.(root.parentElement);
  updateLessonProgressRows(root);
  const requested = getRouteFromHash()?.subPageId;
  if (route === "eyePadShield" && requested) {
    const folderKey =
      requested === "eyeCareVideo-apply_eye_pad" ||
      requested === APPLY_EYE_PAD_SHIELD_SCROLL_PAGE
        ? "apply"
        : "make";
    padShieldFolders.get(folderKey)?.open();
  }
  const videoKey = procedure.videos.find(
    (key) => requested === `eyeCareVideo-${key}`,
  );
  if (procedureScrollPages.get(requested)?.route === route) {
    if (procedure.folder)
      lessons.querySelector("[data-nested-folder]:not([hidden])")?.click();
    showProcedurePage(requested);
    await initializeProcedureScroll(requested);
  } else if (
    route === "eyePadShield" &&
    requested === PAD_SHIELD_FULL_ANIMATION_PAGE
  ) {
    showProcedurePage(requested);
    await initializePadShieldFullAnimation();
  } else if (videoKey) {
    if (procedure.folder)
      lessons.querySelector("[data-nested-folder]:not([hidden])")?.click();
    showProcedurePage(requested);
    renderProcedureVideo(videoKey, requested);
  } else showProcedurePage(route);
}
