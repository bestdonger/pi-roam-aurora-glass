import { accents, skyAccents, readable, skies } from "./presets.ts";

export const maxBlur = 16;
export type Options = {
  on: boolean;
  depth: number;
  blur: number;
  brightness: number;
  accent: string;
  autoAccent?: boolean;
  sky: keyof typeof skies;
};
export const defaults: Options = {
  on: true,
  depth: 28,
  blur: 5,
  brightness: 72,
  accent: accents.极光青,
  sky: "Aurora",
};
export const lightDefaults: Options = {
  ...defaults,
  depth: 62,
  blur: 15,
  brightness: 42,
  accent: skyAccents.Aurora,
  autoAccent: true,
};
export type Profiles = { light: Options; dark: Options };

function parse(raw: string | null) {
  try {
    return JSON.parse(raw ?? "null");
  } catch {
    return null;
  }
}

function validate(
  v: Partial<Options> | undefined,
  scheme: keyof Profiles,
): Partial<Options> {
  const valid: Partial<Options> = {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return valid;
  const range = (
    name: "depth" | "blur" | "brightness",
    min: number,
    max: number,
  ) => {
    const n = v[name];
    if (typeof n === "number" && Number.isInteger(n) && n >= min && n <= max)
      valid[name] = n;
  };
  range("depth", 20, 90);
  range("blur", 0, 40);
  if (valid.blur !== undefined) valid.blur = Math.min(valid.blur, maxBlur);
  range("brightness", 0, 100);
  if (typeof v.on === "boolean") valid.on = v.on;
  if (typeof v.accent === "string" && readable(v.accent, scheme))
    valid.accent = v.accent.toUpperCase();
  if (scheme === "light") {
    if (typeof v.autoAccent === "boolean" && (v.autoAccent || valid.accent))
      valid.autoAccent = v.autoAccent;
    else if (valid.accent) valid.autoAccent = valid.accent === "#007F73";
  }
  if (v.sky && Object.keys(skies).includes(v.sky)) valid.sky = v.sky;
  return valid;
}

export function visualDefaults(scheme: keyof Profiles) {
  const { on, ...visual } = scheme === "light" ? lightDefaults : defaults;
  return visual;
}

function resolveLight(light: Options) {
  if (light.autoAccent) light.accent = skyAccents[light.sky];
  return light;
}

export function updateProfiles(
  profiles: Profiles,
  scheme: keyof Profiles,
  patch: Partial<Options>,
): Profiles {
  const next = { ...profiles[scheme], ...patch };
  if (scheme === "light") {
    if (patch.accent !== undefined) next.autoAccent = patch.autoAccent ?? false;
    resolveLight(next);
  }
  const other = scheme === "dark" ? "light" : "dark";
  return {
    ...profiles,
    [scheme]: next,
    [other]: { ...profiles[other], on: next.on },
  };
}

function readProfiles(key: string) {
  const raw = localStorage.getItem(key + ".v2");
  let stored = parse(raw);
  if (raw === null) {
    let old = localStorage.getItem(key);
    if (old === null && key === "bestdonger.aurora-glass.appearance")
      old = localStorage.getItem("local.aurora-glass.appearance");
    stored = { dark: parse(old) };
  }
  const dark = validate(stored?.dark, "dark");
  const light = validate(stored?.light, "light");
  const on = dark.on ?? light.on ?? defaults.on;
  // Older profiles shared Eco across both appearances.
  const mode = stored?.dark?.mode;
  if (
    (["节能", "自动", "高质量"].includes(mode) ? mode : stored?.light?.mode) ===
    "节能"
  )
    dark.blur = light.blur = 0;
  return {
    raw,
    corrupt:
      raw !== null && !Object.keys(dark).length && !Object.keys(light).length,
    profiles: {
      dark: { ...defaults, ...dark, on },
      light: resolveLight({ ...lightDefaults, ...light, on }),
    },
  };
}

export function loadProfiles(key: string, migrate = false): Profiles {
  let profiles = { dark: defaults, light: lightDefaults };
  try {
    const result = readProfiles(key);
    profiles = result.profiles;
    if (migrate && result.raw === null)
      localStorage.setItem(key + ".v2", JSON.stringify(profiles));
  } catch {
    // Keep the loaded profiles even if migration fails.
  }
  return profiles;
}

export function profileStore(
  key: string,
  publish: (profiles: Profiles, saved: boolean) => void,
) {
  const storageKey = key + ".v2";
  let current = loadProfiles(key);
  let pending: Record<keyof Profiles, Partial<Options>> = {
    dark: {},
    light: {},
  };
  let saved = true;
  let waiting = false;

  function merge(base: Profiles): Profiles {
    return {
      dark: { ...base.dark, ...pending.dark },
      light: resolveLight({ ...base.light, ...pending.light }),
    };
  }

  function sync() {
    try {
      current = merge(readProfiles(key).profiles);
      publish(current, saved);
    } catch {
      // A storage event must never discard unsaved edits.
    }
  }

  function flush() {
    waiting = false;
    const { raw, corrupt, profiles } = readProfiles(key);
    current = merge(profiles);
    if (corrupt && raw !== null)
      localStorage.setItem(storageKey + ".backup", raw);
    localStorage.setItem(storageKey, JSON.stringify(current));
    pending = { dark: {}, light: {} };
    saved = true;
    publish(current, saved);
  }

  async function serialize(action: () => void) {
    try {
      const locks = globalThis.navigator?.locks;
      if (locks) await locks.request(storageKey, action);
      else action();
    } catch {
      if (action === flush) {
        waiting = false;
        saved = false;
        publish(current, saved);
      }
    }
  }

  function change(scheme: keyof Profiles, patch: Partial<Options>) {
    current = updateProfiles(current, scheme, patch);
    Object.assign(pending[scheme], patch);
    if (scheme === "light") {
      if (patch.accent !== undefined)
        pending.light.autoAccent = current.light.autoAccent;
      // Switching off pins the visible color even if another tab changes the sky.
      if (patch.autoAccent === false)
        pending.light.accent = current.light.accent;
    }
    const other = scheme === "dark" ? "light" : "dark";
    if (patch.on !== undefined) pending[other].on = patch.on;
    publish(current, saved);
    if (waiting) return;
    waiting = true;
    return serialize(flush);
  }

  return {
    get current() {
      return current;
    },
    change,
    sync,
    migrate: () =>
      serialize(() => {
        current = merge(loadProfiles(key, true));
        publish(current, saved);
      }),
  };
}
