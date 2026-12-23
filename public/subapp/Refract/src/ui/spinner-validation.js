import {
  readSignedFieldValue,
  setStoredFieldSign,
  writeSignedFieldValue,
} from "./sign-fields.js?v=20260310-16";
import { syncVisualPlaceholder } from "./visual-placeholders.js?v=20260310-14";

export function attachValidationHandlers(input, meta) {
  const signed = meta.isSphere || meta.isCylinder;
  // At rest the sign is separate for alignment. Edit the actual signed number.
  function editNumber() {
    if (!signed || !input.value) return;
    const value = readSignedFieldValue(input);
    setStoredFieldSign(input, "");
    input.value = String(value);
  }
  input.addEventListener("focus", editNumber);
  input.addEventListener("beforeinput", () => {
    if (input.parentElement.dataset.sign) editNumber();
  });
  input.addEventListener("input", (event) => {
    if (event.isTrusted) setStoredFieldSign(input, "");
  });
  input.addEventListener("blur", () => {
    if (input.value !== "" && input.validity.valid) {
      writeSignedFieldValue(input, readSignedFieldValue(input), {
        step: meta.step,
        unsigned: meta.isAge || meta.isAxis,
      });
    } else {
      if (!input.value) setStoredFieldSign(input, "");
      syncVisualPlaceholder(input);
      input.dispatchEvent(new Event("change"));
    }
  });
}

function labelFor(input) {
  return input
    .getAttribute("aria-label")
    .replace("right eye", "RE")
    .replace("left eye", "LE");
}

export function validateEntry(
  root = document,
  advanced = root.getElementById("toggle-simple").checked,
) {
  const issues = [];
  const inputs = root.querySelectorAll(
    'main input[type="number"]:not([readonly])',
  );
  function problem(input, message) {
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "entry-issue");
    issues.push({ input, message });
  }
  for (const input of inputs) {
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    if (!advanced && /-(cyl|axis)$/.test(input.id)) continue;
    const { validity } = input;
    if (!validity.valid) {
      const hint =
        input.id === "age"
          ? "enter 1 to 130 years"
          : input.id.endsWith("-axis")
            ? "enter 1 to 180 degrees"
            : input.id.endsWith("-add")
              ? "use zero or positive 0.25 D steps"
              : "use 0.25 D steps";
      problem(input, labelFor(input) + ": " + hint + ".");
    }
  }
  if (advanced) {
    for (const row of root.querySelectorAll(".top-section .rx-row")) {
      const [sphere, cylinder, axis] = row.querySelectorAll(
        'input[type="number"]',
      );
      if (![sphere, cylinder, axis].every((input) => input.validity.valid))
        continue;
      if (Number(cylinder.value) !== 0) {
        if (sphere.value === "")
          problem(sphere, labelFor(sphere) + " required. Enter 0 for plano.");
        if (axis.value === "") problem(axis, labelFor(axis) + " required.");
      } else if (axis.value !== "") {
        problem(cylinder, labelFor(cylinder) + " required or clear the axis.");
      }
    }
  }
  return issues;
}
