const findings = ["right", "left", "none"];
const totalCases = 4;

export function isAcdTestLaunch() {
  try {
    return sessionStorage.getItem("acdExperience:launchMode") === "test";
  } catch {
    return false;
  }
}

export function initializeAcdTest(page) {
  const stage = page.querySelector("#acdStage");
  const standby = page.querySelector("#acdFlashlightOff");
  const leftLight = page.querySelector("#acdFlashlightLeft");
  const rightLight = page.querySelector("#acdFlashlightRight");
  const shadow = page.querySelector("#acdCrescentRight");
  const form = page.querySelector(".acd-test");
  const answers = form.querySelector("fieldset");
  const submit = form.querySelector(".acd-test__submit");
  const next = form.querySelector(".acd-test__next");
  const retry = form.querySelector(".acd-test__retry");
  const progress = page.querySelector(".acd-test__progress");
  const feedback = form.querySelector(".acd-test__feedback");
  const score = form.querySelector(".acd-test__score");
  const remainingFindings = [];
  let caseNumber = 0;
  let correctAnswers = 0;
  let finding;
  let lightPosition = null;

  stage.tabIndex = 0;
  page.querySelectorAll("[data-acd-test-only]").forEach((control) => {
    control.hidden = false;
  });

  function renderLight() {
    const width = stage.clientWidth;
    const viewerLeft = lightPosition != null && lightPosition < 0.5;
    // The patient faces the examiner, so their right eye is on screen left.
    const patientEye = viewerLeft ? "right" : "left";
    const light = viewerLeft ? leftLight : rightLight;
    standby.hidden = lightPosition !== null;
    leftLight.style.display = "none";
    rightLight.style.display = "none";
    shadow.style.opacity = "0";
    if (lightPosition === null) return;

    light.style.display = "block";
    const half = light.offsetWidth / 2;
    light.style.left = `${Math.max(half, Math.min(width * lightPosition, width - half))}px`;
    const fromTemple = viewerLeft ? lightPosition : 1 - lightPosition;
    const strength = Math.max(0, Math.min((fromTemple - 0.14) / 0.12, 1));
    shadow.style.left = viewerLeft ? "27%" : "73%";
    shadow.style.transform = viewerLeft
      ? "translate(-50%, -50%)"
      : "translate(-50%, -50%) scaleX(-1)";
    if (finding === patientEye) shadow.style.opacity = String(strength);
  }

  function moveLight(event) {
    const rect = stage.getBoundingClientRect();
    lightPosition = Math.max(
      0,
      Math.min((event.clientX - rect.left) / rect.width, 1),
    );
    renderLight();
  }

  stage.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    moveLight(event);
  });
  stage.addEventListener("pointermove", (event) => {
    if (stage.hasPointerCapture(event.pointerId)) moveLight(event);
  });
  stage.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    lightPosition = event.key === "ArrowLeft" ? 0.27 : 0.73;
    renderLight();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (answers.disabled) return;
    const selected = new FormData(form).get("acd-answer");
    if (!selected) return;
    const result =
      finding === "none"
        ? "Neither eye shows a shadow."
        : `The patient's ${finding} eye shows a shadow.`;
    const correct = selected === finding;
    correctAnswers += Number(correct);
    feedback.textContent = `${correct ? "Correct." : "Incorrect."} ${result}`;
    feedback.dataset.result = correct ? "correct" : "incorrect";
    answers
      .querySelector(`input[value="${finding}"]`)
      .closest("label")
      .classList.add("is-correct");
    if (!correct)
      answers
        .querySelector("input:checked")
        .closest("label")
        .classList.add("is-wrong");
    answers.disabled = true;
    submit.hidden = true;
    const finished = caseNumber === totalCases;
    next.hidden = finished;
    retry.hidden = !finished;
    score.textContent = finished
      ? `You scored ${correctAnswers} out of ${totalCases}.`
      : "";
    (finished ? retry : next).focus({ preventScroll: true });
  });

  function startCase() {
    if (!remainingFindings.length) remainingFindings.push(...findings);
    const candidates = remainingFindings.filter((eye) => eye !== finding);
    finding = candidates[Math.floor(Math.random() * candidates.length)];
    remainingFindings.splice(remainingFindings.indexOf(finding), 1);
    caseNumber += 1;
    progress.textContent = `Case ${caseNumber} of ${totalCases}`;
    lightPosition = null;
    form.reset();
    answers
      .querySelectorAll("label")
      .forEach((row) => row.classList.remove("is-correct", "is-wrong"));
    answers.disabled = false;
    submit.hidden = false;
    next.hidden = true;
    retry.hidden = true;
    feedback.textContent = "";
    score.textContent = "";
    renderLight();
  }

  next.addEventListener("click", () => {
    startCase();
    stage.focus({ preventScroll: true });
  });
  retry.addEventListener("click", () => {
    caseNumber = 0;
    correctAnswers = 0;
    remainingFindings.length = 0;
    finding = null;
    startCase();
    stage.focus({ preventScroll: true });
  });
  startCase();
}
