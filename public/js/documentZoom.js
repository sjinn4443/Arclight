export function enableZoomDrag(viewer, stage, isZoomed) {
  let drag = null;

  function startDrag(event) {
    stage.setPointerCapture(event.pointerId);
    stage.classList.add("is-dragging");
    viewer.focus({ preventScroll: true });
    event.preventDefault();
  }

  stage.addEventListener("pointerdown", (event) => {
    // Touchscreens already pan the scrollable viewer with a finger.
    if (!isZoomed() || event.pointerType !== "mouse" || event.button !== 0)
      return;
    if (event.target.closest("button:not(.foe-book__image), a, select, input"))
      return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: viewer.scrollLeft,
      top: viewer.scrollTop,
    };
    if (!event.target.closest(".foe-book__image")) startDrag(event);
  });
  stage.addEventListener("pointermove", (event) => {
    if (event.pointerId !== drag?.id) return;
    if (!stage.hasPointerCapture(event.pointerId)) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4)
        return;
      startDrag(event);
    }
    viewer.scrollLeft = drag.left + drag.x - event.clientX;
    viewer.scrollTop = drag.top + drag.y - event.clientY;
  });
  // Pointer capture is released on pointerup and pointercancel, even outside the sheet.
  stage.addEventListener("lostpointercapture", (event) => {
    if (event.pointerId !== drag?.id) return;
    drag = null;
    stage.classList.remove("is-dragging");
  });
  stage.addEventListener("pointerup", () => {
    if (!stage.classList.contains("is-dragging")) drag = null;
  });
  stage.addEventListener("pointerleave", () => {
    if (!stage.classList.contains("is-dragging")) drag = null;
  });
}

export function setupDocumentZoom(viewer, stage, controls) {
  controls.innerHTML = `<button
    type="button"
    data-zoom-out
    aria-label="Zoom out"
    data-i18n="ears.viewer.zoomOut:aria-label"
  >
    −
  </button>
  <output aria-live="polite">100%</output>
  <button
    type="button"
    data-zoom-in
    aria-label="Zoom in"
    data-i18n="ears.viewer.zoomIn:aria-label"
  >
    +
  </button>`;
  controls
    .querySelectorAll("button")
    .forEach((button) => button.setAttribute("aria-controls", viewer.id));
  window.I18N?.applyTranslations?.(controls);
  const smaller = controls.querySelector("[data-zoom-out]");
  const larger = controls.querySelector("[data-zoom-in]");
  const value = controls.querySelector("output");
  let percent = 100;
  enableZoomDrag(viewer, stage, () => percent > 100);

  function changeZoom(step) {
    const next = Math.max(50, Math.min(300, percent + step));
    if (next === percent) return;
    // Keep the same place on the current sheet in view as its width changes.
    const bounds = viewer.getBoundingClientRect();
    const x = bounds.left + viewer.clientWidth / 2;
    const y = bounds.top + viewer.clientHeight / 2;
    const pages = Array.from(stage.children);
    const sheet =
      pages.find((img) => img.getBoundingClientRect().bottom >= y) ||
      pages.at(-1);
    const before = sheet.getBoundingClientRect();
    if (!before.width || !before.height) return;
    const relativeX = (x - before.left) / before.width;
    const relativeY = (y - before.top) / before.height;
    percent = next;
    stage.classList.toggle("is-zoomed", percent > 100);
    viewer.style.setProperty("--pdf-zoom", String(percent / 100));
    value.value = percent + "%";
    smaller.disabled = percent === 50;
    larger.disabled = percent === 300;
    const after = sheet.getBoundingClientRect();
    viewer.scrollBy(
      after.left + relativeX * after.width - x,
      after.top + relativeY * after.height - y,
    );
  }

  smaller.onclick = () => changeZoom(-25);
  larger.onclick = () => changeZoom(25);
  viewer.addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      changeZoom(event.deltaY < 0 ? 25 : -25);
    },
    { passive: false },
  );
}

export function initializeBookZoom(page) {
  const viewer = page.querySelector(".book-viewport");
  setupDocumentZoom(
    viewer,
    viewer.querySelector(".workshop-pdf-stage"),
    page.querySelector(".va-pdf-zoom"),
  );
  const dialog = page.querySelector("dialog");
  const detail = dialog.querySelector(".direct-book-detail");
  const magnify = dialog.querySelector("[data-book-magnify]");
  function setMagnification(on) {
    magnify.setAttribute("aria-pressed", String(on));
    magnify.textContent = on ? "Fit image" : "Zoom in";
    detail.classList.toggle("is-magnified", on);
    detail.scrollTo(0, 0);
  }
  magnify.onclick = () =>
    setMagnification(!detail.classList.contains("is-magnified"));
  dialog.addEventListener("close", () => setMagnification(false));
  detail.querySelector("img").draggable = false;
  enableZoomDrag(detail, detail, () =>
    detail.classList.contains("is-magnified"),
  );
}
