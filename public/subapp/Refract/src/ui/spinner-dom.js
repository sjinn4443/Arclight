import { AUTO_HIDE_DELAY } from "./spinner-constants.js";

export function ensureSpinnerWrapper(input) {
  const parent = input.parentElement;
  if (parent?.classList.contains("spinner-container")) {
    return parent;
  }

  const wrapper = document.createElement("div");
  wrapper.classList.add("spinner-container");
  input.parentNode.insertBefore(wrapper, input);
  wrapper.appendChild(input);
  return wrapper;
}

export function ensureSpinnerButtons(wrapper) {
  let container = wrapper.querySelector(".spinner-buttons");
  if (!container) {
    container = document.createElement("div");
    container.classList.add("spinner-buttons");

    const upButton = document.createElement("button");
    upButton.type = "button";
    upButton.classList.add("spinner-btn", "spinner-up");
    upButton.textContent = "+";

    const downButton = document.createElement("button");
    downButton.type = "button";
    downButton.classList.add("spinner-btn", "spinner-down");
    downButton.textContent = "-";

    const clearButton = document.createElement("button");
    clearButton.type = "button";
    clearButton.className = "spinner-btn spinner-clear";
    clearButton.textContent = "×";
    const input = wrapper.querySelector("input");
    const label = input.getAttribute("aria-label");
    if (/-(sph|cyl)$/.test(input.id)) {
      const sign = document.createElement("button");
      sign.type = "button";
      sign.className = "spinner-btn spinner-sign";
      sign.textContent = "±";
      sign.tabIndex = -1;
      sign.title = "Change sign of " + label;
      sign.setAttribute("aria-label", sign.title);
      container.append(sign);
    }
    for (const [button, action] of [
      [downButton, "Decrease"],
      [upButton, "Increase"],
      [clearButton, "Clear"],
    ]) {
      button.setAttribute("aria-label", action + " " + label);
      button.title = action + " " + label;
      button.tabIndex = -1;
    }
    container.append(downButton, upButton, clearButton);
    wrapper.appendChild(container);
  }

  return {
    container,
    signButton: container.querySelector(".spinner-sign"),
    clearButton: container.querySelector(".spinner-clear"),
    upButton: container.querySelector(".spinner-up"),
    downButton: container.querySelector(".spinner-down"),
  };
}

export function createSpinnerVisibilityController(activeButtons) {
  let hideTimer = null;

  return function showSpinners() {
    document.querySelectorAll(".spinner-buttons").forEach((buttons) => {
      if (buttons !== activeButtons) {
        buttons.style.display = "none";
      }
    });

    activeButtons.style.display = "flex";
    activeButtons.style.left = "0";
    const rect = activeButtons.getBoundingClientRect();
    activeButtons.style.left =
      Math.min(0, window.innerWidth - rect.right - 10) + "px";
    if (hideTimer) {
      window.clearTimeout(hideTimer);
    }

    hideTimer = window.setTimeout(() => {
      activeButtons.style.display = "none";
    }, AUTO_HIDE_DELAY);
  };
}

export function attachVisibilityHandlers(
  wrapper,
  spinnerButtons,
  showSpinners,
) {
  wrapper.addEventListener("focusin", showSpinners);
  wrapper.addEventListener("mousedown", showSpinners);
  wrapper.addEventListener("touchstart", showSpinners);
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!wrapper.contains(event.target))
        spinnerButtons.style.display = "none";
    },
    true,
  );
  spinnerButtons.addEventListener("mousedown", (event) =>
    event.preventDefault(),
  );
  wrapper.addEventListener("focusout", (event) => {
    if (!wrapper.contains(event.relatedTarget))
      spinnerButtons.style.display = "none";
  });
}
