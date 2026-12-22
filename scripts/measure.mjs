// Lab measurements + review screenshots against a running production server.
// Usage: npm run build && npm run start -- -p 3100   then   node scripts/measure.mjs [baseUrl]
// Mobile profile approximates Lighthouse's: 4x CPU slowdown, 150ms RTT, ~1.6 Mbps down.
import { chromium, devices } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const base = process.argv[2] ?? "http://127.0.0.1:3100";
const routes = ["/", "/stills", "/archive", "/visualization", "/stills/clk-gtr", "/about"];
const browser = await chromium.launch();

async function measure(route, profile) {
  const context = await browser.newContext(profile === "mobile" ? devices["Pixel 7"] : { viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  if (profile === "mobile") {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
  }
  let bytes = 0;
  let js = 0;
  cdp.on("Network.loadingFinished", (e) => (bytes += e.encodedDataLength));
  const types = new Map();
  cdp.on("Network.responseReceived", (e) => types.set(e.requestId, e.type));
  cdp.on("Network.loadingFinished", (e) => types.get(e.requestId) === "Script" && (js += e.encodedDataLength));
  await page.addInitScript(() => {
    window.__vitals = { lcp: 0, cls: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__vitals.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__vitals.cls += e.value))).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(base + route, { waitUntil: "networkidle", timeout: 120_000 });
  await page.waitForTimeout(1000);
  const vitals = await page.evaluate(() => window.__vitals);
  await context.close();
  return { route, profile, lcpMs: Math.round(vitals.lcp), cls: Number(vitals.cls.toFixed(3)), transferKB: Math.round(bytes / 1024), jsKB: Math.round(js / 1024) };
}

const results = [];
await measure("/about", "desktop"); // warm-up, not recorded: the first page in a cold browser can read seconds too slow
for (const profile of ["mobile", "desktop"]) for (const route of routes) results.push(await measure(route, profile));
console.table(results);

// Screenshots for visual review.
mkdirSync("docs/screenshots", { recursive: true });
const shots = [
  ["home", "/", 0],
  ["stills", "/stills", 0],
  ["archive", "/archive", 0],
  ["album", "/stills/f40-2026", 0],
  ["visualization", "/visualization", 0],
  ["about", "/about", 0],
  ["privacy", "/privacy", 0],
  ["404", "/missing", 0],
];
await Promise.all([[375, 812, "mobile"], [1440, 900, "desktop"], [2560, 1440, "ultrawide"]].map(async ([w, h, label]) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  for (const [name, route, anchor] of shots) {
    await page.goto(base + route, { waitUntil: "networkidle" });
    if (anchor) await page.evaluate((a) => document.querySelector(a)?.scrollIntoView(), anchor);
    // The landing page is covered by its loader for at least one lap.
    await page.waitForFunction(() => {
      const loader = document.querySelector("[data-landing-loader]");
      return !loader || getComputedStyle(loader).visibility === "hidden";
    });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `docs/screenshots/${label}-${name}.jpg`, type: "jpeg", quality: 70 });
  }
  await page.close();
}));
writeFileSync("docs/lab-metrics.json", JSON.stringify({ measuredAt: new Date().toISOString(), base, results }, null, 2));
await browser.close();
