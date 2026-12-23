import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("arclight:onboarded", "1");
    localStorage.setItem("prefLang", "en");
    sessionStorage.setItem("arclight:account:nudge-dismissed", "1");
  });
});

async function usesPhoneLayout(page) {
  const { width, height } = page.viewportSize();
  return (
    width < 600 ||
    (height < 600 &&
      !(await page.evaluate(() => matchMedia("(pointer: fine)").matches)))
  );
}

async function acknowledgeNotice(page) {
  const notice = page.locator("#experimentalMiniAppNoticeOverlay");
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("Interactive learning notice");
  await notice.locator("[data-experimental-miniapp-ok]").click();
  await expect(notice).toBeHidden();
}

const guidedPages = {
  fundalReflexSimulatorPage: ["primary", 6],
  glaucomaSimulatorPage: ["primary", 5],
  fieldsInteractivePage: ["intermediate", 4],
  squintPalsySimulatorPage: ["primary", 5],
  glaucomaACDInteractive: ["primary", 3],
  morphSimulatorPage: ["primary", 6],
  cataractSimulatorPage: ["primary", 4],
  amslerInteractivePage: ["primary", 4],
  miresPage: ["intermediate", 4],
  refractInteractivePage: ["intermediate", 5],
  sauronInteractivePage: ["intermediate", 5],
  discsInteractivePage: ["intermediate", 5],
  swollenDiscsInteractivePage: ["intermediate", 4],
  traumaInteractivePage: ["intermediate", 4],
};

const fullPupilGuides = new Set([
  "morphSimulatorPage",
  "cataractSimulatorPage",
  "amslerInteractivePage",
  "miresPage",
  "refractInteractivePage",
  "sauronInteractivePage",
  "discsInteractivePage",
  "swollenDiscsInteractivePage",
  "traumaInteractivePage",
]);

async function finishGuide(page, id) {
  const guide = page.locator(".miniapp-intro");
  await expect(guide).toBeVisible();
  const [level, steps] = guidedPages[id];
  await expect(guide).toHaveAttribute("data-level", level);
  const back = guide.getByRole("button", { name: "Back", exact: true });
  const next = guide.getByRole("button", { name: "Next", exact: true });
  const start = guide.getByRole("button", { name: "Start", exact: true });
  const fullPupilStyle = fullPupilGuides.has(id);
  const actionFill =
    level === "primary" ? "rgb(21, 225, 21)" : "rgb(255, 122, 0)";
  await expect(back).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(back).toHaveCSS("background-color", "rgb(100, 116, 139)");
  await expect(next).toHaveCSS("color", "rgb(255, 255, 255)");
  if (fullPupilStyle) {
    await expect(guide).toHaveClass(/miniapp-intro--full-pupil/);
    await expect(back).toHaveCSS("font-size", "14px");
    await expect(next).toHaveCSS("font-size", "14px");
    await expect(next).toHaveCSS("background-color", actionFill);
  }
  const accent = level === "primary" ? "rgb(21, 225, 21)" : "rgb(255, 122, 0)";
  await expect(guide.locator(".is-current")).toHaveCSS(
    "background-color",
    accent,
  );
  for (let step = 0; step < steps; step += 1) {
    if (fullPupilStyle) {
      await expect(guide.locator(".miniapp-intro__step")).toHaveText(
        `Step ${step + 1} of ${steps}`,
      );
      expect(
        await guide.evaluate(
          (card) =>
            card.scrollHeight > card.clientHeight ||
            card.scrollWidth > card.clientWidth,
        ),
      ).toBe(false);
    }
    const images = await guide.locator(".miniapp-intro__visual img").all();
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) await image.evaluate((node) => node.decode());
    const video = guide.locator("video");
    if (await video.count()) {
      await expect
        .poll(() => video.evaluate((node) => node.currentTime))
        .toBeGreaterThan(0);
      expect(
        await page.evaluate(() => Boolean(document.fullscreenElement)),
      ).toBe(false);
    }
    if (step < steps - 1) await next.click();
  }
  await expect(start).toHaveCSS("color", "rgb(255, 255, 255)");
  if (fullPupilStyle) {
    await expect(start).toHaveCSS("font-size", "14px");
    await expect(start).toHaveCSS("background-color", actionFill);
  }
  await start.click();
  await expect(guide).toBeHidden();
  if (id === "morphSimulatorPage") {
    await expect(
      page.frameLocator(`#${id} iframe`).locator("#cataractSlider"),
    ).toBeFocused();
  }
}

test("Morph uses the workshop tier and returns to the Disc App folder", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#medicalStudentsWorkshop");
  const workshop = page.locator("#medicalStudentsWorkshopPage");
  await expect(workshop).toHaveAttribute("data-inited", "1");
  await workshop.locator('[data-folder="trainOnSimTools"]').click();
  await workshop.locator('[data-nested-folder="discApp"]').click();
  const launcher = workshop.locator('[data-target="morphSimulatorPage"]');
  await launcher.click();
  await acknowledgeNotice(page);

  const guide = page.locator(".miniapp-intro[open]");
  await expect(guide).toHaveAttribute("data-level", "intermediate");
  const next = guide.getByRole("button", { name: "Next", exact: true });
  const back = guide.getByRole("button", { name: "Back", exact: true });
  await expect(guide.locator(".is-current")).toHaveCSS(
    "background-color",
    "rgb(255, 122, 0)",
  );
  await expect(next).toHaveCSS("background-color", "rgb(255, 122, 0)");
  await expect(guide.locator("video")).toHaveCount(0);
  await expect(guide.locator("img")).toBeVisible();
  await next.click();
  await expect(guide.locator(".miniapp-intro__step")).toHaveText("Step 2 of 6");
  await back.click();
  await expect(guide.locator(".miniapp-intro__step")).toHaveText("Step 1 of 6");
  await back.click();
  await expect(guide).toHaveCount(0);
  await expect(launcher).toBeVisible();
});

test("Discs opens from Interactive Learning with the existing notice, controls and return flow", async ({
  page,
}) => {
  await page.goto("/#videos/interactiveLearningPage");
  const hub = page.locator("#interactiveLearningPage");
  await expect(hub).toBeVisible();
  await expect(hub.locator('[data-folder="testCataract"]')).toHaveAttribute(
    "data-interactive-folder-wired",
    "1",
  );
  const mobile = await usesPhoneLayout(page);
  if (mobile) {
    await expect(page.locator(".mobile-learning-header h1")).toHaveText(
      "Interactive Learning",
    );
    await expect(
      page.locator('.mobile-learning-dock [data-dock-link="menu"]'),
    ).toBeVisible();
  }
  const card = hub.locator('[data-page="discsInteractivePage"]');
  await expect(card.locator(".lesson-type")).toHaveText("Discs");
  await card.locator(".lesson-row").click();
  await expect(page.locator("#discsInteractivePage")).toBeVisible();
  await acknowledgeNotice(page);
  await finishGuide(page, "discsInteractivePage");

  const frame = page.frameLocator("#discsInteractivePage iframe");
  await expect(
    page.locator(".va-bar:visible h1, .mobile-learning-header:visible h1"),
  ).toHaveText("Discs");
  await frame.locator("#infoButton").click();
  await expect(frame.locator("#infoPopup")).toBeVisible();
  await frame.locator("#closeInfoButton").click();
  await frame.locator("#menuButton").click();
  await expect(frame.locator("#sideMenu")).toHaveAttribute(
    "aria-hidden",
    "false",
  );
  await frame.locator("#closeDrawerButton").click();
  await page
    .locator(".va-bar:visible a, .mobile-learning-back:visible")
    .click();
  await expect(hub).toBeVisible();
  if (mobile)
    await expect(page.locator(".mobile-learning-header h1")).toHaveText(
      "Interactive Learning",
    );
  await expect(page.locator("body")).not.toHaveAttribute(
    "data-interactive-subapp-open",
    "true",
  );
  await expect(hub.locator('[data-folder="testCataract"]')).toHaveAttribute(
    "data-interactive-folder-wired",
    "1",
  );
  await card.locator(".lesson-row").focus();
  await page.keyboard.press("Enter");
  const guide = page.locator(".miniapp-intro[open]");
  const notice = page.locator("#experimentalMiniAppNoticeOverlay:visible");
  await expect(guide.or(notice)).toBeVisible();
  if (await notice.isVisible()) await acknowledgeNotice(page);
  await expect(guide.locator(".miniapp-intro__step")).toHaveText("Step 1 of 5");
  await guide.getByRole("button", { name: "Back" }).click();
  await expect(hub).toBeVisible();
});

const embeddedPages = [
  "miresPage",
  "fundalReflexSimulatorPage",
  "morphSimulatorPage",
  "traumaInteractivePage",
  "amslerInteractivePage",
  "glaucomaSimulatorPage",
  "fieldsInteractivePage",
  "refractInteractivePage",
  "sauronInteractivePage",
  "discsInteractivePage",
  "swollenDiscsInteractivePage",
  "squintPalsySimulatorPage",
  "cataractSimulatorPage",
];

for (const id of embeddedPages) {
  test(`${id} uses one hosted heading and back button`, async ({ page }) => {
    await page.goto(`/#videos/${id}`);
    await expect(page.locator(`#${id}`)).toBeVisible();
    await acknowledgeNotice(page);
    if (guidedPages[id]) await finishGuide(page, id);
    await expect(page.locator("body")).toHaveAttribute(
      "data-interactive-subapp-open",
      "true",
    );
    const frame = page.frameLocator(`#${id} iframe`);
    const back = page.locator(
      ".va-bar:visible a, .mobile-learning-back:visible",
    );
    const heading = page.locator(
      ".va-bar:visible h1, .mobile-learning-header:visible h1",
    );
    const appTitle = frame.locator(".arclight-embedded-app-bar h1");
    await expect(appTitle).toBeAttached();
    await expect(appTitle).toBeHidden();
    await expect(
      frame.locator(
        "#arclightEmbeddedBackButton, .arclight-embedded-back-icon",
      ),
    ).toHaveCount(0);
    await expect(heading).toHaveText((await appTitle.textContent()).trim());
    await expect(heading).toHaveCSS("color", "rgb(255, 255, 255)");
    const info = frame.locator('[data-arclight-embedded-info-button="true"]');
    const menu = frame.locator('[data-arclight-embedded-menu-button="true"]');
    await expect(back).toBeVisible();
    await expect(info).toBeVisible();
    await expect(menu).toBeVisible();
    const desktop = page.viewportSize().width >= 1024;
    const split = await usesPhoneLayout(page);
    if (
      [
        "fundalReflexSimulatorPage",
        "glaucomaSimulatorPage",
        "refractInteractivePage",
      ].includes(id)
    ) {
      await expect(frame.locator("body")).toHaveCSS("font-family", /Inter/);
    }
    const actions = frame.locator(".arclight-embedded-actions");
    const circle = info.locator(".embedded-info-circle");
    const book = menu.locator(".embedded-practice-book");
    await expect(info).toHaveAccessibleName("About");
    await expect(menu).toHaveAccessibleName("Practice");
    await expect(circle).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(circle).toHaveCSS("width", split ? "26px" : "22px");
    await expect(book).toBeVisible();
    await expect(book).toHaveCSS("width", "24px");
    await expect(actions).toHaveCSS("gap", split ? "0px" : "12px");
    for (const control of [info, menu]) {
      if (split) await expect(control).toHaveCSS("width", "54px");
      await expect(control).toHaveCSS("height", "44px");
      await expect(control.locator(".embedded-action-label")).toBeVisible({
        visible: !split,
      });
    }
    await expect(menu.locator(".embedded-practice-arrow")).toBeVisible({
      visible: !split,
    });
    const chrome = await info.evaluate((button) => {
      const doc = button.ownerDocument;
      const bar = button.closest(".arclight-embedded-app-bar");
      const rect = bar.getBoundingClientRect();
      const style = doc.getElementById("arclightEmbeddedSubappChromeStyle");
      return {
        height: rect.height,
        nonce: style.nonce,
        expectedNonce: doc.querySelector("script[nonce]")?.nonce,
        overflow:
          doc.documentElement.scrollWidth > doc.documentElement.clientWidth + 1,
      };
    });
    expect(chrome.height).toBe(desktop ? 62 : 58);
    expect(chrome.nonce).toBeTruthy();
    expect(chrome.nonce).toBe(chrome.expectedNonce);
    expect(chrome.overflow).toBe(false);
    const font = await appTitle.evaluate((title) => {
      const bar = title.closest(".arclight-embedded-app-bar");
      const after = getComputedStyle(bar, "::after");
      const style = bar.hasAttribute("data-arclight-embedded-painted-title")
        ? after
        : getComputedStyle(title.firstElementChild || title);
      return { family: style.fontFamily, visibility: after.visibility };
    });
    await expect(heading).toHaveCSS("font-family", font.family);
    if (id === "squintPalsySimulatorPage")
      expect(font.visibility).toBe("hidden");
    await back.click();
    await expect(page.locator("#" + id)).toBeHidden();
  });
}

test("Full Pupil App shares progress and returns to the Pupils folder that opened it", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "lessonProgress:fullPupilAppPage",
      JSON.stringify({ percent: 50 }),
    );
  });
  await page.goto("/#videos/interactiveLearningPage");
  const hub = page.locator("#interactiveLearningPage");
  const testFolder = hub.locator('[data-folder="testPupilApp"]');
  await expect(testFolder).toHaveAttribute(
    "data-interactive-folder-wired",
    "1",
  );
  await expect(testFolder.locator(".lesson-type")).toHaveText("Pupils");

  for (const key of ["testPupilApp", "pupilApp"]) {
    await hub.locator(`[data-folder="${key}"]`).click();
    const folder = hub.locator(`[data-section="${key}"]`);
    const row = folder.getByRole("button", { name: /Full Pupil App/ });
    await expect(row.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "50",
    );
    await row.click();
    await expect(page).toHaveURL(/fullPupilAppPage$/);
    if (key === "testPupilApp") await page.reload();
    const intro = page.locator("#fullPupilAppPage [data-pupil-intro]");
    await expect(intro).toBeVisible();
    await intro.getByRole("button", { name: "Back", exact: true }).click();
    await expect(page).toHaveURL(/interactiveLearningPage$/);
    await expect(row).toBeVisible();
    await folder.getByRole("button", { name: "Close ^" }).click();
  }
});

test("Anterior Chamber Depth guide opens again after Back returns to Interactive Learning", async ({
  page,
}) => {
  await page.goto("/#videos/interactiveLearningPage");
  const hub = page.locator("#interactiveLearningPage");
  const row = hub.locator(
    '#for-test-interactiveAcdInline [data-acd-launch-mode="practice"]',
  );
  const ready = hub.locator('[data-folder="testCataract"]');

  await expect(ready).toHaveAttribute("data-interactive-folder-wired", "1");
  for (const [folderKey, asset, filter] of [
    ["acd", /primary_folder\.webp/, "none"],
    ["testAcd", /intermediate_folder\.webp/, "hue-rotate(248deg)"],
  ]) {
    const thumb = hub.locator(`[data-folder="${folderKey}"] .thumb`);
    await expect(thumb).toHaveCSS("background-image", asset);
    await expect(thumb).toHaveCSS("filter", filter);
  }
  const testFolder = hub.locator('[data-folder="testAcd"]');
  await expect(testFolder.locator(".lesson-cta")).toHaveCSS(
    "color",
    "rgb(102, 43, 176)",
  );
  await testFolder.click();
  const openFolder = hub.locator("#for-test-interactiveAcdInline");
  for (const mode of ["practice", "test"]) {
    const item = openFolder.locator(`[data-acd-launch-mode="${mode}"]`);
    await expect(item.locator(".thumb")).toHaveCSS(
      "background-image",
      /intermediate_interactive\.webp/,
    );
    await expect(item.locator(".thumb")).toHaveCSS(
      "filter",
      "hue-rotate(248deg)",
    );
    await expect(item.locator(".lesson-cta")).toHaveCSS(
      "color",
      "rgb(102, 43, 176)",
    );
  }
  await row.click();
  await acknowledgeNotice(page);
  const guide = page.locator(".miniapp-intro");
  await expect(guide.getByRole("heading")).toHaveText("Why check the depth?");
  await guide.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/interactiveLearningPage$/);
  await expect(hub).toBeVisible();
  await expect(hub.getByText("For Test", { exact: true })).toBeInViewport();

  await expect(ready).toHaveAttribute("data-interactive-folder-wired", "1");
  await row.click();
  await acknowledgeNotice(page);
  const next = guide.getByRole("button", { name: "Next", exact: true });
  await next.click();
  await expect(guide).toContainText("their right eye is on your left");
  await next.click();
  await expect(guide).toContainText("The patient's left eye is on your right");
  await guide.getByRole("button", { name: "Start", exact: true }).click();

  const stage = page.locator("#acdStage");
  const labels = stage.locator(".acd-practice-eye-labels");
  await expect(labels).toBeVisible();
  const right = await labels
    .getByText("Right eye", { exact: true })
    .boundingBox();
  const left = await labels
    .getByText("Left eye", { exact: true })
    .boundingBox();
  expect(right.x).toBeLessThan(left.x);

  await stage.locator("#acdFlashlightOff").click();
  const torch = await stage.locator("#acdFlashlightRight").boundingBox();
  const bounds = await stage.boundingBox();
  const y = torch.y + torch.height / 2;
  await page.mouse.move(torch.x + torch.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * 0.04, y, { steps: 8 });
  await page.mouse.up();
  const shadow = stage.locator("#acdCrescentRight");
  await expect(shadow).toHaveCSS("opacity", "1");
  const shadowBox = await shadow.boundingBox();
  expect(shadowBox.x + shadowBox.width / 2).toBeGreaterThan(left.x);
});

test("Anterior Chamber Depth Test can show a shadow in either eye or neither eye", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0.1;
  });
  await page.goto("/#videos/interactiveLearningPage");
  const folder = page.locator('[data-folder="testAcd"]');
  await expect(folder).toHaveAttribute("data-interactive-folder-wired", "1");
  await folder.click();
  const testRow = page.locator(
    '#for-test-interactiveAcdInline [data-acd-launch-mode="test"]',
  );
  await expect(testRow.locator(".thumb")).toHaveCSS(
    "background-image",
    /intermediate_interactive\.webp/,
  );
  await testRow.click();
  await acknowledgeNotice(page);
  const guide = page.locator(".miniapp-intro[open]");
  await expect(guide.getByRole("heading")).toHaveText("Examine both eyes");
  await guide.getByRole("button", { name: "Next", exact: true }).click();
  await guide.getByRole("button", { name: "Start", exact: true }).click();

  const stage = page.locator("#acdStage");
  const shadow = stage.locator("#acdCrescentRight");
  await expect(stage.locator(".acd-practice-eye-labels")).toBeHidden();
  await expect(stage.getByText(/^(LE|RE)$/)).toHaveCount(0);
  await stage.scrollIntoViewIfNeeded();
  const bounds = await stage.boundingBox();
  const y = bounds.y + bounds.height * 0.55;
  await page.mouse.move(bounds.x + bounds.width * 0.06, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * 0.27, y, { steps: 8 });
  await page.mouse.up();
  await expect(shadow).toHaveCSS("opacity", "1");

  const form = page.locator(".acd-test");
  const nextCase = form.getByRole("button", { name: "Next case" });
  for (const [index, label, visible, message] of [
    [
      0,
      "Right eye",
      ["1", "0"],
      "Correct. The patient's right eye shows a shadow.",
    ],
    [
      1,
      "Left eye",
      ["0", "1"],
      "Correct. The patient's left eye shows a shadow.",
    ],
    [2, "Neither eye", ["0", "0"], "Correct. Neither eye shows a shadow."],
    [
      3,
      "Right eye",
      ["1", "0"],
      "Correct. The patient's right eye shows a shadow.",
    ],
  ]) {
    if (index) {
      await nextCase.click();
      await expect(form.locator("input:checked")).toHaveCount(0);
    }
    await expect(page.locator(".acd-test__progress")).toHaveText(
      `Case ${index + 1} of 4`,
    );
    await stage.press("ArrowLeft");
    await expect(shadow).toHaveCSS("opacity", visible[0]);
    await stage.press("ArrowRight");
    await expect(shadow).toHaveCSS("opacity", visible[1]);
    if (visible[0] === "1") await stage.press("ArrowLeft");
    await form.getByRole("radio", { name: label, exact: true }).check();
    await form.getByRole("button", { name: "Submit answer" }).click();
    await expect(form.getByRole("status")).toHaveText(message);
    await expect(form.locator(".casechat-dxitem.is-correct")).toHaveText(label);
  }
  await expect(nextCase).toBeHidden();
  await expect(form.locator(".acd-test__score")).toHaveText(
    "You scored 4 out of 4.",
  );
  await form.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator(".acd-test__progress")).toHaveText("Case 1 of 4");
  await expect(form.locator("input:checked")).toHaveCount(0);
});

test("Fields keeps the patient photo visible until the learner starts", async ({
  page,
}) => {
  await page.goto("/#videos/interactiveLearningPage");
  await page
    .locator('.pupil-level--for-test [data-target="fieldsInteractivePage"]')
    .click();
  const photo = page
    .frameLocator("#fieldsInteractivePage iframe")
    .locator("#patient-overlay");
  await expect(photo).toBeVisible();
  await expect(photo).toHaveCSS("opacity", "1");
  await acknowledgeNotice(page);
  // Let the patient photo's normal fade duration elapse while the guide is open.
  await page.waitForTimeout(2000);
  await expect(photo).toHaveCSS("opacity", "1");
  const guide = page.locator(".miniapp-intro[open]");
  const next = guide.getByRole("button", { name: "Next", exact: true });
  const start = guide.getByRole("button", { name: "Start", exact: true });
  while (!(await start.isVisible())) {
    await next.click();
    await expect(photo).toHaveCSS("opacity", "1");
  }
  await expect(guide).toBeVisible();
  await expect(photo.locator("img")).toHaveJSProperty("complete", true);
  await expect(photo).toHaveCSS("opacity", "1");
  await start.click();
  await expect(guide).toBeHidden();
  await expect(photo).toBeVisible();
  await expect(photo).toBeHidden();
});

test("Diabetic Retinopathy guide Back returns to the For Test section", async ({
  page,
}) => {
  await page.goto("/#videos/interactiveLearningPage");
  const hub = page.locator("#interactiveLearningPage");
  const ready = hub.locator('[data-folder="testCataract"]');
  await expect(ready).toHaveAttribute("data-interactive-folder-wired", "1");
  await hub
    .locator('.pupil-level--for-test [data-target="diabeticCaseQuizPage"]')
    .click();

  const guide = page.locator(".miniapp-intro[open]");
  await expect(guide.getByRole("heading")).toHaveText(
    "Start with a normal fundus",
  );
  await guide.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/interactiveLearningPage$/);
  await expect(hub.getByText("For Test", { exact: true })).toBeInViewport();
});
