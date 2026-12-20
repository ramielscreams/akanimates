import { expect, type Page, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { albums, selection } from "../src/data/stills";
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
    ["/work/stills/2025/ultrace", /\/\?year=2025#archive$/],
    ["/archive?year=2025", /\/\?year=2025$/],
    ["/archive/2024/goodwood", /\/\?year=2024$/],
    ["/photography/clk-gtr", /\/stills\/clk-gtr$/],
    ["/photography/goodwood-2024", /\/\?year=2024#archive$/],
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
    await expect(nav.getByRole("link")).toHaveText(["Archive", "Visualization", "About"]);
    await expect(nav.getByRole("link", { name: "Archive" })).toHaveAttribute("href", "/");
    await expect(nav.getByRole("link", { name: "Visualization" })).toHaveAttribute("href", "/visualization");
    await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    await nav.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("link", { name: /info@akanimates\.com/ })).toHaveAttribute("href", "mailto:info@akanimates.com");
  });

  test("navigation marks the current section", async ({ page }) => {
    const cases = [
      ["/", "Archive", "page"],
      ["/stills/clk-gtr", "Archive", "true"],
      ["/visualization", "Visualization", "page"],
      ["/about", "About", "page"],
    ] as const;

    for (const [path, active, current] of cases) {
      await page.goto(path);
      const nav = page.getByRole("navigation", { name: "Primary" });
      await expect(nav.getByRole("link", { name: active })).toHaveAttribute("aria-current", current);
      for (const name of ["Archive", "Visualization", "About"] as const) {
        if (name !== active) await expect(nav.getByRole("link", { name })).not.toHaveAttribute("aria-current");
      }
    }
  });

  test("home starts with the archive section", async ({ page }) => {
    await page.goto("/");
    const main = page.locator("main#main");
    await expect(main.locator(":scope > section").first()).toHaveAttribute("id", "archive");
    await expect(page.locator("#archive").getByRole("heading", { name: "Archive", level: 1 })).toHaveCount(1);
    await expect(main.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByText("Scroll to the archive", { exact: true })).toHaveCount(0);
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

  test("lightbox swipes change photo only when mostly horizontal", async ({ page }) => {
    await page.goto("/stills/clk-gtr");
    await page.getByRole("button", { name: "View photograph 1 of 9 full screen" }).click();
    const dialog = page.getByRole("dialog");
    const swipe = (dx: number, dy: number) =>
      dialog.locator("img").evaluate((img, [dx, dy]) => {
        const stage = img.parentElement!;
        const init = { bubbles: true, pointerType: "touch", isPrimary: true };
        stage.dispatchEvent(new PointerEvent("pointerdown", { ...init, clientX: 200, clientY: 300 }));
        stage.dispatchEvent(new PointerEvent("pointerup", { ...init, clientX: 200 + dx, clientY: 300 + dy }));
      }, [dx, dy]);
    await swipe(-80, 160); // diagonal, mostly vertical
    await expect(dialog.getByText("1 / 9")).toBeVisible();
    await swipe(-120, 20);
    await expect(dialog.getByText("2 / 9")).toBeVisible();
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

test.describe("production headers", () => {
  test("pages send security headers", async ({ request }) => {
    const headers = (await request.get("/")).headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });

  test("videos support byte ranges and media is cacheable", async ({ request }) => {
    const response = await request.get("/work/cgi/3rslaststand.mp4", { headers: { Range: "bytes=0-1023" } });
    expect(response.status()).toBe(206);
    expect(response.headers()["content-range"]).toMatch(/^bytes 0-1023\/\d+$/);
    expect((await response.body()).length).toBe(1024);
    expect(response.headers()["cache-control"]).toContain("max-age=604800");
  });
});
