import { expect, test } from "@playwright/test";

async function openPlaybackSettings(page, id, mobile) {
  await page.goto("/#/videos/" + id);
  const lesson = page.locator("#" + id);
  if (mobile) {
    await page.getByRole("button", { name: "Playback settings" }).click();
  }
  const settings = lesson.locator(".va-languages, .mobile-playback-language");
  return {
    lesson,
    audio: settings.getByRole("combobox", { name: "Narration language" }),
    subtitles: settings.getByRole("combobox", { name: "Subtitle language" }),
    track: lesson.locator("video track[default]"),
  };
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("arclight:onboarded", "1");
    localStorage.setItem("arclight:download-suggestion-shown", "1");
    localStorage.setItem("prefLang", "en");
    sessionStorage.setItem("arclight:account:nudge-dismissed", "1");
  });
});

test("Mobile Phone Attachment exposes its original audio, dubs and all subtitles", async ({
  page,
}, testInfo) => {
  const { lesson, audio, subtitles, track } = await openPlaybackSettings(
    page,
    "phoneAttachmentVideoPage",
    testInfo.project.use.isMobile,
  );
  await expect(audio.locator("option")).toHaveText([
    "Use app language · English",
    "English · Original audio",
    "اردو",
    "Chichewa",
  ]);
  await expect(subtitles.locator("option")).toHaveCount(27);
  await expect(track).toHaveAttribute("srclang", "en");

  await audio.selectOption("ur");
  await expect(
    lesson.locator("audio[data-video-narration-audio]"),
  ).toHaveAttribute("src", /\/ur-[^/]+\.m4a$/);
  await expect(track).toHaveAttribute("srclang", "ur");
  await subtitles.selectOption("lo");
  await expect(track).toHaveAttribute("srclang", "lo");
  await expect.poll(() => track.evaluate((node) => node.readyState)).toBe(2);
  await expect(audio).toHaveValue("ur");

  await audio.selectOption("off");
  await expect(track).toHaveAttribute("srclang", "lo");
  await subtitles.selectOption("auto");
  await expect(track).toHaveAttribute("srclang", "en");
});

test("Full Animation exposes caption-only languages alongside its 11 narration tracks", async ({
  page,
}, testInfo) => {
  const { lesson, audio, subtitles, track } = await openPlaybackSettings(
    page,
    "directOphthalmoscopyFullAnimationVideoPage",
    testInfo.project.use.isMobile,
  );
  await expect(audio.locator("option")).toHaveCount(12);
  await expect(subtitles.locator("option")).toHaveCount(27);

  await audio.selectOption("ha");
  await expect(track).toHaveAttribute("srclang", "ha");
  await subtitles.selectOption("ar");
  await expect(track).toHaveAttribute("srclang", "ar");
  await expect(
    lesson.locator("audio[data-video-narration-audio]"),
  ).toHaveAttribute("src", /\/ha\.m4a$/);
  await expect(audio).toHaveValue("ha");
});
