(() => {
  const stage = document.querySelector(".eyes-wrapper");
  const button = stage?.querySelector("#eye-fullscreen");
  if (!button) return;

  const fallbackClass = "is-eye-fullscreen";
  const sync = () => {
    const expanded =
      document.fullscreenElement === stage ||
      stage.classList.contains(fallbackClass);
    button.textContent = expanded ? "Exit full screen" : "Full screen";
  };

  button.addEventListener("click", async () => {
    if (document.fullscreenElement === stage) {
      await document.exitFullscreen();
    } else if (stage.classList.contains(fallbackClass)) {
      stage.classList.remove(fallbackClass);
    } else {
      try {
        if (!document.fullscreenEnabled || !stage.requestFullscreen) {
          stage.classList.add(fallbackClass);
        } else {
          await stage.requestFullscreen();
        }
      } catch {
        stage.classList.add(fallbackClass);
      }
    }
    sync();
  });
  document.addEventListener("fullscreenchange", sync);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && stage.classList.contains(fallbackClass)) {
      stage.classList.remove(fallbackClass);
      sync();
      button.focus();
    }
  });
})();
