/**
 * @jest-environment jsdom
 */

import {
  initializeExperimentalMiniAppNotice,
  resetExperimentalMiniAppNoticeForTests,
} from "../public/js/experimentalMiniAppNotice.js";

function showPage(id) {
  document.dispatchEvent(new CustomEvent("page:shown", { detail: { id } }));
}

function loadRoute(routeName) {
  window.dispatchEvent(
    new CustomEvent("page:loaded", { detail: { routeName } }),
  );
}

describe("experimental mini app notice", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    sessionStorage.clear();
    localStorage.clear();
    localStorage.setItem("prefLang", "en");
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1024,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 768,
    });
    resetExperimentalMiniAppNoticeForTests();
    initializeExperimentalMiniAppNotice();
  });

  afterEach(() => {
    resetExperimentalMiniAppNoticeForTests();
    document.body.innerHTML = "";
    sessionStorage.clear();
    localStorage.clear();
  });

  it.each(["cataractSimulatorPage", "discsInteractivePage"])(
    "shows once for %s and reopens after leaving the interactive flow",
    (simulatorPageId) => {
      showPage("interactiveLearningPage");

      const overlay = document.getElementById(
        "experimentalMiniAppNoticeOverlay",
      );
      expect(overlay).toBeNull();

      showPage("cataractPage");
      expect(
        document.getElementById("experimentalMiniAppNoticeOverlay"),
      ).toBeNull();

      showPage(simulatorPageId);
      const simulatorOverlay = document.getElementById(
        "experimentalMiniAppNoticeOverlay",
      );
      expect(simulatorOverlay).not.toBeNull();
      expect(simulatorOverlay.hidden).toBe(false);
      expect(simulatorOverlay.textContent).toContain(
        "Interactive learning notice",
      );

      simulatorOverlay.querySelector("[data-experimental-miniapp-ok]").click();
      expect(simulatorOverlay.hidden).toBe(true);

      showPage("glaucomaACDInteractive");
      expect(simulatorOverlay.hidden).toBe(true);

      showPage("diseasesPage");
      showPage(simulatorPageId);
      expect(simulatorOverlay.hidden).toBe(false);
    },
  );

  it("clears the acknowledgement after a non-experimental route load", () => {
    showPage("cataractSimulatorPage");

    const overlay = document.getElementById("experimentalMiniAppNoticeOverlay");
    overlay.querySelector("[data-experimental-miniapp-ok]").click();
    expect(overlay.hidden).toBe(true);

    loadRoute("eyes");
    showPage("glaucomaACDInteractive");

    expect(overlay.hidden).toBe(false);
  });

  it("opens the guide on each visit and ignores duplicate events for that visit", async () => {
    const target = document.createElement("section");
    target.id = "fieldsInteractivePage";
    target.getClientRects = () => [{ width: 320, height: 400 }];
    document.body.append(target);
    const opened = [];
    const previous = window.ArclightMiniappIntro;
    window.ArclightMiniappIntro = {
      open(key) {
        opened.push(key);
        return { open: false };
      },
    };
    const nextFrame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve));
    const visitFields = () => {
      showPage("fieldsInteractivePage");
      document.querySelector("[data-experimental-miniapp-ok]").click();
    };
    try {
      visitFields();
      showPage("fieldsInteractivePage");
      await nextFrame();
      expect(opened).toEqual(["fields"]);

      showPage("interactiveLearningPage");
      visitFields();
      await nextFrame();
      expect(opened).toEqual(["fields", "fields"]);
    } finally {
      window.ArclightMiniappIntro = previous;
    }
  });

  it("shows the RAPD rotate prompt before the learning notice on a portrait phone", () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 390,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 844,
    });

    showPage("glaucomaRAPDFullSwingInteractive");

    const orientationOverlay = document.getElementById(
      "rapdOrientationNoticeOverlay",
    );
    expect(orientationOverlay).not.toBeNull();
    expect(orientationOverlay.hidden).toBe(false);
    expect(orientationOverlay.textContent).toContain(
      "Rotate your device to landscape",
    );
    expect(
      document.getElementById("experimentalMiniAppNoticeOverlay"),
    ).toBeNull();
    expect(document.body.dataset.rapdMobileLayout).toBe("true");

    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 844,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 390,
    });
    window.dispatchEvent(new Event("resize"));

    expect(orientationOverlay.hidden).toBe(true);
    const learningOverlay = document.getElementById(
      "experimentalMiniAppNoticeOverlay",
    );
    expect(learningOverlay).not.toBeNull();
    expect(learningOverlay.hidden).toBe(false);
    expect(learningOverlay.textContent).toContain(
      "Interactive learning notice",
    );
  });

  it("uses the test instructions instead of the generic learning notice", () => {
    sessionStorage.setItem("rapdExperience:launchMode", "test");
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1024,
    });

    showPage("glaucomaRAPDFullSwingInteractive");

    expect(
      document.querySelector("[data-experimental-miniapp-title]")?.textContent,
    ).toBe("Pupil App Test");
    const body = document.querySelector("[data-experimental-miniapp-body]");
    const next = document.querySelector("[data-experimental-miniapp-ok]");
    const back = document.querySelector("[data-rapd-notice-back]");
    const progress = document.querySelector(".rapd-notice-progress");
    expect(progress.children).toHaveLength(2);
    const heading = document.querySelector(".rapd-notice-heading");
    expect(heading.textContent).toBe("Perform the swinging light test");
    expect(body.textContent).toContain("watch both pupils");
    expect(progress.getAttribute("aria-label")).toBe("Step 1 of 2");
    expect(progress.firstElementChild.classList.contains("is-current")).toBe(
      true,
    );
    expect(next.textContent).toBe("Next");
    next.click();
    expect(progress.getAttribute("aria-label")).toBe("Step 2 of 2");
    expect(progress.lastElementChild.classList.contains("is-current")).toBe(
      true,
    );
    expect(body.textContent).toContain("Choose No RAPD, Left or Right");
    expect(heading.textContent).toBe("Submit your answer");
    expect(body.textContent).toContain(
      "Select Submit answer to see your result",
    );
    expect(
      document.querySelector('[data-rapd-demo="correct"]').textContent,
    ).toMatch(/^Correct\./);
    expect(
      document.querySelector('[data-rapd-demo="incorrect"]').textContent,
    ).toMatch(/^Incorrect\./);
    expect(next.textContent).toBe("Start");
    back.click();
    expect(heading.textContent).toBe("Perform the swinging light test");
  });
});
