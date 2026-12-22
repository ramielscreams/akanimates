import { expect, type Page, test } from "@playwright/test";
import { archive as archiveEvents, archiveYears } from "../src/data/stills";

const isMobile = (name: string) => name.startsWith("mobile");
const newest = archiveYears[0];
const oldest = archiveYears.at(-1)!;

const archive = (page: Page) => page.locator("#archive");
const tabs = (page: Page) => archive(page).getByRole("tab");
const selected = (page: Page) => archive(page).locator('[role="tab"][aria-selected="true"]');
// Every year's list is rendered (inactive ones inert); the visible one is the selected year's.
const entryTitles = (page: Page) => archive(page).getByRole("tabpanel").locator("ul[data-active] > li");

async function expectYear(page: Page, year: (typeof archiveYears)[number]) {
  await expect(selected(page)).toHaveText(year.year);
  await expect(entryTitles(page)).toHaveCount(year.entries.length);
  for (const [i, entry] of year.entries.entries()) await expect(entryTitles(page).nth(i)).toContainText(entry.title);
}

test.describe("chronological archive", () => {
  test("year tabs are visible in the first viewport", async ({ page }) => {
    await page.goto("/archive");
    await expect(tabs(page).first()).toBeInViewport();
  });

  test("years run newest first and each shows only its own collections", async ({ page }) => {
    // Clicks before hydration do nothing (server HTML); under a loaded test run that can take a moment.
    await page.goto("/archive", { waitUntil: "networkidle" });
    await expect(tabs(page)).toHaveText(archiveYears.map((y) => y.year));
    await expectYear(page, newest);
    for (const year of archiveYears) {
      await tabs(page).filter({ hasText: year.year }).click();
      await expectYear(page, year);
      if (year !== newest) await expect(page).toHaveURL(new RegExp(`[?&]year=${year.year}`));
    }
  });

  test("Ultrace 2026 links to Mercedes-Benz once and the album links back", async ({ page }) => {
    await page.goto("/archive?year=2026");
    const link = archive(page).locator('a[href="/stills/mercedes-benz-ultrace"]');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAccessibleName(/Ultrace\s*Mercedes-Benz\s*2026 · 4 photos/i);
    await link.click();
    await expect(page).toHaveURL(/\/stills\/mercedes-benz-ultrace$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mercedes-Benz");
    const back = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link");
    await expect(back).toHaveText("Ultrace 2026");
    await expect(back).toHaveAttribute("href", "/archive?year=2026");
    await back.click();
    await expect(page).toHaveURL(/\/archive\?year=2026$/);
    await expectYear(page, newest);
  });

  test("no year lists an entry twice, and every event album exists and carries its event's year", () => {
    for (const { year, entries } of archiveYears) {
      const keys = entries.map((e) => `${e.kind} ${e.title}`);
      expect(new Set(keys).size).toBe(keys.length);
      for (const { album } of entries) if (album) expect(album.year).toBe(year);
    }
    const linked = archiveYears.flatMap((y) => y.entries.flatMap((e) => (e.album ? [e.album.slug] : [])));
    expect(new Set(linked).size).toBe(linked.length);
    for (const e of archiveEvents) if (e.album) expect(linked).toContain(e.album);
  });

  test("album entries link to their album; the drum exposes nothing to assistive tech", async ({ page }) => {
    await page.goto(`/archive?year=${newest.year}`);
    const withAlbum = newest.entries.filter((e) => e.album);
    const links = archive(page).getByRole("tabpanel").locator("ul[data-active]").getByRole("link");
    await expect(links).toHaveCount(withAlbum.length);
    for (const [i, entry] of withAlbum.entries()) await expect(links.nth(i)).toHaveAttribute("href", `/stills/${entry.album!.slug}`);
    // Decorative year panels are aria-hidden and hold no focusable controls.
    const drum = archive(page).locator('[aria-hidden="true"]').filter({ has: page.locator("[data-active]") });
    await expect(drum).toHaveCount(1);
    await expect(drum.locator("a, button, [tabindex]")).toHaveCount(0);
  });

  test("a shared ?year= link opens that year and survives reload", async ({ page }) => {
    await page.goto(`/archive?year=${oldest.year}#archive`);
    await expectYear(page, oldest);
    await page.reload();
    await expectYear(page, oldest);
    await page.goto("/archive?year=1999");
    await expectYear(page, newest);
  });

  test("a shared ?year= link has the right year in its first HTML, before any script", async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    for (const year of archiveYears) {
      await page.goto(`/archive?year=${year.year}`);
      await expectYear(page, year);
    }
    await page.goto(`/archive/${oldest.year}`); // the internal path is never a second address
    await expect(page).toHaveURL(new RegExp(`/archive\\?year=${oldest.year}$`));
    await page.context().close();
  });

  test("a shared ?year= link hydrates cleanly and never shows another year", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      const seen = ((window as unknown as { years: Set<string> }).years = new Set());
      new MutationObserver(() => {
        const tab = document.querySelector('#archive [role="tab"][aria-selected="true"]');
        if (tab?.textContent) seen.add(tab.textContent);
      }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    });
    await page.goto(`/archive?year=${oldest.year}`, { waitUntil: "networkidle" });
    await expectYear(page, oldest);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => [...(window as unknown as { years: Set<string> }).years])).toEqual([oldest.year]);
    await expect(page.locator('#primary-menu a[href="/archive"]')).toHaveAttribute("aria-current", "page");
    expect(errors).toEqual([]);
  });

  test("keyboard: arrows, Home and End move selection and focus", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "hardware keyboard");
    await page.goto("/archive", { waitUntil: "networkidle" }); // input before hydration does nothing
    await selected(page).focus();
    await page.keyboard.press("ArrowRight");
    await expectYear(page, archiveYears[1]);
    await expect(selected(page)).toBeFocused();
    await page.keyboard.press("End");
    await expectYear(page, oldest);
    await page.keyboard.press("ArrowRight"); // clamps at the oldest year
    await expectYear(page, oldest);
    await page.keyboard.press("Home");
    await expectYear(page, newest);
    await expect(selected(page)).toBeFocused();
  });

  test("choosing a year never pulls later keyboard scrolling back", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "hardware keyboard");
    await page.goto("/archive", { waitUntil: "networkidle" });
    const scrollY = () => page.evaluate(() => window.scrollY);
    const settle = async () => {
      let last = -1;
      await expect.poll(async () => last === (last = await scrollY()), { intervals: [200] }).toBe(true);
    };
    for (let i = 0; i < 2; i++) {
      await tabs(page).first().click(); // the second press is already in place: nothing scrolls
      await settle();
    }
    const from = await scrollY();
    await page.keyboard.press("PageDown");
    await expect.poll(scrollY).toBeGreaterThan(from + 200);
    await settle();
    expect(await scrollY()).toBeGreaterThan(from + 200);
  });

  test("previous/next controls clamp and survive rapid input", async ({ page }) => {
    await page.goto("/archive", { waitUntil: "networkidle" }); // clicks before hydration do nothing
    const older = archive(page).getByRole("button", { name: "Older year" });
    const newer = archive(page).getByRole("button", { name: "Newer year" });
    await expect(newer).toBeDisabled();
    for (let i = 0; i < archiveYears.length + 3; i++) await older.click({ force: true, noWaitAfter: true });
    await expectYear(page, oldest);
    await expect(older).toBeDisabled();
    await newer.click();
    await expectYear(page, archiveYears.at(-2)!);
  });

  test("horizontal swipe turns the drum; vertical scrolling is never captured", async ({ page }, info) => {
    await page.goto("/archive", { waitUntil: "networkidle" });
    const stage = archive(page).locator("div[data-active]").locator(".."); // the drum (lists use ul[data-active])
    await stage.scrollIntoViewIfNeeded();
    const box = (await stage.boundingBox())!;
    const swipe = (dx: number, dy = 0) =>
      stage.evaluate(
        (el, [x, y, dx, dy]) => {
          const init = { bubbles: true, pointerType: "touch", isPrimary: true };
          el.dispatchEvent(new PointerEvent("pointerdown", { ...init, clientX: x, clientY: y }));
          el.dispatchEvent(new PointerEvent("pointerup", { ...init, clientX: x + dx, clientY: y + dy }));
        },
        [box.x + box.width / 2, box.y + box.height / 2, dx, dy],
      );
    await swipe(-160);
    await expectYear(page, archiveYears[1]);
    await swipe(160);
    await expectYear(page, newest);
    await swipe(-30, 200); // mostly vertical: not a year change
    await expectYear(page, newest);

    if (!isMobile(info.project.name)) {
      // Let the smooth scroll started by the last swipe settle before measuring.
      let last = -1;
      await expect.poll(async () => {
        const now = await page.evaluate(() => window.scrollY);
        const settled = now === last;
        last = now;
        return settled;
      }, { intervals: [150] }).toBe(true);
      const before = await page.evaluate(() => window.scrollY);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      // Vertical wheel input always scrolls the page (never captured). In the pinned layout the year then follows the
      // scroll position by design, so only the scrolling itself is asserted here.
      await page.mouse.wheel(0, 400);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
    }
  });

  test("reduced motion: no rotation, selection still works", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/archive");
    const stage = archive(page).locator("[data-reduced]");
    await expect(stage).toHaveCount(1);
    await expect(stage.locator("[data-active]")).toHaveCSS("transform", "none");
    await tabs(page).filter({ hasText: oldest.year }).click();
    await expectYear(page, oldest);
  });

  test("laptop windows keep the pinned archive, and it never cuts off its collections", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "resizes the desktop window through every size");
    await page.goto("/archive", { waitUntil: "networkidle" });
    const section = archive(page);
    // Positive when a pinned frame is taller than the screen it is pinned to.
    const cutOff = () =>
      section.evaluate((el) => {
        const frame = el.firstElementChild!;
        return getComputedStyle(frame).position === "sticky" ? frame.scrollHeight - window.innerHeight : 0;
      });
    for (const [width, height] of [[1440, 900], [1366, 650], [1536, 730], [1280, 720], [640, 600], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await expect.poll(cutOff, { message: `${width}x${height}` }).toBeLessThanOrEqual(1);
      if (width >= 1280) await expect(section.locator("> div"), `${width}x${height}`).toHaveCSS("position", "sticky");
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await section.locator("ul[data-active]").evaluate((list) => {
      for (let i = 0; i < 12; i++) list.append(list.children[0].cloneNode(true));
    });
    await expect.poll(cutOff, { message: "12 more events" }).toBeLessThanOrEqual(1);
  });

  test("phones and tablets in the usual sizes keep the pinned archive", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "resizes the desktop window through every size");
    for (const [width, height] of [[360, 740], [390, 844], [412, 785], [430, 932], [820, 1180], [1024, 768]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/archive", { waitUntil: "networkidle" });
      const section = archive(page);
      // Pinned, and the whole year still fits: the frame is no taller than the screen.
      await expect(section, `${width}x${height}`).not.toHaveAttribute("data-nofit");
      expect(await section.evaluate((el) => el.firstElementChild!.scrollHeight - window.innerHeight), `${width}x${height}`).toBeLessThanOrEqual(1);
    }
  });

  test("turning a phone on its side keeps the year and the archive in view", async ({ page }, info) => {
    test.skip(isMobile(info.project.name), "sets its own sizes");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/archive?year=2024", { waitUntil: "networkidle" });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500); // pinned, at 2024's stretch
    await page.setViewportSize({ width: 844, height: 390 }); // too low to pin
    await expectYear(page, archiveYears.at(-1)!);
    await expect(archive(page).getByRole("tablist")).toBeInViewport({ ratio: 1 });
  });

  test("every year tab is a full-size touch target", async ({ page }) => {
    await page.goto("/archive");
    for (const tab of await tabs(page).all()) {
      const box = (await tab.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  });
});
