import { expect, type Page, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { SITE_LAST_MODIFIED, SITE_URL } from "../src/data/site";
import { albums } from "../src/data/stills";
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
  for (const path of ["/", "/stills", "/archive", "/visualization", "/about", "/privacy", `/stills/${albums[0].slug}`]) {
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
    ["/work", /\/stills$/],
    ["/work?mode=cgi&project=turbo", /\/visualization\?.*project=turbo/],
    ["/work/stills/2025/ultrace", /\/archive\?year=2025$/],
    ["/photography", /\/stills$/],
    ["/photography/goodwood-2024", /\/archive\?year=2024$/],
    ["/?year=2025", /\/archive\?year=2025$/],
    ["/photography/clk-gtr", /\/stills\/clk-gtr$/],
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
    for (const path of [
      "/photos/stills-selection/f40-2026.jpg",
      "/work/cgi/turbo.mp4",
      "/work/cgi/posters/turbo.jpg",
      "/work/stills/clk-gtr/clk-gtr-01.jpg",
    ]) {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(200);
      expect(response.headers().location, path).toBeUndefined();
    }
  });
});

test.describe("metadata and generated routes", () => {
  test("canonical and social URLs stay route-specific", async ({ page }) => {
    for (const [path, canonical] of [["/stills", "/stills"], ["/archive", "/archive"], ["/privacy", "/privacy"]]) {
      await page.goto(path);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${canonical}$`));
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", new RegExp(`${canonical}$`));
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", /photos\/film-red\/f40laf_mc\.jpg/);
    }
  });

  test("sitemap and robots expose only the public routes", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain(`<lastmod>${SITE_LAST_MODIFIED}</lastmod>`);
    const routes = ["", "/stills", "/archive", "/visualization", "/about", "/privacy", ...albums.map((a) => `/stills/${a.slug}`)];
    const locs = [...sitemapText.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(locs.sort()).toEqual(routes.map((route) => `${SITE_URL}${route}`).sort()); // exactly these, nothing else
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain("Sitemap: https://akanimates.com/sitemap.xml");
  });
});

/** The Primary nav; on narrow screens its links sit behind the "Menu" button, so open it first. */
async function primaryNav(page: Page) {
  const menu = page.getByRole("button", { name: "Menu" });
  if (await menu.isVisible()) await menu.click();
  return page.getByRole("navigation", { name: "Primary" });
}

test.describe("landing loader", () => {
  const veil = (page: Page) => page.locator("[data-landing-loader]");

  test("covers only the first load of / and lifts when the photograph is ready", async ({ page }) => {
    // Hold the photograph so the loading state is observable, then let it through.
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/_next/image**", async (route) => {
      await held;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "commit" });
    await expect(veil(page)).toHaveAttribute("data-state", "loading");
    release();
    await expect(veil(page)).toHaveAttribute("data-state", "ready");
    await expect(veil(page)).toHaveCSS("visibility", "hidden");
    await expect(veil(page)).toHaveAttribute("aria-hidden", "true");
  });

  test("never replays on in-app navigation", async ({ page }) => {
    await page.goto("/about");
    await page.locator("header").getByRole("link").first().click(); // the logo: Home
    await expect(page).toHaveURL(/\/$/);
    await expect(veil(page)).toHaveAttribute("data-state", "ready");
    await expect(veil(page)).toHaveCSS("visibility", "hidden");
  });

  test("a failed photograph still reveals the page", async ({ page }) => {
    await page.route("**/_next/image**", (route) => route.abort());
    await page.goto("/");
    await expect(veil(page)).toHaveAttribute("data-state", "ready");
  });

  test("lifts on its own without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(veil(page)).toHaveCSS("visibility", "hidden", { timeout: 6000 });
    await context.close();
  });
});

test.describe("home", () => {
  test("navigation reaches every section", async ({ page }) => {
    await page.goto("/");
    const nav = await primaryNav(page);
    // Header order is AK's and intentionally differs from the landing grid.
    await expect(nav.getByRole("link")).toHaveText(["Archive", "Stills", "Visualization", "About"]);
    await expect(nav.getByRole("link", { name: "Stills" })).toHaveAttribute("href", "/stills");
    await expect(nav.getByRole("link", { name: "Archive" })).toHaveAttribute("href", "/archive");
    await expect(nav.getByRole("link", { name: "Visualization" })).toHaveAttribute("href", "/visualization");
    await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    await expect(page.getByRole("link", { name: "AKANIMATES home" })).toHaveAttribute("href", "/");
    // Interior pages show the AK logo only: no visible wordmark in the header.
    await nav.getByRole("link", { name: "Archive" }).click();
    await expect(page).toHaveURL(/\/archive$/);
    await expect(page.getByRole("banner")).not.toContainText("AKANIMATES");
    const logo = (await page.getByRole("link", { name: "AKANIMATES home" }).boundingBox())!;
    // Rounded: Firefox reports a 44px box as 43.99999 (layout-unit precision).
    expect(Math.round(Math.min(logo.width, logo.height))).toBeGreaterThanOrEqual(44);
    await (await primaryNav(page)).getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("link", { name: /info@akanimates\.com/ })).toHaveAttribute("href", "mailto:info@akanimates.com");
  });

  test("one typeface: Google Sans Flex on every route, no layout shift from font loading", async ({ page }) => {
    for (const route of ["/", "/archive", "/stills", "/visualization", "/about", "/privacy", "/missing-page"]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const families = await page.evaluate(() =>
        [...document.querySelectorAll("h1, h2, p, a, button, dt, dd, li")]
          .filter((el) => el.checkVisibility() && el.textContent?.trim())
          .map((el) => getComputedStyle(el).fontFamily.split(",")[0].replace(/["']/g, "").trim()),
      );
      expect(families.length, route).toBeGreaterThan(0);
      expect(new Set(families), route).toEqual(new Set(["Google Sans Flex"]));
      expect(await page.evaluate(() => document.fonts.check('900 16px "Google Sans Flex"')), route).toBe(true);
    }
    // Only the self-hosted family is requested; no third-party font hosts.
    const fontHosts = await page.evaluate(() =>
      performance.getEntriesByType("resource").filter((e) => /\.woff2?($|\?)/.test(e.name)).map((e) => new URL(e.name).origin),
    );
    expect(fontHosts.filter((origin) => origin !== new URL(page.url()).origin)).toEqual([]);
  });

  test("navigation marks the current section", async ({ page }) => {
    const cases = [
      ["/", null, null],
      ["/stills", "Stills", "page"],
      ["/stills/clk-gtr", "Stills", "true"],
      ["/archive", "Archive", "page"],
      ["/visualization", "Visualization", "page"],
      ["/about", "About", "page"],
    ] as const;

    for (const [path, active, current] of cases) {
      await page.goto(path);
      const nav = await primaryNav(page);
      for (const name of ["Stills", "Archive", "Visualization", "About"] as const) {
        const link = nav.getByRole("link", { name });
        if (name === active) await expect(link).toHaveAttribute("aria-current", current!);
        else await expect(link).not.toHaveAttribute("aria-current");
      }
    }
  });

  test("home shows destinations and only the privacy footer link", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Destinations" });
    const links = nav.getByRole("link");
    // Visible order and labels are AK's: 01 Stills, 02 Archive, 03 Visualization, 04 About (DOM = reading order).
    await expect(links).toHaveText(["01 / Stills", "02 / Archive", "03 / Visualization", "04 / About"]);
    for (const [i, href] of ["/stills", "/archive", "/visualization", "/about"].entries()) {
      await expect(links.nth(i)).toHaveAttribute("href", href);
    }
    // 2 × 2: two distinct rows and two distinct columns, all on the first screen, no horizontal overflow.
    const boxes = await links.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
    expect(new Set(boxes.map((b) => Math.round(b.top))).size).toBe(2);
    expect(new Set(boxes.map((b) => Math.round(b.left))).size).toBe(2);
    const viewport = page.viewportSize()!;
    for (const b of boxes) expect(b.bottom).toBeLessThanOrEqual(viewport.height);
    // The full VISUALIZATION label fits its column: one line, not clipped.
    const name = links.nth(2).locator("span").last();
    expect(await name.evaluate((el) => el.scrollWidth <= el.clientWidth + 1 && el.getClientRects().length === 1)).toBe(true);
    // Reading order: row by row, left to right.
    expect(boxes[0].top).toBeLessThan(boxes[2].top);
    expect(boxes[0].left).toBeLessThan(boxes[1].left);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    await expect(page.locator("#archive")).toHaveCount(0);
    await expect(page.locator("#stills")).toHaveCount(0);
    await expect(page.locator("footer").getByRole("link")).toHaveText(["Privacy"]);
  });

  test("stills exposes the six curated albums", async ({ page }) => {
    await page.goto("/stills");
    const links = page.getByRole("link", { name: /Open .* curated Stills collection/ });
    const expected = [
      ["F40", "/stills/f40-2026"],
      ["SF90XX", "/stills/sf90xx"],
      ["CLK GTR", "/stills/clk-gtr"],
      ["993", "/stills/993"],
      ["F40", "/stills/f40-2025"],
      ["Tailshots", "/stills/tailshots"],
    ];
    await expect(page.getByRole("heading", { name: "Stills / Selection", level: 1 })).toHaveCount(1);
    await expect(page.getByRole("group", { name: "Curated Stills photographs" })).toHaveCount(1);
    await expect(links).toHaveCount(expected.length);
    for (const [i, [title, href]] of expected.entries()) {
      await expect(links.nth(i)).toHaveAccessibleName(`Open ${title} curated Stills collection`);
      await expect(links.nth(i)).toHaveAttribute("href", href);
    }
    await expect(page.getByRole("link", { name: "Explore archive" })).toHaveAttribute("href", "/archive");
  });

  test("destinations preserve back and forward navigation", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Destinations" }).getByRole("link", { name: /Stills/ }).click();
    await expect(page).toHaveURL(/\/stills$/);
    await page.getByRole("link", { name: "Explore archive" }).click();
    await expect(page).toHaveURL(/\/archive$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/stills$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/archive$/);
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
