import { loadPage } from "./navigation.js";
import { fetchDictionary, get, getLanguage } from "./i18n.js";
import { workspaceViewport } from "./workspaceViewport.js";
import {
  PROFILE_UPDATED_EVENT,
  getProfileName,
  renderProfileAvatar,
} from "./profileData.js";

// Keep a single search control and its existing listeners across both layouts.
export function initializeDashboardWorkspace(root, openDownload) {
  const template = root.querySelector("#dashboardWorkspaceTemplate");
  if (!template) return;
  root.prepend(template.content.cloneNode(true));
  const workspace = root.querySelector(".dashboard-desktop");
  // Render the desktop symbol paths directly on mobile, where the sidebar SVG is hidden.
  root.querySelectorAll("svg[data-workspace-icon]").forEach((icon) => {
    const symbol = workspace.querySelector("#" + icon.dataset.workspaceIcon);
    if (!symbol) return;
    icon.setAttribute("viewBox", symbol.getAttribute("viewBox"));
    icon.replaceChildren(
      ...Array.from(symbol.children, (shape) => shape.cloneNode(true)),
    );
  });
  const search = root.querySelector(".search-wrap--compact");
  const mobileSearchHost = search?.parentElement;
  const controller = new AbortController();
  const { signal } = controller;
  let profileToken = 0;

  function syncLayout() {
    if (!search) return;
    const host = workspaceViewport.matches
      ? workspace.querySelector(".dw-search-slot")
      : mobileSearchHost;
    if (search.parentElement !== host) host.prepend(search);
    if (!workspaceViewport.matches)
      root.querySelector("#dashboardSearchPanel").hidden = true;
  }

  async function refreshProfile() {
    const token = ++profileToken;
    const name = getProfileName();
    const language = getLanguage();
    const dict = await fetchDictionary(language);
    if (token !== profileToken || !root.isConnected) return;
    renderProfileAvatar(workspace.querySelector("[data-dashboard-avatar]"));
    renderProfileAvatar(root.querySelector("[data-mobile-dashboard-avatar]"));
    const greeting =
      get(
        dict,
        name
          ? "dashboard.greeting_welcome_back_name"
          : "dashboard.greeting_welcome_back_generic",
      ) || (name ? "Welcome back {{name}}!" : "Welcome back!");
    root
      .querySelectorAll(
        "[data-dashboard-greeting], [data-mobile-dashboard-greeting]",
      )
      .forEach((greetingElement) => {
        const template =
          greetingElement.hasAttribute("data-mobile-dashboard-greeting") &&
          language === "en" &&
          name
            ? "Welcome back, {{name}}!"
            : greeting;
        greetingElement.textContent = template.replace(
          /\{\{\s*name\s*\}\}/g,
          () => name,
        );
      });
    const skinCaption = root.querySelector(
      '#categoryCarousel [data-category="skin"] .category-card__title',
    );
    if (skinCaption)
      skinCaption.dataset.caption =
        get(dict, "dashboard.coming_soon") || "Coming soon";
    const languageOption = document.querySelector(
      `#languagePickerSelect option[value="${language}"]`,
    );
    workspace.querySelector("[data-dashboard-language-name]").textContent =
      languageOption?.dataset.native ||
      languageOption?.textContent.trim() ||
      language;
  }

  root.querySelectorAll("[data-dashboard-route]").forEach((button) => {
    button.addEventListener("click", () => {
      const route = button.dataset.dashboardRoute;
      if (route !== document.body.dataset.currentRoute) void loadPage(route);
    });
  });
  workspace
    .querySelector("[data-dashboard-notes]")
    .addEventListener("click", () => {
      sessionStorage.setItem("myLearningActiveTab", "notes");
      localStorage.setItem("myLearningActiveTab", "notes");
      void loadPage("mylearning");
    });
  workspace
    .querySelector("[data-dashboard-download]")
    .addEventListener("click", () => void openDownload());
  root
    .querySelector(".mobile-dash-profile")
    ?.addEventListener("click", () => void loadPage("myprofile"));
  root
    .querySelector("[data-mobile-dashboard-learning]")
    ?.addEventListener("click", async () => {
      const { openMyLearningTab } = await import("./mylearning.js");
      void openMyLearningTab("inProgress");
    });
  root
    .querySelectorAll("[data-mobile-dashboard-download]")
    .forEach((button) => {
      button.addEventListener("click", () => void openDownload());
    });
  document.addEventListener(
    "keydown",
    (event) => {
      if (
        !workspaceViewport.matches ||
        !root.classList.contains("active") ||
        event.key !== "/" ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.target.closest?.("input,textarea,select,[contenteditable]")
      )
        return;
      event.preventDefault();
      if (search?.classList.contains("search-collapsed"))
        search.querySelector("#dashboardSearchToggle").click();
      search?.querySelector("input").focus();
    },
    { signal },
  );
  workspaceViewport.addEventListener("change", syncLayout, { signal });
  document.addEventListener(
    PROFILE_UPDATED_EVENT,
    () => void refreshProfile(),
    { signal },
  );
  window.addEventListener("i18n:languageChanged", () => void refreshProfile(), {
    signal,
  });
  window.addEventListener(
    "page:loaded",
    () => {
      if (!root.isConnected) controller.abort();
    },
    { signal },
  );
  root.addEventListener("dw:dispose", () => controller.abort(), { once: true });
  syncLayout();
  void refreshProfile();
}
