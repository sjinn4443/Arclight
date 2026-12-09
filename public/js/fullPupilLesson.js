import { setLessonProgress } from "./lessonProgress.js";
import {
  ADIE,
  HORNER,
  THIRD_NERVE,
  THIRD_NERVE_APPEARANCE,
  buildPupilCases,
} from "./fullPupilCases.js";

export const FULL_PUPIL_PAGE_ID = "fullPupilAppPage";

// The room and the patient sprite sheets use coordinates from BigPupilAppPpl.pdf.
const ASSETS = "images/full-pupil/";
const WIDTH = 595.276;
const HEIGHT = 841.89;
// The extra face goes below the glasses in both sprite sheets.
const THIRD_NERVE_SPRITE_ROW = 560;
const CLOSE_UP = { x: 40, y: 112, width: 515, height: 171, scale: 2.65 };
const DETAIL_SCALE = 6;
const DOCK = { x: 125, y: 782 };
const DOCK_AIM = { x: DOCK.x, y: 730 };

const INTRO_STEPS = [
  {
    demo: "controls",
    title: "Click on the circles",
    hint: "The white circles let you use the tools and examine the patient.",
  },
  {
    demo: "overview",
    title: "Examine pupils",
    hint: "Observe the pupils, check the direct light response and do the swinging light test before you answer.",
  },
  {
    demo: "observe",
    title: "Observation",
    hint: "Select the white circle beside the eye to zoom in. Compare the colour, size and shape of both pupils.",
  },
  {
    demo: "direct",
    title: "Direct light response",
    hint: "Shine Arclight into one eye for a few seconds. Watch how quickly that pupil gets smaller, then try the other eye.",
  },
  {
    demo: "swing",
    title: "Swinging light test",
    hint: "Ask the patient to look far away. Hold the light on each eye for two to three seconds. Move it quickly between the eyes and watch both pupils.",
  },
  {
    demo: "answer",
    title: "Submit answers",
    hint: "Choose the signs, diagnosis and action.",
  },
];

const SIGN_QUESTIONS = ["observation", "direct", "swing"];
const CASE_POINTS = 3;
let assetRequest;
let activeLesson;

function loadImage(file) {
  const img = new Image();
  img.src = ASSETS + file;
  return img.decode().then(() => img);
}

function loadAssets() {
  assetRequest ??= Promise.all([
    loadImage("room.webp"),
    loadImage("switch-off.webp"),
    loadImage("arclight.webp"),
    loadImage("arclight-held.webp"),
    fetch(ASSETS + "patients.json").then(async (response) => {
      if (!response.ok) throw new Error("Could not load the pupil cases");
      const patients = await response.json();
      return Promise.all(
        patients.map(async (patient, i) => ({
          ...patient,
          image: await loadImage(`patient-${i + 1}.webp`),
          detailFile: `patient-detail-${i + 1}.webp`,
        })),
      );
    }),
  ])
    .then(([room, switchOff, device, heldDevice, patients]) => ({
      room,
      switchOff,
      device,
      heldDevice,
      patients,
    }))
    .catch((error) => {
      assetRequest = null;
      throw error;
    });
  return assetRequest;
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const easeInOut = (p) => 0.5 - 0.5 * Math.cos(Math.PI * p);

// The PDF places the Horner pupil on screen left and the Adie pupil on screen
// right. The other eye retains its direct and consensual light responses.
function pupilTarget({ adieEye, hornerEye, roomOn, lit, weakLight }) {
  if (adieEye) return lit ? 0.74 : 1;
  if (weakLight) return 0.94;
  if (lit) return hornerEye ? 0.71 : 0.63;
  if (roomOn) return hornerEye ? 1.13 : 1;
  return hornerEye ? 1.67 : 1.48;
}

function pupilTiming({
  adieEye,
  hornerEye,
  finding,
  roomOn,
  weakLight,
  constricting,
}) {
  if (adieEye) {
    if (!constricting) return [400, 10000, "smooth"];
    return [180, 4600, "tonic"];
  }
  if (constricting) return [250, 705, "constrict"];
  if (weakLight) return [220, 530, "smooth"];
  if (finding === HORNER && !roomOn) {
    // The fellow pupil expands briskly. The affected pupil stays small
    // through the early comparison and partially catches up by ~19 seconds.
    return hornerEye ? [4200, 14300, "smooth"] : [60, 4200, "expand"];
  }
  return [100, 650, "smooth"];
}

function pupilScale(motion, now) {
  const time = now - motion.start;
  const p = clamp(time / motion.duration, 0, 1);
  let amount = easeInOut(p);
  if (motion.curve === "tonic") amount = 1 - (1 - p) ** 1.6;
  if (motion.curve === "expand") amount = 1 - (1 - p) ** 3;
  if (motion.curve === "constrict" && time >= 0) {
    amount =
      time < 85
        ? (2 / 3) * (1 - (1 - time / 85) ** 3)
        : 2 / 3 + (1 / 3) * easeInOut(clamp((time - 85) / 620, 0, 1));
  }
  return motion.from + (motion.to - motion.from) * amount;
}

// Match the RAPD lesson's two fade bands, measured from the light head.
function arclightOpacity(distance) {
  const relative = distance / WIDTH;
  if (relative <= 0.09) return 0.42;
  if (relative <= 0.16) return 0.42 + 0.2 * easeInOut((relative - 0.09) / 0.07);
  if (relative <= 0.28)
    return 0.62 + 0.38 * easeInOut((relative - 0.16) / 0.12);
  return 1;
}

export function syncFullPupilLesson(pageId, returnToLessons) {
  const page =
    pageId === FULL_PUPIL_PAGE_ID ? document.getElementById(pageId) : null;
  if (page && activeLesson?.page === page) return;
  activeLesson?.stop();
  activeLesson = page ? startLesson(page, returnToLessons) : null;
}

function startLesson(page, returnToLessons) {
  const controller = new AbortController();
  const { signal } = controller;
  const ui = (name) => page.querySelector(`[data-pupil-${name}]`);
  const on = (element, event, handler) =>
    element.addEventListener(event, handler, { signal });
  const lesson = page.querySelector(".full-pupil-lesson");
  const stage = ui("room");
  const canvas = stage.querySelector("canvas");
  const context = canvas.getContext("2d");
  const intro = ui("intro");
  const introBack = ui("intro-back");
  const introNext = ui("start");
  const introDots = intro.querySelectorAll(".full-pupil-intro-dots span");
  const dialog = ui("dialog");
  const confirm = ui("confirm");
  const form = dialog.querySelector("form");
  const title = form.querySelector("h2");
  const paper = ui("paper");
  const questions = ui("questions");
  const questionGroups = [
    ...questions.querySelectorAll("[data-pupil-question]"),
  ].map((field) => ({
    field,
    key: field.dataset.pupilQuestion,
    options: field.querySelector(".full-pupil-choices"),
    feedback: field.querySelector(".full-pupil-feedback"),
  }));
  const feedback = ui("feedback");
  const submit = ui("submit");
  const next = ui("next");
  const caseNav = ui("case-nav");
  const caseList = ui("case-list");
  const topbar = page.querySelector(".eyes-topbar");
  const loading = ui("loading");
  const loadStatus = loading.querySelector('[role="status"]');
  const retry = ui("retry");
  const zoom = ui("zoom");
  const lightSwitch = ui("switch");
  const glasses = ui("glasses");
  const device = ui("device");
  const clipboard = ui("clipboard");
  const aim = ui("aim");
  const aimButtons = [...aim.querySelectorAll("[data-pupil-aim-at]")];

  let assets;
  let cases;
  let currentCase;
  let introStep = 0;
  let detailImage;
  let detailRequest;
  let caseIndex = 0;
  let furthestCaseIndex = 0;
  let roomOn = true;
  let zoomed = false;
  let glassesOn = false;
  let held = false;
  let beam = null;
  let beamSide = -1;
  let grip = null;
  let motions = [];
  let frame = null;
  let showingResults = false;

  function showIntroStep(index) {
    introStep = index;
    const step = INTRO_STEPS[index];
    ui("demo").dataset.step = step.demo;
    ui("intro-step").textContent = `Step ${index + 1} of ${INTRO_STEPS.length}`;
    ui("intro-title").textContent = step.title;
    ui("intro-hint").textContent = step.hint;
    introDots.forEach((dot, i) =>
      dot.classList.toggle("is-current", i === index),
    );
    introNext.textContent = index === INTRO_STEPS.length - 1 ? "Start" : "Next";
  }

  function requestDetail() {
    if (detailRequest) return;
    const requested = currentCase;
    detailRequest = loadImage(requested.patient.detailFile)
      .then((image) => {
        if (signal.aborted || requested !== currentCase) return;
        detailImage = image;
        if (zoomed) redraw();
      })
      .catch(() => {
        if (requested === currentCase) detailRequest = null;
      });
  }

  function fitRoom() {
    const headerBottom = topbar.getBoundingClientRect().bottom;
    lesson.style.setProperty(
      "--full-pupil-case-top",
      `${Math.max(0, headerBottom) + 10}px`,
    );
    const top = stage.getBoundingClientRect().top + window.scrollY;
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    lesson.style.setProperty(
      "--full-pupil-room-height",
      `${Math.max(300, viewportHeight - top - 8)}px`,
    );
    resizeCanvas();
  }

  function resizeCanvas() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    const density = Math.min(window.devicePixelRatio || 1, 4096 / height);
    const pixelWidth = Math.round(width * density);
    const pixelHeight = Math.round(height * density);
    if (canvas.width === pixelWidth && canvas.height === pixelHeight) return;
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    if (currentCase) redraw();
  }

  function position(element, x, y) {
    element.style.setProperty("--hotspot-x", `${(x / WIDTH) * 100}%`);
    element.style.setProperty("--hotspot-y", `${(y / HEIGHT) * 100}%`);
  }

  function label(element, value) {
    element.setAttribute("aria-label", value);
    element.title = value;
  }

  function syncAimButtons() {
    aimButtons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === beamSide));
    });
  }

  function syncControls() {
    label(lightSwitch, roomOn ? "Turn room lights off" : "Turn room lights on");
    label(zoom, zoomed ? "Zoom out" : "Zoom in on pupils");
    zoom.setAttribute("aria-pressed", String(zoomed));
    label(device, held ? "Put down Arclight" : "Pick up Arclight");
    device.setAttribute("aria-pressed", String(held));
    stage.toggleAttribute("data-held", held);
    aim.hidden = !held;
    const eyes = screenEyes();
    aimButtons.forEach((button, i) => position(button, ...eyes[i]));
    position(zoom, zoomed ? 539 : 397, zoomed ? 129 : currentCase.eyes[1][1]);
    glasses.hidden = !currentCase.patient.glasses;
    if (!glasses.hidden) {
      label(glasses, glassesOn ? "Remove glasses" : "Put glasses back on");
      const [[lx, ly], [rx, ry]] = eyes;
      position(glasses, (lx + rx) / 2, (ly + ry) / 2 + (zoomed ? 19 : 12));
    }
  }

  function sprite(img, density, sx, sy, width, height, x, y, size = 1) {
    context.drawImage(
      img,
      sx * density,
      sy * density,
      width * density,
      height * density,
      x,
      y,
      width * size,
      height * size,
    );
  }

  function drawPatient(now, detail = null) {
    const { patient, appearance, eyes, finding } = currentCase;
    const image = detail ?? patient.image;
    const density = detail ? DETAIL_SCALE : 2;
    const row =
      appearance === THIRD_NERVE_APPEARANCE
        ? THIRD_NERVE_SPRITE_ROW
        : detail
          ? 96 + appearance * 64
          : appearance * 70;
    if (detail) {
      sprite(image, density, 0, 0, 210, 90, 195, patient.faceTop - 29);
    } else {
      sprite(image, density, 0, 0, WIDTH, 716, 0, 0);
    }
    sprite(
      image,
      density,
      detail ? 0 : 596,
      row,
      180,
      62,
      210,
      patient.faceTop,
    );
    eyes.forEach(([x, y], side) => {
      // The right pupil is fixed and remains part of the third-nerve artwork.
      if (finding === THIRD_NERVE && side === 0) return;
      const scale = pupilScale(motions[side], now);
      sprite(
        image,
        density,
        (detail ? 180 : 780) + side * 22,
        row,
        20,
        20,
        x - 10 * scale,
        y - 10 * scale,
        scale,
      );
    });
    if (glassesOn) {
      sprite(
        image,
        density,
        detail ? 0 : 596,
        detail ? 483 : 480,
        202,
        68,
        198,
        205,
      );
    }
  }

  function zoomOrigin() {
    const [[lx, ly], [rx, ry]] = currentCase.eyes;
    return {
      x: CLOSE_UP.x + CLOSE_UP.width / 2 - ((lx + rx) / 2) * CLOSE_UP.scale,
      y: CLOSE_UP.y + CLOSE_UP.height / 2 - ((ly + ry) / 2) * CLOSE_UP.scale,
    };
  }

  function screenEyes() {
    if (!zoomed) return currentCase.eyes;
    const origin = zoomOrigin();
    return currentCase.eyes.map(([x, y]) => [
      x * CLOSE_UP.scale + origin.x,
      y * CLOSE_UP.scale + origin.y,
    ]);
  }

  function eyeDistances({ x, y }) {
    return screenEyes().map(([eyeX, eyeY]) => Math.hypot(eyeX - x, eyeY - y));
  }

  function drawCloseUp(now) {
    const { x, y, width, height, scale } = CLOSE_UP;
    const origin = zoomOrigin();
    context.save();
    context.beginPath();
    context.roundRect(x, y, width, height, 13);
    context.lineWidth = 5;
    context.strokeStyle = "#f5f0e1";
    context.stroke();
    context.clip();
    context.translate(origin.x, origin.y);
    context.scale(scale, scale);
    context.drawImage(assets.room, 0, 0, WIDTH, HEIGHT);
    drawPatient(now, detailImage);
    context.restore();
  }

  function shadeRoom() {
    if (roomOn && !beam) return;
    const darkness = roomOn ? 0.09 : 0.76;
    context.fillStyle = `rgba(11, 12, 22, ${darkness})`;
    if (beam) {
      const pool = context.createRadialGradient(
        beam.x,
        beam.y,
        4,
        beam.x,
        beam.y,
        zoomed ? 119 : 84,
      );
      pool.addColorStop(0, "rgba(255, 242, 194, 0.19)");
      pool.addColorStop(0.35, "rgba(255, 242, 194, 0.04)");
      pool.addColorStop(1, context.fillStyle);
      context.fillStyle = pool;
    }
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }

  function drawArclight() {
    const point = beam ?? DOCK_AIM;
    const width = 34;
    const height = (width * assets.heldDevice.height) / assets.heldDevice.width;
    const tip = { x: point.x + 17, y: point.y + 26 };
    if (beam) {
      const cone = context.createLinearGradient(tip.x, tip.y, beam.x, beam.y);
      cone.addColorStop(0, "rgba(255, 236, 169, 0.65)");
      cone.addColorStop(1, "rgba(255, 236, 169, 0)");
      context.fillStyle = cone;
      context.beginPath();
      context.moveTo(tip.x, tip.y);
      context.lineTo(beam.x - 13, beam.y - 8);
      context.lineTo(beam.x + 16, beam.y - 8);
      context.closePath();
      context.fill();
    }
    context.save();
    context.globalAlpha = arclightOpacity(Math.min(...eyeDistances(tip)));
    context.drawImage(
      assets.heldDevice,
      tip.x - width * 0.56,
      tip.y - height * 0.23,
      width,
      height,
    );
    context.restore();
  }

  function render(now) {
    frame = null;
    if (!page.isConnected || signal.aborted) return;
    context.setTransform(
      canvas.width / WIDTH,
      0,
      0,
      canvas.height / HEIGHT,
      0,
      0,
    );
    context.imageSmoothingQuality = "high";
    context.drawImage(assets.room, 0, 0, WIDTH, HEIGHT);
    drawPatient(now);
    if (!roomOn) context.drawImage(assets.switchOff, 490, 320.7, 28.5, 39.5);
    if (!held) context.drawImage(assets.device, 45, 720.89, 128, 185);
    if (zoomed) drawCloseUp(now);
    shadeRoom();
    if (held) drawArclight();
    if (motions.some(({ start, duration }) => now < start + duration)) redraw();
  }

  function redraw() {
    frame ??= requestAnimationFrame(render);
  }

  function updatePupils() {
    const now = performance.now();
    const { finding } = currentCase;
    motions = motions.map((motion, side) => {
      if (finding === THIRD_NERVE && side === 0) return motion;
      const stimulus = {
        adieEye: finding === ADIE && side === 1,
        hornerEye: finding === HORNER && side === 0,
        roomOn,
        lit: beamSide >= 0,
        weakLight: currentCase.rapdSide === beamSide,
      };
      const to = pupilTarget(stimulus);
      if (to === motion.to) return motion;
      const from = pupilScale(motion, now);
      const [delay, duration, curve] = pupilTiming({
        ...stimulus,
        finding,
        constricting: to < from,
      });
      return { from, to, duration, start: now + delay, curve };
    });
    redraw();
  }

  function setBeam(point) {
    const previousSide = beamSide;
    beam = point;
    beamSide = -1;
    if (point) {
      const distances = eyeDistances(point);
      const closest = distances[0] <= distances[1] ? 0 : 1;
      if (distances[closest] < (zoomed ? 81 : 34)) beamSide = closest;
    }
    if (beamSide !== previousSide) {
      syncAimButtons();
      updatePupils();
    } else {
      redraw();
    }
  }

  function aimAt(side) {
    const [x, y] = screenEyes()[side];
    setBeam({ x, y });
  }

  function roomPoint(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: clamp((event.clientX - bounds.left) / bounds.width, 0, 1) * WIDTH,
      y: clamp((event.clientY - bounds.top) / bounds.height, 0, 1) * HEIGHT,
    };
  }

  function setHeld(value) {
    held = value;
    syncControls();
    setBeam(null);
  }

  function putDownArclight() {
    if (!held) return;
    const restoreFocus = aim.contains(document.activeElement);
    setHeld(false);
    if (restoreFocus) device.focus({ preventScroll: true });
  }

  function renderQuestions() {
    for (const {
      field,
      key,
      options,
      feedback: answerFeedback,
    } of questionGroups) {
      field.disabled = false;
      answerFeedback.hidden = true;
      options.replaceChildren(
        ...currentCase.questions[key].options.map(({ id, text }) => {
          const choice = document.createElement("label");
          const input = document.createElement("input");
          input.type = SIGN_QUESTIONS.includes(key) ? "checkbox" : "radio";
          input.name = key;
          input.value = id;
          input.checked =
            currentCase.selections?.getAll(key).includes(String(id)) ?? false;
          choice.append(input, text);
          return choice;
        }),
      );
    }
  }

  function showCase(index) {
    showingResults = false;
    caseIndex = index;
    furthestCaseIndex = Math.max(furthestCaseIndex, index);
    currentCase = cases[caseIndex];
    detailImage = null;
    detailRequest = null;
    requestDetail();
    roomOn = true;
    zoomed = false;
    glassesOn = Boolean(currentCase.patient.glasses);
    held = false;
    beam = null;
    beamSide = -1;
    grip = null;
    motions = [0, 1].map((side) => {
      const size = currentCase.finding === HORNER && side === 0 ? 1.13 : 1;
      return { from: size, to: size, start: 0, duration: 1 };
    });
    [...caseList.children].forEach((button, i) => {
      const active = i === index;
      button.hidden = i > furthestCaseIndex;
      button.toggleAttribute("data-pupil-case-count", active);
      button.textContent = active
        ? `Case ${i + 1} of ${cases.length}`
        : `Case ${i + 1}`;
      if (active) {
        button.setAttribute("aria-current", "true");
        if (i + 1 < cases.length) button.title = "Go to the next case";
      } else {
        button.removeAttribute("aria-current");
        button.removeAttribute("title");
      }
    });
    if (!caseNav.hidden) {
      const tab = caseList.children[index];
      const activeTab = tab.getBoundingClientRect();
      const stack = caseList.getBoundingClientRect();
      if (page.hasAttribute("data-mobile-learning")) {
        if (activeTab.left < stack.left)
          caseList.scrollLeft += activeTab.left - stack.left;
        else if (activeTab.right > stack.right)
          caseList.scrollLeft += activeTab.right - stack.right;
      } else if (activeTab.top < stack.top) {
        caseList.scrollTop += activeTab.top - stack.top;
      } else if (activeTab.bottom > stack.bottom) {
        caseList.scrollTop += activeTab.bottom - stack.bottom;
      }
    }
    title.textContent = "Pupil examination";
    questions.hidden = false;
    feedback.hidden = true;
    submit.hidden = false;
    next.hidden = true;
    renderQuestions();
    if (currentCase.score !== null) gradeAnswers(currentCase.selections);
    paper.scrollTop = 0;
    syncControls();
    syncAimButtons();
    redraw();
  }

  function startRound() {
    cases = buildPupilCases(assets.patients);
    furthestCaseIndex = 0;
    caseList.replaceChildren(
      ...cases.map((_, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "full-pupil-case-tab";
        return button;
      }),
    );
    showCase(0);
  }

  function showResults() {
    showingResults = true;
    const correct = cases.reduce((total, { score }) => total + score, 0);
    title.textContent = "Examination complete";
    questions.hidden = true;
    feedback.textContent = `${correct} of ${cases.length * CASE_POINTS} correct.`;
    next.textContent = "Play again";
    title.focus();
  }

  async function prepare() {
    loading.hidden = false;
    caseNav.hidden = true;
    stage.setAttribute("aria-busy", "true");
    retry.hidden = true;
    loadStatus.textContent = "Loading examination room…";
    try {
      assets = await loadAssets();
      if (signal.aborted || !page.isConnected) return;
      startRound();
      fitRoom();
      loading.hidden = true;
      stage.setAttribute("aria-busy", "false");
      ui("hotspots").hidden = false;
      caseNav.hidden = false;
      showIntroStep(0);
      intro.showModal();
    } catch {
      if (signal.aborted) return;
      loadStatus.textContent = "The examination room could not load.";
      stage.setAttribute("aria-busy", "false");
      retry.hidden = false;
    }
  }

  position(lightSwitch, 495, 340);
  position(clipboard, 474, 797);
  position(device, DOCK.x, DOCK.y);
  fitRoom();
  const roomResize = new ResizeObserver(resizeCanvas);
  roomResize.observe(stage);
  signal.addEventListener("abort", () => roomResize.disconnect());
  on(window, "resize", fitRoom);
  if (window.visualViewport) on(window.visualViewport, "resize", fitRoom);
  on(retry, "click", prepare);
  on(caseList, "click", (event) => {
    const index = [...caseList.children].indexOf(event.target);
    if (index < 0) return;
    const target = index === caseIndex ? index + 1 : index;
    if (target >= cases.length) return;
    showCase(target);
    caseList.children[target].focus({ preventScroll: true });
  });
  on(introNext, "click", () => {
    if (introStep === INTRO_STEPS.length - 1) intro.close();
    else showIntroStep(introStep + 1);
  });
  on(introBack, "click", () => {
    if (introStep === 0) returnToLessons();
    else showIntroStep(introStep - 1);
  });
  on(intro, "close", () => zoom.focus({ preventScroll: true }));
  on(lightSwitch, "click", () => {
    roomOn = !roomOn;
    syncControls();
    updatePupils();
  });
  on(zoom, "click", () => {
    zoomed = !zoomed;
    if (zoomed) requestDetail();
    syncControls();
    if (beamSide >= 0) aimAt(beamSide);
    else setBeam(null);
  });
  on(glasses, "click", () => {
    glassesOn = !glassesOn;
    syncControls();
    redraw();
  });
  on(device, "click", (event) => {
    if (event.detail === 0) setHeld(!held);
  });
  on(document, "keydown", (event) => {
    if (event.key === "Escape" && !dialog.open && !intro.open)
      putDownArclight();
  });
  aimButtons.forEach((button, i) => on(button, "click", () => aimAt(i)));
  on(stage, "pointerdown", (event) => {
    if (grip || !event.isPrimary || event.button !== 0) return;
    const fromDock = event.target === device;
    if (!fromDock && !(held && event.target === canvas)) return;
    grip = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragged: false,
      fromDock,
    };
    if (!fromDock) {
      stage.setPointerCapture(grip.id);
      setBeam(roomPoint(event));
    }
  });
  on(stage, "pointermove", (event) => {
    if (grip?.id === event.pointerId) {
      if (
        !grip.dragged &&
        Math.hypot(event.clientX - grip.x, event.clientY - grip.y) >= 6
      ) {
        grip.dragged = true;
        stage.setPointerCapture(grip.id);
        if (!held) setHeld(true);
      }
      if (held && (!grip.fromDock || grip.dragged)) setBeam(roomPoint(event));
    } else if (
      !grip &&
      held &&
      event.pointerType === "mouse" &&
      event.target === canvas
    ) {
      setBeam(roomPoint(event));
    }
  });
  on(stage, "pointerup", (event) => {
    if (grip?.id !== event.pointerId) return;
    const { dragged, fromDock } = grip;
    grip = null;
    if (
      fromDock &&
      !dragged &&
      device.contains(document.elementFromPoint(event.clientX, event.clientY))
    ) {
      setHeld(!held);
      return;
    }
    const point = roomPoint(event);
    if (held && dragged && point.y >= 729 && Math.abs(point.x - DOCK.x) <= 55) {
      setHeld(false);
    }
  });
  on(stage, "lostpointercapture", (event) => {
    if (event.target === stage && grip?.id === event.pointerId) grip = null;
  });
  on(stage, "pointercancel", (event) => {
    if (grip?.id !== event.pointerId) return;
    grip = null;
    if (held) setHeld(false);
  });
  on(stage, "pointerleave", (event) => {
    if (grip?.id === event.pointerId) {
      if (stage.hasPointerCapture(event.pointerId)) return;
      grip = null;
    }
    if (held && event.pointerType === "mouse") setBeam(null);
  });
  on(clipboard, "click", () => {
    setBeam(null);
    dialog.showModal();
    title.focus();
  });
  on(ui("close"), "click", () => dialog.close());
  on(questions, "change", () => {
    currentCase.selections = new FormData(form);
  });

  function gradeAnswers(selections) {
    const correctGroups = new Set();
    for (const {
      field,
      key,
      options,
      feedback: answerFeedback,
    } of questionGroups) {
      const question = currentCase.questions[key];
      const correctId = question.answer;
      const chosen = selections.getAll(key).map(Number);
      const correctLabel = options.querySelector(
        `input[value="${correctId}"]`,
      ).parentElement;
      correctLabel.dataset.correct = "";
      if (chosen.length === 1 && chosen[0] === correctId)
        correctGroups.add(key);
      for (const input of options.querySelectorAll("input:checked")) {
        if (Number(input.value) !== correctId)
          input.parentElement.dataset.incorrect = "";
      }
      const answer = question.options.find(({ id }) => id === correctId).text;
      const heading = document.createElement("strong");
      heading.textContent = `Correct answer is ${answer}.`;
      answerFeedback.replaceChildren(heading);
      answerFeedback.toggleAttribute("data-unanswered", chosen.length === 0);
      if (chosen.length === 0) {
        const unanswered = document.createElement("span");
        unanswered.className = "full-pupil-unanswered";
        unanswered.textContent = "Unanswered. This counts as incorrect.";
        answerFeedback.prepend(unanswered);
      }
      if (question.explanation) {
        const explanation = document.createElement("span");
        if (key === "action") {
          const nextStep = document.createElement("mark");
          nextStep.textContent = question.explanation;
          explanation.append(nextStep);
        } else {
          explanation.textContent = question.explanation;
        }
        answerFeedback.append(explanation);
      }
      answerFeedback.hidden = false;
      field.disabled = true;
    }
    const signsCorrect = SIGN_QUESTIONS.every((key) => correctGroups.has(key));
    currentCase.score =
      Number(signsCorrect) +
      Number(correctGroups.has("diagnosis")) +
      Number(correctGroups.has("action"));
    feedback.textContent = `${currentCase.score} of ${CASE_POINTS} correct for this case.`;
    feedback.hidden = false;
    submit.hidden = true;
    next.hidden = false;
    next.textContent = cases.every(({ score }) => score !== null)
      ? "View results"
      : "Next case";
  }

  function submitAnswers() {
    if (currentCase.score !== null) return;
    gradeAnswers(currentCase.selections);
    paper.scrollTop = 0;
    feedback.focus({ preventScroll: true });
    setLessonProgress(
      FULL_PUPIL_PAGE_ID,
      (cases.filter(({ score }) => score !== null).length / cases.length) * 100,
    );
  }

  on(form, "submit", (event) => {
    event.preventDefault();
    if (currentCase.score !== null) return;
    currentCase.selections = new FormData(form);
    if (questionGroups.every(({ key }) => currentCase.selections.has(key))) {
      submitAnswers();
    } else {
      confirm.returnValue = "";
      confirm.showModal();
    }
  });
  on(confirm, "close", () => {
    if (dialog.open && confirm.returnValue === "submit") submitAnswers();
  });
  on(next, "click", () => {
    const remaining = cases.findIndex(
      ({ score }, i) => i > caseIndex && score === null,
    );
    const nextIndex =
      remaining >= 0
        ? remaining
        : cases.findIndex(({ score }) => score === null);
    if (!showingResults && nextIndex < 0) {
      showResults();
      return;
    }
    dialog.close();
    if (showingResults) startRound();
    else showCase(nextIndex);
    zoom.focus({ preventScroll: true });
  });

  function stop() {
    controller.abort();
    if (frame !== null) cancelAnimationFrame(frame);
    if (intro.open) intro.close();
    if (confirm.open) confirm.close();
    if (dialog.open) dialog.close();
    ui("hotspots").hidden = true;
    aim.hidden = true;
  }

  on(window, "page:loaded", () => {
    if (!page.isConnected) {
      stop();
      if (activeLesson?.page === page) activeLesson = null;
    }
  });
  void prepare();
  return { page, stop };
}
