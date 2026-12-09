import { expect, test } from "@playwright/test";

const guide = "visualAcuityExaminationScrollPage";
const film = "visualAcuityFullAnimationVideoPage";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("arclight:onboarded", "1");
    localStorage.setItem("arclight:download-suggestion-shown", "1");
    localStorage.setItem("prefLang", "en");
  });
});

test("Visual Acuity has lesson tabs above the content and app navigation below it on phones", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/videos/" + guide);
  const tabs = page.locator(".mobile-lesson-tabs");
  const dock = page.locator(".mobile-learning-dock");
  const panel = page.locator("[data-mobile-lesson-panel]:visible");
  await expect(dock.getByRole("button")).toHaveText([
    "Home",
    "My Learning",
    "My Notes",
    "Menu",
  ]);
  await tabs.getByRole("button", { name: "In this lesson" }).click();
  const chapter = panel.getByRole("button", {
    name: "Near Vision",
    exact: true,
  });
  await expect(chapter).toBeEnabled();
  await expect(panel).toHaveCSS("border-top-left-radius", "0px");
  await expect(panel).toHaveCSS("border-bottom-left-radius", "22px");
  const tabBounds = await tabs.boundingBox();
  const panelBounds = await panel.boundingBox();
  const dockBounds = await dock.boundingBox();
  expect(panelBounds.y).toBeCloseTo(tabBounds.y + tabBounds.height, 0);
  expect(panelBounds.y + panelBounds.height).toBeLessThanOrEqual(dockBounds.y);
  await expect(panel.getByRole("heading")).toHaveCount(0);
  await chapter.click();
  await expect(panel).toHaveCount(0);
  await expect(
    page.locator('[data-section-title="Near Vision"]'),
  ).toBeInViewport();

  await tabs.getByRole("button", { name: "Playback settings" }).click();
  await expect(page).toHaveURL(new RegExp(film + "$"));
  await expect(panel.getByRole("combobox")).toBeVisible();
  const quality = panel.getByRole("button", { name: "High", exact: true });
  await quality.click();
  await expect(quality).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.locator("#" + film + ' .tri-toggle [data-mode="high"]'),
  ).toHaveAttribute("aria-checked", "true");
  await tabs.getByRole("button", { name: "In this lesson" }).click();
  await expect(page).toHaveURL(new RegExp(guide + "$"));
  await expect(panel.locator('[aria-current="location"]')).toHaveText(
    "Near Vision",
  );
  await dock.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/#\/dashboard$/);
  await expect(dock).toBeVisible();
  await expect(tabs).toHaveCount(0);
});

test("Visual Acuity uses the existing sidebar and titlebar on desktop", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.use.isMobile, "Desktop workspace");
  await page.setViewportSize({ width: 1440, height: 1050 });
  for (const lesson of [guide, film]) {
    await page.goto("/#/videos/" + lesson);
    await expect(page.locator("#" + lesson + " .va-tools")).toBeVisible();
    await expect(page.locator(".va-bar")).toBeVisible();
    await expect(page.locator(".mobile-lesson-tabs")).toHaveCount(0);
    await expect(page.locator(".mobile-learning-dock")).toHaveCount(0);
  }
});

test("narration returns to the desktop sidebar when resizing with the mobile panel open", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.use.isMobile, "Desktop resize");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/videos/" + guide);
  await page
    .locator(".mobile-lesson-tabs")
    .getByRole("button", { name: "In this lesson" })
    .click();
  await expect(
    page.locator("[data-mobile-lesson-panel]").getByRole("combobox"),
  ).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 1050 });
  await expect(page.locator(".mobile-lesson-tabs")).toHaveCount(0);
  await expect(
    page.locator("#" + guide + " .va-tools").getByRole("combobox"),
  ).toBeVisible();
});

test("phone Dashboard shares desktop icons and opens Profile and Settings with mobile navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#/dashboard");
  const dashboard = page.locator("#unifiedDashboard[data-mobile-learning]");
  const brand = dashboard.locator(".mobile-dash-brand");
  await expect(
    brand.getByRole("img", { name: "Arclight Project" }),
  ).toBeVisible();
  await expect(brand).not.toContainText("Overview");
  await dashboard.locator("#dashboardSearchToggle").click();
  const search = dashboard.locator("#dashboardSearchInput");
  await search.fill("fundal");
  const results = dashboard.locator("#dashboardSearchPanel");
  await expect(results).toBeVisible();
  await expect(
    results.getByText("Fundal Reflex", { exact: true }).first(),
  ).toBeVisible();
  const brandBounds = await brand.boundingBox();
  const searchBounds = await search.boundingBox();
  const resultsBounds = await results.boundingBox();
  const barBounds = await dashboard.locator(".unified-top").boundingBox();
  expect(brandBounds.x + brandBounds.width).toBeLessThanOrEqual(searchBounds.x);
  expect(resultsBounds.y).toBeCloseTo(barBounds.y + barBounds.height, 0);
  expect(resultsBounds.width).toBeCloseTo(barBounds.width, 0);
  await expect(results).toHaveCSS("border-top-left-radius", "0px");
  await search.press("Escape");
  await expect(results).toBeHidden();
  const quickIcons = dashboard.locator(
    ".quick-actions svg[data-workspace-icon]",
  );
  await expect(quickIcons).toHaveCount(3);
  expect(
    await quickIcons.evaluateAll((icons) =>
      icons.every((icon) => icon.getBBox().width > 0),
    ),
  ).toBe(true);
  await expect(
    dashboard.locator(".mobile-dash-recommended .module-card .module-title"),
  ).toHaveText(["Visual Acuity", "Ophthalmoscopy", "Pupils", "Front of Eye"]);
  const quickAccess = dashboard.locator(".quick-actions");
  await expect(quickAccess.getByRole("button")).toHaveText([
    "Atoms Card",
    "My Learning",
    "Download",
  ]);
  await expect(
    dashboard.getByRole("button", { name: "Notifications", exact: true }),
  ).toBeVisible();
  await page.route("**/api/app/offline-assets", (route) =>
    route.fulfill({
      json: {
        urls: ["/js/main.js"],
        assets: [{ url: "/js/main.js", bytes: 1000 }],
      },
    }),
  );
  await quickAccess
    .getByRole("button", { name: "Download", exact: true })
    .click();
  const download = page.getByRole("dialog", {
    name: "Download options",
    exact: true,
  });
  await expect(download).toBeVisible();
  await download
    .getByRole("button", { name: /cancel|close/i })
    .first()
    .click();
  await quickAccess.getByRole("button", { name: "My Learning" }).click();
  await expect(page.locator("#likedPage")).toHaveAttribute(
    "data-learning-tab",
    "inProgress",
  );
  await page
    .locator(".mobile-learning-dock")
    .getByRole("button", { name: "Home" })
    .click();
  await dashboard
    .getByRole("button", { name: "My Profile", exact: true })
    .click();
  await expect(page.locator(".mobile-learning-header h1")).toHaveText(
    "My Profile",
  );
  const profileBackground = await page
    .locator("#myProfilePage")
    .evaluate((profile) => getComputedStyle(profile).backgroundColor);
  await expect(page.locator(".mobile-learning-header button")).toHaveCount(1);
  const settings = page
    .locator("#myProfilePage")
    .getByRole("button", { name: "Settings", exact: true });
  const settingsBounds = await settings.boundingBox();
  const settingsIcon = await settings.locator("svg").boundingBox();
  expect(settingsBounds.height).toBe(44);
  expect(settingsIcon.y + settingsIcon.height / 2).toBeCloseTo(
    settingsBounds.y + settingsBounds.height / 2,
    0,
  );
  await settings.click();
  await expect(page.locator(".mobile-learning-header h1")).toHaveText(
    "Settings",
  );
  await expect(page.locator("#settingsPage")).toHaveCSS(
    "background-color",
    profileBackground,
  );
  await expect(page.locator(".mobile-learning-dock")).toBeVisible();
  const dock = page.locator(".mobile-learning-dock");
  await dock.getByRole("button", { name: "My Notes", exact: true }).click();
  await expect(page.locator("#likedPage")).toHaveAttribute(
    "data-learning-tab",
    "notes",
  );
  await expect(dock.locator('[aria-current="location"]')).toHaveText(
    "My Notes",
  );
  await dock.getByRole("button", { name: "My Learning", exact: true }).click();
  await expect(page.locator("#likedPage")).toHaveAttribute(
    "data-learning-tab",
    "inProgress",
  );
  await expect(dock.locator('[aria-current="location"]')).toHaveText(
    "My Learning",
  );
  await dock.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.locator("#menuOverlay")).toBeVisible();
});

test("phone Eyes keeps carousel dots at the end of each section heading", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("arclight:eyes:carousel-guide-seen:v2", "1");
  });
  await page.goto("/#/eyes");
  const headers = page.locator(
    "#eyesCatalogPage[data-mobile-learning] .catalog-h2",
  );
  await expect(headers.locator(".carousel-dots")).toHaveCount(4);
  for (const header of await headers.all()) {
    const heading = await header.boundingBox();
    const dots = await header.locator(".carousel-dots").boundingBox();
    expect(dots.x + dots.width).toBeCloseTo(heading.x + heading.width, 0);
    expect(dots.y + dots.height / 2).toBeCloseTo(
      heading.y + heading.height / 2,
      0,
    );
  }
  const last = headers.first().locator(".carousel-dots button").last();
  await last.click();
  await expect(last).toHaveClass(/active/);
});

test("phone lesson folders keep child rows narrower than the launcher and align thumbnails", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const [route, launcherSelector, panelSelector, count] of [
    [
      "videos/interactiveLearningPage",
      '[data-folder="pupilApp"]',
      "#interactivePupilAppInline",
      3,
    ],
    [
      "lidHygiene",
      '[data-nested-folder="lidHygiene"]',
      '[data-nested-section="lidHygiene"]',
      4,
    ],
  ]) {
    await page.goto("/#/" + route);
    const host = page.locator("[data-mobile-learning]:visible");
    const launcher = host.locator(launcherSelector);
    await expect(launcher).toBeVisible();
    const closed = await launcher.boundingBox();
    await launcher.click();
    await expect(launcher).toBeHidden();
    const panel = host.locator(panelSelector);
    const rows = panel.locator(".lesson-row");
    await expect(rows).toHaveCount(count);
    for (const row of await rows.all()) {
      const box = await row.boundingBox();
      const thumb = await row.locator(".thumb").boundingBox();
      expect(box.width).toBeLessThanOrEqual(closed.width - 12);
      expect(box.x + box.width / 2).toBeCloseTo(closed.x + closed.width / 2, 0);
      expect(thumb.y + thumb.height / 2).toBeCloseTo(box.y + box.height / 2, 0);
      await expect(row.locator(".thumb")).toHaveCSS(
        "background-size",
        "contain",
      );
    }
    await panel.getByRole("button", { name: /Close/ }).click();
    await expect(launcher).toBeFocused();
  }
});

test("mobile workshop folders can still close after their headings are translated", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, parent, selector, panelSelector] of [
    [
      "diabeticRetinopathyWorkshop",
      null,
      '[data-folder="ncdClinicFlow"]',
      '[data-section="ncdClinicFlow"]',
    ],
    [
      "diabeticRetinopathyWorkshop",
      "ophthalmoscopy",
      '[data-nested-folder="binocularIndirectOphthalmoscopy"]',
      '[data-nested-section="binocularIndirectOphthalmoscopy"]',
    ],
    [
      "glaucomaWorkshop",
      "fieldsPupils",
      '[data-subfolder="visualFields"]',
      '[data-subsection="visualFields"]',
    ],
  ]) {
    await page.goto("/#/" + route);
    const host = page.locator("[data-mobile-learning]:visible");
    if (parent) await host.locator(`[data-folder="${parent}"]`).click();
    const launcher = host.locator(selector);
    await launcher.click();
    const panel = host.locator(panelSelector);
    const close = panel
      .locator("h3")
      .getByRole("button", { name: /Close/ })
      .first();
    await expect(close).toBeVisible();
    await page.evaluate(() => window.I18N.applyTranslations(document));
    await close.click();
    await expect(panel).toBeHidden();
    await expect(launcher).toBeVisible();
  }
});

test("non Visual Acuity scrolly uses a chapter panel with live narration", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/videos/frontOfEyeExaminationScrollPage");
  const tabs = page.locator(".mobile-lesson-tabs");
  await expect(tabs.getByRole("button")).toHaveText(["In this lesson"]);
  await tabs.getByRole("button").click();
  const panel = page.locator("[data-mobile-lesson-panel]:visible");
  const chapter = panel.locator("[data-lesson-chapter]").last();
  await expect(chapter).toBeEnabled();
  await expect(panel.getByRole("combobox")).toBeVisible();
  const selected = await chapter.getAttribute("data-lesson-chapter");
  await chapter.click();
  await expect(panel).toBeHidden();
  await expect(
    page.locator(`[data-section-title="${selected}"]`),
  ).toBeInViewport();
});

test("mobile Videos leads to fitted lesson rows and keeps PDF controls working", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#/videos");
  const index = page.locator("#mobileVideosIndex");
  await index.getByRole("link", { name: "Visual Acuity", exact: true }).click();
  const catalog = page.locator("#visualAcuityPage");
  await expect(page.locator(".mobile-learning-header h1")).toHaveText(
    "Visual Acuity",
  );
  await expect(catalog.locator(".pupils-subtitle")).toBeHidden();
  const level = catalog.locator(".pupil-level").first();
  expect(
    await level.evaluate((group) => {
      const panel = group.getBoundingClientRect();
      return [...group.querySelectorAll(".lesson-row")].every((row) => {
        const box = row.getBoundingClientRect();
        return (
          box.left >= panel.left && box.right <= panel.right && box.height >= 68
        );
      });
    }),
  ).toBe(true);
  await catalog.locator('[data-target="visualAcuityPdfPage"]').click();
  await expect(page.locator(".mobile-learning-header h1")).toHaveText(
    "Visual Acuity PDF",
  );
  const pdf = page.locator("#visualAcuityPdfPage");
  await expect(
    pdf.getByRole("link", { name: "Download PDF", exact: true }),
  ).toBeVisible();
  await pdf.getByRole("button", { name: "Zoom in" }).click();
  await expect(pdf.locator(".va-pdf-zoom output")).toHaveText("125%");
  await page
    .locator(".mobile-learning-header")
    .getByRole("button", { name: "Back to Visual Acuity" })
    .click();
  await expect(catalog).toBeVisible();
  await catalog.locator('[data-target="vaWhoPage"]').click();
  await expect(page.locator(".mobile-learning-header h1")).toHaveText(
    "WHO Visual Acuity",
  );
  await page
    .locator(".mobile-lesson-tabs")
    .getByRole("button", { name: "Playback settings" })
    .click();
  await expect(
    page
      .locator("[data-mobile-lesson-panel]:visible")
      .getByRole("button", { name: "Share video" }),
  ).toBeVisible();
});

test("Full Pupil App keeps the case tabs above the proportional room on phones", async ({
  page,
}) => {
  await page.addInitScript(() => {
    // The blocked service worker in this suite would add an installation notice.
    delete Navigator.prototype.serviceWorker;
    sessionStorage.setItem("arclight:account:nudge-dismissed", "1");
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/videos/fullPupilAppPage");
  const pupilApp = page.locator("#fullPupilAppPage");
  const intro = pupilApp.locator("[data-pupil-intro]");
  const next = intro.getByRole("button", { name: "Next", exact: true });
  for (let step = 0; step < 5; step++) await next.click();
  await intro.getByRole("button", { name: "Start", exact: true }).click();
  const tabs = pupilApp.locator(".full-pupil-case-tabs");
  const current = tabs.locator('[aria-current="true"]');
  await expect(current).toHaveText("Case 1 of 8");
  const room = await pupilApp.locator(".full-pupil-room").boundingBox();
  const tabStrip = await tabs.boundingBox();
  const header = await page.locator(".mobile-learning-header").boundingBox();
  expect(room.x).toBeCloseTo(0, 0);
  expect(room.width).toBeCloseTo(390, 0);
  expect(room.width / room.height).toBeCloseTo(595.276 / 841.89);
  expect(tabStrip.y).toBeCloseTo(header.y + header.height, 0);
  expect(room.y).toBeCloseTo(tabStrip.y + tabStrip.height, 0);
  await current.click();
  await expect(current).toHaveText("Case 2 of 8");
  await tabs.getByRole("button", { name: "Case 1", exact: true }).click();
  await expect(current).toHaveText("Case 1 of 8");
});
