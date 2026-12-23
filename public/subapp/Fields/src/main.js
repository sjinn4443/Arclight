const PATIENT_INTRO_CONFIG = {
  holdMs: 900,
  fadeMs: 900,
  collapseDelayMs: 900,
  collapseAnimMs: 500,
  offsetXPx: -14,
  scaleAdjust: 0.97,
  tiltDeg: 1,
  // Relative coordinates based on the source portrait composition.
  // "Subject right eye" is visually on the left side of the image.
  imageSubjectRightEyeRatio: { x: 0.4344, y: 0.383 },
  imageSubjectLeftEyeRatio: { x: 0.5528, y: 0.3815 },
};

function getCenterInContainer(element, container) {
  const elRect = element.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  return {
    x: elRect.left - containerRect.left + elRect.width / 2,
    y: elRect.top - containerRect.top + elRect.height / 2,
  };
}

function alignPatientIntroImage(
  container,
  imageEl,
  rightEyeCircle,
  leftEyeCircle,
) {
  if (!imageEl.naturalWidth || !imageEl.naturalHeight) return false;

  const sourceRightEye = {
    x: PATIENT_INTRO_CONFIG.imageSubjectRightEyeRatio.x * imageEl.naturalWidth,
    y: PATIENT_INTRO_CONFIG.imageSubjectRightEyeRatio.y * imageEl.naturalHeight,
  };
  const sourceLeftEye = {
    x: PATIENT_INTRO_CONFIG.imageSubjectLeftEyeRatio.x * imageEl.naturalWidth,
    y: PATIENT_INTRO_CONFIG.imageSubjectLeftEyeRatio.y * imageEl.naturalHeight,
  };
  const rightEyeCenter = getCenterInContainer(rightEyeCircle, container);
  const leftEyeCenter = getCenterInContainer(leftEyeCircle, container);
  const sourceEyeDelta = sourceLeftEye.x - sourceRightEye.x;
  const targetEyeDelta = leftEyeCenter.x - rightEyeCenter.x;

  if (sourceEyeDelta <= 0 || targetEyeDelta <= 0) return false;

  const scale =
    (targetEyeDelta / sourceEyeDelta) * (PATIENT_INTRO_CONFIG.scaleAdjust || 1);
  const scaledWidth = imageEl.naturalWidth * scale;
  const scaledHeight = imageEl.naturalHeight * scale;
  const leftOffset =
    rightEyeCenter.x -
    sourceRightEye.x * scale +
    (PATIENT_INTRO_CONFIG.offsetXPx || 0);
  const topOffset = rightEyeCenter.y - sourceRightEye.y * scale;

  imageEl.style.width = `${scaledWidth}px`;
  imageEl.style.height = `${scaledHeight}px`;
  imageEl.style.left = `${leftOffset}px`;
  imageEl.style.top = `${topOffset}px`;
  imageEl.style.transform = `rotate(${PATIENT_INTRO_CONFIG.tiltDeg || 0}deg)`;
  return true;
}

function startPatientFacingIntro(onComplete, waitForGuide) {
  const container = document.querySelector(".eye-container");
  const overlay = document.getElementById("patient-overlay");
  const imageEl = document.getElementById("patient-overlay-image");
  const rightEyeCircle = document.getElementById("right-eye");
  const leftEyeCircle = document.getElementById("left-eye");
  const instructionCard = document.querySelector(".instruction-card");

  if (!container || !overlay || !imageEl || !rightEyeCircle || !leftEyeCircle) {
    onComplete?.();
    return;
  }

  let held = waitForGuide;
  let fadeTimer = null;
  let hideTimer = null;
  let collapseTimer = null;
  let collapseEndTimer = null;

  function collapseInstructionCard() {
    if (!instructionCard || instructionCard.classList.contains("is-collapsed"))
      return;
    instructionCard.classList.add("is-collapsing");
    collapseEndTimer = window.setTimeout(() => {
      instructionCard.classList.add("is-collapsed");
    }, PATIENT_INTRO_CONFIG.collapseAnimMs);
  }

  function finishIntro() {
    overlay.classList.remove("is-fading");
    overlay.hidden = true;
    container.classList.remove("eye-container-intro-active");
    onComplete?.();
    collapseTimer = window.setTimeout(
      collapseInstructionCard,
      PATIENT_INTRO_CONFIG.collapseDelayMs,
    );
  }

  function handleResize() {
    if (overlay.hidden) return;
    alignPatientIntroImage(container, imageEl, rightEyeCircle, leftEyeCircle);
  }

  function scheduleFade() {
    if (held || overlay.hidden || hideTimer !== null) return;
    fadeTimer = window.setTimeout(() => {
      overlay.classList.add("is-fading");
    }, PATIENT_INTRO_CONFIG.holdMs);
    hideTimer = window.setTimeout(
      finishIntro,
      PATIENT_INTRO_CONFIG.holdMs + PATIENT_INTRO_CONFIG.fadeMs + 20,
    );
  }

  function playIntro() {
    overlay.hidden = false;
    overlay.classList.toggle("is-held", held);
    overlay.classList.remove("is-fading");
    container.classList.add("eye-container-intro-active");
    handleResize();
    scheduleFade();
  }

  window.addEventListener("arclight:fields-hold", () => {
    held = true;
    window.clearTimeout(fadeTimer);
    window.clearTimeout(hideTimer);
    window.clearTimeout(collapseTimer);
    window.clearTimeout(collapseEndTimer);
    hideTimer = null;
    instructionCard?.classList.remove("is-collapsing", "is-collapsed");
    playIntro();
  });
  window.addEventListener("arclight:fields-start", () => {
    held = false;
    overlay.classList.remove("is-held");
    scheduleFade();
  });
  new ResizeObserver(handleResize).observe(container);
  imageEl.addEventListener("load", handleResize, { once: true });
  playIntro();
}

function initPathwayPhotoToggle() {
  const openButton = document.getElementById("pathway-photo-open");
  const closeButton = document.getElementById("pathway-photo-close");
  const viewport = document.querySelector(".pathway-viewport");
  const canvas = document.getElementById("pathway-canvas");
  const photoView = document.getElementById("pathway-photo-view");
  const photoImage = photoView
    ? photoView.querySelector(".pathway-photo-image")
    : null;

  if (!openButton || !closeButton || !viewport || !canvas || !photoView) return;

  function openPhotoView() {
    canvas.hidden = true;
    photoView.hidden = false;
    viewport.classList.add("photo-mode");
    openButton.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(() => closeButton.focus());
  }

  function closePhotoView(restoreFocus = true) {
    viewport.classList.remove("photo-mode");
    photoView.hidden = true;
    canvas.hidden = false;
    openButton.setAttribute("aria-expanded", "false");
    if (restoreFocus) openButton.focus();
  }

  closePhotoView(false);

  openButton.addEventListener("click", () => {
    if (photoView.hidden) {
      openPhotoView();
      return;
    }
    closePhotoView();
  });
  closeButton.addEventListener("click", closePhotoView);
  if (photoImage) {
    photoImage.addEventListener("click", closePhotoView);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || photoView.hidden) return;
    closePhotoView();
  });
}

let contextAutoCloseTimer = null;

function queueMobileContextAutoClose() {
  const contextPanel = document.getElementById("context-panel");
  if (!contextPanel || !contextPanel.open) return;
  if (!window.matchMedia("(max-width: 420px)").matches) return;

  if (contextAutoCloseTimer) {
    window.clearTimeout(contextAutoCloseTimer);
  }

  contextAutoCloseTimer = window.setTimeout(() => {
    contextPanel.open = false;
    contextAutoCloseTimer = null;
  }, 240);
}

function initMobileContextAutoClose() {
  const contextPanel = document.getElementById("context-panel");
  if (!contextPanel) return;

  contextPanel.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element) || !target.closest(".modifier-option"))
      return;
    queueMobileContextAutoClose();
  });
}

let newAssessmentConfirmTimer = null;

function resetNewAssessmentButton() {
  const button = document.getElementById("new-assessment");
  if (!button) return;
  button.textContent = "New assessment";
  button.dataset.confirming = "false";
  button.classList.remove("is-confirming");
  if (newAssessmentConfirmTimer) {
    window.clearTimeout(newAssessmentConfirmTimer);
    newAssessmentConfirmTimer = null;
  }
}

function hasCurrentAssessmentData() {
  const hasFieldEntry = Array.from(
    document.querySelectorAll(".color-button"),
  ).some(
    (button) => button.dataset.state && button.dataset.state !== "unassessed",
  );
  return (
    hasFieldEntry ||
    (typeof getRapdState === "function" && getRapdState() !== "none") ||
    (typeof hasAnyHistoryModifierSelected === "function" &&
      hasAnyHistoryModifierSelected())
  );
}

function compactFieldPoints(id, label, complete) {
  const points = Array.from(
    document.querySelectorAll("#" + id + " .color-button"),
  );
  const recorded = points.filter(
    (p) => p.dataset.state && p.dataset.state !== "unassessed",
  );
  if (!recorded.length) return label + " unassessed";
  const findings = recorded
    .filter((p) => !complete || p.dataset.state !== "seen")
    .map((p) => p.dataset.position.toUpperCase() + " " + p.dataset.state);
  if (!complete && recorded.length < points.length)
    findings.push(points.length - recorded.length + " unassessed");
  return findings.length ? label + " " + findings.join(", ") : "";
}

function resetAssessment() {
  if (typeof resetFieldAssessment === "function") resetFieldAssessment();
  if (typeof setRapdState === "function") setRapdState("none");
  if (typeof setOnsetState === "function") setOnsetState("none");
  if (typeof setNeuroFlagsState === "function") setNeuroFlagsState("no");
  if (typeof setKnownOldDefectState === "function")
    setKnownOldDefectState("no");
  if (typeof setNightVisionPoorState === "function")
    setNightVisionPoorState("no");
  if (typeof setFlashesCurtainState === "function")
    setFlashesCurtainState("no");
  if (typeof setColourFadeState === "function") setColourFadeState("no");

  const contextPanel = document.getElementById("context-panel");
  if (contextPanel) contextPanel.open = false;
  const calcToggle = document.getElementById("calc-toggle");
  const rawOutput = document.getElementById("output");
  const resultPanel = document.getElementById("result-panel");
  if (calcToggle) {
    calcToggle.setAttribute("aria-expanded", "false");
    calcToggle.classList.remove("is-active");
  }
  if (rawOutput) rawOutput.hidden = true;
  if (resultPanel) resultPanel.classList.remove("is-calc-open");

  const photoView = document.getElementById("pathway-photo-view");
  if (photoView && !photoView.hidden) {
    document.getElementById("pathway-photo-close")?.click();
  }

  refreshAssessmentOutputs();
  resetNewAssessmentButton();
  document.getElementById("menu-close")?.click();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function requestNewAssessment() {
  const button = document.getElementById("new-assessment");
  if (!button) return;
  if (!hasCurrentAssessmentData() || button.dataset.confirming === "true") {
    resetAssessment();
    return;
  }

  button.dataset.confirming = "true";
  button.classList.add("is-confirming");
  button.textContent = "Clear?";
  newAssessmentConfirmTimer = window.setTimeout(resetNewAssessmentButton, 4000);
}

document.addEventListener("DOMContentLoaded", () => {
  const infoIcon = document.getElementById("info-icon");
  const infoClose = document.getElementById("info-close");
  const completeAssessment = document.getElementById("complete-assessment");
  const newAssessment = document.getElementById("new-assessment");
  const mcqController =
    typeof createMcqController === "function" ? createMcqController() : null;

  if (infoIcon) {
    infoIcon.addEventListener("click", () => toggleInfoBox());
  }
  if (infoClose) {
    infoClose.addEventListener("click", () => toggleInfoBox(false));
  }
  document.addEventListener("click", closeIfClickedOutside);

  document.querySelectorAll(".color-button").forEach((button) => {
    button.addEventListener("click", () => cycleColor(button));
  });
  if (typeof initialiseFieldAssessment === "function")
    initialiseFieldAssessment();
  if (
    completeAssessment &&
    typeof markRemainingFieldPointsSeen === "function"
  ) {
    completeAssessment.addEventListener("click", markRemainingFieldPointsSeen);
  }
  if (newAssessment)
    window.ArclightNote?.cancelOnLeave(newAssessment, () => {
      if (newAssessmentConfirmTimer) resetNewAssessmentButton();
    });
  document.getElementById("compactTrigger")?.addEventListener("click", () => {
    if (!hasCurrentAssessmentData()) return;
    const complete = isFieldAssessmentComplete();
    const rapd = getRapdState();
    window.ArclightNote.open([
      complete ? "Fields" : "Fields incomplete",
      document.getElementById("analysis-output").textContent,
      document.getElementById("analysis-site").textContent,
      compactFieldPoints("right-eye", "RE", complete),
      compactFieldPoints("left-eye", "LE", complete),
      rapd !== "none" && "RAPD " + rapd,
      ...getSelectedContextLabels(),
    ]);
  });
  if (newAssessment)
    newAssessment.addEventListener("click", requestNewAssessment);

  if (typeof setRapdState === "function") {
    setRapdState("none");
  }
  document.querySelectorAll(".rapd-segment").forEach((button) => {
    button.addEventListener("click", () => {
      if (typeof setRapdState === "function") {
        setRapdState(button.getAttribute("data-rapd") || "none");
      }
      refreshAssessmentOutputs();
    });
  });

  if (typeof setOnsetState === "function") {
    setOnsetState("none");
  }
  document
    .querySelectorAll("#onset-switch .modifier-option[data-onset]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        if (
          typeof setOnsetState === "function" &&
          typeof getOnsetState === "function"
        ) {
          const target = button.getAttribute("data-onset") || "none";
          const current = getOnsetState();
          setOnsetState(current === target ? "none" : target);
        }
        refreshAssessmentOutputs();
      });
    });

  if (typeof setNeuroFlagsState === "function") {
    setNeuroFlagsState("no");
  }
  document
    .querySelectorAll("#neuro-flags-switch .modifier-option[data-value]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        if (
          typeof setNeuroFlagsState === "function" &&
          typeof getNeuroFlagsState === "function"
        ) {
          const next = getNeuroFlagsState() === "yes" ? "no" : "yes";
          setNeuroFlagsState(next);
        }
        refreshAssessmentOutputs();
      });
    });

  if (typeof setKnownOldDefectState === "function") {
    setKnownOldDefectState("no");
  }
  document
    .querySelectorAll("#old-defect-switch .modifier-option[data-value]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        if (
          typeof setKnownOldDefectState === "function" &&
          typeof getKnownOldDefectState === "function"
        ) {
          const next = getKnownOldDefectState() === "yes" ? "no" : "yes";
          setKnownOldDefectState(next);
        }
        refreshAssessmentOutputs();
      });
    });

  if (typeof setNightVisionPoorState === "function") {
    setNightVisionPoorState("no");
  }
  document
    .querySelectorAll("#night-vision-switch .modifier-option[data-value]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        if (
          typeof setNightVisionPoorState === "function" &&
          typeof getNightVisionPoorState === "function"
        ) {
          const next = getNightVisionPoorState() === "yes" ? "no" : "yes";
          setNightVisionPoorState(next);
        }
        refreshAssessmentOutputs();
      });
    });

  if (typeof setFlashesCurtainState === "function") {
    setFlashesCurtainState("no");
  }
  document
    .querySelectorAll("#flashes-curtain-switch .modifier-option[data-value]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        if (
          typeof setFlashesCurtainState === "function" &&
          typeof getFlashesCurtainState === "function"
        ) {
          const next = getFlashesCurtainState() === "yes" ? "no" : "yes";
          setFlashesCurtainState(next);
        }
        refreshAssessmentOutputs();
      });
    });

  if (typeof setColourFadeState === "function") {
    setColourFadeState("no");
  }
  document
    .querySelectorAll("#colour-fade-switch .modifier-option[data-value]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        if (
          typeof setColourFadeState === "function" &&
          typeof getColourFadeState === "function"
        ) {
          const next = getColourFadeState() === "yes" ? "no" : "yes";
          setColourFadeState(next);
        }
        refreshAssessmentOutputs();
      });
    });

  if (typeof initResultModeToggle === "function") {
    initResultModeToggle();
  }

  if (mcqController && typeof mcqController.init === "function") {
    mcqController.init();
  }

  initPathwayPhotoToggle();
  initMobileContextAutoClose();
  if (typeof setSectionLocksEnabled === "function") {
    setSectionLocksEnabled(false);
  }

  refreshAssessmentOutputs();
  const waitForGuide =
    window.top === window
      ? document.body.dataset.miniappIntro === "fields"
      : !!window.frameElement?.closest("#fieldsInteractivePage");
  startPatientFacingIntro(() => {
    if (typeof setSectionLocksEnabled === "function") {
      setSectionLocksEnabled(true);
    }

    refreshAssessmentOutputs();
  }, waitForGuide);
});
