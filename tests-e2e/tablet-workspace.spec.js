import { devices, expect, test } from "@playwright/test";

test("touch tablets use the workspace in both orientations and phones keep their layout", async ({
  browser,
  browserName,
  baseURL,
}) => {
  const deviceName = browserName === "webkit" ? "iPad Mini" : "Galaxy Tab S9";
  const portrait = devices[deviceName];
  const landscape = devices[`${deviceName} landscape`];
  const context = await browser.newContext({
    ...portrait,
    baseURL,
    serviceWorkers: "block",
  });
  await context.addInitScript(() => {
    localStorage.setItem("arclight:onboarded", "1");
    localStorage.setItem("prefLang", "en");
    localStorage.setItem("arclight:download-suggestion-shown", "1");
    localStorage.setItem("arclight:eyes:carousel-guide-seen:v2", "1");
  });
  const page = await context.newPage();
  const sidebar = page.locator(".dw-sidebar");
  const checkFit = async () => {
    await expect(sidebar).toBeVisible();
    await expect(page.locator(".mobile-learning-dock")).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize().width + 1);
  };

  try {
    await page.goto("/#/dashboard");
    await expect(page.locator(".dw-bento")).toBeVisible();
    await expect(page.locator("#categoryCarousel")).toBeHidden();
    await page.locator("#dashboardSearchToggle").tap();
    const search = page.locator(".dw-topbar #dashboardSearchInput");
    await search.fill("pupils");
    await expect(page.locator("#dashboardSearchPanel")).toBeVisible();
    await checkFit();
    await page.setViewportSize(landscape.viewport);
    await expect(search).toHaveValue("pupils");
    await checkFit();
    await search.press("Escape");
    await page.setViewportSize(portrait.viewport);

    await sidebar.getByRole("button", { name: "Settings", exact: true }).tap();
    await expect(page.locator(".dw-topbar")).toContainText("Settings");
    await expect(page.locator(".dw-main #settingsPage")).toBeVisible();
    await checkFit();
    await sidebar
      .getByRole("button", { name: "Atoms Card", exact: true })
      .tap();
    const cardImage = page.locator("#atomsImageContainer img");
    const topics = page.locator("#tocList");
    const contents = page.locator("#tocDropdown.active");
    await expect(cardImage).toBeVisible();
    await expect(cardImage).toHaveAttribute("src", /RedEye.webp/);
    const zoomIn = page.getByRole("button", { name: "Zoom in", exact: true });
    const zoomOut = page.getByRole("button", { name: "Zoom out", exact: true });
    for (const button of [zoomIn, zoomOut]) {
      await expect(button.locator("path")).toHaveCSS(
        "stroke",
        "rgb(17, 24, 39)",
      );
    }
    const frame = page.locator(".atoms-card-image-frame");
    const originalWidth = (await frame.boundingBox()).width;
    await zoomIn.tap();
    await expect
      .poll(async () => (await frame.boundingBox()).width)
      .toBeGreaterThan(originalWidth);
    await zoomOut.tap();
    await expect
      .poll(async () => Math.round((await frame.boundingBox()).width))
      .toBe(Math.round(originalWidth));

    for (const [tab, count] of [
      ["Eyes", 16],
      ["Ears", 8],
    ]) {
      await contents.getByRole("button", { name: tab, exact: true }).tap();
      await expect(topics.locator("li")).toHaveCount(count);
      for (const viewport of [
        portrait.viewport,
        landscape.viewport,
        { width: 600, height: 600 },
      ]) {
        await page.setViewportSize(viewport);
        const panel = await contents.boundingBox();
        const artwork = await page
          .locator("#atomsImageContainer")
          .boundingBox();
        const [eyes, ears] = await contents
          .locator(".toc-tab button")
          .evaluateAll((buttons) =>
            buttons.map((button) => button.getBoundingClientRect().width),
          );
        expect(panel.y).toBeGreaterThanOrEqual(artwork.y + artwork.height);
        expect(eyes).toBeCloseTo(panel.width / 2, 0);
        expect(ears).toBeCloseTo(panel.width / 2, 0);
        await expect(topics).toBeInViewport({
          ratio: 0.99,
        });
        await expect(topics.locator("li").first()).toHaveCSS(
          "border-inline-start-width",
          "0px",
        );
        await expect(topics.locator("li").first()).toHaveCSS(
          "border-inline-end-width",
          "0px",
        );
        await expect(topics.locator("li").first()).toHaveCSS(
          "border-bottom-width",
          "1px",
        );
        expect(
          await topics.evaluate((list) => list.scrollWidth <= list.clientWidth),
        ).toBe(true);
        await checkFit();
      }
    }
    await page.setViewportSize(portrait.viewport);
    await contents.getByRole("button", { name: "Eyes", exact: true }).tap();
    await topics.getByRole("button", { name: "Anatomy", exact: true }).tap();
    await expect(cardImage).toHaveAttribute("src", /Anatomy1.webp/);
    await contents.getByRole("button", { name: "Ears", exact: true }).tap();
    await topics.getByRole("button", { name: "Ear Drum", exact: true }).tap();
    await expect(cardImage).toHaveAttribute("src", /Drum.webp/);

    for (const [name, id] of [
      ["Eyes", "coreCarousel"],
      ["Ears", "earsExamCarousel"],
    ]) {
      await sidebar.getByRole("button", { name, exact: true }).tap();
      const carousel = page.locator(`.dw-main #${id}`);
      const dots = page.locator(`.catalog-h2:has(+ #${id}) .carousel-dots`);
      await expect(carousel).toBeVisible();
      for (const viewport of [portrait.viewport, landscape.viewport]) {
        await page.setViewportSize(viewport);
        await expect(carousel).toHaveCSS("column-gap", "10px");
        await expect(dots).toHaveCSS("column-gap", "0px");
        await expect(dots.locator(".dot").first()).toHaveCSS("width", "18px");
        const [active, inactive] = await dots.evaluate((row) =>
          [".dot.active", ".dot:not(.active)"].map((selector) => {
            const dot = getComputedStyle(
              row.querySelector(selector),
              "::before",
            );
            return { size: dot.width, color: dot.backgroundColor };
          }),
        );
        expect(active.size).toBe("8px");
        expect(inactive.size).toBe(active.size);
        expect(inactive.color).not.toBe(active.color);
        await checkFit();
      }
      const thirdDot = dots.locator(".dot").nth(2);
      await thirdDot.tap();
      await expect(thirdDot).toHaveClass(/active/);
    }

    const header = page.locator(".va-bar");
    for (const [route, parent, control] of [
      ["earsOtoscopy", "ears", ".ear-lesson-list .lesson-row"],
      ["earsOtoscopyVideo", "earsOtoscopy", ".va-tools .ear-quality"],
      ["earsWhoManual", "earsWhoTraining", ".va-tools .ear-reader-toolbar"],
      ["earsHowWeHear", "earsAnatomy", ".va-tools nav button"],
      ["primaryEarCareWorkshop", "ears", ".pec-workshop-folders .lesson-row"],
    ]) {
      await page.goto(`/#/${route}`);
      await expect(header.locator("a")).toHaveAttribute("href", `#/${parent}`);
      await expect(sidebar.locator('[aria-current="location"]')).toHaveText(
        "Ears",
      );
      await expect(page.locator(control).first()).toBeAttached();
      for (const viewport of [portrait.viewport, landscape.viewport]) {
        await page.setViewportSize(viewport);
        await checkFit();
      }
      if (route === "primaryEarCareWorkshop") {
        await page.locator('[data-folder="introduction"]').tap();
        await page.locator('[data-nested-folder="gettingStarted"]').tap();
        await page.locator('[data-ear-lesson="objectives"]').tap();
        await expect(header.getByRole("heading")).toHaveText("Objectives");
        await expect(header.locator("a")).toHaveAttribute(
          "href",
          "#/primaryEarCareWorkshop",
        );
        await header.locator("a").tap();
        await expect(
          page.locator('[data-nested-section="gettingStarted"]'),
        ).toBeVisible();
        await expect(header.locator("a")).toHaveAttribute("href", "#/ears");
      }
      await header.locator("a").tap();
      await expect(page).toHaveURL(new RegExp(`#/${parent}$`));
    }

    await page.setViewportSize(portrait.viewport);
    for (const [route, content] of [
      ["visualsystemeyesbrain", ".visualsystem-scroll-wrap"],
      ["childhoodEyeBrainImages", ".visualsystem-scroll-wrap"],
      ["glaucomaScrollImages", ".glaucoma-scrolly-stack"],
    ]) {
      await page.goto(`/#/${route}`);
      await expect(
        page.locator(`.page[data-va-view] ${content}`).first(),
      ).toBeVisible();
      await checkFit();
    }

    await page.goto("/#/videos/visualAcuityPage");
    await expect(header.getByRole("heading")).toHaveText("Visual Acuity");
    const catalog = page.locator("#visualAcuityPage");
    const primary = catalog.locator(".pupil-level--primary");
    for (const viewport of [landscape.viewport, portrait.viewport]) {
      await page.setViewportSize(viewport);
      await expect(primary).toBeVisible();
      const bar = await header.boundingBox();
      const panel = await primary.boundingBox();
      expect(panel.x + panel.width / 2).toBeCloseTo(bar.x + bar.width / 2, 0);
      await checkFit();
    }
    for (const [id, panel] of [
      ["visualAcuityFullAnimationVideoPage", "Playback settings"],
      ["visualAcuityExaminationScrollPage", "In this lesson"],
      ["visualAcuityPdfPage", "Document"],
    ]) {
      await catalog.locator(`[data-target="${id}"]`).tap();
      await expect(page.locator(`#${id} .va-tools h2`)).toHaveText(panel);
      await checkFit();
      if (id === "visualAcuityPdfPage") {
        const zoom = page.getByRole("button", { name: "Zoom in" });
        await zoom.tap();
        await expect(page.locator(`#${id} .va-pdf-zoom output`)).toHaveText(
          "125%",
        );
        await page.setViewportSize(landscape.viewport);
        await expect(zoom).toBeVisible();
        await expect(page.locator(`#${id} .va-pdf-zoom output`)).toHaveText(
          "125%",
        );
        await checkFit();
      }
      await header.getByRole("link", { name: "Back to Visual Acuity" }).tap();
      await expect(page).toHaveURL(/#\/videos\/visualAcuityPage$/);
      await expect(catalog.locator(".pupils-levels")).toBeVisible();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(header).toHaveCount(0);
    await page.goto("/#/dashboard");
    await expect(page.locator("#categoryCarousel")).toBeVisible();
    await expect(page.locator(".mobile-learning-dock")).toBeVisible();
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.locator("#categoryCarousel")).toBeVisible();
    await expect(sidebar).toBeHidden();
    await expect(page.locator(".mobile-learning-dock")).toBeVisible();
    await page.setViewportSize(portrait.viewport);
    await checkFit();
  } finally {
    await context.close();
  }
});
