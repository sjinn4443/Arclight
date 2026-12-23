import { isAxisField, isCylinderField } from "./field-metadata.js";

export function initializeSimpleModeToggle(onModeChange) {
  const simpleToggleCheckbox = document.getElementById("toggle-simple");
  if (!simpleToggleCheckbox) {
    return;
  }

  simpleToggleCheckbox.checked = false;
  updateSimpleMode(simpleToggleCheckbox.checked);

  simpleToggleCheckbox.addEventListener("change", () => {
    if (onModeChange && !onModeChange(simpleToggleCheckbox.checked)) {
      simpleToggleCheckbox.checked = !simpleToggleCheckbox.checked;
      return;
    }
    updateSimpleMode(simpleToggleCheckbox.checked);
  });
}

function updateSimpleMode(isAdvancedModeEnabled) {
  document.body.classList.toggle("advanced-mode", isAdvancedModeEnabled);
  const transpose = document.getElementById("transpose-btn");
  if (transpose) transpose.disabled = !isAdvancedModeEnabled;

  document.querySelectorAll('input[type="number"]').forEach((input) => {
    if (!isAxisField(input) && !isCylinderField(input)) {
      return;
    }

    const wrapper = input.closest(".spinner-container");
    if (wrapper) {
      wrapper.style.display = isAdvancedModeEnabled ? "inline-flex" : "none";
    }
  });
}
