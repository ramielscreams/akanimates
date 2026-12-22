import { expect, test, type Page } from "@playwright/test";
import { motionProjects } from "@/data/visualization";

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

  test("desktop hover reveals a real preview frame", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes("mobile"), "desktop hover case");
    // Playwright's WebKit build on Windows/Linux has no H.264 decoder; there the poster correctly stays (see fallback test).
    test.skip(testInfo.project.name === "webkit" && process.platform !== "darwin", "no H.264 in this WebKit build");
    await page.goto("/visualization");
    const tile = firstTile(page);
    await tile.hover();
    const video = tile.locator("video");
    await expect(video).toHaveCount(1);
    await expect.poll(() => video.evaluate((element) => ({
      readyState: (element as HTMLVideoElement).readyState,
      opacity: getComputedStyle(element).opacity,
      currentTime: (element as HTMLVideoElement).currentTime,
    }))).toMatchObject({ readyState: expect.any(Number), opacity: "1" });
    await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).readyState)).toBeGreaterThanOrEqual(2);
    const project = motionProjects.find((item) => item.slug === "3rslaststand");
    if (!project) throw new Error("missing test project");
    await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime)).toBeGreaterThanOrEqual(project.previewStart);
    await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime)).toBeLessThanOrEqual(project.previewEnd + 0.5);
  });

  test("moving across three tiles leaves at most one preview mounted", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes("mobile"), "desktop hover case");
    await page.goto("/visualization");
    const tiles = page.locator("ol button");
    for (const index of [0, 1, 2]) {
      await tiles.nth(index).hover();
    }
    await expect.poll(() => page.locator("video").count()).toBeLessThanOrEqual(1);
  });
});

test("an undecodable preview leaves the poster in place", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "desktop hover case");
  await page.route("**/*.mp4", (route) => route.fulfill({ status: 200, contentType: "video/mp4", body: "not a video" }));
  await page.goto("/visualization");
  const tile = firstTile(page);
  await tile.hover();
  await page.waitForTimeout(800);
  await expect(tile.locator("img").first()).toHaveCSS("opacity", "1");
  await expect(tile.locator("video")).toHaveCount(0); // the error tore the preview down
});

test("every visualization preview segment is three to five seconds", () => {
  for (const project of motionProjects) {
    expect(project.previewEnd - project.previewStart).toBeGreaterThanOrEqual(3);
    expect(project.previewEnd - project.previewStart).toBeLessThanOrEqual(5);
  }
});

test("closing a deep-linked player returns focus to that project's tile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "keyboard focus case");
  await page.goto("/visualization?project=turbo");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Play Turbo" })).toBeFocused();
});

test("without element fullscreen (iPhone) the player fills the page upright and collapses again", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Document.prototype, "fullscreenEnabled", { configurable: true, get: () => false }));
  await page.goto("/visualization?project=turbo");
  const stage = page.getByRole("dialog").locator("div:has(> div > video)");
  const toggle = page.getByRole("button", { name: "Toggle full screen" });
  // Let the dialog's opening animation finish before measuring.
  await page.getByRole("dialog").evaluate((d) => Promise.all(d.getAnimations().map((a) => a.finished)));
  const before = (await stage.boundingBox())!;
  await toggle.click();
  // The page's width: the space of a classic scrollbar stays reserved while the player is open (iPhone has none).
  const { height } = page.viewportSize()!;
  const width = await page.evaluate(() => document.documentElement.getBoundingClientRect().width);
  await expect.poll(async () => stage.boundingBox()).toEqual({ x: 0, y: 0, width, height });
  await expect(stage.locator("> div:has(video)")).toHaveCSS("transform", /^matrix\((-?0|-?\d\.\d+e-\d+), -1, 1,/); // still rotated -90deg
  await expect(page.getByRole("button", { name: "Close player" })).toHaveCount(0); // covered controls take no focus
  await toggle.click();
  await expect.poll(async () => (await stage.boundingBox())!.height).toBeCloseTo(before.height, 0);
  await toggle.click();
  await page.keyboard.press("Escape"); // leaves full screen first, the player second
  await expect.poll(async () => (await stage.boundingBox())!.height).toBeCloseTo(before.height, 0);
  await expect(page.getByRole("button", { name: "Close player" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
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
