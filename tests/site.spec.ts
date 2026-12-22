import { expect, type Page, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { SITE_LAST_MODIFIED, SITE_URL } from "../src/data/site";
import { albumPhotos, albums } from "../src/data/stills";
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

  test("every page is readable in its first HTML, before any script", async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    for (const path of ["/stills", "/archive", "/visualization", "/about", "/privacy", ...albums.map((a) => `/stills/${a.slug}`)]) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
    }
    await page.context().close();
  });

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

  test("every page has a link-preview image, and albums show their own cover", async ({ page }) => {
    const pages = ["/", "/stills", "/archive", "/visualization", "/about", "/privacy"].map((path) => [path, "f40laf_mc.jpg"]);
    for (const [path, image] of [...pages, ...albums.map((a) => [`/stills/${a.slug}`, a.cover.src])]) {
      await page.goto(path);
      for (const name of ['property="og:image"', 'name="twitter:image"']) {
        expect(await page.locator(`meta[${name}]`).getAttribute("content"), path).toContain(image);
      }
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
    // Trace and marker share one path and one offset, so the dot always sits on the leading edge.
    const layers = await veil(page).evaluate((el) =>
      [...el.querySelectorAll("use")].slice(1).map((use) => {
        const { animationName, animationDuration, strokeDashoffset } = getComputedStyle(use);
        return { path: use.getAttribute("href"), animationName, animationDuration, strokeDashoffset };
      }),
    );
    expect(layers).toHaveLength(2);
    expect(layers[0]).toEqual(layers[1]);
    expect(layers[0].animationDuration).toBe("4.4s"); // two 2.2 s laps: one draws, one clears
    await expect(veil(page).locator(`path${layers[0].path}`)).toHaveAttribute("pathLength", "1");
    // Only a fade that runs to its end reports transitionend; a veil that just vanishes does not.
    await veil(page).evaluate((el) =>
      el.addEventListener("transitionend", (e) => (e as TransitionEvent).propertyName === "opacity" && document.documentElement.setAttribute("data-faded", "")),
    );
    release();
    await expect(veil(page)).toHaveAttribute("data-state", "ready");
    await expect(page.locator("html")).toHaveAttribute("data-faded");
    await expect(veil(page)).toHaveCSS("visibility", "hidden");
    await expect(veil(page)).toHaveAttribute("aria-hidden", "true");
  });

  test("reduced motion shows a static outline", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route(/f40laf_mc/, () => {}); // never answered: the loader stays up
    await page.goto("/", { waitUntil: "commit" });
    const layers = veil(page).locator("use");
    await expect(layers.first()).toBeVisible();
    for (const i of [1, 2]) await expect(layers.nth(i)).toHaveCSS("display", "none");
    expect(await veil(page).evaluate((el) => el.querySelector("svg")!.getAnimations({ subtree: true }).length)).toBe(0);
  });

  test("the development preview is not part of a production build", async ({ page }) => {
    expect((await page.goto("/loader-preview"))?.status()).toBe(404);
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

  test("type roles: Flex display, Google Sans interface, Roboto Serif prose; self-hosted only", async ({ page }) => {
    const roles = { display: "Google Sans Flex", ui: "Google Sans", prose: "Roboto Serif" };
    const family = (selector: string) =>
      page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily.split(",")[0].replace(/["']/g, "").trim());
    for (const route of ["/", "/archive", "/stills", "/visualization", "/about", "/privacy", "/missing-page"]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const families = await page.evaluate(() =>
        [...document.querySelectorAll("h1, h2, p, a, button, dt, dd, li, span")]
          .filter((el) => el.checkVisibility() && el.textContent?.trim())
          .map((el) => getComputedStyle(el).fontFamily.split(",")[0].replace(/["']/g, "").trim()),
      );
      expect(families.length, route).toBeGreaterThan(0);
      for (const f of families) expect(Object.values(roles), route).toContain(f);
    }
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(await family('nav[aria-label="Destinations"] a > span:last-child')).toBe(roles.display);
    expect(await family('nav[aria-label="Destinations"] a > span:first-child')).toBe(roles.ui);
    await page.goto("/about");
    await page.evaluate(() => document.fonts.ready);
    expect(await family("h1")).toBe(roles.display);
    expect(await family('header a[href="/archive"]')).toBe(roles.ui);
    expect(await family("main p:not(.label)")).toBe(roles.prose);
    for (const css of ['900 16px "Google Sans Flex"', '600 16px "Google Sans"', '400 16px "Roboto Serif"']) {
      expect(await page.evaluate((c) => document.fonts.check(c), css), css).toBe(true);
    }
    // Only self-hosted files are requested; no third-party font hosts.
    const fontHosts = await page.evaluate(() =>
      performance.getEntriesByType("resource").filter((e) => /\.woff2?($|\?)/.test(e.name)).map((e) => new URL(e.name).origin),
    );
    expect(fontHosts.filter((origin) => origin !== new URL(page.url()).origin)).toEqual([]);
  });

  test("no hydration or runtime errors on direct entry, in-app navigation and history", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()}: ${m.text()}`));
    page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
    const routes = ["/", "/archive", "/stills", "/visualization", "/about", "/privacy", `/stills/${albums[0].slug}`];
    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
    }
    await page.reload();
    await page.goto("/");
    for (const name of ["Archive", "Stills", "Visualization", "About"]) {
      await (await primaryNav(page)).getByRole("link", { name }).click();
      await expect(page).toHaveURL(new RegExp(`/${name.toLowerCase()}$`));
    }
    await page.getByRole("link", { name: "AKANIMATES home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/about$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/$/);
    await page.waitForLoadState("networkidle");
    // Production React reports hydration mismatches as console errors (#418/#423/#425); any error fails here.
    expect(errors).toEqual([]);
  });

  test("interior pages share one layout: logo, title position and size match Visualization", async ({ page }) => {
    const measure = async (route: string) => {
      await page.goto(route);
      await expect(page.locator("main h1")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      return page.evaluate(() => {
        const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
        const h1 = document.querySelector("main h1")!;
        // Whole pixels: the album's breadcrumb margin is a calc() that can land a few hundredths of a pixel off.
        const px = (n: number) => Math.round(n);
        return { logo: px(box('header a[href="/"] img').width), top: px(box("main h1").top), left: px(box("main h1").left), size: getComputedStyle(h1).fontSize };
      });
    };
    const reference = await measure("/visualization");
    for (const route of ["/stills", "/archive", "/about", "/privacy", `/stills/${albums[0].slug}`]) {
      const m = await measure(route);
      expect(m, route).toEqual(reference);
    }
    // Interior logo is 80% of the landing logo (CLAUDE.md), and the header carries no wordmark.
    await page.goto("/");
    const landing = await page.locator('header a[href="/"] img').evaluate((el) => el.getBoundingClientRect().width);
    expect(Math.abs(reference.logo / landing - 0.8)).toBeLessThan(0.01);
    await page.goto("/stills");
    await expect(page.getByRole("banner")).not.toContainText("AKANIMATES");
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
    await expect(page.getByRole("heading", { name: "Stills", level: 1, exact: true })).toHaveCount(1);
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

  test("landing headings: equal columns, one size, no overlap or clipping at every size and zoom", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "covered by the desktop projects' sizes");
    test.setTimeout(90_000);
    // AK's checklist sizes, plus the CSS viewports that 1440 × 900 becomes at 125%, 150% and 200% browser zoom (zoom
    // divides the CSS viewport; the higher pixel ratio only changes rasterising, not layout). Real-zoom screenshots
    // were checked separately with deviceScaleFactor contexts.
    const sizes = [
      [320, 568], [375, 812], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 720], [1366, 768], [1440, 900],
      [1536, 864], [1680, 1050], [1920, 1080], [2560, 1440], [3440, 1440], [1152, 720], [960, 600], [720, 450],
      [568, 320], [844, 390], [600, 900], [1100, 800],
    ];
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const m = await page.evaluate(() => {
        // Width from the text itself, height from the element's line box: a text range's height includes the font's
        // empty ascent above capitals, which on phones reaches into the number stacked above (no visible overlap).
        const box = (n: Element) => {
          const r = document.createRange();
          r.selectNodeContents(n);
          const text = r.getBoundingClientRect();
          const line = n.getBoundingClientRect();
          return { rect: new DOMRect(text.left, line.top, text.width, line.height), lines: r.getClientRects().length };
        };
        const links = [...document.querySelectorAll<HTMLElement>('nav[aria-label="Destinations"] a')];
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          cells: links.map((a) => a.getBoundingClientRect().toJSON()),
          sizes: links.map((a) => getComputedStyle(a.lastElementChild!).fontSize),
          words: links.map((a) => ({ ...box(a.lastElementChild!), rect: box(a.lastElementChild!).rect.toJSON() })),
          numbers: links.map((a) => box(a.firstElementChild!).rect.toJSON()),
        };
      });
      const at = `${width}x${height}`;
      expect(m.overflow, at).toBeLessThanOrEqual(0);
      expect(new Set(m.sizes).size, at).toBe(1);
      expect(Math.abs(m.cells[0].width - m.cells[1].width), at).toBeLessThanOrEqual(1);
      const texts = [...m.words.map((w) => w.rect), ...m.numbers];
      const hit = (a: DOMRect, b: DOMRect) =>
        a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      for (const [i, w] of m.words.entries()) {
        expect(w.lines, `${at} word ${i} on one line`).toBe(1);
        // The word stays inside its own cell, so it can never reach the neighbouring column.
        expect(w.rect.right, `${at} word ${i} inside its cell`).toBeLessThanOrEqual(m.cells[i].right + 0.5);
      }
      for (let i = 0; i < texts.length; i++)
        for (let j = i + 1; j < texts.length; j++) expect(hit(texts[i], texts[j]), `${at} text ${i} vs ${j}`).toBe(false);
    }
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

  test("every photograph has its own description", () => {
    const alts = albums.flatMap(albumPhotos).map((p) => p.alt);
    expect(alts.every((alt) => alt?.length > 20 && !/photograph \d/.test(alt))).toBe(true);
    expect(new Set(alts).size).toBe(alts.length);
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
    // The dev-only cache reset (next.config.ts) must never reach production.
    const page = (await request.get("/", { headers: { "sec-fetch-dest": "document" } })).headers();
    expect(page["clear-site-data"]).toBeUndefined();
  });

  test("videos support byte ranges and media is cacheable", async ({ request }) => {
    const response = await request.get("/work/cgi/3rslaststand.mp4", { headers: { Range: "bytes=0-1023" } });
    expect(response.status()).toBe(206);
    expect(response.headers()["content-range"]).toMatch(/^bytes 0-1023\/\d+$/);
    expect((await response.body()).length).toBe(1024);
    expect(response.headers()["cache-control"]).toContain("max-age=604800");
  });
});
