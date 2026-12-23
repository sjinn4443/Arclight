import {
  AGE_REPEAT_STEP,
  AXIS_REPEAT_STEP,
  INITIAL_REPEAT_DELAY,
  REPEAT_RATE,
} from "./spinner-constants.js";
import {
  adjustAge,
  cycleAxis,
  getCurrentFieldValue,
  writeSignedValue,
} from "./spinner-values.js";
import { clearFieldValue } from "./sign-fields.js?v=20260310-16";

export function attachSpinnerHandlers(input, meta, buttons, show) {
  function step(direction, repeating = false) {
    let value;
    if (meta.isAge)
      value = adjustAge(input, direction * (repeating ? AGE_REPEAT_STEP : 1));
    else if (meta.isAxis)
      value = cycleAxis(input, direction * (repeating ? AXIS_REPEAT_STEP : 1));
    else {
      value = getCurrentFieldValue(input, meta) + direction * meta.step;
      if (meta.isAdd) value = Math.max(0, value);
    }
    writeSignedValue(input, meta, value, { dispatch: true });
    show();
  }
  for (const [button, direction] of [
    [buttons.upButton, 1],
    [buttons.downButton, -1],
  ]) {
    addLongPress(button, (repeat) => step(direction, repeat));
  }
  buttons.signButton?.addEventListener("click", () => {
    if (!input.value || !input.validity.valid) return;
    writeSignedValue(input, meta, -getCurrentFieldValue(input, meta));
    show();
  });
  buttons.clearButton.addEventListener("click", () => {
    clearFieldValue(input);
    input.focus({ preventScroll: true });
    show();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      step(event.key === "ArrowUp" ? 1 : -1);
    } else if (event.key === "Enter" || event.key === "Escape") {
      input.blur();
    }
  });
}

function addLongPress(button, apply) {
  let timer;
  const stop = () => window.clearTimeout(timer);
  const repeat = () => {
    apply(true);
    timer = window.setTimeout(repeat, REPEAT_RATE);
  };
  button.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    stop();
    button.setPointerCapture(event.pointerId);
    apply(false);
    timer = window.setTimeout(repeat, INITIAL_REPEAT_DELAY);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    button.addEventListener(event, stop);
  window.addEventListener("blur", stop);
  document.addEventListener("visibilitychange", stop);
  button.addEventListener("click", (event) => {
    if (event.detail === 0) apply(false);
  });
}
