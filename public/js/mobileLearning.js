import { translateLiteral } from "./i18n.js";
import { openMenu } from "./menu.js";
import {
  getRouteFromHash,
  getStructuralBackTarget,
  goBack,
  loadPage,
  syncEmbeddedMiniAppHeading,
} from "./navigation.js";
import {
  examinationCatalogs,
  lessonPdfCatalogs,
} from "./examinationCatalogs.js";
import { EAR_LESSONS, EAR_TOPICS, earTitle } from "./earsContentData.js";
import { videoLanguageControls } from "./visualAcuityWorkspace.js";
import { createVideoDownloadControl } from "./videoDownload.js";
import { workspaceViewport } from "./workspaceViewport.js";

const guideId = "visualAcuityExaminationScrollPage";
const filmId = "visualAcuityFullAnimationVideoPage";
const lastGuideChapter = new WeakMap();
const scrollPages =
  ".childhood-scrolly-page, .glaucoma-scrolly-page:not(:has(iframe)), .paediatric-scrolly-page, .medical-students-scroll-page:not(.medical-test-quiz-page), .pec-eye-lesson-page, :has([data-diabetic-scroll-lesson], .childhood-fundal-prep-list, .vs-story, .diabetic-package-story)";
const scrollHeadings =
  ":is(section, article, [data-glaucoma-scroll-step]) > h2, :is(.glaucoma-scrolly-copy, .diabetic-screening-panel__text) > :is(h2, h3), .fundal-reflex-section-divider__title";
const pages = {
  unifiedDashboard: [],
  eyesCatalogPage: ["Eyes", "Dashboard", "dashboard"],
  earsCatalogPage: ["Ears", "Dashboard", "dashboard"],
  atomsCardPage: ["Atoms Card", "Dashboard", "dashboard"],
  pupilsPage: ["Pupils", "Eyes", "eyes"],
  casestudyPage: ["History Taking", "Eyes", "eyes"],
  visualAcuityPage: ["Visual Acuity", "Eyes", "eyes"],
  [guideId]: ["Examination Scroll", "Visual Acuity", "visualAcuityPage"],
  [filmId]: ["Full Animation", "Visual Acuity", "visualAcuityPage"],
  likedPage: ["My Learning", "Dashboard", "dashboard"],
  myProfilePage: ["My Profile", "Dashboard", "dashboard"],
  settingsPage: ["Settings", "My Profile", "myprofile"],
  editProfilePage: ["Edit Profile", "My Profile", "myprofile"],
  mobileVideosIndex: ["Videos", "Eyes", "eyes"],
  fullPupilAppPage: ["Full Pupil App", "Interactive Learning", null],
};

const catalogTitles = {
  backList: "Visual Acuity",
  backPupils: "Pupils",
  backFront: "Front of Eye",
  backOphthalmoscopy: "Ophthalmoscopy",
  backFundal: "Fundal Reflex",
  backTools: "Tools and Kits",
  backHolo: "Holo Overview",
  backInteractive: "Interactive Learning",
  backSquint: "Squint / Palsy",
  backExtended: "Extended",
  backHistory: "History Taking",
  backCataract: "Cataract",
  backGlaucoma: "Glaucoma",
  backDiabetic: "Diabetic Retinopathy",
  backChildhood: "Childhood Eye Screening",
};

function findCatalog(page) {
  const root = page.closest("#videos");
  if (!root) return null;
  for (const catalog of examinationCatalogs.keys()) {
    const row = root.querySelector(
      `#${catalog} .lesson-row[data-target="${CSS.escape(page.id)}"]`,
    );
    if (row) return catalog;
  }
  return null;
}

function screenName(page, route) {
  const heading = page.querySelector(
    ".pupils-subtitle, .video-header h3, .eye-care-procedure-cap, .ear-content-title",
  );
  const legacyTitle = page.querySelector(
    ".eyes-topbar__title, .profile-topbar__title",
  );
  const workshopTitle = page
    .querySelector(".pupil-level")
    ?.getAttribute("aria-label");
  return (
    page.dataset.pdfLabel ||
    (page.dataset.pdfTitle && page.dataset.pdfTitle + " PDF") ||
    heading?.textContent.trim() ||
    catalogTitles[examinationCatalogs.get(page.id)] ||
    (route.startsWith("ears") && earTitle(route)) ||
    (/workshop/i.test(route) && workshopTitle) ||
    (route === "videos" && page.querySelector("h1, h2")?.textContent.trim()) ||
    legacyTitle?.dataset.originalTitle ||
    legacyTitle?.textContent.trim() ||
    page.id.replace(/Page$/, "").replace(/([a-z])([A-Z])/g, "$1 $2")
  );
}

function mobilePage(page, route) {
  const pdf = page.matches(".core-examination-pdf-page");
  const listing =
    examinationCatalogs.has(page.id) ||
    page.matches(".eye-care-procedure-page") ||
    !!page.querySelector(":scope > .container > .pupils-levels");
  const player =
    !listing &&
    !pdf &&
    !!page.querySelector(".video-container > video, .ear-content-body video");
  const structural = getStructuralBackTarget(route, page.id);
  const scrolly =
    !listing &&
    !pdf &&
    !player &&
    (page.matches(scrollPages) || EAR_LESSONS[route]?.type === "scroll");
  const explicit = Object.hasOwn(pages, page.id) && pages[page.id];
  if (explicit) return { labels: explicit, pdf, listing, player, scrolly };
  if (
    !pdf &&
    !structural &&
    !scrolly &&
    !["videos", "quizzes", "casestudy"].includes(route)
  )
    return null;

  const catalog = lessonPdfCatalogs.get(route) || findCatalog(page);
  const parent =
    catalogTitles[examinationCatalogs.get(catalog || structural?.subPageId)];
  const fromVideoCatalog = catalog && route === "videos";
  const destination =
    fromVideoCatalog && !structural ? { subPageId: catalog } : null;
  const useEyes =
    !parent &&
    route === "videos" &&
    (examinationCatalogs.has(page.id) || listing);
  const label =
    parent ||
    (EAR_TOPICS[structural?.routeName] && earTitle(structural.routeName)) ||
    (useEyes || structural?.routeName === "eyes"
      ? "Eyes"
      : structural?.routeName === "ears"
        ? "Ears"
        : null);
  return {
    labels: [screenName(page, route), label, useEyes ? "eyes" : null],
    pdf,
    listing,
    player,
    scrolly,
    destination,
    dynamicTitle: true,
  };
}

const icons = {
  home: "M3 10 12 3l9 7v10h-6v-6H9v6H3z",
  learning: "M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v15",
  notes:
    "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M7 9h4m-4 5h3m3-4 6-7 3 3-6 7-4 1Z",
  menu: "M2 5h20M2 12h20M2 19h20",
  back: "m16 4-9 8 9 8",
  chapters: "M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1",
  settings: "M3 6h18M3 12h18M3 18h18M7 3v6m10 0v6m-9 0v6",
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="${icons[name]}" fill="none" stroke="currentColor" stroke-width="${name === "back" ? 3 : name === "menu" ? 2.4 : 1.7}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const tr = (value) => translateLiteral(value, value);

function button(text, action, glyph) {
  const node = document.createElement("button");
  node.type = "button";
  if (glyph) node.innerHTML = icon(glyph);
  if (text) {
    const caption = document.createElement("span");
    caption.textContent = tr(text);
    node.append(caption);
  }
  node.addEventListener("click", action);
  return node;
}

async function showVideo(id) {
  if (document.body.dataset.currentRoute === "videos") {
    const { showVideosPageById } = await import("./videos.js");
    if (document.body.dataset.currentRoute === "videos") showVideosPageById(id);
  } else void loadPage("videos", { subPageId: id });
}

function mountLessonTools(page, header, signal, acuity = true) {
  const isGuide = page.dataset.mobileLesson === "guide";
  const tabs = document.createElement("nav");
  tabs.className = "mobile-lesson-tabs";
  tabs.setAttribute(
    "aria-label",
    tr(acuity ? "Visual Acuity" : isGuide ? "Lesson options" : "Video options"),
  );
  const shade = document.createElement("div");
  shade.className = "mobile-lesson-shade";
  shade.hidden = true;
  const panel = document.createElement("section");
  panel.id = "mobile-lesson-panel";
  panel.dataset.mobileLessonPanel = "";
  panel.hidden = true;

  const mode = isGuide ? "chapters" : "settings";
  const makeTab = (name, target, glyph) => {
    const tab = button(
      name,
      () => {
        if (target !== mode) {
          if (isGuide) {
            const { current } = readChapters();
            if (current)
              lastGuideChapter.set(page, current.dataset.sectionTitle);
          }
          onSwitch(target === "chapters" ? guideId : filmId);
          return;
        }
        if (panel.hidden) open();
        else close(true);
      },
      glyph,
    );
    tab.id = "mobile-lesson-" + target;
    tab.setAttribute("aria-controls", panel.id);
    tab.setAttribute("aria-expanded", "false");
    return tab;
  };
  const chaptersTab = makeTab("In this lesson", "chapters", "chapters");
  const settingsTab = makeTab("Playback settings", "settings", "settings");
  const ownTab = isGuide ? chaptersTab : settingsTab;
  if (acuity || isGuide) tabs.append(chaptersTab);
  if (acuity || !isGuide) tabs.append(settingsTab);
  if (!acuity) tabs.classList.add("mobile-lesson-tabs--single");
  panel.setAttribute("aria-labelledby", ownTab.id);
  const done = button("Done", () => close(true));
  done.className = "mobile-lesson-done";
  panel.append(done);
  header.after(tabs);
  // Chapter events still bubble through the original live lesson.
  page.append(shade, panel);

  const contents = document.createElement("div");
  contents.className = "mobile-lesson-controls";
  panel.append(contents);
  let addedControls;
  let refreshPlayback;
  let stopVideoObserver;
  const replacements = [];
  const obscured = new Set();
  let guidanceRow;
  let returningChapter =
    isGuide && pendingPanel?.pageId === guideId
      ? lastGuideChapter.get(page)
      : null;
  let restoringChapter = false;

  function restoreContent() {
    for (const child of obscured) child.inert = false;
    obscured.clear();
  }

  function readChapters() {
    let chapters = [...page.querySelectorAll("[data-section-title]")];
    if (!chapters.length && !acuity) {
      chapters = [...page.querySelectorAll(scrollHeadings)].filter(
        (heading) =>
          heading.textContent.trim() &&
          heading.getClientRects().length &&
          !panel.contains(heading),
      );
    }
    const edge = tabs.getBoundingClientRect().bottom + 10;
    const current =
      chapters.findLast(
        (chapter) => chapter.getBoundingClientRect().top <= edge,
      ) || chapters[0];
    return { chapters, current };
  }

  function updateGuideAvailability() {
    const available = Boolean(
      acuity ||
      readChapters().chapters.length ||
      page.querySelector(
        "[data-fundal-scroll-narration-language] option, .childhood-fundal-title-toggle",
      ),
    );
    tabs.hidden = !available;
    page.toggleAttribute("data-mobile-guide-tabs", available);
  }

  function refreshChapters() {
    const { chapters, current } = readChapters();
    const list = document.createElement("nav");
    list.className = "mobile-lesson-chapters";
    list.setAttribute("aria-label", tr("In this lesson"));
    let resume;
    for (const chapter of chapters) {
      const engineSection = chapter.dataset.sectionTitle;
      const item = button("", () => {
        if (restoringChapter) return;
        close(true);
        if (!engineSection) chapter.scrollIntoView({ block: "start" });
      });
      item.textContent = chapter.textContent.trim();
      if (engineSection) {
        item.disabled = !page.hasAttribute("data-chapter-navigation-ready");
        item.dataset.lessonChapter = engineSection;
      }
      const selected = returningChapter
        ? item.dataset.lessonChapter === returningChapter
        : chapter === current;
      if (selected) item.setAttribute("aria-current", "location");
      if (
        returningChapter &&
        !item.disabled &&
        item.dataset.lessonChapter === returningChapter
      )
        resume = item;
      list.append(item);
    }
    contents.replaceChildren(...(chapters.length ? [list] : []));
    if (resume) {
      returningChapter = null;
      // Use the lesson's chapter-jump handler without dismissing the panel.
      restoringChapter = true;
      resume.click();
      restoringChapter = false;
    }
  }

  function moveGuideNarration() {
    if (addedControls) return;
    const native = page.querySelector(
      "[data-fundal-scroll-narration-controls]",
    );
    const select = native?.querySelector("select");
    const toggle = native?.querySelector("button");
    if (!select?.options.length || !toggle) return;
    const language = document.createElement("label");
    language.append(tr("Narration language"));
    const row = document.createElement("div");
    row.className = "mobile-lesson-narration";
    row.append(tr("Narration"));
    for (const [node, target] of [
      [select, language],
      [toggle, row],
    ]) {
      const marker = document.createComment("mobile lesson control");
      node.before(marker);
      target.append(node);
      replacements.push(() => marker.replaceWith(node));
    }
    const marker = document.createComment("mobile narration controls");
    native.before(marker);
    native.setAttribute("data-mobile-narration", "");
    native.append(language, row);
    panel.append(native);
    addedControls = native;
    replacements.push(() => {
      native.removeAttribute("data-mobile-narration");
      language.remove();
      row.remove();
      marker.replaceWith(native);
    });
  }

  function refreshGuidanceToggle() {
    const source = page.querySelector(".childhood-fundal-title-toggle");
    if (!source) return;
    if (!guidanceRow) {
      guidanceRow = button("Guidance text", () => {
        source.click();
        refreshGuidanceToggle();
      });
      guidanceRow.setAttribute("role", "switch");
      guidanceRow.className = "mobile-lesson-guidance";
      panel.append(guidanceRow);
    }
    guidanceRow.setAttribute(
      "aria-checked",
      source.getAttribute("aria-pressed") || "false",
    );
  }

  function setupPlayback() {
    if (refreshPlayback) return;
    const languages = document.createElement("div");
    languages.className = "mobile-playback-language";
    const refreshLanguage = videoLanguageControls(page, languages);
    const quality = document.createElement("div");
    quality.className = "mobile-lesson-quality";
    const caption = document.createElement("strong");
    caption.textContent = tr("Quality");
    const options = document.createElement("div");
    options.className = "mobile-lesson-quality-options";
    options.setAttribute("role", "group");
    options.setAttribute("aria-label", tr("Quality"));
    const choices = [
      ["low", "Low"],
      ["high", "High"],
      ["online", "Online"],
    ].map(([value, label]) => {
      const native = () =>
        page.querySelector(`.tri-toggle [data-mode="${value}"]`);
      const choice = button(label, () => {
        native()?.click();
        refreshPlayback();
      });
      options.append(choice);
      return { native, choice };
    });
    quality.append(caption, options);
    const share = button("Share video", () => {
      close(true);
      page.querySelector("[data-video-share-btn]")?.click();
    });
    share.className = "mobile-lesson-share";
    const download = createVideoDownloadControl(page, signal);
    contents.append(languages, quality, share, download);
    refreshPlayback = () => {
      refreshLanguage();
      for (const { native, choice } of choices) {
        const source = native();
        choice.hidden = !source || source.hidden;
        choice.disabled = !!source?.disabled;
        choice.setAttribute(
          "aria-pressed",
          source?.getAttribute("aria-checked") || "false",
        );
      }
      quality.hidden = choices.every(({ choice }) => choice.hidden);
      share.hidden = !page.querySelector("[data-video-share-btn]");
    };
    const observer = new MutationObserver((records) => {
      if (
        !panel.hidden &&
        records.some(({ target }) => !panel.contains(target))
      ) {
        refreshPlayback();
      }
    });
    observer.observe(page, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden", "aria-checked", "disabled"],
    });
    stopVideoObserver = () => observer.disconnect();
  }

  function open() {
    if (isGuide) {
      refreshChapters();
      moveGuideNarration();
      refreshGuidanceToggle();
    } else {
      setupPlayback();
      refreshPlayback();
    }
    panel.hidden = false;
    shade.hidden = false;
    for (const child of page.children) {
      if (child === panel || child === shade || child.inert) continue;
      child.inert = true;
      obscured.add(child);
    }
    ownTab.setAttribute("aria-expanded", "true");
    done.focus({ preventScroll: true });
  }

  function close(restoreFocus) {
    panel.hidden = true;
    shade.hidden = true;
    restoreContent();
    ownTab.setAttribute("aria-expanded", "false");
    if (restoreFocus) ownTab.focus({ preventScroll: true });
  }
  shade.addEventListener("click", () => close(true));
  document.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key === "Escape" &&
        !panel.hidden &&
        !document.body.hasAttribute("data-menu-open")
      ) {
        event.preventDefault();
        close(true);
      }
    },
    { signal },
  );
  if (isGuide) {
    const observer = new MutationObserver((records) => {
      const relevant = records.some(
        ({ type, target, addedNodes }) =>
          !panel.contains(target) &&
          (type === "attributes" ||
            target.matches?.("select[data-fundal-scroll-narration-language]") ||
            [...addedNodes].some(
              (node) =>
                node.matches?.("[data-section-title], h2, h3") ||
                node.querySelector?.(
                  "[data-section-title], h2, h3, [data-fundal-scroll-narration-language]",
                ),
            )),
      );
      if (!relevant) return;
      updateGuideAvailability();
      if (!panel.hidden) {
        refreshChapters();
        moveGuideNarration();
        refreshGuidanceToggle();
      }
    });
    observer.observe(page, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-chapter-navigation-ready"],
    });
    const title = page.querySelector(".eyes-topbar__title");
    if (title)
      observer.observe(title, { attributes: true, attributeFilter: ["class"] });
    updateGuideAvailability();
    signal.addEventListener("abort", () => observer.disconnect());
  }

  if (pendingPanel?.pageId === page.id) {
    pendingPanel = null;
    open();
  }
  return () => {
    restoreContent();
    stopVideoObserver?.();
    for (const restore of replacements) restore();
    tabs.remove();
    panel.remove();
    shade.remove();
    page.removeAttribute("data-mobile-guide-tabs");
  };
}

let pendingPanel;
function onSwitch(pageId) {
  pendingPanel = { pageId };
  void showVideo(pageId);
}

function mountPage(page, screen) {
  const controller = new AbortController();
  const [name, parent, target] = screen.labels;
  const header = document.createElement("header");
  header.className = "mobile-learning-header";
  page.setAttribute("data-mobile-learning", "");
  if (screen.listing) page.dataset.mobileListing = "";
  if (screen.pdf) page.dataset.mobilePdf = "";
  if (screen.player) page.dataset.mobilePlayer = "";
  if (screen.scrolly) page.dataset.mobileScrolly = "";
  let releaseTools;
  const video = page.id === filmId ? page.querySelector("video") : null;
  const oldPoster = video?.getAttribute("poster");
  if (video && !oldPoster) {
    video.poster =
      "/images/icon/eyes/moduleicons/visual-acuity-animation-poster.webp";
  }
  if (name) {
    const back = button(
      "",
      () => {
        if (target === "visualAcuityPage") showVideo(target);
        else if (target) void loadPage(target);
        else if (screen.destination?.subPageId)
          showVideo(screen.destination.subPageId);
        else goBack();
      },
      "back",
    );
    back.className = "mobile-learning-back";
    back.setAttribute("aria-label", tr(parent ? "Back to " + parent : "Back"));
    const title = document.createElement("h1");
    if (!syncEmbeddedMiniAppHeading(page, title)) title.textContent = tr(name);
    if (screen.dynamicTitle) {
      const route = document.body.dataset.currentRoute;
      const observer = new MutationObserver(() => {
        if (syncEmbeddedMiniAppHeading(page, title)) return;
        const label = tr(screenName(page, route));
        if (label !== title.textContent) title.textContent = label;
      });
      observer.observe(page, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["data-embedded-miniapp-title"],
      });
      controller.signal.addEventListener("abort", () => observer.disconnect());
    }
    header.append(back, title);
    document.body.append(header);
    if (page.id === guideId || page.id === filmId) {
      if (page.id === guideId) page.dataset.mobileLesson = "guide";
      else page.dataset.mobileLesson = "film";
      releaseTools = mountLessonTools(page, header, controller.signal);
    } else if (screen.scrolly) {
      page.dataset.mobileLesson = "guide";
      releaseTools = mountLessonTools(page, header, controller.signal, false);
    } else if (screen.player && page.closest("#videos")) {
      page.dataset.mobileLesson = "playback";
      releaseTools = mountLessonTools(page, header, controller.signal, false);
    }
  }
  const toc = page.querySelector("#tocToggleBtn");
  const originalToc = toc?.textContent;
  if (toc) toc.textContent = tr("Contents");

  const dock = document.createElement("nav");
  dock.className = "mobile-learning-dock";
  dock.setAttribute("aria-label", tr("App navigation"));
  const openLearning = (tab) => {
    void import("./mylearning.js").then(({ openMyLearningTab }) =>
      openMyLearningTab(tab),
    );
  };
  for (const [key, label, action] of [
    ["home", "Home", () => void loadPage("dashboard")],
    ["learning", "My Learning", () => openLearning("inProgress")],
    ["notes", "My Notes", () => openLearning("notes")],
    ["menu", "Menu", () => void openMenu()],
  ]) {
    const tab = button(label, action, key);
    tab.dataset.dockLink = key;
    dock.append(tab);
  }
  const updateDock = () => {
    const active =
      page.id === "likedPage"
        ? page.dataset.learningTab === "notes"
          ? "notes"
          : "learning"
        : page.matches(".profile-page")
          ? "menu"
          : "home";
    for (const tab of dock.children) {
      if (tab.dataset.dockLink === active)
        tab.setAttribute("aria-current", "location");
      else tab.removeAttribute("aria-current");
    }
  };
  updateDock();
  if (page.id === "likedPage") {
    const observer = new MutationObserver(updateDock);
    observer.observe(page, {
      attributes: true,
      attributeFilter: ["data-learning-tab"],
    });
    controller.signal.addEventListener("abort", () => observer.disconnect());
  }
  document.body.append(dock);
  document.body.classList.add("has-mobile-learning");
  return () => {
    controller.abort();
    releaseTools?.();
    header.remove();
    dock.remove();
    if (toc) toc.textContent = originalToc;
    if (video && !oldPoster) video.removeAttribute("poster");
    page.removeAttribute("data-mobile-learning");
    delete page.dataset.mobileLesson;
    delete page.dataset.mobileListing;
    delete page.dataset.mobilePdf;
    delete page.dataset.mobilePlayer;
    delete page.dataset.mobileScrolly;
    document.body.classList.remove("has-mobile-learning");
  };
}

export function initializeMobileLearning() {
  let active;
  let release;
  let frame;
  function sync() {
    frame = 0;
    const root = document.getElementById("page-content");
    const route = document.body.dataset.currentRoute || "";
    const isVisible = (page) =>
      page.getClientRects().length &&
      getComputedStyle(page).visibility !== "hidden";
    // Videos publishes its active lesson in the route even if another
    // video page still has a layout box while the shell is updating.
    const target = route === "videos" ? getRouteFromHash() : null;
    const lesson =
      target?.routeName === route && target.subPageId
        ? root.querySelector("#videos .page#" + CSS.escape(target.subPageId))
        : null;
    const shown =
      !workspaceViewport.matches &&
      (lesson && isVisible(lesson)
        ? lesson
        : [...root.querySelectorAll(".page[id]")].findLast(isVisible));
    const screen = shown && mobilePage(shown, route);
    const next = screen ? shown : null;
    if (next === active) return;
    release?.();
    active = next;
    release = active ? mountPage(active, screen) : null;
    if (!active || (pendingPanel && pendingPanel.pageId !== active.id))
      pendingPanel = null;
  }
  const schedule = () => {
    frame ||= requestAnimationFrame(sync);
  };
  document.addEventListener("page:shown", schedule);
  window.addEventListener("page:rendered", schedule);
  workspaceViewport.addEventListener("change", (event) => {
    if (event.matches) {
      cancelAnimationFrame(frame);
      sync();
    } else schedule();
  });
  window.addEventListener("i18n:languageChanged", () => {
    if (!active) return;
    release?.();
    active = null;
    schedule();
  });
  // Some activities toggle their own .page elements without dispatching a route event.
  const root = document.getElementById("page-content");
  new MutationObserver((records) => {
    if (
      !workspaceViewport.matches &&
      records.some(
        ({ target }) =>
          target === root || target.matches?.(".page[id], #videos"),
      )
    )
      schedule();
  }).observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["style", "class", "hidden"],
  });
}
