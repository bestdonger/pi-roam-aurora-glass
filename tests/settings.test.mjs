import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { accents, readable, skies } from "../presets.ts";
import { defaults, loadPreferences as load } from "../settings.ts";
const key = "bestdonger.aurora-glass.appearance";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
test("release manifests and archive contents agree", () => {
  const pkg = json("package.json"),
    plugin = json("plugin.json");
  assert.equal(pkg.private, true);
  assert.equal(plugin.version, pkg.version);
  assert.equal(plugin.name, "bestdonger.aurora-glass");
  assert.ok(
    readFileSync("CHANGELOG.md", "utf8").includes(`## [${pkg.version}]`),
  );
  const [{ files }] = JSON.parse(
    execFileSync("npm", ["pack", "--dry-run", "--ignore-scripts", "--json"], {
      encoding: "utf8",
    }),
  );
  const paths = files.map((f) => f.path);
  for (const file of [
    "web.tsx",
    "plugin.json",
    "plugin.ts",
    "i18n.ts",
    "styles/tokens.module.css",
    "LICENSE",
  ])
    assert.ok(paths.includes(file), file);
  for (const path of paths)
    assert.match(
      path,
      /^(?:[\w-]+\.tsx?|styles\/[\w-]+\.module\.css|(?:package|plugin)\.json|LICENSE|README(?:\.zh-CN)?\.md|CHANGELOG\.md)$/,
    );
});
test("all presets are readable; malformed and dark colors are rejected", () => {
  assert.equal(Object.keys(skies).length, 6);
  for (const color of Object.values(accents)) assert.ok(readable(color));
  for (const color of [
    "#000000",
    "#fff",
    "red",
    "white;",
    "url(x)",
    "#FFFFFA80",
  ])
    assert.equal(readable(color), false);
});
test("saved data is validated per field", () => {
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    },
  });
  assert.equal(defaults.depth, 28);
  assert.deepEqual(load(key), defaults);
  data.set(key, "{invalid");
  assert.deepEqual(load(key), defaults);
  data.set(
    key,
    JSON.stringify({
      on: false,
      depth: 63,
      blur: 50,
      motion: false,
      sky: "constructor",
      mode: "bad",
      accent: "#00ffcc",
      brightness: -1,
    }),
  );
  assert.deepEqual(load(key), {
    ...defaults,
    on: false,
    motion: false,
    depth: 63,
    accent: "#00FFCC",
  });
  data.clear();
  data.set(
    "local.aurora-glass.appearance",
    JSON.stringify({ depth: 28, mode: "高质量", motion: false }),
  );
  assert.deepEqual(load(key), { ...defaults, mode: "高质量", motion: false });
  data.set(key, JSON.stringify({ depth: 80 }));
  assert.equal(load(key).depth, 80);
  localStorage.getItem = () => {
    throw Error("storage blocked");
  };
  assert.deepEqual(load(key), defaults);
});
