import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { chromium } from "playwright";

// Render the shipped panel and real appearance lifecycle without a signed-in Pi.
test("theme lifecycle, presets, keyboard and compact layout", async (t) => {
  const { outputFiles } = await build({
    stdin: {
      loader: "tsx",
      resolveDir: process.cwd(),
      contents: `
 import {createRoot} from 'react-dom/client';
 import {activate,paint,preview} from './appearance.ts';
 import {defaults} from './settings.ts';
 import {Panel} from './settings-panel.tsx';
 const root=createRoot(document.querySelector('main'));
 let remove,unpaint,clear,value=defaults;
 window.show=(patch={},locale='en')=>{
   clear?.();unpaint?.();remove?.();value={...value,...patch};
   if(value.on){remove=activate();unpaint=paint(value.sky);clear=preview(value)}
   root.render(<Panel locale={locale} value={value} saved change={p=>show(p,locale)} close={()=>root.render(null)}/>);
 };show();`,
    },
    jsx: "automatic",
    loader: { ".module.css": "local-css" },
    bundle: true,
    write: false,
    outfile: "preview.js",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setContent(
    '<html data-color-scheme="light"><body><main></main></body></html>',
  );
  for (const file of outputFiles.sort((a, b) => a.path.localeCompare(b.path)))
    await (file.path.endsWith(".css")
      ? page.addStyleTag({ content: file.text })
      : page.addScriptTag({ content: file.text }));
  const panel = page.locator("dialog[open]");
  await panel.waitFor({ timeout: 5000 });
  assert.match(await panel.innerText(), /Appearance/i);
  for (const sky of [
    "Midnight",
    "Glacier",
    "Forest",
    "Nebula",
    "Aurora",
    "Pure Dark",
  ]) {
    await page.evaluate((sky) => window.show({ sky }), sky);
    assert.equal(
      await page.locator("canvas").count(),
      sky === "Pure Dark" ? 0 : 1,
    );
  }
  const playing = () =>
    page
      .locator("canvas")
      .evaluate((el) =>
        el
          .getAnimations()
          .some((animation) => animation.playState === "running"),
      );
  await page.evaluate(() => window.show({ sky: "Aurora" }));
  assert.equal(await playing(), false);
  await page.evaluate(() => window.show({ motion: true }));
  assert.equal(await playing(), true);
  await page.evaluate(() => window.show({ mode: "节能" }, "zh-CN"));
  await page.getByText("高质量", { exact: true }).waitFor({ timeout: 3000 });
  assert.equal(await playing(), false);
  await page.evaluate(() => window.show({ mode: "高质量" }));
  assert.equal(await playing(), true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await playing(), false);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 560 });
    assert.ok(
      await panel.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth &&
          el.getBoundingClientRect().bottom <= innerHeight &&
          [...el.querySelectorAll("fieldset")].every(
            (f) => f.scrollWidth <= f.clientWidth + 1,
          ),
      ),
    );
  }
  await page.evaluate(() => window.show({ on: false }));
  assert.equal(await page.locator("canvas").count(), 0);
  assert.equal(
    await page.locator("html").getAttribute("data-color-scheme"),
    "light",
  );
  assert.equal(
    await page.evaluate(() => document.documentElement.style.length),
    0,
  );
  await page.keyboard.press("Escape");
  await panel.waitFor({ state: "detached", timeout: 2000 });
  assert.deepEqual(errors, []);
});
