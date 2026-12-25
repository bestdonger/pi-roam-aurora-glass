import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { chromium } from "playwright";
import {
  lightAccents,
  lightSkies,
  readable,
  skyAccents,
  skies,
} from "../presets.ts";
import {
  loadProfiles,
  updateProfiles,
  lightDefaults,
  defaults,
  visualDefaults,
} from "../settings.ts";

const key = "bestdonger.aurora-glass.appearance";
test("migration preserves the rollback key, isolates visuals and shares performance", (t) => {
  const old = { ...defaults, sky: "Forest", depth: 55, mode: "节能" };
  const data = new Map([[key, JSON.stringify(old)]]);
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
  const profiles = loadProfiles(key, true);
  assert.deepEqual(profiles.dark, old);
  assert.deepEqual(profiles.light, { ...lightDefaults, mode: old.mode });
  assert.deepEqual(JSON.parse(data.get(key + ".v2")), profiles);
  const edit = updateProfiles(profiles, "light", {
    depth: 76,
    sky: "Nebula",
    mode: "高质量",
    motion: false,
  });
  data.set(key + ".v2", JSON.stringify(edit));
  assert.deepEqual(loadProfiles(key), edit);
  assert.deepEqual(edit.dark, { ...old, mode: "高质量", motion: false });
  const reset = updateProfiles(edit, "light", visualDefaults("light"));
  assert.deepEqual(reset.dark, edit.dark);
  assert.deepEqual(reset.light, {
    ...lightDefaults,
    mode: "高质量",
    motion: false,
  });
  assert.equal(data.get(key), JSON.stringify(old));
  for (const color of Object.values(lightAccents))
    assert.ok(readable(color, "light"), color);
  assert.equal(readable("#eeeeee", "light"), false);
});

// Exercise the actual page hold with only Pi's command registry and identity stubbed.
async function mountHold(t) {
  const { outputFiles } = await build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
 import '@earendil-works/design-tokens/pi.css';
 import {createRoot} from 'react-dom/client';
 import register from './web.tsx';
 import avatar from './node_modules/@earendil-works/pi-roam/plugins/chrome/person-initial.module.css';
 import {watchTheme, pageColorsOf} from './node_modules/@earendil-works/pi-roam/plugins/terminals/terminal-theme.ts';
 document.querySelector('aside').className=avatar.initial;
 const screen=document.querySelector('[data-terminal-screen]');
 const stop=watchTheme(()=>{window.cached=pageColorsOf(screen)});
 window.readTerminal=()=>pageColorsOf(screen);
 register(null,{contribute(){}});
 const root=createRoot(document.querySelector('main'));
 root.render(<window.Hold/>);
 window.dispose=()=>{stop();root.unmount()};`,
    },
    plugins: [
      {
        name: "pi",
        setup(b) {
          b.onResolve({ filter: /^@earendil-works\/pi-roam/ }, (args) => ({
            path: args.path,
            namespace: "pi",
          }));
          b.onLoad({ filter: /.*/, namespace: "pi" }, () => ({
            contents: `
 export const defineFacet=f=>f, Translations={}, AutoAwesomeIcon=null,command=()=>{},pageHold=(_,c)=>window.Hold=c;
 export const useCommand=(c,f)=>window[c.id]=f,useMe=()=>({kind:'person',owner:true}),useMessages=()=>({t:undefined, locale:document.documentElement.lang});
 export const plugin=name=>({id:id=>name+'.'+id,messages:()=>({message:x=>x})});`,
          }));
        },
      },
    ],
    jsx: "automatic",
    loader: { ".module.css": "local-css" },
    bundle: true,
    write: false,
    outfile: "theme.js",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({ colorScheme: "light" });
  const page = await context.newPage();
  const errors = [];
  async function attach(page) {
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("https://example.test/", (r) =>
      r.fulfill({
        contentType: "text/html",
        body: `<!doctype html><main></main><aside>A</aside><div data-terminal-screen></div>
        <article data-transcript-markdown><code data-variant="soft">x</code></article>
        <button data-composer-send>Send</button>`,
      }),
    );
    await page.goto("https://example.test/");
    for (const file of outputFiles.sort((a, b) => a.path.localeCompare(b.path)))
      await (file.path.endsWith(".css")
        ? page.addStyleTag({ content: file.text })
        : page.addScriptTag({ content: file.text }));
  }
  await attach(page);
  const root = page.locator("html");
  const wait = (scheme) =>
    page
      .locator(`html[data-aurora-scheme="${scheme}"]`)
      .waitFor({ timeout: 3000 });
  await wait("light");
  await page.waitForFunction((k) => localStorage.getItem(k), key + ".v2", {
    timeout: 3000,
  });
  return { page, root, wait, errors, attach };
}

test("only standalone top bars paint a glass layer", async (t) => {
  const { page, root, wait } = await mountHold(t);
  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div data-frame><header data-top-bar="phone"></header>
       <header data-top-bar="row"></header><div data-pane-tabs></div></div>`,
    );
  });
  for (const scheme of ["light", "dark"]) {
    await root.evaluate(
      (el, value) => (el.dataset.colorScheme = value),
      scheme,
    );
    await wait(scheme);
    const [bar, shared, tabs] = await page
      .locator("[data-frame] > *")
      .evaluateAll((els) =>
        els.map((el) => getComputedStyle(el).backgroundImage),
      );
    assert.match(bar, /linear-gradient/);
    assert.equal(bar, tabs);
    assert.equal(shared, "none");
  }
});

test("native theme, OS changes, reuse, toggle and storage sync", async (t) => {
  const { page, root, wait, errors } = await mountHold(t);
  await page.evaluate(
    () => (window.initial = document.querySelector("canvas")),
  );
  await page.emulateMedia({ colorScheme: "dark" });
  await wait("dark");
  assert.deepEqual(await page.evaluate(() => window.cached), {
    foreground: 0xf5f9ff,
    background: 0x0b1229,
  });
  assert.equal(await root.getAttribute("data-color-scheme"), null);
  assert.ok(
    await page.evaluate(
      () => window.initial === document.querySelector("canvas"),
    ),
  );
  await root.evaluate((el) => (el.dataset.colorScheme = "light"));
  await wait("light");
  // Cancel before the first snapshot is ready, while still in the same task.
  await root.evaluate(async (el) => {
    el.dataset.colorScheme = "dark";
    await Promise.resolve();
    el.dataset.colorScheme = "light";
  });
  await wait("light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const scheme of ["light", "dark"]) {
    await root.evaluate((el, s) => (el.dataset.colorScheme = s), scheme);
    await wait(scheme);
    for (const sky of Object.keys(skies)) {
      await page.evaluate(
        ({ key, scheme, sky }) => {
          const profiles = JSON.parse(localStorage.getItem(key));
          profiles[scheme].sky = sky;
          localStorage.setItem(key, JSON.stringify(profiles));
          window.dispatchEvent(new StorageEvent("storage", { key }));
        },
        { key: key + ".v2", scheme, sky },
      );
      const [left, right] = (scheme === "light" ? lightSkies : skies)[sky];
      await page.waitForFunction(
        ({ left, right, pure }) => {
          const root = document.documentElement;
          const style = getComputedStyle(root);
          return (
            style.getPropertyValue("--aurora-left") === left &&
            style.getPropertyValue("--aurora-right") === right &&
            root.hasAttribute("data-aurora-pure") === pure
          );
        },
        { left, right, pure: sky === "Pure Dark" },
        { timeout: 2000 },
      );
      assert.equal(
        await page.locator("canvas").count(),
        sky === "Pure Dark" ? 0 : 1,
      );
    }
  }
  await root.evaluate((el) => delete el.dataset.colorScheme);
  await page.emulateMedia({ colorScheme: "light" });
  await wait("light");
  assert.deepEqual(await page.evaluate(() => window.cached), {
    foreground: 0x162334,
    background: 0xfffcf7,
  });
  await page.evaluate(() => window["bestdonger.aurora-glass.toggle"]());
  await page
    .locator("[data-aurora-scheme]")
    .waitFor({ state: "detached", timeout: 2000 });
  assert.equal(await root.getAttribute("data-color-scheme"), null);
  await page.evaluate(() => window["bestdonger.aurora-glass.toggle"]());
  await wait("light");
  await page.evaluate(() => window.dispose());
  assert.equal(await root.getAttribute("data-aurora-scheme"), null);
  assert.deepEqual(errors, []);
});

test("light panel validates and resets only the active look", async (t) => {
  const { page, errors } = await mountHold(t);
  const profiles = () =>
    page.evaluate(
      (k) =>
        navigator.locks.request(k, () => JSON.parse(localStorage.getItem(k))),
      key + ".v2",
    );
  await page.evaluate(() => window["bestdonger.aurora-glass.settings"]());
  const panel = page.locator('dialog[data-aurora-scheme="light"]');
  const hex = panel.getByRole("textbox");
  const pick = (name) =>
    panel.getByRole("button", { name, exact: true }).click({ timeout: 3000 });
  const follow = panel.getByRole("switch", {
    name: "Match accent to appearance",
  });
  assert.ok(await follow.isChecked());
  await pick("Nebula");
  assert.equal(await hex.inputValue(), skyAccents.Nebula);
  assert.equal(await hex.getAttribute("aria-invalid"), "false");
  assert.equal(
    await page.evaluate(() =>
      document.documentElement.style.getPropertyValue("--aurora-accent"),
    ),
    skyAccents.Nebula,
  );
  await follow.click();
  await pick("Forest");
  assert.equal(await hex.inputValue(), skyAccents.Nebula);
  await follow.click();
  assert.equal(await hex.inputValue(), skyAccents.Forest);
  await pick("Aurora");
  await hex.selectText();
  await page.keyboard.insertText(skyAccents.Aurora);
  assert.equal(await follow.isChecked(), false);
  await follow.click();
  await pick("Aurora cyan");
  assert.equal(await follow.isChecked(), false);
  await pick("Nebula");
  assert.equal(await hex.inputValue(), lightAccents.极光青);
  await pick("Glacier blue");
  assert.equal(await hex.inputValue(), lightAccents.冰川蓝);
  for (const [input, hint] of [
    ["#abc", "Use #RRGGBB"],
    ["#ffffff", "Choose a darker color"],
  ]) {
    await hex.fill(input);
    assert.equal(await hex.getAttribute("aria-invalid"), "true");
    assert.equal(await panel.locator("#aurora-hint").innerText(), hint);
    assert.equal((await profiles()).light.accent, lightAccents.冰川蓝);
    await hex.blur();
    assert.equal(await hex.inputValue(), lightAccents.冰川蓝);
  }
  await hex.fill("#123abc");
  assert.equal(await hex.getAttribute("aria-invalid"), "false");
  assert.equal((await profiles()).light.accent, "#123ABC");
  await pick("Forest");
  assert.equal(await hex.inputValue(), "#123ABC");
  await pick("Gentle");
  await pick("Reset look");
  assert.deepEqual(await profiles(), {
    light: { ...lightDefaults, effects: "轻柔" },
    dark: { ...defaults, effects: "轻柔" },
  });
  assert.ok(await follow.isChecked());
  assert.equal(await hex.inputValue(), lightDefaults.accent);
  assert.deepEqual(errors, []);
});

test("native view transitions capture complete old and new palettes and respect motion preferences", async (t) => {
  const { page, root, wait, errors } = await mountHold(t);
  await page.evaluate(() => {
    const colors = (selector) => {
      const style = getComputedStyle(document.querySelector(selector));
      return [style.color, style.backgroundColor];
    };
    window.palette = () => ({
      avatar: colors("aside"),
      code: colors("code"),
      send: colors("[data-composer-send]"),
    });
    window.captures = [];
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (update) => {
      const capture = {};
      window.captures.push(capture);
      const transition = start(() => {
        capture.old = window.palette();
        return update();
      });
      window.done = transition.ready.then(() => {
        capture.next = window.palette();
        capture.durations = ["old", "new"].map(
          (side) =>
            getComputedStyle(
              document.documentElement,
              `::view-transition-${side}(root)`,
            ).animationDuration,
        );
        return transition.finished;
      });
      return transition;
    };
  });
  const avatar = await page.evaluate(() => window.palette().avatar);
  const palettes = {
    light: {
      avatar,
      code: ["rgb(16, 76, 112)", "rgba(19, 95, 138, 0.063)"],
      send: ["rgb(255, 255, 255)", "rgb(0, 127, 115)"],
    },
    dark: {
      avatar: null,
      code: ["rgb(195, 244, 255)", "rgba(131, 207, 250, 0.094)"],
      send: ["rgb(6, 11, 32)", "rgb(150, 255, 236)"],
    },
  };
  for (const [scheme, effects, mode, reducedMotion, ms] of [
    ["dark", "标准", "自动", "no-preference", 250],
    ["light", "轻柔", "自动", "no-preference", 150],
    ["dark", "标准", "节能", "no-preference", 0],
    ["light", "标准", "自动", "reduce", 0],
    ["dark", "关闭", "自动", "no-preference", 0],
  ]) {
    await page.emulateMedia({ reducedMotion });
    await page.evaluate(
      ({ key, effects, mode }) => {
        const profiles = JSON.parse(localStorage.getItem(key));
        Object.assign(profiles.dark, { effects, mode });
        localStorage.setItem(key, JSON.stringify(profiles));
        window.dispatchEvent(new StorageEvent("storage", { key }));
      },
      { key: key + ".v2", effects, mode },
    );
    await page.waitForFunction(
      (ms) =>
        getComputedStyle(document.documentElement).getPropertyValue(
          "--aurora-theme-duration",
        ) === `${ms}ms`,
      reducedMotion === "reduce" ? 250 : ms,
      { timeout: 2000 },
    );
    await root.evaluate((el, s) => (el.dataset.colorScheme = s), scheme);
    await wait(scheme);
    const captures = await page.evaluate(async () => {
      await window.done;
      return window.captures.splice(0);
    });
    const settled = await page.evaluate(() => window.palette());
    if (!palettes.dark.avatar) {
      palettes.dark.avatar = settled.avatar;
      assert.notDeepEqual(avatar, settled.avatar);
    }
    assert.deepEqual(
      await page.evaluate(() => window.cached),
      await page.evaluate(() => window.readTerminal()),
    );
    const duration = `${ms / 1000}s`;
    assert.deepEqual(
      captures,
      ms
        ? [
            {
              old: palettes[scheme === "light" ? "dark" : "light"],
              next: palettes[scheme],
              durations: [duration, duration],
            },
          ]
        : [],
    );
    await page
      .locator("html[data-aurora-transition]")
      .waitFor({ state: "detached", timeout: 2000 });
    assert.deepEqual(
      await page.evaluate(() => window.palette()),
      palettes[scheme],
    );
  }
  assert.deepEqual(errors, []);
});

test("two tabs merge stale edits and receive the last write to the same field", async (t) => {
  const { page, attach } = await mountHold(t);
  const second = await page.context().newPage();
  await second.emulateMedia({ colorScheme: "dark" });
  await attach(second);
  const storageKey = key + ".v2";
  for (const tab of [page, second]) {
    await tab.waitForFunction(
      () => window["bestdonger.aurora-glass.settings"] !== undefined,
    );
    await tab.evaluate(() => window["bestdonger.aurora-glass.settings"]());
    await tab.locator("dialog[open]").waitFor({ timeout: 3000 });
  }
  const select = (tab, name) =>
    tab.getByRole("button", { name, exact: true }).click({ timeout: 3000 });
  const persisted = (scheme, sky) =>
    page.waitForFunction(
      ({ storageKey, scheme, sky }) =>
        JSON.parse(localStorage.getItem(storageKey))?.[scheme].sky === sky,
      { storageKey, scheme, sky },
      { timeout: 3000 },
    );
  // Delay both saves until both tabs have edited their initial snapshot.
  await page.evaluate(
    (key) =>
      new Promise((ready) => {
        navigator.locks.request(
          key,
          () =>
            new Promise((release) => {
              window.release = release;
              ready();
            }),
        );
      }),
    storageKey,
  );
  await Promise.all([select(page, "Forest"), select(second, "Midnight")]);
  await page.evaluate(() => window.release());
  await persisted("dark", "Midnight");
  await persisted("light", "Forest");
  await second.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  const pressed = (tab, name) =>
    tab
      .locator(`dialog button[aria-pressed="true"]`)
      .filter({ hasText: name })
      .waitFor({ timeout: 3000 });
  await pressed(second, "Forest");
  await select(second, "Nebula");
  await pressed(page, "Nebula");
  await persisted("light", "Nebula");
  await persisted("dark", "Midnight");
});

test("a failed backup preserves both the original bytes and edits in the panel", async (t) => {
  const { page } = await mountHold(t);
  const storageKey = key + ".v2";
  await page.waitForFunction(
    (k) => localStorage.getItem(k) !== null,
    storageKey,
    { timeout: 3000 },
  );
  await page.evaluate((k) => {
    localStorage.setItem(k, "{truncated");
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name.startsWith(k + ".backup"))
        throw new DOMException("full", "QuotaExceededError");
      set.call(this, name, value);
    };
    window["bestdonger.aurora-glass.settings"]();
  }, storageKey);
  await page
    .getByRole("button", { name: "Forest", exact: true })
    .click({ timeout: 3000 });
  await page.getByText(/Save failed/).waitFor({ timeout: 3000 });
  assert.equal(
    await page.evaluate((k) => localStorage.getItem(k), storageKey),
    "{truncated",
  );
  assert.equal(
    await page
      .getByRole("button", { name: "Forest" })
      .getAttribute("aria-pressed"),
    "true",
  );
});

test("Light presets paint distinct textures, freeze at low power and leave Pure white", async (t) => {
  const { page } = await mountHold(t);
  const animations = new Set(),
    textures = new Set();
  for (const sky of Object.keys(skies)) {
    for (const mode of ["自动", "节能"]) {
      const eco = mode === "节能";
      await page.evaluate(
        ({ key, sky, mode }) => {
          const profiles = JSON.parse(localStorage.getItem(key));
          for (const profile of Object.values(profiles))
            Object.assign(profile, { mode, brightness: 25, motion: true });
          profiles.light.sky = sky;
          localStorage.setItem(key, JSON.stringify(profiles));
          dispatchEvent(new StorageEvent("storage", { key }));
        },
        { key: key + ".v2", sky, mode },
      );
      await page.waitForFunction(
        ({ sky, eco }) => {
          const root = document.documentElement;
          return (
            root.style.getPropertyValue("--aurora-play") ===
              (eco ? "paused" : "running") &&
            (sky === "Pure Dark"
              ? root.hasAttribute("data-aurora-pure")
              : document.querySelector("canvas")?.dataset.lightSky === sky)
          );
        },
        { sky, eco },
        { timeout: 2000 },
      );
      if (sky === "Pure Dark") {
        assert.equal(await page.locator("canvas").count(), 0);
        assert.deepEqual(
          await page.evaluate(() => {
            const s = getComputedStyle(document.body);
            return [s.backgroundColor, s.backgroundImage];
          }),
          ["rgb(255, 255, 255)", "none"],
        );
        continue;
      }
      const result = await page.locator("canvas").evaluate((canvas) => {
        const style = getComputedStyle(canvas),
          sample = document.createElement("canvas");
        sample.width = sample.height = 8;
        const ctx = sample.getContext("2d");
        ctx.drawImage(canvas, 0, 0, 8, 8);
        return {
          pixels: Array.from(ctx.getImageData(0, 0, 8, 8).data),
          name: style.animationName,
          play: style.animationPlayState,
          opacity: style.opacity,
          backdrop: getComputedStyle(document.body).backgroundImage,
        };
      });
      assert.match(result.backdrop, /gradient/);
      assert.ok(result.pixels.some((x, i) => i % 4 === 3 && x > 100));
      assert.equal(result.opacity, "0.25");
      assert.notEqual(result.name, "none");
      assert.equal(result.play, eco ? "paused" : "running");
      animations.add(result.name);
      textures.add(result.pixels.join());
    }
  }
  assert.equal(animations.size, 5);
  assert.equal(textures.size, 5);
});

test("Light transcript text clears AA on composited glass at the default and maximum brightness", async (t) => {
  const { page } = await mountHold(t);
  await page.setViewportSize({ width: 480, height: 360 });
  await page.evaluate(() => {
    document
      .querySelectorAll("aside,article,button,[data-terminal-screen]")
      .forEach((el) => el.remove());
    const session = document.createElement("section");
    session.dataset.codingSession = "";
    session.style.cssText = "position:fixed;inset:0;color:var(--aurora-text)";
    document.body.append(session);
  });
  for (const sky of Object.keys(skies))
    for (const brightness of [42, 100]) {
      await page.evaluate(
        ({ key, sky, brightness }) => {
          const profiles = JSON.parse(localStorage.getItem(key));
          profiles.light.sky = sky;
          profiles.light.brightness = brightness;
          profiles.light.motion = profiles.dark.motion = false;
          localStorage.setItem(key, JSON.stringify(profiles));
          dispatchEvent(new StorageEvent("storage", { key }));
        },
        { key: key + ".v2", sky, brightness },
      );
      await page.waitForFunction(
        ({ sky, brightness }) =>
          document.documentElement.style.getPropertyValue(
            "--aurora-brightness",
          ) === String(brightness / 100) &&
          (sky === "Pure Dark"
            ? document.documentElement.hasAttribute("data-aurora-pure")
            : document.querySelector("canvas")?.dataset.lightSky === sky),
        { sky, brightness },
        { timeout: 2000 },
      );
      const ratio = await page.evaluate(
        async (png) => {
          const image = new Image();
          image.src = "data:image/png;base64," + png;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = 32;
          canvas.height = 24;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(image, 0, 0, 32, 24);
          const data = ctx.getImageData(0, 0, 32, 24).data;
          const luminance = (rgb) =>
            [0.2126, 0.7152, 0.0722].reduce((total, weight, i) => {
              const c = rgb[i] / 255;
              return (
                total +
                weight *
                  (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
              );
            }, 0.05);
          const text = luminance(
            getComputedStyle(
              document.querySelector("[data-coding-session]"),
            ).color.match(/\d+/g),
          );
          let min = Infinity;
          for (let i = 0; i < data.length; i += 4)
            min = Math.min(min, luminance(data.subarray(i, i + 3)) / text);
          return min;
        },
        (await page.screenshot()).toString("base64"),
      );
      t.diagnostic(`${sky} ${brightness}% ${ratio.toFixed(2)}`);
      assert.ok(ratio >= 4.5, `${sky} ${brightness}% contrast ${ratio}`);
    }
});

test("composer thinking icon follows the native selection and menu labels", async (t) => {
  const { page, root, wait } = await mountHold(t);
  const { outputFiles } = await build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
    import {createRoot} from 'react-dom/client';
    import * as D from './node_modules/@earendil-works/elanor-react/dist/dropdown/index.js';
    createRoot(document.body.appendChild(document.createElement('div'))).render(
      <div data-composer-footer style={{display:'flex',alignItems:'baseline'}}>
        <D.Root><D.Trigger variant="ghost" density="compact" data-providers-model-trigger=""><span>Model</span></D.Trigger></D.Root>
        <D.Root defaultValue="medium">
        <D.Trigger variant="ghost" density="compact" data-providers-thinking=""><D.Value>{x=>x}</D.Value></D.Trigger>
        <D.Portal><D.Positioner><D.Popup><D.List>
          {['off','minimal','low','medium','high','xhigh','max'].map(x=><D.Item key={x} value={x} data-providers-level={x}><D.ItemText>{x}</D.ItemText><D.ItemIndicator/></D.Item>)}
        </D.List></D.Popup></D.Positioner></D.Portal>
      </D.Root></div>);`,
    },
    bundle: true,
    write: false,
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await page.addStyleTag({
    path: "node_modules/@earendil-works/elanor-react/dist/elanor.min.css",
  });
  await page.addScriptTag({ content: outputFiles[0].text });
  page.setDefaultTimeout(3000);
  const trigger = page.locator("[data-providers-thinking]");
  await trigger.click();
  const off = page.locator('[data-providers-level="off"]');
  assert.equal(
    await off.evaluate(
      (el) => getComputedStyle(el.firstElementChild, "::after").content,
    ),
    "none",
  );
  await off.click();
  await off.waitFor({ state: "hidden" });
  await root.evaluate((el) => {
    el.lang = "zh-CN";
    el.dataset.colorScheme = "dark";
  });
  await wait("dark");
  assert.match(
    await trigger.evaluate((el) => getComputedStyle(el, "::before").maskImage),
    /svg/,
  );
  for (const scheme of ["light", "dark"]) {
    await root.evaluate((el, s) => (el.dataset.colorScheme = s), scheme);
    await wait(scheme);
    const colors = new Set();
    for (const [level, label] of Object.entries({
      off: "关闭思考",
      minimal: "最少思考",
      low: "低",
      medium: "中",
      high: "高",
      xhigh: "极高",
      max: "最大",
    })) {
      await trigger.click();
      await page
        .locator(`[data-providers-thinking][aria-expanded="true"]`)
        .waitFor();
      const item = page.locator(`[data-providers-level="${level}"]`);
      assert.equal(
        await item.evaluate(
          (el) => getComputedStyle(el.firstElementChild, "::after").content,
        ),
        JSON.stringify(label),
      );
      await item.click();
      await item.waitFor({ state: "hidden" });
      assert.equal(await trigger.textContent(), level);
      const model = page.locator("[data-providers-model-trigger]");
      assert.equal(
        (await trigger.boundingBox()).y,
        (await model.boundingBox()).y,
      );
      colors.add(
        await trigger.evaluate(
          (el) => getComputedStyle(el, "::before").backgroundColor,
        ),
      );
    }
    assert.equal(colors.size, 5);
  }
});

test("chat width follows both handles, survives remount and resets", async (t) => {
  const { page, errors } = await mountHold(t);
  await page.addStyleTag({
    content: `section {width:1200px;position:relative;container-type:inline-size} [data-selectable],section>div:has(>[data-main-foot]) {margin:auto;width:100%;height:120px}`,
  });
  await page.evaluate(() =>
    document.body.insertAdjacentHTML(
      "afterbegin",
      `<section><div data-transcript-scroller><div data-selectable></div></div><div><div data-main-foot><div data-composer></div></div></div></section>`,
    ),
  );
  const left = page.locator("[data-aurora-resize=left]");
  const right = page.locator("[data-aurora-resize=right]");
  const widths = () =>
    page
      .locator("[data-selectable], section>div:has(>[data-main-foot])")
      .evaluateAll((els) => els.map((el) => el.offsetWidth));
  const resize = (w) =>
    page.locator("section").evaluate((el, w) => (el.style.width = `${w}px`), w);
  async function drag(handle, dx) {
    const { x, y } = await handle.boundingBox();
    await page.mouse.move(x + 7, y + 40);
    await page.mouse.down();
    await page.mouse.move(x + 7 + dx, y + 40, { steps: 4 });
    await page.mouse.up();
  }
  await left.waitFor({ timeout: 2000 });
  assert.deepEqual(await widths(), [992, 992]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const grip = (handle) =>
    handle.evaluate((el) => {
      const style = getComputedStyle(el, "::before");
      return [style.opacity, style.top, style.height, style.transitionDuration];
    });
  assert.equal((await grip(right))[0], "0");
  const start = await right.boundingBox();
  await page.mouse.move(start.x + 7, start.y + 66);
  assert.deepEqual(await grip(right), ["0.85", "30px", "72px", "0s"]);
  await page.mouse.down();
  await page.mouse.move(start.x - 13, start.y + 150);
  await page.waitForFunction(
    () => document.querySelector("[data-selectable]").offsetWidth === 952,
    null,
    { timeout: 2000 },
  );
  assert.deepEqual(await grip(right), ["1", "114px", "72px", "0s"]);
  assert.deepEqual(await grip(left), ["0.55", "114px", "72px", "0s"]);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert.equal((await grip(left))[0], "0");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await drag(left, 76);
  assert.deepEqual(await widths(), [840, 840]);
  const toggle = () =>
    page.evaluate(() => window["bestdonger.aurora-glass.toggle"]());
  await toggle();
  await left.waitFor({ state: "detached", timeout: 2000 });
  assert.equal(
    await page.evaluate(() =>
      document.documentElement.style.getPropertyValue("--aurora-chat-width"),
    ),
    "",
  );
  await toggle();
  await left.waitFor({ timeout: 2000 });
  assert.deepEqual(await widths(), [840, 840]);
  const scroller = page.locator("[data-transcript-scroller]");
  await scroller.evaluate((el) => el.replaceWith(el.cloneNode(true)));
  assert.equal(await page.locator("[data-aurora-resize]").count(), 2);
  await right.press("ArrowRight");
  assert.deepEqual(await widths(), [856, 856]);
  await right.press("ArrowLeft");
  await resize(750);
  assert.deepEqual(await widths(), [702, 702]);
  await resize(687);
  assert.equal(await left.isVisible(), false);
  assert.deepEqual(await widths(), [687, 687]);
  await resize(1200);
  assert.deepEqual(await widths(), [840, 840]);
  await right.press("ArrowRight");
  assert.deepEqual(await widths(), [856, 856]);
  await drag(right, -150);
  assert.deepEqual(await widths(), [640, 640]);
  await drag(right, 310);
  assert.deepEqual(await widths(), [1152, 1152]);
  await right.dblclick({ timeout: 2000 });
  assert.deepEqual(await widths(), [992, 992]);
  await resize(750);
  await page.addStyleTag({
    content: `[data-transcript-scroller]{height:240px;overflow-y:scroll} [data-selectable]{height:900px}`,
  });
  const box = await right.boundingBox();
  const pane = await scroller.boundingBox();
  assert.ok(box.x + box.width <= pane.x + pane.width - 17);
  await right.hover();
  await page.mouse.wheel(0, 100);
  await page.waitForFunction(
    () =>
      document.querySelector("[data-transcript-scroller]").scrollTop === 100,
    null,
    { timeout: 2000 },
  );
  await page.mouse.down();
  await page.mouse.move(box.x - 44, box.y + 40);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert.deepEqual(await widths(), [750, 750]);
  await scroller.evaluate((el) => el.remove());
  await right.waitFor({ state: "detached", timeout: 2000 });
  assert.equal(await left.count(), 0);
  assert.deepEqual(errors, []);
});

test("static highlights stay on controls and respect Eco in both schemes", async (t) => {
  const { page, root, wait } = await mountHold(t);
  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div data-coding-sidebar></div><div data-coding-session></div>
       <div data-composer><div data-composer-field><input></div></div>
       <button data-pane-tab data-active></button><div role="menu" data-side></div>`,
    );
  });
  for (const scheme of ["dark", "light"]) {
    await root.evaluate(
      (el, value) => (el.dataset.colorScheme = value),
      scheme,
    );
    await wait(scheme);
    for (const mode of ["自动", "节能"]) {
      await page.evaluate(
        ({ key, mode }) => {
          const profiles = JSON.parse(localStorage.getItem(key));
          profiles.dark.mode = profiles.light.mode = mode;
          localStorage.setItem(key, JSON.stringify(profiles));
          dispatchEvent(new StorageEvent("storage", { key }));
        },
        { key: key + ".v2", mode },
      );
      const eco = mode === "节能";
      await page.waitForFunction(
        (eco) =>
          (getComputedStyle(document.documentElement)
            .getPropertyValue("--aurora-frost")
            .trim() ===
            "none") ===
          eco,
        eco,
        { timeout: 2000 },
      );
      const style = (selector, prop) =>
        page
          .locator(selector)
          .evaluate((el, name) => getComputedStyle(el)[name], prop);
      for (const selector of [
        "[data-composer-field]",
        "[data-pane-tab]",
        "[data-composer-send]",
      ]) {
        assert.equal(
          (await style(selector, "backgroundImage")).includes(
            "radial-gradient",
          ),
          !eco,
        );
        assert.equal(await style(selector, "animationName"), "none");
      }
      for (const selector of ["[data-coding-sidebar]", '[role="menu"]'])
        assert.equal(
          (await style(selector, "backdropFilter")).includes("blur("),
          !eco,
        );
      assert.equal(
        await style("[data-coding-session]", "backdropFilter"),
        "none",
      );
      const idle = await style("[data-composer-field]", "boxShadow");
      await page.locator("[data-composer-field] input").focus();
      assert.notEqual(await style("[data-composer-field]", "boxShadow"), idle);
      await page.keyboard.press("Tab");
    }
  }
});
