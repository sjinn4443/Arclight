import {
  getStructuralBackTarget,
  loadPage,
  syncEmbeddedMiniAppHeading,
} from "./navigation.js";

import {
  examinationCatalogs,
  lessonPdfCatalogs,
} from "./examinationCatalogs.js";
import {
  DIABETIC_CONDITION_PAGE,
  isDiabeticConditionLesson,
} from "./diabeticConditionContext.js";
import { initializeVideoShareButtons } from "./videoplayer.js";
import { getVideoSubtitleLanguageControl } from "./videoSubtitles.js";
import { createVideoDownloadControl } from "./videoDownload.js";
import { getActivePrimaryWorkshopRoute } from "./primaryWorkshopProgress.js";
const labels = {
  back: "Back",
  backCataract: "Back to Cataract",
  backGlaucoma: "Back to Glaucoma",
  backDiabetic: "Back to Diabetic Retinopathy",
  backChildhood: "Back to Childhood Eye Screening",
  backFront: "Back to Front of Eye",
  backOphthalmoscopy: "Back to Ophthalmoscopy",
  backFundal: "Back to Fundal Reflex",
  backTools: "Back to Tools and Kits",
  backHolo: "Back to Holo Overview",
  backInteractive: "Back to Interactive Learning",
  backSquint: "Back to Squint / Palsy",
  backExtended: "Back to Extended",
  backHistory: "Back to History Taking",
  backEyes: "Back to Eyes",
  backList: "Back to Visual Acuity",
  backPupils: "Back to Pupils",
  menu: "Lesson menu",
  playback: "Playback settings",
  quality: "Quality",
  contents: "In this lesson",
  guide: "Visual Acuity Examination",
  pdf: "Visual Acuity PDF",
  document: "Document",
};
function label(tag, key, fallback) {
  const node = document.createElement(tag);
  node.dataset.i18n = key;
  node.textContent = window.I18N?.t?.(key, fallback) || fallback;
  return node;
}
function copy(tag, name) {
  return label(tag, "visualAcuityWorkspace." + name, labels[name]);
}

export function videoLanguageControls(page, controls) {
  const language = document.createElement("label");
  language.append(
    label("span", "videoControls.narrationLanguage", "Narration language"),
  );
  const select = document.createElement("select");
  language.append(select);
  const narration = label("span", "videoControls.narration", "Narration");
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.setAttribute("role", "switch");
  const toggleRow = document.createElement("div");
  toggleRow.className = "va-switch-row";
  toggleRow.append(narration, toggle);
  const subtitles = document.createElement("label");
  const subtitleSelect = document.createElement("select");
  subtitles.append(
    label("span", "videoControls.subtitleLanguage", "Subtitle language"),
    subtitleSelect,
  );
  controls.append(language, subtitles, toggleRow);
  const video = page.querySelector(
    ".video-container > video, .ear-content-body video",
  );
  const subtitleSource = () => getVideoSubtitleLanguageControl(video);
  const items = () => [
    ...page.querySelectorAll("[data-narration-selection][role=menuitemradio]"),
  ];
  let lastLanguage = "auto";
  function refresh() {
    const options = items();
    const current = options.find(
      (item) => item.getAttribute("aria-checked") === "true",
    );
    const native = page.querySelector("[data-video-narration-toggle]");
    const hasOriginal = options.some((item) =>
      item.hasAttribute("data-narration-original"),
    );
    language.hidden = !native || native.hidden || !options.length;
    toggleRow.hidden = language.hidden || hasOriginal;
    const source = subtitleSource();
    subtitles.hidden = !source || source.disabled;
    controls.hidden = language.hidden && subtitles.hidden;

    if (!language.hidden) {
      const enabled = current?.dataset.narrationSelection !== "off";
      if (enabled && current) lastLanguage = current.dataset.narrationSelection;
      select.replaceChildren(
        ...options
          .filter(
            (item) => hasOriginal || item.dataset.narrationSelection !== "off",
          )
          .map(
            (item) =>
              new Option(item.textContent, item.dataset.narrationSelection),
          ),
      );
      select.value = hasOriginal
        ? current?.dataset.narrationSelection || "auto"
        : lastLanguage;
      toggle.setAttribute("aria-checked", String(enabled));
      toggle.setAttribute("aria-label", narration.textContent);
    }
    if (!subtitles.hidden) {
      subtitleSelect.replaceChildren(
        ...Array.from(
          source.options,
          (option) => new Option(option.text, option.value),
        ),
      );
      subtitleSelect.value = source.value;
    }
  }
  function choose(value) {
    items()
      .find((item) => item.dataset.narrationSelection === value)
      ?.click();
    refresh();
  }
  select.onchange = () => choose(select.value);
  subtitleSelect.onchange = () => {
    const source = subtitleSource();
    if (!source || source.disabled) return;
    source.value = subtitleSelect.value;
    source.dispatchEvent(new Event("change"));
  };
  toggle.onclick = () =>
    choose(
      toggle.getAttribute("aria-checked") === "true" ? "off" : select.value,
    );
  return refresh;
}

function decorate(page, shell, { catalog, route, previousRoute }) {
  const isList = page.id === catalog;
  const guide = !!page.querySelector(".childhood-fundal-prep-list");
  const earReader = page.querySelector(".ear-reader");
  const pdf = earReader || page.querySelector(".core-examination-pdf-viewer");
  const list =
    isList ||
    page.matches(".eye-care-procedure-page, .ears-topic-page") ||
    !!page.querySelector(":scope > .container > .pupils-levels");
  const video =
    !list && !guide && !pdf
      ? page.querySelector(".video-container > video")
      : null;
  const article =
    !list &&
    !guide &&
    !pdf &&
    !video &&
    page.matches(
      ".childhood-scrolly-page, .glaucoma-scrolly-page:not(:has(iframe)), .paediatric-scrolly-page, .medical-students-scroll-page:not(.medical-test-quiz-page, .medical-anterior-segment-page), .pec-eye-lesson-page, .ears-guide-page, :has([data-diabetic-scroll-lesson])",
    );
  const kind = list
    ? "list"
    : guide
      ? "guide"
      : pdf
        ? "pdf"
        : video
          ? "video"
          : article
            ? "article"
            : "activity";
  const topbar = page.querySelector(".eyes-topbar");
  const legacyTitle = topbar?.querySelector(".eyes-topbar__title");
  const originalTitle =
    legacyTitle?.dataset.originalTitle || legacyTitle?.textContent.trim();
  const activeWorkshop = getActivePrimaryWorkshopRoute(route, page.id);
  const fromDiabeticCondition = isDiabeticConditionLesson(page.id, route);
  const useExistingBack =
    (route === "casestudy" && /workshop/i.test(previousRoute || "")) ||
    (!isList &&
      (!catalog ||
        activeWorkshop ||
        /workshop/i.test(route) ||
        /workshop/i.test(previousRoute || "") ||
        fromDiabeticCondition));
  const workshopParent =
    !fromDiabeticCondition &&
    (activeWorkshop ||
      (/workshop/i.test(route) && page.id !== route + "Page"
        ? route
        : route !== previousRoute &&
            /workshop/i.test(previousRoute || "") &&
            !list
          ? previousRoute
          : null));
  const destination = fromDiabeticCondition
    ? { routeName: "videos", subPageId: DIABETIC_CONDITION_PAGE }
    : useExistingBack
      ? (workshopParent && { routeName: workshopParent }) ||
        getStructuralBackTarget(route, page.id) || {
          routeName: previousRoute || "eyes",
        }
      : isList
        ? { routeName: "eyes" }
        : { routeName: "videos", subPageId: catalog };
  const backToEyes = destination.routeName === "eyes" && !destination.subPageId;
  page.dataset.vaView = kind;
  const restores = [];
  const observers = [];
  const extras = [];
  function move(node, into) {
    if (!node || node.parentElement === into) return;
    const marker = document.createComment("lesson control");
    node.before(marker);
    into.append(node);
    restores.push(() => {
      if (node.isConnected) marker.replaceWith(node);
      else marker.remove();
    });
  }
  const head = document.createElement("header");
  head.className = "va-bar";
  const back = document.createElement("a");
  back.href =
    "#/" +
    destination.routeName +
    (destination.subPageId ? "/" + destination.subPageId : "");
  back.onclick = async (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    if (
      page.id === "earsContentPage" ||
      page.id === "primaryEarCareWorkshopPage"
    ) {
      await loadPage(destination.routeName);
    } else if (useExistingBack && (!backToEyes || !list)) {
      const globalBack = document.getElementById("backBtnGlobal");
      if (globalBack && workshopParent) {
        globalBack.dataset.workshopReturn = workshopParent;
        try {
          globalBack.click();
        } finally {
          delete globalBack.dataset.workshopReturn;
        }
      } else globalBack?.click();
    } else if (backToEyes) await loadPage("eyes");
    else if (route !== "videos")
      await loadPage("videos", { subPageId: catalog });
    else {
      const { showVideosPageById } = await import("./videos.js");
      if (back.isConnected) showVideosPageById(catalog);
    }
  };
  back.innerHTML =
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  back.append(
    copy(
      "span",
      backToEyes
        ? "backEyes"
        : fromDiabeticCondition
          ? "backDiabetic"
          : useExistingBack
            ? "back"
            : examinationCatalogs.get(catalog) || "back",
    ),
  );
  const acuityTitle = catalog === "visualAcuityPage" && (guide || pdf);
  const title = acuityTitle
    ? copy("h1", guide ? "guide" : "pdf")
    : document.createElement("h1");
  if (!acuityTitle) {
    const fromRow = document
      .getElementById(catalog)
      ?.querySelector(`[data-target="${page.id}"] .lesson-type`);
    function syncTitle() {
      if (syncEmbeddedMiniAppHeading(page, title)) return;
      const source = [
        ...page.querySelectorAll(
          ".eye-care-procedure-cap, .video-header h3, .pupils-subtitle, #primaryEarCareWorkshopHeading, .pec-eye-lesson-content h2, .pec-eye-lesson-content h3, :is(.diabetic-screening-hero, .childhood-scrolly-hero, .glaucoma-scrolly-hero) > h2",
        ),
      ].find((heading) => heading.textContent.trim());
      const catalogName =
        list && /workshop/i.test(route)
          ? page
              .querySelector(".pupil-level[aria-label]")
              ?.getAttribute("aria-label")
          : null;
      const named = source || fromRow;
      const documentName =
        page.dataset.pdfLabel ||
        (page.dataset.pdfTitle && page.dataset.pdfTitle + " PDF");
      const value =
        documentName ||
        named?.textContent.trim() ||
        catalogName ||
        legacyTitle?.dataset.originalTitle ||
        originalTitle ||
        page.querySelector("h1")?.textContent.trim() ||
        (page.id || route)
          .replace(/Page$/, "")
          .replace(/([a-z])([A-Z])/g, "$1 $2");
      const key = documentName
        ? page.dataset.pdfTitleKey
        : named?.dataset.i18n ||
          (!named && !catalogName
            ? legacyTitle?.dataset.originalTitleKey
            : null);
      const text = (key && window.I18N?.t?.(key, value)) || value;
      if (title.textContent !== text) title.textContent = text;
    }
    syncTitle();
    const titleObserver = new MutationObserver(syncTitle);
    titleObserver.observe(page, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "data-original-title",
        "data-i18n",
        "data-embedded-miniapp-title",
      ],
    });
    observers.push(titleObserver);
    window.addEventListener("i18n:languageChanged", syncTitle);
    restores.push(() =>
      window.removeEventListener("i18n:languageChanged", syncTitle),
    );
  }
  const menu = document.createElement("button");
  menu.type = "button";
  menu.className = "menuBtn";
  menu.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
  menu.append(copy("span", "menu"));
  menu.insertAdjacentHTML(
    "beforeend",
    '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  );
  head.append(back, title, menu);
  if (!guide && !pdf && !video) {
    const inlineControls = topbar?.querySelector(".eyes-topbar__icons");
    for (const control of [...(inlineControls?.children || [])]) {
      if (control.matches(".menuBtn, .tri-toggle, .va-pdf-zoom, [hidden]"))
        continue;
      // Keep local language and lesson controls available beside the desktop menu.
      move(control, head);
      head.append(menu);
    }
  }
  shell.append(head);
  if (pdf || guide || video || article) {
    const host =
      video?.closest(".video-container")?.parentElement ||
      earReader ||
      page.querySelector(".container") ||
      page.firstElementChild;
    host.classList.add("va-layout");
    restores.push(() => host.classList.remove("va-layout"));
    const aside = document.createElement("aside");
    aside.className = "va-tools";
    aside.append(
      copy("h2", guide || article ? "contents" : pdf ? "document" : "playback"),
    );
    host.append(aside);
    extras.push(aside);
    if (earReader) {
      move(earReader.querySelector(".ear-reader-toolbar"), aside);
    } else if (pdf) {
      move(page.querySelector(".va-pdf-zoom"), aside);
      const download = page.querySelector("a[download][href]");
      if (download) {
        const caption = /[.]pdf$/i.test(new URL(download.href).pathname)
          ? label("span", "i18nLiteral.Download PDF", "Download PDF")
          : label("span", "i18nLiteral.Download", "Download");
        download.append(caption);
        extras.push(caption);
        move(download, aside);
      }
    } else if (guide || article) {
      const index = document.createElement("nav");
      aside.append(index);
      const list = page.querySelector(".childhood-fundal-prep-list") || host;
      let sections = [];
      let frame = 0;
      function highlight() {
        frame = 0;
        const active =
          sections
            .filter((section) => section.getBoundingClientRect().top <= 100)
            .at(-1) || sections[0];
        Array.from(index.children).forEach((button, i) => {
          if (sections[i] === active)
            button.setAttribute("aria-current", "location");
          else button.removeAttribute("aria-current");
        });
      }
      const onScroll = () => {
        frame ||= requestAnimationFrame(highlight);
      };
      document.addEventListener("scroll", onScroll, {
        passive: true,
        capture: true,
      });
      restores.push(() => {
        document.removeEventListener("scroll", onScroll, true);
        cancelAnimationFrame(frame);
      });
      const populate = () => {
        sections = [
          ...list.querySelectorAll(
            guide
              ? "[data-section-title]"
              : ":is(section, article, [data-glaucoma-scroll-step]) > h2, :is(.glaucoma-scrolly-copy, .diabetic-screening-panel__text) > :is(h2, h3)",
          ),
        ].filter(
          (section) => !aside.contains(section) && section.textContent.trim(),
        );
        if (guide && !sections.length) {
          sections = [
            ...list.querySelectorAll(".fundal-reflex-section-divider__title"),
          ];
        }
        aside.hidden =
          !sections.length &&
          !page.querySelector("[data-fundal-scroll-narration-controls]");
        index.replaceChildren(
          ...sections.map((section) => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = section.textContent.trim();
            if (section.dataset.sectionTitle) {
              button.dataset.lessonChapter = section.dataset.sectionTitle;
              button.disabled = !page.hasAttribute(
                "data-chapter-navigation-ready",
              );
            } else {
              button.onclick = () => section.scrollIntoView({ block: "start" });
            }
            return button;
          }),
        );
        highlight();
      };
      const observer = new MutationObserver((records) => {
        if (records.some((record) => !aside.contains(record.target)))
          populate();
      });
      observer.observe(list, { childList: true, subtree: article });
      observer.observe(page, {
        attributes: true,
        attributeFilter: ["data-chapter-navigation-ready"],
      });
      observers.push(observer);
      window.addEventListener("i18n:languageChanged", populate);
      restores.push(() =>
        window.removeEventListener("i18n:languageChanged", populate),
      );
      populate();
      const narration = page.querySelector(
        "[data-fundal-scroll-narration-controls]",
      );
      if (guide && topbar) move(topbar, aside);
      if (
        narration?.querySelector("select") &&
        narration.querySelector("button")
      ) {
        const language = label(
          "label",
          "videoControls.narrationLanguage",
          "Narration language",
        );
        language.htmlFor = "va-guide-language";
        const select = narration.querySelector("select");
        const priorId = select.id;
        select.id = language.htmlFor;
        restores.push(() => {
          select.id = priorId;
        });
        narration.prepend(language);
        const name = label("span", "videoControls.narration", "Narration");
        narration.querySelector("button").before(name);
        extras.push(name, language);
      }
    } else {
      const play = document.createElement("button");
      play.dataset.i18n = "videoControls.play:aria-label";
      play.type = "button";
      play.className = "va-play";
      play.setAttribute(
        "aria-label",
        window.I18N?.t?.("videoControls.play", "Play") || "Play",
      );
      play.innerHTML =
        '<svg width="46" height="46" viewBox="0 0 32 32" aria-hidden="true"><path d="M6 3.5a1 1 0 0 1 1.5-.9l21 12.5a1 1 0 0 1 0 1.8l-21 12.5a1 1 0 0 1-1.5-.9z" fill="currentColor"/></svg>';
      video.parentElement.append(play);
      extras.push(play);
      const syncPlay = () => {
        play.hidden = !video.paused || video.style.display === "none";
      };
      play.onclick = () => {
        const native = page.querySelector("[data-video-play-toggle]");
        if (native) native.click();
        else void video.play().catch(() => syncPlay());
      };
      for (const event of ["play", "pause", "emptied"]) {
        video.addEventListener(event, syncPlay);
        restores.push(() => video.removeEventListener(event, syncPlay));
      }
      const modeObserver = new MutationObserver(syncPlay);
      modeObserver.observe(video, {
        attributes: true,
        attributeFilter: ["style"],
      });
      observers.push(modeObserver);
      syncPlay();
      const languages = document.createElement("div");
      languages.className = "va-languages";
      const quality = copy("h3", "quality");
      aside.append(languages, quality);
      const refresh = videoLanguageControls(page, languages);
      let share = page.querySelector("[data-video-share-btn]");
      if (!share) {
        share = document.createElement("button");
        share.type = "button";
        share.id = page.id + "-workspace-share";
        share.className = "video-share-btn";
        share.setAttribute("data-video-share-btn", "");
        share.innerHTML =
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m8 11 8-5M8 13l8 5"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="18" cy="19" r="2"/></svg>';
        aside.append(share);
      } else {
        move(share, aside);
      }
      const caption = label("span", "i18nExtra.share_video", "Share video");
      share.append(caption);
      extras.push(caption);
      initializeVideoShareButtons(aside);
      const downloadController = new AbortController();
      const download = createVideoDownloadControl(
        page,
        downloadController.signal,
      );
      aside.append(download);
      restores.push(() => downloadController.abort());
      function sync() {
        const actions =
          page.querySelector("[data-video-page-actions]") ||
          (topbar && page.querySelector(".tri-toggle"));
        if (
          actions &&
          actions.parentElement !== aside &&
          !aside.contains(actions)
        ) {
          move(actions, aside);
          aside.append(share, download);
        }
        quality.toggleAttribute(
          "hidden",
          !page.querySelector(".tri-toggle [data-mode]:not([hidden])"),
        );
        refresh();
      }
      sync();
      const observer = new MutationObserver((records) => {
        if (records.some((record) => !languages.contains(record.target)))
          sync();
      });
      observer.observe(host, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["hidden", "aria-checked", "disabled"],
      });
      observers.push(observer);
    }
  }
  return () => {
    observers.forEach((observer) => observer.disconnect());
    restores.reverse().forEach((restore) => restore());
    extras.forEach((node) => node.remove());
    delete page.dataset.vaView;
    shell.remove();
  };
}

export function watchLessonWorkspace(
  container,
  route,
  initialPage,
  previousRoute,
  specialty,
  workspaceViewport,
  dashboardMarkup,
) {
  const catalogs = new Map();
  for (const catalog of examinationCatalogs.keys()) {
    catalogs.set(catalog, catalog);
    for (const row of container.querySelectorAll(
      `#${catalog} .lesson-row[data-target]`,
    )) {
      if (!catalogs.has(row.dataset.target))
        catalogs.set(row.dataset.target, catalog);
    }
  }
  for (const [pdfRoute, catalog] of lessonPdfCatalogs)
    catalogs.set(pdfRoute + "Page", catalog);
  const earContent = container.querySelector("#earsContentPage");
  let current =
    initialPage ||
    earContent?.id ||
    (route === "videos" ? null : route + "Page");
  function parentCatalog(id) {
    if (examinationCatalogs.has(id)) return id;
    try {
      const entry = JSON.parse(
        sessionStorage.getItem("videos:contextualReturn:v1"),
      );
      if (
        entry?.target === id &&
        entry.from !== DIABETIC_CONDITION_PAGE &&
        examinationCatalogs.has(entry.from)
      )
        return entry.from;
    } catch {
      /* Direct links use the default catalog. */
    }
    return catalogs.get(id);
  }
  let disposed = false;
  let generation = 0;
  let cleanup;
  async function render() {
    const version = ++generation;
    cleanup?.();
    cleanup = null;
    const page = current && document.getElementById(current);
    if (
      !workspaceViewport?.matches ||
      !container.contains(page) ||
      document.body.dataset.currentRoute !== route ||
      (earContent && !earContent.dataset.earReady)
    )
      return;
    try {
      const html = await dashboardMarkup();
      if (
        disposed ||
        generation !== version ||
        !page.isConnected ||
        document.body.dataset.currentRoute !== route
      )
        return;
      const source = new DOMParser()
        .parseFromString(html, "text/html")
        .querySelector("#dashboardWorkspaceTemplate").content;
      const shell = document.createElement("div");
      shell.id = "visualAcuityWorkspace";
      shell.append(
        source.querySelector(".dw-symbols"),
        source.querySelector(".dw-sidebar"),
      );
      shell.querySelectorAll("[data-dashboard-route]").forEach((button) => {
        const destination = button.dataset.dashboardRoute;
        button.classList.toggle("active", destination === specialty);
        button.removeAttribute("aria-current");
        if (destination === specialty)
          button.setAttribute("aria-current", "location");
        button.onclick = () => {
          void loadPage(destination);
        };
      });
      cleanup = decorate(page, shell, {
        catalog: parentCatalog(current),
        route,
        previousRoute,
      });
      container.append(shell);
      window.I18N?.applyTranslations?.(shell);
    } catch (error) {
      console.warn("[lesson workspace] layout unavailable", error);
    }
  }
  function select(id) {
    if (!id || id === current) return;
    current = id;
    void render();
  }
  function shown(event) {
    const id = event.detail?.id;
    if (id && container.contains(document.getElementById(id))) select(id);
  }
  // Workshop and case study activities can toggle their overview locally.
  function syncActivePage() {
    const pages = [...container.querySelectorAll(".page[id]")];
    const page =
      pages.findLast(
        (page) => page.style.display === "block" && !page.hidden,
      ) ||
      pages.findLast(
        (page) =>
          page.classList.contains("active") &&
          page.style.display !== "none" &&
          !page.hidden,
      );
    select(page?.id);
  }
  const activePages = new MutationObserver((records) => {
    if (records.some((record) => record.target.matches?.(".page[id]")))
      syncActivePage();
    if (
      records.some(
        (record) =>
          record.target.matches?.(".primary-ear-lesson-content") ||
          record.attributeName === "data-ear-ready",
      )
    )
      void render();
  });
  if (route !== "videos")
    activePages.observe(container, {
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "hidden", "data-ear-ready"],
      childList: route === "primaryEarCareWorkshop",
    });
  document.addEventListener("page:shown", shown);
  window.addEventListener("page:rendered", syncActivePage);
  workspaceViewport?.addEventListener("change", render);
  void render();
  return () => {
    disposed = true;
    activePages.disconnect();
    window.removeEventListener("page:rendered", syncActivePage);
    document.removeEventListener("page:shown", shown);
    workspaceViewport?.removeEventListener("change", render);
    cleanup?.();
  };
}
