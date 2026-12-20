import { expect, test, type Page } from "@playwright/test";

const firstTile = (page: Page) => page.getByRole("button", { name: "Play The Last Stand" });

test.describe("visualization previews", () => {
  test("touch preview ends and the second tap opens the player", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.includes("mobile"), "touch preview case");
    await page.goto("/visualization");
    const tile = firstTile(page);

    await tile.tap();
    const video = tile.locator("video");
    await expect(video).toHaveCount(1);
    await video.evaluate((element) => {
      const videoElement = element as HTMLVideoElement;
      videoElement.currentTime = 20;
      videoElement.dispatchEvent(new Event("timeupdate"));
    });
    await expect(video).toHaveCount(0);

    await tile.tap();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("touch preview is removed when its tile leaves the viewport", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.includes("mobile"), "touch preview case");
    await page.goto("/visualization");
    const tile = firstTile(page);

    await tile.tap();
    await expect(tile.locator("video")).toHaveCount(1);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(tile.locator("video")).toHaveCount(0);
  });

  test("touch preview is removed when the document becomes hidden", async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.includes("mobile"), "touch preview case");
    await page.goto("/visualization");
    const tile = firstTile(page);

    await tile.tap();
    await expect(tile.locator("video")).toHaveCount(1);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(tile.locator("video")).toHaveCount(0);
  });

  for (const key of ["Enter", " "]) {
    test(`keyboard ${key === " " ? "Space" : key} opens after a touch pointer event`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name.includes("mobile"), "desktop keyboard case");
      await page.goto("/visualization");
      const tile = firstTile(page);
      const secondTile = page.getByRole("button", { name: "Play The Formula for Speed" });

      await tile.evaluate((element) => {
        element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }));
        element.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
      });
      await expect(tile.locator("video")).toHaveCount(1);
      await tile.focus();
      await page.keyboard.press("Tab");
      await expect(secondTile).toBeFocused();
      await page.keyboard.press(key);
      await expect(page.getByRole("dialog")).toBeVisible();
    });
  }

  test("desktop hover preview keeps looping", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes("mobile"), "desktop hover case");
    await page.goto("/visualization");
    const tile = firstTile(page);

    await tile.hover();
    const video = tile.locator("video");
    await expect(video).toHaveCount(1);
    await video.evaluate((element) => {
      const videoElement = element as HTMLVideoElement;
      videoElement.currentTime = 20;
      videoElement.dispatchEvent(new Event("timeupdate"));
    });
    await expect(video).toHaveCount(1);
  });
});

test("closing a deep-linked player returns focus to that project's tile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "keyboard focus case");
  await page.goto("/visualization?project=turbo");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Play Turbo" })).toBeFocused();
});

test("the player pauses when the page is hidden", async ({ page }) => {
  await page.goto("/visualization?project=turbo");
  const video = page.getByRole("dialog").locator("video");
  await video.evaluate((v: HTMLVideoElement) => v.play().catch(() => {}));
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});
