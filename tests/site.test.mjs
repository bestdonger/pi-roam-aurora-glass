import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

test("interactive gallery works offline at phone, zoomed and desktop sizes", async (t) => {
  execFileSync(process.execPath, ["tests/build-site.mjs"]);
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
  });
  t.after(() => browser.close());
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (r.url().startsWith("http")) errors.push(r.url());
  });
  await page.goto(pathToFileURL("dist/index.html").href + "?lang=en");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    assert.ok(
      await page
        .locator("#install")
        .evaluate((el) => el.getBoundingClientRect().right <= innerWidth),
    );
  }
  const themed = () => page.locator("html[data-aurora-scheme]").count();
  await page.click("#native");
  assert.equal(await themed(), 0);
  await page.click("#theme");
  assert.equal(await themed(), 1);
  for (const b of await page.locator("#skies button").all()) {
    await b.click();
    assert.equal(await page.locator("canvas").count(), 0);
    assert.equal(
      await page.locator("html[data-aurora-pure]").count(),
      (await b.getAttribute("data-sky")) === "Pure Dark" ? 1 : 0,
    );
  }
  await page.click("#reset");
  await page.click("#lang");
  assert.equal(await page.locator("html").getAttribute("lang"), "zh-CN");
  for (const b of await page.locator("#accents button").all()) {
    await b.click();
    assert.equal(
      await page.evaluate(() =>
        document.documentElement.style.getPropertyValue("--aurora-accent"),
      ),
      await b.getAttribute("data-color"),
    );
  }
  assert.deepEqual(errors, []);
});
