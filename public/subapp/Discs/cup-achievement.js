(function () {
  const DEFAULT_LOCKED_TEXT = "Cup locked: pass Advanced MCQ";
  const DEFAULT_MODE = "advanced-mcq";
  function onReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  }

  function slugify(value) {
    return (
      String(value || "app")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "app"
    );
  }

  function getText(element) {
    return element ? element.textContent.trim().replace(/\s+/g, " ") : "";
  }

  function getStorage(key) {
    try {
      return JSON.parse(window.localStorage.getItem(key) || "null") || null;
    } catch {
      return null;
    }
  }

  function setStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Local files can be opened with restricted storage in some browsers.
    }
  }

  function makeCode(slug) {
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const random = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `CUP-${slug.toUpperCase().slice(0, 6)}-${stamp}-${random}`;
  }

  onReady(() => {
    const cup = document.getElementById("cupAchievement");
    if (!cup) return;

    const appName = cup.dataset.cupApp || document.title || "App";
    const appSlug = slugify(appName);
    const mode = cup.dataset.cupMode || DEFAULT_MODE;
    const storageKey =
      cup.dataset.cupStorageKey || `arclight-${appSlug}-cup-achievement-v1`;
    const lockedText = cup.dataset.cupLockedText || DEFAULT_LOCKED_TEXT;
    const unlockedText =
      cup.dataset.cupUnlockedText || `${appName} cup unlocked`;
    const label = document.getElementById("cupAchievementLabel");
    const code = document.getElementById("cupAchievementCode");
    const saveButton = document.getElementById("downloadCupCertificateButton");
    let state = getStorage(storageKey) || {
      unlocked: false,
      code: "",
      unlockedAt: "",
    };

    function unlock() {
      if (state.unlocked) return;
      state = {
        unlocked: true,
        code: makeCode(appSlug),
        unlockedAt: new Date().toISOString(),
      };
      setStorage(storageKey, state);
      render();
    }

    function render() {
      cup.hidden = false;
      cup.setAttribute("aria-hidden", "false");
      cup.classList.toggle("is-unlocked", state.unlocked);
      cup.classList.toggle("is-locked", !state.unlocked);
      if (label) label.textContent = state.unlocked ? unlockedText : lockedText;
      if (code) {
        code.hidden = !state.unlocked || !state.code;
        code.textContent =
          state.unlocked && state.code ? `Code: ${state.code}` : "";
      }
      if (saveButton) {
        saveButton.disabled = !state.unlocked;
        saveButton.dataset.locked = state.unlocked ? "false" : "true";
        saveButton.setAttribute(
          "aria-disabled",
          state.unlocked ? "false" : "true",
        );
      }
    }

    // Read saved progress once. Quiz controllers signal a newly earned pass directly.
    function setupAdvancedMode() {
      const advanced = document.querySelector(
        '.mcq-level-button[data-level="advanced"], .mcq-level-button[data-level-index="2"], [data-mcq-level="advanced"]',
      );
      if (
        advanced?.classList.contains("is-complete") ||
        advanced?.dataset.complete === "true"
      ) {
        unlock();
      }
      if (!state.unlocked)
        document.addEventListener("arclight:advanced-pass", unlock, {
          once: true,
        });
    }

    function setupConditionsMode() {
      const selector = cup.dataset.cupTargetSelector || ".condition-button";
      const targets = Array.from(document.querySelectorAll(selector));
      const conditionSelect = document.getElementById("conditionSelect");
      const visitedKey = `${storageKey}-visited`;
      const saved = getStorage(visitedKey);
      const visited = new Set(Array.isArray(saved) ? saved : []);

      function conditionName(target) {
        return target?.dataset?.conditionName || getText(target);
      }

      function recordCondition(name) {
        if (!name || !targets.length) return;
        visited.add(name);
        setStorage(visitedKey, Array.from(visited));
        if (targets.every((item) => visited.has(conditionName(item)))) {
          unlock();
        }
      }

      targets.forEach((target) => {
        if (target.classList.contains("active")) {
          visited.add(conditionName(target));
        }
        target.addEventListener("click", () => {
          recordCondition(conditionName(target));
        });
      });

      conditionSelect?.addEventListener("change", () => {
        recordCondition(conditionName(conditionSelect.selectedOptions[0]));
      });

      if (
        targets.length > 0 &&
        targets.every((item) => visited.has(conditionName(item)))
      ) {
        unlock();
      }
    }

    saveButton?.addEventListener("click", () => {
      if (!state.unlocked || !state.code) return;
      const unlockedAt = state.unlockedAt
        ? new Date(state.unlockedAt)
        : new Date();
      const lines = [
        `${appName} Cup`,
        "Local Certificate of Achievement",
        "",
        mode === "conditions"
          ? "Awarded for exploring every practice condition."
          : "Awarded for completing Advanced MCQ practice.",
        `Achievement code: ${state.code}`,
        `Date: ${unlockedAt.toLocaleDateString("en-GB")}`,
      ];
      const blob = new Blob([lines.join("\n")], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${appSlug}-cup-${state.code.toLowerCase()}.txt`;
      link.click();
      URL.revokeObjectURL(url);
    });

    render();
    if (mode === "conditions") {
      setupConditionsMode();
    } else {
      setupAdvancedMode();
    }
  });
})();
