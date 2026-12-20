import { expect, type Page, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { albums, archive, selection } from "../src/data/stills";
import { motionProjects } from "../src/data/visualization";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const isMobile = (name: string) => name.startsWith("mobile");

async function axe(page: Page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    // @ts-expect-error injected global
    const result = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] });
    return result.violations.map((v: { id: string; nodes: unknown[] }) => `${v.id} (${v.nodes.length})`);
  });
}

async function noHorizontalOverflow(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(client);
}

test.describe("pages", () => {
  for (const path of ["/", "/visualization", "/about", "/privacy", `/stills/${albums[0].slug}`]) {
    test(`${path} renders, has one h1, no axe violations, no overflow`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main#main")).toBeVisible();
      expect(await axe(page)).toEqual([]);
      await noHorizontalOverflow(page);
      expect(errors).toEqual([]);
    });
  }

  test("unknown route returns a branded 404", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/off route/i);
    await expect(page.getByRole("link", { name: "Return home" })).toHaveAttribute("href", "/");
  });

  test("skip link moves focus to main content", async ({ page, browserName }, info) => {
    test.skip(isMobile(info.project.name), "keyboard-only");
    await page.goto("/about");
    const skip = page.getByRole("link", { name: "Skip to content" });
    // Safari tabs to links only with full keyboard access enabled; focus it directly there.
    if (browserName === "webkit") await skip.focus();
    else await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe("legacy redirects", () => {
  const cases: Array<[string, RegExp]> = [
    ["/work", /\/$/],
    ["/work?mode=cgi&project=turbo", /\/visualization\?.*project=turbo/],
    ["/work/stills/2025/ultrace", /\/#archive$/],
    ["/photography/clk-gtr", /\/stills\/clk-gtr$/],
    ["/photography/goodwood-2024", /\/#archive$/],
    ["/cgi", /\/visualization$/],
    ["/contact", /\/about#contact$/],
  ];
  for (const [from, to] of cases) {
    test(`${from} redirects`, async ({ page }) => {
      await page.goto(from);
      await expect(page).toHaveURL(to);
    });
  }

  test("original media paths are not caught by redirects", async ({ request }) => {
    const response = await request.get("/work/stills/clk-gtr/clk-gtr-01.jpg", { maxRedirects: 0 });
    expect(response.status()).toBe(200);
  });
});

test.describe("home", () => {
  test("navigation reaches every section", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("link")).toHaveText(["Stills", "Visualization", "About"]);
    await nav.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("link", { name: /info@akanimates\.com/ })).toHaveAttribute("href", "mailto:info@akanimates.com");
  });

  test("Rolodex follows scroll and direct navigation", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Archive years and events" });
    const current = nav.locator('[aria-current="true"]');
    await expect(nav.getByRole("button")).toHaveCount(archive.length);
    await expect(current).toHaveAccessibleName(`${archive[0].event} ${archive[0].year}`);

    const last = archive.length - 1;
    await nav.getByRole("button", { name: `${archive[last].event} ${archive[last].year}` }).click();
    await expect(current).toHaveAccessibleName(`${archive[last].event} ${archive[last].year}`, { timeout: 5000 });

    // Native scrolling always moves through and past the archive (no scroll trap).
    await page.evaluate(() => window.scrollBy(0, 20_000));
    const heading = page.getByRole("heading", { name: "Stills" });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeInViewport();
  });

  test("selection links all six curated albums", async ({ page }) => {
    await page.goto("/#stills");
    const links = page.locator("#stills a");
    await expect(links).toHaveCount(selection.length);
    for (const [i, album] of selection.entries()) await expect(links.nth(i)).toHaveAttribute("href", `/stills/${album.slug}`);
  });

  test("layout survives live resizing", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "desktop resize");
    await page.goto("/");
    for (const width of [320, 375, 768, 1024, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      await noHorizontalOverflow(page);
    }
  });
});

test.describe("album", () => {
  test("lightbox opens, pages with keys and closes back to its trigger", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "keyboard flow");
    const album = albums.find((a) => a.slug === "clk-gtr")!;
    await page.goto(`/stills/${album.slug}`);
    const trigger = page.getByRole("button", { name: "View photograph 1 of 9 full screen" });
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("1 / 9")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByText("2 / 9")).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(dialog.getByText("9 / 9")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("every album photo loads", async ({ page }) => {
    test.setTimeout(180_000); // first requests encode AVIF variants on a cold cache
    for (const album of albums) {
      await page.goto(`/stills/${album.slug}`);
      const broken = await page.evaluate(async () => {
        const images = [...document.querySelectorAll<HTMLImageElement>("main img")];
        images.forEach((img) => (img.loading = "eager"));
        await Promise.all(images.map((img) => img.decode().catch(() => undefined)));
        return images.filter((img) => !img.naturalWidth).map((img) => img.src);
      });
      expect(broken, album.slug).toEqual([]);
    }
  });
});

test.describe("visualization", () => {
  test("hover plays one muted preview and leaving stops it", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "pointer hover");
    await page.goto("/visualization");
    const tile = page.getByRole("button", { name: "Play Turbo" });
    await tile.hover();
    const preview = tile.locator("video");
    await expect(preview).toHaveCount(1);
    expect(await preview.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
    await expect(page.locator("main video")).toHaveCount(1);
    await page.mouse.move(0, 0);
    await expect(page.locator("main video")).toHaveCount(0);
  });

  test("player opens from a tile, is shareable and closes with Escape", async ({ page }) => {
    await page.goto("/visualization");
    await page.getByRole("button", { name: `Play ${motionProjects[0].title}` }).click();
    if (await page.getByRole("dialog").isHidden()) {
      // Touch: the first tap previews, the second opens.
      await page.getByRole("button", { name: `Play ${motionProjects[0].title}` }).click();
    }
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`project=${motionProjects[0].slug}`));
    for (const name of ["Seek", "Volume"]) await expect(dialog.getByLabel(name)).toBeAttached();
    await expect(dialog.getByRole("button", { name: /^(Play|Pause)$/ })).toBeVisible();
    await dialog.getByRole("button", { name: "Next project" }).click();
    await expect(page).toHaveURL(new RegExp(`project=${motionProjects[1].slug}`));
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/visualization$/);
  });

  test("deep link opens the player and closing stays on the site", async ({ page }) => {
    await page.goto("/visualization?project=turbo");
    await expect(page.getByRole("heading", { name: "Turbo", level: 2 })).toBeVisible();
    await page.getByRole("button", { name: "Close player" }).click();
    await expect(page).toHaveURL(/\/visualization$/);
  });

  test("Forward re-opens the player and Close returns through history", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "covered by desktop history");
    await page.goto("/visualization");
    await page.getByRole("button", { name: "Play Turbo" }).click();
    await expect(page).toHaveURL(/project=turbo/);
    await page.getByRole("button", { name: "Close player" }).click();
    await expect(page).toHaveURL(/\/visualization$/);
    await page.goForward();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Close player" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL(/\/visualization$/);
    expect(await page.evaluate(() => history.state?.akPlayer)).toBeFalsy();
  });
});
