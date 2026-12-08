import { isAcdTestLaunch } from "./acdTest.js";
import {
  getRapdDilationTarget,
  getRapdDirectResponseRatio,
} from "./rapdCases.js";
import {
  CONSTRICT_MIN,
  DILATE_MAX,
  RAPD_PULSE_WITH_LATENCY_MS,
  createEyeState,
  getEyeScale,
  updateEyeDesiredWithLatency,
} from "./rapdPupilResponse.js";

const FLOW_ACK_KEY = "experimentalMiniAppNotice:ack";
const ROUTES_WITH_EXPERIMENTAL_SUBPAGES = new Set([
  "videos",
  "glaucomaScrollImages",
]);

const EXPERIMENTAL_HUB_PAGE_IDS = new Set([]);
const MORPH_PAGE_ID = "morphSimulatorPage";

const EXPERIMENTAL_MINI_APP_PAGE_IDS = new Set([
  "fundalReflexSimulatorPage",
  MORPH_PAGE_ID,
  "traumaInteractivePage",
  "glaucomaACDInteractive",
  "amslerInteractivePage",
  "miresPage",
  "glaucomaSimulatorPage",
  "glaucoma3DInteractivePage",
  "fieldsInteractivePage",
  "refractInteractivePage",
  "sauronInteractivePage",
  "discsInteractivePage",
  "swollenDiscsInteractivePage",
  "glaucomaRAPDFullSwingInteractive",
  "squintPalsySimulatorPage",
  "cataractSimulatorPage",
]);

const EXPERIMENTAL_PAGE_IDS = new Set([
  ...EXPERIMENTAL_HUB_PAGE_IDS,
  ...EXPERIMENTAL_MINI_APP_PAGE_IDS,
]);

const OVERLAY_ID = "experimentalMiniAppNoticeOverlay";
const BODY_OPEN_ATTR = "data-experimental-miniapp-notice-open";
const RAPD_PAGE_ID = "glaucomaRAPDFullSwingInteractive";
const RAPD_ORIENTATION_OVERLAY_ID = "rapdOrientationNoticeOverlay";
const RAPD_MOBILE_LAYOUT_ATTR = "data-rapd-mobile-layout";
const RAPD_ORIENTATION_OPEN_ATTR = "data-rapd-orientation-notice-open";
const EMBEDDED_GUIDES = {
  fundalReflexSimulatorPage: ["fundal", ".fundal-light-probe__handle"],
  glaucomaSimulatorPage: ["glaucoma", ".top-content button"],
  squintPalsySimulatorPage: ["squint", "#sidebar-toggle"],
  fieldsInteractivePage: ["fields", "#field-entry-panel [data-position]"],
  [MORPH_PAGE_ID]: ["morph", "#cataractSlider"],
  cataractSimulatorPage: ["cataractFacilitator", "#onset-gradual"],
  amslerInteractivePage: ["amsler", "#reTab"],
  glaucoma3DInteractivePage: ["glaucoma3d", "#canvas"],
  miresPage: ["mires", "#separationSlider"],
  refractInteractivePage: ["refract", "#age"],
  sauronInteractivePage: ["sauron", ".ret-eye-button"],
  discsInteractivePage: ["discs", "#arclightTab"],
  swollenDiscsInteractivePage: ["swollenDiscs", ".condition-button"],
  traumaInteractivePage: ["trauma", "#acuitySelect"],
};
const PAGE_GUIDES = {
  glaucomaACDInteractive: "acd",
};

let initialized = false;
let currentTargetId = null;
let guidedTargetId = null;
let guideDialog = null;
let overlayEl = null;
let titleEl = null;
let bodyEl = null;
let demoEl = null;
let okBtnEl = null;
let backBtnEl = null;
let rapdStep = 0;
let rapdMobileSession = false;
let orientationOverlayEl = null;
let rapdDemoAnimations = [];

function stopRapdExamDemo() {
  rapdDemoAnimations.forEach((animation) => animation.cancel());
  rapdDemoAnimations = [];
}

function playRapdExamDemo() {
  stopRapdExamDemo();
  if (
    demoEl?.hidden !== false ||
    overlayEl?.hidden ||
    demoEl.dataset.step !== "perform" ||
    !demoEl.animate ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;

  const betterEye = 35.8;
  const affectedEye = 65.6;
  const severity = 2;
  const affectedMin =
    DILATE_MAX -
    (DILATE_MAX - CONSTRICT_MIN) * getRapdDirectResponseRatio(severity);
  const duration = 6400;
  const swingOut = 1900;
  const reachAffected = 2140;
  const swingBack = 4150;
  const reachBetter = 4390;
  const pupils = [createEyeState(0.61, -1500), createEyeState(2.14, -1500)];
  const positions = [];
  const pupilFrames = pupils.map(() => []);
  let affectedSince = null;

  for (let time = -1500; time <= duration; time += 10) {
    const progress =
      time < swingBack
        ? Math.max(
            0,
            Math.min(1, (time - swingOut) / (reachAffected - swingOut)),
          )
        : 1 - Math.min(1, (time - swingBack) / (reachBetter - swingBack));
    const position =
      betterEye +
      ((affectedEye - betterEye) * (1 - Math.cos(Math.PI * progress))) / 2;
    const onAffected = Math.abs(position - affectedEye) < 1.2;
    const onBetter = Math.abs(position - betterEye) < 1.2;
    affectedSince = onAffected ? (affectedSince ?? time) : null;
    const staysConstricted =
      onAffected && time - affectedSince < RAPD_PULSE_WITH_LATENCY_MS;
    for (const pupil of pupils) {
      updateEyeDesiredWithLatency(
        pupil,
        onBetter || staysConstricted,
        time,
        onAffected ? affectedMin : CONSTRICT_MIN,
        onAffected && !staysConstricted
          ? getRapdDilationTarget(severity)
          : DILATE_MAX,
      );
    }
    if (time < 0) continue;
    positions.push({ left: `${position}%` });
    pupils.forEach((pupil, index) => {
      pupilFrames[index].push({ scale: String(getEyeScale(pupil, time, 0)) });
    });
  }

  const options = { duration, iterations: Infinity };
  demoEl
    .querySelectorAll(".rapd-demo-exam-beam, .rapd-test-notice-demo__torch")
    .forEach((element) =>
      rapdDemoAnimations.push(element.animate(positions, options)),
    );
  demoEl.querySelectorAll(".rapd-demo-pupil").forEach((element, index) => {
    rapdDemoAnimations.push(element.animate(pupilFrames[index], options));
  });
}

function isExperimentalPageId(id) {
  return EXPERIMENTAL_PAGE_IDS.has(String(id || "").trim());
}

function isHubPageId(id) {
  return EXPERIMENTAL_HUB_PAGE_IDS.has(String(id || "").trim());
}

async function returnToInteractiveLearning() {
  const navigation = await import("./navigation.js");
  return navigation.returnToInteractiveLearning();
}

function readAck() {
  try {
    return sessionStorage.getItem(FLOW_ACK_KEY) === "1";
  } catch {
    return false;
  }
}

function writeAck(value) {
  try {
    if (value) {
      sessionStorage.setItem(FLOW_ACK_KEY, "1");
    } else {
      sessionStorage.removeItem(FLOW_ACK_KEY);
    }
  } catch {
    void 0;
  }
}

function resolveLanguage() {
  const fromI18n = String(window.I18N?.getLanguage?.() || "").trim();
  if (fromI18n) return fromI18n.toLowerCase();

  const fromStorage = String(localStorage.getItem("prefLang") || "").trim();
  if (fromStorage) return fromStorage.toLowerCase();

  const fromHtml = String(
    document.documentElement.getAttribute("lang") || "",
  ).trim();
  return fromHtml.toLowerCase() || "en";
}

function noticeText(key, fallback) {
  return window.I18N?.t?.(`i18nExtra.${key}`, fallback) || fallback;
}

function getCopy(targetId) {
  const lang = resolveLanguage();
  const korean = lang === "ko" || lang === "korean";
  const hubPage = isHubPageId(targetId);
  let rapdTest = false;
  if (targetId === RAPD_PAGE_ID) {
    try {
      rapdTest = sessionStorage.getItem("rapdExperience:launchMode") === "test";
    } catch {
      rapdTest = false;
    }
  }

  if (rapdTest) {
    const action = rapdStep === 0 ? "Next" : "Start";
    return {
      title: noticeText("interactive_notice_rapd_title", "Pupil App Test"),
      heading:
        rapdStep === 0
          ? noticeText(
              "interactive_notice_rapd_perform_title",
              korean ? "교대 조명 검사하기" : "Perform the swinging light test",
            )
          : noticeText(
              "interactive_notice_rapd_choose_title",
              korean ? "답 제출하기" : "Submit your answer",
            ),
      body:
        rapdStep === 0
          ? noticeText(
              "interactive_notice_rapd_perform",
              korean
                ? "한쪽 눈에서 다른 쪽 눈으로 빛을 옮기며 두 동공을 관찰하세요."
                : "Swing the light from one eye to the other and watch both pupils.",
            )
          : noticeText(
              "interactive_notice_rapd_choose",
              korean
                ? "RAPD 없음, 왼쪽 또는 오른쪽을 선택하세요. RAPD가 있으면 1(경도), 2(중등도) 또는 3(중증)을 선택한 뒤 답을 제출하세요."
                : "Choose No RAPD, Left or Right. If there is an RAPD, choose 1 (mild), 2 (moderate) or 3 (severe). Select Submit answer to see your result, then choose Next.",
            ),
      button: window.I18N?.translateLiteral?.(action) || action,
      demo: true,
    };
  }

  if (korean) {
    return hubPage
      ? {
          title: "인터랙티브 학습 안내",
          body: "이 인터랙티브 미니앱들은 실험용이며 학습 목적으로만 사용된다는 점을 이해합니다.\n실제 진단이나 진단 확인 목적으로 사용하면 안 됩니다.",
          button: "이해했습니다. 계속",
        }
      : {
          title: "인터랙티브 학습 안내",
          body: "이 인터랙티브 미니앱은 실험용이며 학습 목적으로만 사용된다는 점을 이해합니다.\n실제 진단이나 진단 확인 목적으로 사용하면 안 됩니다.",
          button: "이해했습니다. 계속",
        };
  }

  return {
    title: noticeText(
      "interactive_notice_title",
      "Interactive learning notice",
    ),
    body: hubPage
      ? noticeText(
          "interactive_notice_plural_body",
          "I understand these interactive mini apps are experimental and for learning only.\n\nThey must not be used to make or confirm a diagnosis.",
        )
      : noticeText(
          "interactive_notice_single_body",
          "I understand this interactive mini app is experimental and for learning only.\n\nIt must not be used to make or confirm a diagnosis.",
        ),
    button: noticeText("interactive_notice_understood", "Understood"),
  };
}

function setOpenState(isOpen) {
  if (!document.body) return;
  if (isOpen) {
    document.body.setAttribute(BODY_OPEN_ATTR, "true");
  } else {
    document.body.removeAttribute(BODY_OPEN_ATTR);
  }
}

function mediaMatches(query) {
  try {
    return window.matchMedia?.(query)?.matches === true;
  } catch {
    return false;
  }
}

function isPhoneSizedDevice() {
  const viewportWidth = Number(window.innerWidth) || 0;
  const screenWidth = Number(window.screen?.width) || viewportWidth;
  const screenHeight =
    Number(window.screen?.height) || Number(window.innerHeight);
  const shortestScreenSide = Math.min(screenWidth, screenHeight);

  return (
    viewportWidth <= 600 ||
    (mediaMatches("(pointer: coarse)") && shortestScreenSide <= 600)
  );
}

function isPortraitViewport() {
  if (mediaMatches("(orientation: portrait)")) return true;
  return (Number(window.innerHeight) || 0) > (Number(window.innerWidth) || 0);
}

function setRapdMobileLayout(isActive) {
  rapdMobileSession = isActive;
  if (!document.body) return;
  if (isActive) {
    document.body.setAttribute(RAPD_MOBILE_LAYOUT_ATTR, "true");
  } else {
    document.body.removeAttribute(RAPD_MOBILE_LAYOUT_ATTR);
  }
}

function ensureOrientationOverlay() {
  if (orientationOverlayEl && document.body?.contains(orientationOverlayEl)) {
    return orientationOverlayEl;
  }

  orientationOverlayEl = document.getElementById(RAPD_ORIENTATION_OVERLAY_ID);
  if (orientationOverlayEl || !document.body) return orientationOverlayEl;

  orientationOverlayEl = document.createElement("div");
  orientationOverlayEl.id = RAPD_ORIENTATION_OVERLAY_ID;
  orientationOverlayEl.hidden = true;
  orientationOverlayEl.setAttribute("role", "dialog");
  orientationOverlayEl.setAttribute("aria-modal", "true");
  orientationOverlayEl.setAttribute("aria-label", "");

  const content = document.createElement("div");
  content.className = "rapd-orientation-notice";

  const animation = document.createElement("div");
  animation.className = "rapd-orientation-notice__animation";
  animation.setAttribute("aria-hidden", "true");

  const phone = document.createElement("span");
  phone.className = "rapd-orientation-notice__phone";

  const arrow = document.createElement("span");
  arrow.className = "rapd-orientation-notice__arrow";

  const text = document.createElement("p");
  text.className = "rapd-orientation-notice__text";
  text.textContent = "";

  animation.append(phone, arrow);
  content.append(animation, text);
  orientationOverlayEl.appendChild(content);
  document.body.appendChild(orientationOverlayEl);
  return orientationOverlayEl;
}

function openOrientationNotice() {
  const orientationOverlay = ensureOrientationOverlay();
  if (!orientationOverlay) return;
  const message = noticeText(
    "interactive_notice_rotate_landscape",
    "Rotate your device to landscape",
  );
  orientationOverlay.setAttribute("aria-label", message);
  const text = orientationOverlay.querySelector(
    ".rapd-orientation-notice__text",
  );
  if (text) text.textContent = message;
  closeNotice();
  orientationOverlay.hidden = false;
  document.body?.setAttribute(RAPD_ORIENTATION_OPEN_ATTR, "true");
}

function closeOrientationNotice() {
  if (orientationOverlayEl) orientationOverlayEl.hidden = true;
  document.body?.removeAttribute(RAPD_ORIENTATION_OPEN_ATTR);
}

function ensureOverlay() {
  if (overlayEl && document.body?.contains(overlayEl)) return overlayEl;

  overlayEl = document.getElementById(OVERLAY_ID);
  if (overlayEl) {
    titleEl = overlayEl.querySelector("[data-experimental-miniapp-title]");
    bodyEl = overlayEl.querySelector("[data-experimental-miniapp-body]");
    demoEl = overlayEl.querySelector("[data-rapd-test-notice-demo]");
    okBtnEl = overlayEl.querySelector("[data-experimental-miniapp-ok]");
    backBtnEl = overlayEl.querySelector("[data-rapd-notice-back]");
    return overlayEl;
  }

  if (!document.body) return null;

  overlayEl = document.createElement("div");
  overlayEl.id = OVERLAY_ID;
  overlayEl.hidden = true;
  overlayEl.setAttribute("role", "dialog");
  overlayEl.setAttribute("aria-modal", "true");
  overlayEl.setAttribute("aria-labelledby", "experimentalMiniAppNoticeTitle");
  overlayEl.setAttribute("aria-describedby", "experimentalMiniAppNoticeBody");

  const modal = document.createElement("div");
  modal.className = "guest-modal experimental-miniapp-modal";

  titleEl = document.createElement("h2");
  titleEl.id = "experimentalMiniAppNoticeTitle";
  titleEl.className = "guest-modal__title experimental-miniapp-modal__title";
  titleEl.setAttribute("data-experimental-miniapp-title", "");

  const progress = document.createElement("div");
  progress.className = "miniapp-intro__dots rapd-notice-progress";
  progress.setAttribute("role", "img");
  progress.append(
    document.createElement("span"),
    document.createElement("span"),
  );

  bodyEl = document.createElement("p");
  bodyEl.id = "experimentalMiniAppNoticeBody";
  bodyEl.className = "guest-modal__text experimental-miniapp-modal__text";
  bodyEl.setAttribute("data-experimental-miniapp-body", "");

  demoEl = document.createElement("div");
  demoEl.className = "rapd-test-notice-demo";
  demoEl.setAttribute("data-rapd-test-notice-demo", "");
  demoEl.setAttribute("aria-hidden", "true");
  demoEl.innerHTML = `
    <div class="rapd-test-notice-demo__stage">
      <strong>Question 1 of 10</strong>
      <div class="rapd-test-notice-demo__answer">
      <div class="rapd-test-notice-demo__side">
        <span data-rapd-demo="no-rapd">No RAPD</span><span data-rapd-demo="left">Left</span><span data-rapd-demo="right">Right</span>
      </div>
      <div class="rapd-test-notice-demo__severity">
        <small data-rapd-demo="mild">Mild</small>
        <div class="rapd-demo-severity-steps">
          <span>1</span>
          <span>2</span>
          <span>3</span>
        </div>
        <small data-rapd-demo="severe">Severe</small>
      </div>
      <div class="rapd-demo-submit"><span data-rapd-demo="submit">Submit answer</span></div>
      <i class="rapd-demo-cursor"></i>
      </div>
      <div class="rapd-test-notice-demo__scene" aria-hidden="true">
        <div class="rapd-test-notice-demo__eyes">
          <img src="/guide-previews/rapd-face.webp" alt="" />
          <i class="rapd-demo-pupil rapd-demo-pupil--right"></i>
          <i class="rapd-demo-pupil rapd-demo-pupil--left"></i>
        </div>
        <i class="rapd-demo-exam-beam"></i>
        <img class="rapd-test-notice-demo__torch" src="/images/learning/GlaucomaRAPD/arclight.webp" alt="" />
      </div>
    </div>
    <div class="rapd-demo-result">
      <div class="rapd-demo-result__card">
        <b data-rapd-demo="result">Result</b>
        <div class="rapd-demo-result__feedback">
          <span class="is-correct" data-rapd-demo="correct">Correct. The answer is Left Moderate RAPD.</span>
          <span class="is-incorrect" data-rapd-demo="incorrect">Incorrect. The correct answer is Right Moderate RAPD.</span>
        </div>
        <span class="rapd-demo-result__next" data-rapd-demo="next">Next</span>
      </div>
    </div>`;

  okBtnEl = document.createElement("button");
  okBtnEl.type = "button";
  okBtnEl.className =
    "guest-modal__cta btn-primary experimental-miniapp-modal__cta";
  okBtnEl.setAttribute("data-experimental-miniapp-ok", "");
  okBtnEl.addEventListener("click", () => {
    if (!demoEl.hidden && rapdStep === 0) {
      rapdStep = 1;
      renderCopy(currentTargetId);
      return;
    }
    writeAck(true);
    closeNotice();
    showPageGuide(currentTargetId);
    if (!demoEl.hidden) {
      document
        .querySelector(`#${RAPD_PAGE_ID} [data-rapd-patient-side]`)
        ?.focus({ preventScroll: true });
    }
  });

  backBtnEl = document.createElement("button");
  backBtnEl.type = "button";
  backBtnEl.className = "rapd-notice-back";
  backBtnEl.setAttribute("data-rapd-notice-back", "");
  backBtnEl.addEventListener("click", () => {
    if (!demoEl.hidden && rapdStep === 1) {
      rapdStep = 0;
      renderCopy(currentTargetId);
      return;
    }
    closeNotice();
    void returnToInteractiveLearning();
  });
  const actions = document.createElement("div");
  actions.className = "experimental-miniapp-modal__actions";
  actions.append(backBtnEl, okBtnEl);

  modal.appendChild(titleEl);
  modal.appendChild(progress);
  modal.appendChild(demoEl);
  const counter = document.createElement("p");
  counter.className = "rapd-notice-step";
  counter.hidden = true;
  counter.setAttribute("aria-hidden", "true");
  modal.appendChild(counter);
  const heading = document.createElement("h3");
  heading.id = "rapdNoticeHeading";
  heading.className = "rapd-notice-heading";
  heading.hidden = true;
  modal.appendChild(heading);
  modal.appendChild(bodyEl);
  modal.appendChild(actions);
  overlayEl.appendChild(modal);
  overlayEl.addEventListener("keydown", (event) => {
    if (demoEl.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeNotice();
      void returnToInteractiveLearning();
    } else if (event.key === "Tab") {
      event.preventDefault();
      (document.activeElement === okBtnEl ? backBtnEl : okBtnEl).focus();
    }
  });
  document.body.appendChild(overlayEl);

  return overlayEl;
}

function renderCopy(targetId) {
  const overlay = ensureOverlay();
  if (!overlay || !titleEl || !bodyEl || !okBtnEl) return;

  const copy = getCopy(targetId);
  titleEl.textContent = copy.title;
  bodyEl.textContent = copy.body;
  const heading = overlay.querySelector(".rapd-notice-heading");
  if (heading) {
    heading.hidden = !copy.heading;
    heading.textContent = copy.heading || "";
    overlay.setAttribute(
      "aria-labelledby",
      copy.heading ? heading.id : titleEl.id,
    );
  }
  if (demoEl) demoEl.hidden = copy.demo !== true;
  if (demoEl && copy.demo)
    demoEl.dataset.step = rapdStep === 0 ? "perform" : "answer";
  overlay.classList.toggle("has-rapd-demo", copy.demo === true);
  const progress = overlay.querySelector(".rapd-notice-progress");
  if (progress) {
    progress.hidden = copy.demo !== true;
    const step = rapdStep + 1;
    progress.setAttribute(
      "aria-label",
      window.I18N?.t?.("cataractQuiz.stepOf", `Step ${step} of 2`, {
        step,
        total: 2,
      }) || `Step ${step} of 2`,
    );
    Array.from(progress.children).forEach((dot, index) => {
      dot.classList.toggle("is-current", index === rapdStep);
    });
  }
  const counter = overlay.querySelector(".rapd-notice-step");
  if (counter) {
    counter.hidden = !copy.demo;
    counter.textContent = progress?.getAttribute("aria-label") || "";
  }
  if (backBtnEl) {
    backBtnEl.textContent = window.I18N?.translateLiteral?.("Back") || "Back";
    backBtnEl.hidden = copy.demo !== true;
  }
  okBtnEl.textContent = copy.button;
  if (demoEl && copy.demo === true) {
    const labels = {
      "no-rapd": noticeText("interactive_notice_no_rapd", "No RAPD"),
      left: noticeText("interactive_notice_left", "Left"),
      right: noticeText("interactive_notice_right", "Right"),
      mild: noticeText("interactive_notice_mild", "Mild"),
      severe: noticeText("interactive_notice_severe", "Severe"),
      submit: noticeText("interactive_notice_submit_answer", "Submit answer"),
      result: window.I18N?.translateLiteral?.("Result") || "Result",
      next: window.I18N?.translateLiteral?.("Next") || "Next",
    };
    Object.entries(labels).forEach(([name, value]) => {
      const element = demoEl.querySelector(`[data-rapd-demo="${name}"]`);
      if (element?.firstChild) element.firstChild.nodeValue = value;
    });
    const question = demoEl.querySelector("strong");
    if (question) {
      question.textContent = noticeText(
        "interactive_notice_question_progress",
        "Question 1 of 10",
      );
    }
  }
  playRapdExamDemo();
}

function openNotice(targetId) {
  const overlay = ensureOverlay();
  if (!overlay) return;

  if (overlay.hidden) rapdStep = 0;
  currentTargetId = targetId;
  renderCopy(targetId);
  overlay.hidden = false;
  setOpenState(true);
  playRapdExamDemo();
  okBtnEl?.focus?.({ preventScroll: true });
}

function closeNotice() {
  const overlay = overlayEl;
  if (!overlay) return;
  stopRapdExamDemo();
  overlay.hidden = true;
  setOpenState(false);
}

function clearAckAndClose() {
  currentTargetId = null;
  resetPageGuide();
  closeOrientationNotice();
  setRapdMobileLayout(false);
  writeAck(false);
  closeNotice();
}

function embeddedGuideOptions(targetId, frame, focusSelector) {
  let level;
  try {
    const launcher = JSON.parse(
      sessionStorage.getItem("interactiveLearning:returnTarget"),
    );
    if (launcher?.routeName === "medicalStudentsWorkshop")
      level = "intermediate";
    else if (
      targetId !== MORPH_PAGE_ID &&
      ["primary", "intermediate", "advanced"].includes(launcher?.level)
    )
      level = launcher.level;
  } catch {
    // The guide supplies a default for direct entry.
  }
  return {
    level,
    onStart() {
      if (targetId === "fieldsInteractivePage") {
        frame.contentWindow?.dispatchEvent(new Event("arclight:fields-start"));
      }
    },
    async onBack() {
      const navigation = await import("./navigation.js");
      return navigation.returnFromEmbeddedMiniApp();
    },
    onClose() {
      if (currentTargetId !== targetId || !frame?.isConnected) return;
      frame.contentDocument
        ?.querySelector(focusSelector)
        ?.focus({ preventScroll: true });
    },
  };
}

function showPageGuide(targetId) {
  const [guide, focusSelector] = EMBEDDED_GUIDES[targetId] ?? [
    PAGE_GUIDES[targetId],
  ];
  if (!guide || guidedTargetId === targetId) return;
  const page = document.getElementById(targetId);
  const frame = focusSelector ? page?.querySelector("iframe") : null;
  const openGuide = async () => {
    if (targetId === "fieldsInteractivePage") {
      const portrait = frame?.contentDocument?.getElementById(
        "patient-overlay-image",
      );
      await portrait?.decode?.().catch(() => {});
    }
    if (
      page?.getClientRects().length &&
      getComputedStyle(page).visibility === "visible" &&
      (!frame || frame.contentDocument?.querySelector(focusSelector)) &&
      currentTargetId === targetId &&
      guidedTargetId !== targetId &&
      overlayEl?.hidden !== false
    ) {
      const guideKey = guide === "acd" && isAcdTestLaunch() ? "acdTest" : guide;
      const options = frame
        ? embeddedGuideOptions(targetId, frame, focusSelector)
        : {
            onBack: returnToInteractiveLearning,
            onStart() {
              if (guideKey === "acdTest")
                page.querySelector("#acdStage")?.focus();
            },
          };
      if (targetId === "fieldsInteractivePage") {
        frame?.contentWindow?.dispatchEvent(new Event("arclight:fields-hold"));
      }
      guideDialog = window.ArclightMiniappIntro?.open(guideKey, options);
      if (guideDialog) guidedTargetId = targetId;
    }
  };
  requestAnimationFrame(() => {
    if (frame && !frame.contentDocument?.querySelector(focusSelector)) {
      frame.addEventListener("load", openGuide, { once: true });
    } else {
      openGuide();
    }
  });
}

function resetPageGuide() {
  if (guideDialog?.open) guideDialog.close();
  guideDialog = null;
  guidedTargetId = null;
}

function showInteractiveNoticeIfNeeded(targetId) {
  if (targetId === RAPD_PAGE_ID) {
    try {
      if (sessionStorage.getItem("rapdExperience:launchMode") === "test") {
        openNotice(targetId);
        return;
      }
    } catch {
      void 0;
    }
  }
  if (readAck()) {
    closeNotice();
    showPageGuide(targetId);
    return;
  }
  openNotice(targetId);
}

function syncRapdOrientationFlow() {
  if (currentTargetId !== RAPD_PAGE_ID || !rapdMobileSession) return;

  if (isPortraitViewport()) {
    openOrientationNotice();
    return;
  }

  closeOrientationNotice();
  showInteractiveNoticeIfNeeded(RAPD_PAGE_ID);
}

function processPageShown(targetId) {
  if (!targetId) return;

  if (!isExperimentalPageId(targetId)) {
    clearAckAndClose();
    return;
  }

  if (targetId !== RAPD_PAGE_ID) {
    closeOrientationNotice();
    setRapdMobileLayout(false);
  } else if (currentTargetId !== RAPD_PAGE_ID) {
    setRapdMobileLayout(isPhoneSizedDevice());
  }

  if (currentTargetId !== targetId) resetPageGuide();
  currentTargetId = targetId;
  if (targetId === RAPD_PAGE_ID && rapdMobileSession) {
    syncRapdOrientationFlow();
    return;
  }

  showInteractiveNoticeIfNeeded(targetId);
}

function processRouteLoaded(routeName) {
  if (!routeName) return;
  if (routeName !== "glaucomaScrollImages") {
    try {
      sessionStorage.removeItem("acdExperience:launchMode");
    } catch {}
  }
  if (ROUTES_WITH_EXPERIMENTAL_SUBPAGES.has(routeName)) return;
  clearAckAndClose();
}

function handlePageShown(event) {
  processPageShown(String(event?.detail?.id || "").trim());
}

function handleRouteLoaded(event) {
  processRouteLoaded(String(event?.detail?.routeName || "").trim());
}

function handleLanguageUpdated() {
  if (!currentTargetId || overlayEl?.hidden !== false) return;
  renderCopy(currentTargetId);
}

function handleViewportChanged() {
  syncRapdOrientationFlow();
}

export function initializeExperimentalMiniAppNotice() {
  if (initialized) return;
  initialized = true;

  document.addEventListener("page:shown", handlePageShown);
  window.addEventListener("page:loaded", handleRouteLoaded);
  document.addEventListener("language:updated", handleLanguageUpdated);
  window.addEventListener("resize", handleViewportChanged, { passive: true });
  window.addEventListener("orientationchange", handleViewportChanged, {
    passive: true,
  });
}

export function showExperimentalMiniAppNoticeForPage(targetId) {
  processPageShown(String(targetId || "").trim());
}

export function clearExperimentalMiniAppNoticeForRoute(routeName) {
  processRouteLoaded(String(routeName || "").trim());
}

export function resetExperimentalMiniAppNoticeForTests() {
  document.removeEventListener("page:shown", handlePageShown);
  window.removeEventListener("page:loaded", handleRouteLoaded);
  document.removeEventListener("language:updated", handleLanguageUpdated);
  window.removeEventListener("resize", handleViewportChanged);
  window.removeEventListener("orientationchange", handleViewportChanged);
  initialized = false;
  rapdStep = 0;
  currentTargetId = null;
  stopRapdExamDemo();
  resetPageGuide();
  rapdMobileSession = false;
  writeAck(false);
  setOpenState(false);
  closeOrientationNotice();
  setRapdMobileLayout(false);
  overlayEl?.remove?.();
  orientationOverlayEl?.remove?.();
  overlayEl = null;
  orientationOverlayEl = null;
  titleEl = null;
  bodyEl = null;
  demoEl = null;
  okBtnEl = null;
}
