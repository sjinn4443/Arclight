import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.isMobile, "Desktop lesson workspace");
  await page.addInitScript(() => {
    localStorage.setItem("arclight:onboarded", "1");
    localStorage.setItem("prefLang", "en");
    localStorage.setItem("arclight:download-suggestion-shown", "1");
  });
});

test("Visual Acuity resources use one title and return to their catalog", async ({
  page,
}) => {
  await page.setViewportSize({ width: 2534, height: 1272 });
  await page.goto("/#/videos/visualAcuityPage");
  const catalog = page.locator("#visualAcuityPage");
  const header = page.locator(".va-bar");
  await expect(header.getByRole("heading")).toHaveText("Visual Acuity");
  await expect
    .poll(
      async () => (await catalog.locator(".pupil-level").boundingBox())?.width,
    )
    .toBeCloseTo(450, 0);
  await expect
    .poll(
      async () =>
        (await catalog.locator(".lesson-row .thumb").first().boundingBox())
          ?.width,
    )
    .toBeCloseTo((62 * 450) / 420, 0);
  const targets = await catalog
    .locator(".lesson-row")
    .evaluateAll((rows) => rows.map((row) => row.dataset.target));
  expect(targets).toHaveLength(7);
  for (const id of targets) {
    await catalog.locator('[data-target="' + id + '"]').click();
    const lesson = page.locator("#" + id);
    await expect(lesson.locator(".va-tools")).toBeVisible();
    await expect(header.getByRole("heading")).not.toBeEmpty();
    if (id === "visualAcuityExaminationScrollPage") {
      const titleSize = await header
        .getByRole("heading")
        .evaluate((title) => getComputedStyle(title).fontSize);
      await expect(
        lesson.locator(".fundal-reflex-section-divider__title").first(),
      ).toHaveCSS("font-size", titleSize);
      await lesson
        .getByRole("button", { name: "Near Vision", exact: true })
        .click();
      await expect(lesson.locator(".va-tools [aria-current]")).toHaveText(
        "Near Vision",
      );
      await expect(
        lesson.locator('[data-section-title="Near Vision"]'),
      ).toBeInViewport();
    } else if (id === "visualAcuityPdfPage") {
      const sheets = lesson.locator(".workshop-pdf-stage img");
      await expect(sheets).toHaveCount(2);
      await sheets.first().evaluate((image) => image.decode());
      await expect(sheets.first()).toBeInViewport({ ratio: 0.99 });
      await lesson.locator("#visualAcuityPdfViewer").evaluate((viewer) => {
        viewer.scrollTop = viewer.scrollHeight;
      });
      await expect(sheets.last()).toBeInViewport({ ratio: 0.99 });
      const fit = await sheets.last().boundingBox();
      await lesson.getByRole("button", { name: "Zoom in" }).click();
      expect((await sheets.last().boundingBox()).width / fit.width).toBeCloseTo(
        1.25,
      );
      await lesson.getByRole("button", { name: "Zoom out" }).click();
      await expect(sheets.last()).toBeInViewport({ ratio: 0.99 });
      await lesson.getByRole("link", { name: "Download PDF" }).click();
      await expect(page.locator("#pdfDownloadDialog")).toBeVisible();
      await page.locator(".pdf-download-close").click();
    } else {
      await expect(
        lesson.getByRole("button", { name: /Previous|Next/ }),
      ).toHaveCount(0);
      if (id === "vaWhoPage") {
        const gap = await lesson
          .locator("video")
          .evaluate(
            (video) =>
              video.parentElement.getBoundingClientRect().bottom -
              video.getBoundingClientRect().bottom,
          );
        expect(Math.abs(gap)).toBeLessThanOrEqual(1);
      }
      await expect(lesson.locator(".va-tools [data-mode=low]")).toBeVisible();
      await expect(
        lesson.getByRole("button", { name: "Share video" }),
      ).toBeVisible();
    }
    await header.getByRole("link", { name: "Back to Visual Acuity" }).click();
    await expect(catalog).toBeVisible();
  }
  await header.getByRole("link", { name: "Back to Eyes" }).click();
  await expect(page).toHaveURL(/#\/eyes$/);
});

for (const [id, name] of [
  ["pupilsPage", "Pupils"],
  ["frontOfEyePage", "Front of Eye"],
  ["fundalReflexInteractivePage", "Fundal Reflex"],
  ["directOphthalmoscopy", "Ophthalmoscopy"],
  ["arclightPage", "Tools and Kits"],
  ["holoOverviewPage", "Holo Overview"],
]) {
  test(name + " lessons return to their catalog", async ({ page }) => {
    await page.goto("/#/videos/" + id);
    const catalog = page.locator("#" + id);
    const header = page.locator(".va-bar");
    await expect(header.getByRole("heading")).toHaveText(name);
    if (id === "pupilsPage")
      await expect(catalog.locator(".pupil-level:visible")).toHaveCount(3);
    const targets = await catalog
      .locator(
        ".lesson-row[data-target]:is(.lesson-row--pdf,.lesson-row--scroll,.lesson-row--scrollytelling,.lesson-row--video)",
      )
      .evaluateAll((rows) => rows.map((row) => row.dataset.target));
    expect(targets.length).toBeGreaterThan(0);
    for (const target of targets) {
      await catalog
        .locator(`.lesson-row[data-target="${target}"]:not(.lesson-row--quiz)`)
        .click();
      const lesson = page.locator("#" + target);
      const panel = lesson.locator(".va-tools");
      await expect(panel).toBeVisible();
      await expect(header.getByRole("heading")).not.toBeEmpty();
      if (await lesson.locator(".core-examination-pdf-download").count()) {
        await expect(
          panel.getByRole("button", { name: "Zoom in" }),
        ).toBeVisible();
        await panel.getByRole("link", { name: "Download PDF" }).click();
        const dialog = page.locator("#pdfDownloadDialog");
        for (const name of ["Close", "Save PDF"]) {
          await expect(dialog.getByRole("button", { name })).toHaveCSS(
            "font-family",
            "Arial, sans-serif",
          );
          await expect(dialog.getByRole("button", { name })).toHaveCSS(
            "font-weight",
            "700",
          );
        }
        await dialog.getByRole("button", { name: "Close" }).click();
      } else if (target.endsWith("ScrollPage")) {
        const chapter = panel.locator("nav button").last();
        await chapter.click();
        await expect(chapter).toHaveAttribute("aria-current", "location");
      } else {
        if (await lesson.locator("[data-mode=low]").count())
          await expect(panel.locator("[data-mode=low]")).toBeVisible();
        await expect(
          panel.getByRole("button", { name: "Share video" }),
        ).toBeVisible();
        await expect(lesson.locator(".glaucoma-next-wrap")).toHaveCount(0);
      }
      await header.getByRole("link", { name: "Back to " + name }).click();
      await expect(catalog).toBeVisible();
    }
  });
}

for (const route of [
  "visualAcuityPdf",
  "pupilsPecPdf",
  "pupilsAdvancedPdf",
  "frontOfEyePdf",
  "fundalReflexPdf",
  "directOphthalmoscopyPdf",
  "binocularIndirectOphthalmoscopyPdf",
  "frontOfEyePdfTest",
  "directOphthalmoscopyMobile",
  "atomsHandout1",
  "atomsHandout2",
]) {
  test(
    route + " can be dragged to both edges and vertically",
    async ({ page }) => {
      await page.goto("/#/" + route);
      const viewer = page.locator(
        "#" + route + "Page .core-examination-pdf-viewer",
      );
      const sheet = viewer.locator("img").first();
      await sheet.evaluate((image) => image.decode());
      if (!(await viewer.locator(".foe-book").count()))
        await expect(sheet).toBeInViewport({ ratio: 0.99 });
      const plus = page
        .locator(".va-tools")
        .getByRole("button", { name: "Zoom in" });
      await plus.click({ clickCount: 3 });
      await expect(page.locator(".va-tools .va-pdf-zoom output")).toHaveText(
        "175%",
      );

      const { x, y, width, height } = await viewer.boundingBox();
      const startY = y + height / 2;
      const left = x + 20;
      const right = x + width - 25;
      const scroll = () =>
        viewer.evaluate((el) => ({
          x: el.scrollLeft,
          y: el.scrollTop,
          maxX: el.scrollWidth - el.clientWidth,
        }));
      const before = await scroll();
      await page.mouse.move(right, startY);
      await page.mouse.down();
      await page.mouse.move(left, startY - 60, { steps: 5 });
      await page.mouse.up();
      const end = await scroll();
      expect(end.maxX).toBeGreaterThan(0);
      expect(end.x).toBeCloseTo(end.maxX, 0);
      expect(end.y - before.y).toBeCloseTo(60, 0);

      await page.mouse.move(left, startY - 60);
      await page.mouse.down();
      await page.mouse.move(right, startY, { steps: 5 });
      await page.mouse.up();
      await page.mouse.move(left, startY - 60);
      const start = await scroll();
      expect(start.x).toBe(0);
      expect(start.y).toBeCloseTo(before.y, 0);
    },
  );
}

for (const [catalog, video] of [
  ["visualAcuityPage", "vaWhoPage"],
  ["pupilsPage", "pupilExamPECPage"],
]) {
  test(`opening ${video} from the mobile catalog skips workshop navigation`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((id) => {
      window.catalogReady = new Promise((resolve) => {
        document.addEventListener("page:shown", (event) => {
          if (event.detail.id === id) resolve(true);
        });
      });
    }, catalog);
    await page.goto("/#/videos/" + catalog);
    await page.evaluate(() => window.catalogReady);
    await page
      .locator(`#${catalog} .lesson-row[data-target="${video}"]`)
      .click();
    const lesson = page.locator("#" + video);
    await expect(lesson).toBeVisible();
    await expect(lesson).toHaveAttribute("data-lesson-catalog-entry", "");
    await expect(lesson.locator(".glaucoma-next-wrap")).toHaveCount(0);
  });
}

test("video language, quality and sharing use the real player across layout changes", async ({
  page,
}) => {
  await page.goto("/#/videos/visualAcuityFullAnimationVideoPage");
  const panel = page.locator(".va-tools");
  await panel.getByRole("switch").click();
  await expect(panel.getByRole("switch")).toHaveAttribute(
    "aria-checked",
    "false",
  );
  await panel.getByRole("combobox").selectOption("ko");
  await expect(
    panel.locator('[data-narration-selection="ko"]'),
  ).toHaveAttribute("aria-checked", "true");
  await panel.locator('[data-mode="high"]').click();
  await expect(panel.locator('[data-mode="high"]')).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await panel.getByRole("button", { name: "Share video" }).click();
  await expect(page.locator("#videoShareMenu")).toBeVisible();
  const player = await page
    .locator("#visualAcuityFullAnimationVideo")
    .elementHandle();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(panel).toHaveCount(0);
  await page.setViewportSize({ width: 1150, height: 900 });
  await expect(panel.getByRole("combobox")).toHaveValue("ko");
  expect(
    await player.evaluate((node) => node === document.getElementById(node.id)),
  ).toBe(true);
});

test("a shared video launched from the Glaucoma workshop keeps its workshop controls", async ({
  page,
}) => {
  await page.goto("/#/glaucomaWorkshop");
  await page
    .locator("#glaucomaWorkshopPage [data-folder=vision]")
    .first()
    .click();
  await page.locator("#glaucomaWorkshopPage [data-target=vaWhoPage]").click();
  await expect(page.locator("#vaWhoPage")).toBeVisible();
  await expect(page.locator(".va-bar h1")).toHaveText("WHO Visual Acuity");
  await expect(page.locator("#vaWhoPage .va-tools .tri-toggle")).toBeVisible();
  await expect(page.locator("#vaWhoPage .glaucoma-prev-btn")).toBeVisible();
  await expect(page.locator("#vaWhoPage .glaucoma-next-btn")).toBeVisible();
  await page.locator(".va-bar a").click();
  await expect(page.locator("#glaucomaWorkshopPage")).toBeVisible();
});

test("Eyes launches procedure and condition pages in the same workspace", async ({
  page,
}) => {
  await page.goto("/#/eyes");
  await page
    .locator('#procedureCarousel [data-label="Lid Hygiene"] .eyes-card__open')
    .click();
  await expect(page.locator(".va-bar h1")).toHaveText("Lid Hygiene");
  await page.locator("#lidHygiene [data-nested-folder=lidHygiene]").click();
  await page.locator('#lidHygiene [data-pec-video="clean_eye"]').click();
  await expect(page.locator(".va-tools [data-mode=low]")).toBeVisible();
  await expect(
    page.locator(".va-tools").getByRole("button", { name: "Share video" }),
  ).toBeVisible();
  await page.locator(".va-bar a").click();
  await expect(page.locator("#lidHygiene")).toBeVisible();
  await page.locator(".va-bar a").click();
  await page
    .locator('#diseaseCarousel [data-label="Cataract"] .eyes-card__open')
    .click();
  await expect(page.locator(".va-bar h1")).toHaveText("Cataract");
  const scrolly = page.locator(
    "#cataractPage [data-target=cataractScrollPage]",
  );
  await scrolly.click();
  await expect(page.locator("#cataractScrollPage .va-tools")).toBeVisible();
  await page.locator(".va-bar a").click();
  await expect(page.locator("#cataractPage")).toBeVisible();
});

test("a workshop PDF has the document controls and returns to its workshop", async ({
  page,
}) => {
  await page.goto("/#/medicalStudentsWorkshop");
  const workshop = page.locator("#medicalStudentsWorkshopPage");
  await workshop.locator("[data-folder=examineEachOther]").click();
  await workshop.locator("[data-nested-folder=visualAcuity]").click();
  await workshop.locator("[data-target=visualAcuityPdfPage]").click();
  const panel = page.locator(".va-tools");
  await panel.getByRole("button", { name: "Zoom in" }).click();
  await expect(panel.locator("output")).toHaveText("125%");
  await panel.getByRole("link", { name: "Download PDF" }).click();
  const dialog = page.locator("#pdfDownloadDialog");
  for (const name of ["Close", "Save PDF"]) {
    await expect(dialog.getByRole("button", { name })).toHaveCSS(
      "font-family",
      "Arial, sans-serif",
    );
    await expect(dialog.getByRole("button", { name })).toHaveCSS(
      "font-weight",
      "700",
    );
  }
  await dialog.getByRole("button", { name: "Close" }).click();
  await page.locator(".va-bar a").click();
  await expect(workshop).toBeVisible();
  await expect(
    workshop.locator("[data-target=visualAcuityPdfPage]"),
  ).toBeVisible();
});

test("the Paediatric workshop opens the shared Otoscope PDF with drag and download", async ({
  page,
}) => {
  await page.goto("/#/paediatricSurgicalEyeEarWorkshop");
  const workshop = page.locator("#paediatricSurgicalEyeEarWorkshopPage");
  await workshop.locator("[data-folder=otoscopy]").click();
  await workshop.locator("[data-nested-folder=otoscopy-how]").click();
  await workshop
    .locator("[data-paediatric-lesson=paediatricOtoscopyPdf]")
    .click();
  const viewer = page.locator("#primaryEarCarePdfViewer");
  await viewer
    .locator("img")
    .first()
    .evaluate((image) => image.decode());
  const panel = page.locator(".va-tools");
  await panel.getByRole("button", { name: "Zoom in" }).click({ clickCount: 3 });
  await expect(panel.locator("output")).toHaveText("175%");
  const { x, y, width, height } = await viewer.boundingBox();
  const scroll = () => viewer.evaluate((node) => node.scrollLeft);
  const start = await scroll();
  await page.mouse.move(x + width * 0.7, y + height * 0.5);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.2, y + height * 0.5, { steps: 4 });
  await page.mouse.up();
  expect(await scroll()).toBeGreaterThan(start);
  await panel.getByRole("link", { name: "Download PDF" }).click();
  await expect(
    page
      .locator("#pdfDownloadDialog")
      .getByRole("button", { name: "Save PDF" }),
  ).toBeEnabled();
  await page
    .locator("#pdfDownloadDialog")
    .getByRole("button", { name: "Close" })
    .click();
  await page.locator(".va-bar a").click();
  await expect(workshop).toBeVisible();
});
