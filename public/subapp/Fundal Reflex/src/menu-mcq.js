import { MCQ_LEVEL_META } from "./mcq-bank.js?v=20260726-mcq3";
import { createModalController } from "./modal.js";
import {
  getMcqAnswers,
  gradeMcq,
  renderMcqQuestions,
  revealMcqFeedback,
  sampleQuestions,
} from "./mcq.js?v=20260726-mcq3";

export function initMenuMcq({ state, dom, onBeforeOpenMcq }) {
  const {
    body,
    burgerIcon,
    sideMenu,
    mcqModal,
    mcqModalContent,
    closeMcqModalButton,
    mcqTitle,
    mcqIntro,
    mcqContainer,
    submitMcqButton,
    retryMcqButton,
    mcqResult,
    mcqLevelButtons,
  } = dom;

  if (
    !body ||
    !burgerIcon ||
    !sideMenu ||
    !mcqModal ||
    !mcqModalContent ||
    !closeMcqModalButton ||
    !mcqTitle ||
    !mcqIntro ||
    !mcqContainer ||
    !submitMcqButton ||
    !mcqResult
  ) {
    return;
  }

  const setSideMenuOpen = (isOpen) => {
    sideMenu.classList.toggle("open", isOpen);
    sideMenu.setAttribute("aria-hidden", String(!isOpen));
    if (isOpen) {
      sideMenu.removeAttribute("inert");
      sideMenu
        .querySelector("button:not([disabled])")
        ?.focus({ preventScroll: true });
    } else {
      sideMenu.setAttribute("inert", "");
    }
    burgerIcon.setAttribute("aria-expanded", String(isOpen));
    burgerIcon.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  };

  const mcqModalController = createModalController({
    body,
    focusRoot: mcqModalContent,
    initialFocusElement: closeMcqModalButton,
    modal: mcqModal,
  });

  const closeMcqModal = () => {
    mcqModalController.close({ restoreFocus: false });
    burgerIcon.focus({ preventScroll: true });
  };

  const openMcqLevel = (level, triggerElement) => {
    const meta = MCQ_LEVEL_META[level];
    if (!meta) {
      return;
    }

    if (typeof onBeforeOpenMcq === "function") {
      onBeforeOpenMcq();
    }

    state.activeMcqLevel = level;
    state.activeMcqQuestions = sampleQuestions(level, meta.questionCount || 5);

    mcqTitle.textContent = `${meta.title} MCQ`;
    mcqIntro.textContent = `${state.activeMcqQuestions.length} questions. Pass mark ${meta.passMark}.`;
    renderMcqQuestions(mcqContainer, state.activeMcqQuestions);
    mcqContainer.scrollTop = 0;
    submitMcqButton.hidden = false;
    mcqResult.textContent = "";
    mcqResult.style.color = "";
    submitMcqButton.disabled = false;
    if (retryMcqButton) {
      retryMcqButton.hidden = true;
    }

    setSideMenuOpen(false);
    mcqModalController.open({ triggerElement: burgerIcon });
  };

  burgerIcon.addEventListener("click", () => {
    setSideMenuOpen(!sideMenu.classList.contains("open"));
  });

  mcqLevelButtons.forEach((button) => {
    button.addEventListener("click", () => {
      openMcqLevel(button.dataset.level, button);
    });
  });

  closeMcqModalButton.addEventListener("click", () => {
    closeMcqModal();
  });

  submitMcqButton.addEventListener("click", () => {
    if (!state.activeMcqQuestions.length) {
      return;
    }

    const answers = getMcqAnswers(state.activeMcqQuestions);
    if (!answers) {
      mcqResult.textContent = "Please answer all questions before submitting.";
      mcqResult.style.color = "#c4171d";
      const unanswered = [...mcqContainer.querySelectorAll(".question")].find(
        (question) => !question.querySelector("input:checked"),
      );
      unanswered?.querySelector('input[type="radio"]')?.focus();
      return;
    }

    const score = gradeMcq(state.activeMcqQuestions, answers);
    revealMcqFeedback(mcqContainer, state.activeMcqQuestions, answers);
    submitMcqButton.disabled = true;
    submitMcqButton.hidden = true;
    mcqContainer.scrollTop = 0;
    if (retryMcqButton) {
      retryMcqButton.hidden = false;
    }

    const passMark = MCQ_LEVEL_META[state.activeMcqLevel].passMark;
    const didPass = score >= passMark;
    if (didPass) {
      if (state.activeMcqLevel === "advanced")
        document.dispatchEvent(new Event("arclight:advanced-pass"));
      const star = document.createElement("span");
      star.className = "result-star";
      star.setAttribute("aria-label", "star earned");
      star.textContent = String.fromCharCode(9733);

      mcqResult.replaceChildren(
        document.createTextNode(
          `Score ${score}/${state.activeMcqQuestions.length} - Pass `,
        ),
        star,
      );
      mcqResult.style.color = "#0f9644";
    } else {
      mcqResult.textContent = `Score ${score}/${state.activeMcqQuestions.length} - Needs more practice`;
      mcqResult.style.color = "#c4171d";
    }
    mcqResult.focus({ preventScroll: true });
  });

  retryMcqButton?.addEventListener("click", () => {
    if (!state.activeMcqLevel) {
      return;
    }
    openMcqLevel(state.activeMcqLevel, retryMcqButton);
    mcqContainer
      .querySelector("input[type='radio']")
      ?.focus({ preventScroll: true });
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (target === mcqModal) {
      closeMcqModal();
      return;
    }

    if (sideMenu.classList.contains("open") && target instanceof Node) {
      const clickedInsideMenu = sideMenu.contains(target);
      const clickedBurger = burgerIcon.contains(target);
      if (!clickedInsideMenu && !clickedBurger) {
        setSideMenuOpen(false);
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }

    if (mcqModalController.isOpen()) {
      closeMcqModal();
      return;
    }

    if (sideMenu.classList.contains("open")) {
      setSideMenuOpen(false);
      burgerIcon.focus({ preventScroll: true });
    }
  });
}
