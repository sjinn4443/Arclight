import { validateEntry } from "./spinner-validation.js";
import {
  checkOrangeFlag,
  transposePrescription,
} from "../prescription-logic.js?v=20260310-17";
import { computePrescriptionCase } from "../prescription-engine.js?v=20260310-17";
import { estimateSummary } from "./estimate-summary.js";
import {
  getSignedValue,
  readAxisValue,
  setSignedValue,
  updateOutputWithSign,
  writeAxisValue,
} from "./sign-fields.js?v=20260310-16";
import { syncVisualPlaceholder } from "./visual-placeholders.js?v=20260310-14";

const SECTION_NAMES = ["current", "objective"];
const EYE_NAMES = ["re", "le"];

function renderSummary(input, output) {
  const { rows, warnings, notes } = estimateSummary(input, output);
  const review = document.getElementById("prescribing-review");
  const details = document.getElementById("prescribing-rules");
  const list = document.getElementById("prescribing-rule-list");
  review.hidden = !rows.length && !warnings.length;
  details.hidden = !rows.length;
  review.replaceChildren();
  list.replaceChildren();
  function line(parent, label, text, style) {
    const p = document.createElement("p");
    if (style) p.className = style;
    if (label) {
      const strong = document.createElement("strong");
      strong.textContent = label;
      p.append(strong, " ");
    }
    p.append(text);
    parent.append(p);
  }
  for (const text of warnings) line(review, "", text, "estimate-warning");
  for (const { label, action, reason } of rows) {
    line(review, label, action);
    line(list, label + ":", reason);
  }
  for (const text of notes) line(list, "", text);
}

export function prescriptionInputSignature(root = document) {
  return JSON.stringify(
    [...root.querySelectorAll("main input:not([readonly]), main select")].map(
      (input) => [
        input.id,
        input.value,
        Boolean(input.validity?.badInput),
        Boolean(input.checked),
        input.closest(".spinner-container")?.dataset.sign ?? "",
      ],
    ),
  );
}

export function readPrescriptionContext(root = document) {
  const checked = (id) => Boolean(root.getElementById(id)?.checked);
  const optionalBoolean = (id) => {
    const value = root.getElementById(id)?.value;
    return value === "1" ? true : value === "0" ? false : null;
  };
  const optionalQuality = (id) => {
    const value = root.getElementById(id)?.value;
    if (value === "" || value === undefined || value === null) return null;
    const score = Number(value);
    return Number.isInteger(score) && score >= 0 && score <= 10 ? score : null;
  };
  return {
    simple: !checked("toggle-simple"),
    vaGood: checked("toggle-va-good"),
    precise: checked("toggle-precise"),
    accurate: checked("toggle-accurate"),
    health: checked("toggle-health"),
    repeat: optionalBoolean("context-repeat"),
    calm: optionalBoolean("context-calm"),
    rightQuality: optionalQuality("quality-right"),
    leftQuality: optionalQuality("quality-left"),
  };
}

export function createPrescriptionFormController() {
  const advancedValues = new Map();
  let renderedInputSignature = null;
  function init() {
    attachRecalculationListeners();
    attachTransposeButton();
    recalcPrescription();
  }

  function attachRecalculationListeners() {
    document.querySelectorAll("input, select").forEach((input) => {
      if (input.tagName !== "SELECT" && input.id !== "toggle-simple")
        input.addEventListener("input", recalcPrescription);
      // Legacy sign and validation helpers dispatch change without input.
      // The input signature below avoids recalculating twice for both events.
      input.addEventListener("change", recalcPrescription);
    });
  }

  function attachTransposeButton() {
    const transposeButton = document.getElementById("transpose-btn");
    if (!transposeButton) {
      return;
    }

    transposeButton.addEventListener("click", () => {
      handleTranspose();
    });
  }

  function handleTranspose() {
    if (validateEntry().length) return;
    SECTION_NAMES.forEach((section) => {
      EYE_NAMES.forEach((eye) => {
        transposeInputGroup(section, eye);
      });
    });

    recalcPrescription();
  }

  function transposeInputGroup(section, eye) {
    const prescription = buildEyePrescription(section, eye);
    if (
      [prescription.sph, prescription.cyl, prescription.axis].some((value) =>
        Number.isNaN(value),
      )
    ) {
      return;
    }

    const transposed = transposePrescription(prescription);
    writeEyePrescription(section, eye, transposed);
  }

  function writeEyePrescription(section, eye, prescription) {
    setSignedValue(`${section}-${eye}-sph`, prescription.sph, {
      dispatch: false,
    });
    setSignedValue(`${section}-${eye}-cyl`, prescription.cyl, {
      dispatch: false,
    });
    writeAxisValue(`${section}-${eye}-axis`, prescription.axis, {
      dispatch: false,
    });
  }

  function buildEyePrescription(section, eye) {
    return {
      sph: getSignedValue(`${section}-${eye}-sph`),
      cyl: getSignedValue(`${section}-${eye}-cyl`),
      axis: readAxisValue(`${section}-${eye}-axis`),
    };
  }

  function clearOutput() {
    for (const field of document.querySelectorAll(
      ".results-section input[readonly]",
    )) {
      updateOutputWithSign(field.id, null);
      field.classList.remove("orange-bg");
    }
    const review = document.getElementById("prescribing-review");
    review.hidden = true;
    review.textContent = "";
    document.getElementById("prescribing-rules").hidden = true;
    document.getElementById("prescribing-rule-list").replaceChildren();
  }

  function recalcPrescription() {
    const inputSignature = prescriptionInputSignature();
    if (inputSignature === renderedInputSignature) return;
    renderedInputSignature = inputSignature;
    const context = readPrescriptionContext();
    const issues = validateEntry();
    const warning = document.getElementById("entry-issue");
    warning.textContent = issues.map((issue) => issue.message).join(" ");
    warning.hidden = !issues.length;
    document.getElementById("transpose-btn").disabled =
      context.simple || issues.length > 0;
    const qualityState = document.getElementById("measurement-quality-state");
    if (qualityState) {
      qualityState.textContent =
        context.rightQuality === null && context.leftQuality === null
          ? ""
          : `RE ${context.rightQuality ?? "switch"} · LE ${context.leftQuality ?? "switch"}`;
    }
    if (issues.length) {
      clearOutput();
      return;
    }
    const readEye = (section, eye) => {
      const rx = buildEyePrescription(section, eye);
      if (!context.simple) return rx;
      // Preserve the full discrepancy check until this projection is edited.
      const saved = advancedValues.get(section + "-" + eye);
      if (saved && saved.projected === rx.sph) return saved.rx;
      return { sph: rx.sph, cyl: NaN, axis: NaN };
    };
    const currentRightEye = readEye("current", "re");
    const currentLeftEye = readEye("current", "le");
    const objectiveRightEye = readEye("objective", "re");
    const objectiveLeftEye = readEye("objective", "le");
    const ageValue = document.getElementById("age")?.value;
    const input = {
      age: ageValue,
      context,
      currentRightEye,
      currentLeftEye,
      objectiveRightEye,
      objectiveLeftEye,
      currentAdd: getSignedValue("current-le-add"),
      objectiveAdd: getSignedValue("objective-le-add"),
    };
    const output = computePrescriptionCase(input);

    updateOutputWithSign("output-re-sph", output.rightEye.sph);
    updateOutputWithSign("output-re-cyl", output.rightEye.cyl);
    updateOutputWithSign("output-le-sph", output.leftEye.sph);
    updateOutputWithSign("output-le-cyl", output.leftEye.cyl);
    updateOutputWithSign("output-le-add", output.readingAdd);

    updateOutputAxis("output-re-axis", output.rightEye.axis);
    updateOutputAxis("output-le-axis", output.leftEye.axis);
    updateOrangeState(output.rightEye.sph, output.leftEye.sph, context.precise);
    renderSummary(input, output);
  }

  function updateOutputAxis(outputId, axis) {
    const outputField = document.getElementById(outputId);
    if (!outputField) {
      return;
    }

    outputField.value =
      axis === null || Number.isNaN(axis) ? "" : String(Math.round(axis));
    syncVisualPlaceholder(outputField);
  }

  function updateOrangeState(rightSphere, leftSphere, precise) {
    const outputFields = document.querySelectorAll(
      ".results-section input[readonly]",
    );
    const shouldHighlight =
      !precise && checkOrangeFlag(rightSphere) && checkOrangeFlag(leftSphere);

    outputFields.forEach((field) => {
      field.classList.toggle("orange-bg", shouldHighlight);
    });
  }

  function changeEntryMode(advanced) {
    const issues = validateEntry(document, !advanced);
    if (issues.length) {
      issues[0].input.focus();
      return false;
    }
    SECTION_NAMES.forEach((section) => {
      EYE_NAMES.forEach((eye) => {
        const key = `${section}-${eye}`;
        const rx = buildEyePrescription(section, eye);
        if (!advanced) {
          const projected = Number.isFinite(rx.sph)
            ? Math.round(
                (rx.sph + (Number.isFinite(rx.cyl) ? rx.cyl / 2 : 0)) * 4,
              ) / 4
            : NaN;
          advancedValues.set(key, { rx, projected });
          setSignedValue(`${key}-sph`, projected, { dispatch: false });
        } else if (advancedValues.has(key)) {
          const saved = advancedValues.get(key);
          const unchanged =
            Object.is(rx.sph, saved.projected) || rx.sph === saved.projected;
          writeEyePrescription(
            section,
            eye,
            unchanged ? saved.rx : { sph: rx.sph, cyl: NaN, axis: NaN },
          );
          advancedValues.delete(key);
        }
      });
    });

    return true;
  }

  return {
    init,
    recalcPrescription,
    changeEntryMode,
  };
}
