import { test, expect } from "@playwright/test";
import { procedureScrollLessons } from "../public/js/pecProcedureScroll.js";
import { useWebKitNarrationClock } from "./helpers/webkit-narration-clock.js";

for (const lesson of procedureScrollLessons) {
  test(
    lesson.title + " plays each stage from its real-life video row",
    async ({ page, browserName }) => {
      test.setTimeout(180000);
      await useWebKitNarrationClock(page, browserName, lesson.stages.at(-1)[2]);
      await page.addInitScript(() => {
        localStorage.setItem("arclight:onboarded", "1");
        localStorage.setItem("prefLang", "ko");
        window.__ARCLIGHT_E2E__ = { fundalPlaybackRate: 12 };
      });
      const failures = [];
      page.on("pageerror", (error) => failures.push(String(error)));
      page.on("response", (response) => {
        if (
          response.url().includes("/" + lesson.slug + "/") &&
          response.status() >= 400
        )
          failures.push(response.url());
      });
      if (lesson.route === "lidHygiene") {
        await page.goto("/#/eyes");
        const card = page.locator(
          '#procedureCarousel [data-label="Lid Hygiene"] .eyes-card__open',
        );
        await expect(card).toBeEnabled();
        await card.click();
        await page.locator("#lidHygiene [data-nested-folder]").click();
      } else {
        await page.goto("/#/" + lesson.route);
      }
      const row = page.locator(
        "#" + lesson.route + ' [data-target="' + lesson.pageId + '"]',
      );
      await expect(row).toBeVisible();
      expect(
        await row.evaluate((el) => el.previousElementSibling.dataset.pecVideo),
      ).toBe(lesson.key);
      await row.click();
      const guest = page.getByRole("button", {
        name: "로그인 없이 계속하기",
        exact: true,
      });
      if (await guest.isVisible()) await guest.click();
      const guide = page.locator("#" + lesson.pageId);
      const stages = guide.locator(".childhood-fundal-prep-stage");
      await expect(stages).toHaveCount(lesson.stages.length);
      await expect(
        guide.locator("[data-fundal-scroll-narration-language] option"),
      ).toHaveCount(5);
      const script = await (
        await page.request.get(
          "/narration/" + lesson.slug + "/full-animation/script.json",
        )
      ).json();
      for (const [i, clip] of lesson.config.narrationClipsByFile.entries()) {
        const stage = stages.nth(i);
        await expect(
          stage.locator(".childhood-fundal-stage-replay-btn"),
        ).toBeVisible({ timeout: 45000 });
        const lines = stage
          .locator("..")
          .locator(".childhood-fundal-segment-text__line");
        await expect(lines).toHaveText(
          clip.cueIds.map((id) => script.cues.find((c) => c.id === id).ko),
        );
        const state = await page.evaluate(
          ({ key, i }) => window.__ARCLIGHT_E2E__.fundal.getStageState(key, i),
          { key: lesson.engineKey, i },
        );
        expect(state.failed).toBe(false);
        expect(state.currentFrame).toBe(
          lesson.config.completionHoldFrameByFile[i],
        );
        if (i + 1 < lesson.stages.length) {
          const next = stage
            .locator("..")
            .locator(".childhood-fundal-scroll-down-arrow");
          if (await guest.isVisible()) await guest.click();
          await next.click({ timeout: 15000 });
        }
      }
      await expect(guide.locator("audio")).toHaveAttribute("src", /ko\.m4a/);
      await expect
        .poll(() =>
          page.evaluate(
            (id) =>
              JSON.parse(localStorage.getItem("lessonProgress:" + id))?.percent,
            lesson.pageId,
          ),
        )
        .toBe(100);
      await stages.last().locator(".childhood-fundal-stage-replay-btn").click();
      await expect(
        stages.last().locator(".childhood-fundal-stage-replay-btn"),
      ).toBeHidden();
      await page.goBack();
      await expect(row).toBeVisible();
      expect(failures).toEqual([]);
    },
  );
}
