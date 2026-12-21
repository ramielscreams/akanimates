import { expect, test, type Page } from "@playwright/test";

const isMobile = (name: string) => name.startsWith("mobile");

const firstThumbnail = (page: Page) =>
  page.getByRole("button", { name: "View photograph 1 of 9 full screen" });

test.describe("album lightbox", () => {
  test("opens, navigates, closes with Escape, and restores thumbnail focus", async ({ page }) => {
    await page.goto("/stills/clk-gtr");
    const thumbnail = firstThumbnail(page);

    await thumbnail.click();
    const dialog = page.getByRole("dialog", { name: "CLK GTR viewer" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeFocused();
    await expect(dialog.getByText("1 / 9")).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByText("2 / 9")).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(dialog.getByText("1 / 9")).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(dialog.getByText("9 / 9")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByText("1 / 9")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(thumbnail).toBeFocused();
  });

  test("swiping left advances to the next photograph on touch projects", async ({ page }, info) => {
    test.skip(!isMobile(info.project.name), "touch swipe case");
    await page.goto("/stills/clk-gtr");
    await firstThumbnail(page).tap();
    const dialog = page.getByRole("dialog", { name: "CLK GTR viewer" });
    const stage = dialog.locator("div").first();
    const box = (await stage.boundingBox())!;

    await stage.evaluate(
      (element, [x, y]) => {
        const init = { bubbles: true, pointerType: "touch", isPrimary: true };
        element.dispatchEvent(new PointerEvent("pointerdown", { ...init, clientX: x, clientY: y }));
        element.dispatchEvent(new PointerEvent("pointerup", { ...init, clientX: x - 160, clientY: y }));
      },
      [box.x + box.width / 2, box.y + box.height / 2],
    );

    await expect(dialog.getByText("2 / 9")).toBeVisible();
  });

  test("keeps the URL unchanged and browser Back leaves the lightbox without leaving the site", async ({ page }) => {
    await page.goto("/stills");
    await page.goto("/stills/clk-gtr");
    await firstThumbnail(page).click();
    await expect(page).toHaveURL(/\/stills\/clk-gtr$/);
    await expect(page.getByRole("dialog")).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/stills$/);
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});
