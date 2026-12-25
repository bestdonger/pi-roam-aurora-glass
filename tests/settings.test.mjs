import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { accents, readable, skyAccents, skies } from "../presets.ts";
import {
  defaults,
  lightDefaults,
  loadProfiles,
  profileStore,
  visualDefaults,
} from "../settings.ts";
const key = "bestdonger.aurora-glass.appearance";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
test("both appearances default to static glass with independent popup blur", () => {
  for (const [profile, blur] of [
    [defaults, 5],
    [lightDefaults, 15],
  ]) {
    for (const removed of ["mode", "motion", "effects", "speed"])
      assert.ok(!(removed in profile));
    assert.equal(profile.blur, blur);
  }
});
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
    "chat-width.ts",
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
const v2 = key + ".v2";
function storage(t) {
  const locks = Object.getOwnPropertyDescriptor(navigator, "locks");
  Object.defineProperty(navigator, "locks", {
    configurable: true,
    value: undefined,
  });
  t.after(() => {
    if (locks) Object.defineProperty(navigator, "locks", locks);
    else delete navigator.locks;
  });
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    },
  });
  return data;
}

test("saved data is validated per field", (t) => {
  const data = storage(t);
  const load = (key) => loadProfiles(key).dark;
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
    depth: 63,
    accent: "#00FFCC",
  });
  data.clear();
  data.set(
    "local.aurora-glass.appearance",
    JSON.stringify({ depth: 28, mode: "高质量", motion: true, blur: 40 }),
  );
  assert.deepEqual(load(key), { ...defaults, blur: 16 });
  assert.equal(data.has(key), false);
  assert.equal(data.has(v2), false);
  data.set(key, JSON.stringify({ depth: 80 }));
  assert.equal(load(key).depth, 80);
  localStorage.getItem = () => {
    throw Error("storage blocked");
  };
  assert.deepEqual(load(key), defaults);
});

test("v2 validates visuals independently and recovers each shared field from either side", (t) => {
  const data = storage(t);
  data.set(key, JSON.stringify({ depth: 88 }));
  const light = {
    depth: 39,
    sky: "Nebula",
    motion: false,
    speed: "快速",
    on: 0,
    effects: "?",
    mode: "节能",
  };
  for (const dark of [null, [], "bad", { depth: 99 }]) {
    const raw = JSON.stringify({ dark, light });
    data.set(v2, raw);
    const common = { blur: 0 };
    assert.deepEqual(loadProfiles(key, true), {
      dark: { ...defaults, ...common },
      light: {
        ...lightDefaults,
        depth: 39,
        sky: "Nebula",
        accent: skyAccents.Nebula,
        ...common,
      },
    });
    assert.equal(data.get(v2), raw);
  }
  data.set(
    v2,
    JSON.stringify({
      dark: {
        depth: 57,
        sky: "constructor",
        on: false,
        motion: "false",
        speed: "bad",
        effects: "关闭",
        mode: null,
      },
      light,
    }),
  );
  const common = { on: false, blur: 0 };
  assert.deepEqual(loadProfiles(key), {
    dark: { ...defaults, depth: 57, ...common },
    light: {
      ...lightDefaults,
      depth: 39,
      sky: "Nebula",
      accent: skyAccents.Nebula,
      ...common,
    },
  });
});

test("older settings retain visual choices without saving obsolete fields", async (t) => {
  const data = storage(t);
  const old = {
    ...defaults,
    sky: "Forest",
    depth: 20,
    brightness: 100,
    mode: "自动",
    speed: "慢速",
    effects: "轻柔",
    motion: true,
  };
  for (const [blur, expected] of [
    [0, 0],
    [16, 16],
    [17, 16],
    [40, 16],
    [41, defaults.blur],
  ]) {
    data.set(
      v2,
      JSON.stringify({ dark: { ...old, blur }, light: lightDefaults }),
    );
    const store = profileStore(key, () => {});
    await store.change("light", { brightness: 60 });
    assert.deepEqual(JSON.parse(data.get(v2)), {
      dark: {
        ...defaults,
        sky: "Forest",
        depth: 20,
        brightness: 100,
        blur: expected,
      },
      light: { ...lightDefaults, brightness: 60 },
    });
  }
});

test("migration writes only absent v2 and never repairs corruption on load", (t) => {
  const data = storage(t);
  const old = "local.aurora-glass.appearance";
  data.set(old, JSON.stringify({ depth: 64 }));
  const migrated = loadProfiles(key, true);
  assert.equal(migrated.dark.depth, 64);
  assert.equal(data.has(key), false);
  assert.deepEqual(JSON.parse(data.get(v2)), migrated);
  for (const raw of [
    "",
    "{",
    "null",
    "[]",
    "{}",
    '{"dark":{"on":0},"light":{"depth":999}}',
  ]) {
    data.set(v2, raw);
    assert.deepEqual(loadProfiles(key, true), {
      dark: defaults,
      light: lightDefaults,
    });
    assert.equal(data.get(v2), raw);
    assert.equal(data.size, 2);
  }
});

test("backup must succeed before replacement and failed edits survive sync and retry", async (t) => {
  const data = storage(t);
  const raw = " {broken ";
  data.set(v2, raw);
  const writes = [];
  let saved;
  const store = profileStore(key, (_, ok) => (saved = ok));
  const backup = v2 + ".backup";
  let blocked = backup;
  localStorage.setItem = (k, v) => {
    writes.push(k);
    if (k === blocked) throw Error("quota");
    data.set(k, v);
  };
  await store.migrate();
  assert.deepEqual(writes, []);
  await store.change("light", { depth: 71 });
  assert.equal(saved, false);
  assert.deepEqual(writes, [backup]);
  assert.equal(data.get(v2), raw);
  store.sync();
  assert.equal(store.current.light.depth, 71);
  blocked = v2;
  await store.change("dark", { blur: 9 });
  assert.equal(saved, false);
  assert.equal(data.get(backup), raw);
  assert.equal(data.get(v2), raw);
  blocked = null;
  await store.change("light", { brightness: 60 });
  assert.equal(saved, true);
  assert.equal(data.get(backup), raw);
  assert.deepEqual(loadProfiles(key), {
    dark: { ...defaults, blur: 9 },
    light: { ...lightDefaults, depth: 71, brightness: 60 },
  });
});

test("blocked reads never trigger writes or reset edits", async (t) => {
  storage(t);
  let writes = 0;
  localStorage.getItem = () => {
    throw Error("blocked");
  };
  localStorage.setItem = () => writes++;
  let saved;
  const store = profileStore(key, (_, ok) => (saved = ok));
  await store.migrate();
  await store.change("light", { depth: 80 });
  store.sync();
  await store.change("dark", { on: false });
  assert.equal(store.current.light.depth, 80);
  assert.equal(store.current.light.on, false);
  assert.equal(saved, false);
  assert.equal(writes, 0);
});

test("tabs merge only edited fields inside the lock, including rapid changes", async (t) => {
  const data = storage(t);
  const queue = [];
  Object.defineProperty(navigator, "locks", {
    configurable: true,
    value: {
      request: (name, fn) =>
        new Promise((resolve) =>
          queue.push(() => {
            assert.equal(name, v2);
            resolve(fn());
          }),
        ),
    },
  });
  const a = profileStore(key, () => {}),
    b = profileStore(key, () => {});
  const first = a.change("dark", { depth: 41, blur: 4 });
  const second = b.change("light", { depth: 62, on: false });
  b.change("dark", { depth: 55 });
  b.change("dark", { depth: 70 });
  assert.equal(data.size, 0);
  assert.equal(b.current.dark.depth, 70);
  queue.shift()();
  b.sync();
  assert.equal(b.current.dark.depth, 70);
  assert.equal(b.current.dark.blur, 4);
  queue.shift()();
  await Promise.all([first, second]);
  assert.equal(queue.length, 0);
  a.sync();
  assert.deepEqual(a.current, {
    dark: { ...defaults, depth: 70, blur: 4, on: false },
    light: { ...lightDefaults, on: false },
  });
  assert.deepEqual(a.current, b.current);
  Object.defineProperty(navigator, "locks", { value: undefined });
  await a.change("light", { sky: "Forest" });
  await b.change("dark", { on: true });
  assert.equal(loadProfiles(key).light.sky, "Forest");
  assert.equal(loadProfiles(key).light.on, true);
});

test("v1.2 light defaults follow the preset, manual colors survive reload and reset", async (t) => {
  const data = storage(t);
  for (const sky of Object.keys(skies)) {
    assert.ok(readable(skyAccents[sky], "light"));
    for (const accent of [undefined, "#007f73", "#FFFFFF"]) {
      data.set(v2, JSON.stringify({ light: { sky, accent } }));
      assert.deepEqual(loadProfiles(key).light, {
        ...lightDefaults,
        sky,
        accent: skyAccents[sky],
        autoAccent: true,
      });
    }
  }
  data.set(v2, JSON.stringify({ light: { sky: "Forest", accent: "#123abc" } }));
  const store = profileStore(key, () => {});
  assert.equal(store.current.light.autoAccent, false);
  await store.change("light", { sky: "Nebula" });
  assert.equal(loadProfiles(key).light.accent, "#123ABC");
  await store.change("light", { accent: "#007F73" });
  assert.equal(loadProfiles(key).light.autoAccent, false);
  await store.change("light", { sky: "Forest" });
  assert.equal(loadProfiles(key).light.accent, "#007F73");
  await store.change("light", visualDefaults("light"));
  assert.deepEqual(loadProfiles(key), { light: lightDefaults, dark: defaults });
});

test("stale preset and accent edits merge independently in both directions", async (t) => {
  storage(t);
  const a = profileStore(key, () => {}),
    b = profileStore(key, () => {});
  await a.change("light", { accent: lightDefaults.accent });
  await b.change("light", { sky: "Forest" });
  assert.equal(b.current.light.accent, lightDefaults.accent);
  assert.equal(b.current.light.autoAccent, false);
  await a.change("light", { autoAccent: true });
  assert.equal(a.current.light.accent, skyAccents.Forest);
  await b.change("light", { sky: "Nebula" });
  assert.deepEqual(loadProfiles(key), {
    dark: defaults,
    light: { ...lightDefaults, sky: "Nebula", accent: skyAccents.Nebula },
  });
  await a.change("light", { autoAccent: false });
  assert.equal(a.current.light.sky, "Nebula");
  assert.equal(loadProfiles(key).light.accent, skyAccents.Forest);
});
