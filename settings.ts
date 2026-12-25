import { accents, skyAccents, readable, skies } from "./presets.ts";

export const speeds = { 慢速: 42, 标准: 21, 快速: 12 };
export const effects = { 关闭: 0, 轻柔: 120, 标准: 180 };
export const modes = ["自动", "高质量", "节能"] as const;
export type Options = {
  on: boolean;
  depth: number;
  motion: boolean;
  blur: number;
  brightness: number;
  accent: string;
  autoAccent?: boolean;
  sky: keyof typeof skies;
  speed: keyof typeof speeds;
  effects: keyof typeof effects;
  mode: (typeof modes)[number];
};
export const defaults: Options = {
  on: true,
  depth: 28,
  motion: false,
  blur: 5,
  brightness: 72,
  accent: accents.极光青,
  sky: "Aurora",
  speed: "标准",
  effects: "关闭",
  mode: "自动",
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
  range("brightness", 0, 100);
  if (typeof v.on === "boolean") valid.on = v.on;
  if (typeof v.motion === "boolean") valid.motion = v.motion;
  if (typeof v.accent === "string" && readable(v.accent, scheme))
    valid.accent = v.accent.toUpperCase();
  if (scheme === "light") {
    if (typeof v.autoAccent === "boolean" && (v.autoAccent || valid.accent))
      valid.autoAccent = v.autoAccent;
    else if (valid.accent) valid.autoAccent = valid.accent === "#007F73";
  }
  if (v.sky && Object.keys(skies).includes(v.sky)) valid.sky = v.sky;
  if (v.speed && Object.keys(speeds).includes(v.speed)) valid.speed = v.speed;
  if (v.effects && Object.keys(effects).includes(v.effects))
    valid.effects = v.effects;
  if (v.mode && modes.includes(v.mode)) valid.mode = v.mode;
  return valid;
}

function legacy(key: string): Options {
  let raw = localStorage.getItem(key);
  if (raw === null && key === "bestdonger.aurora-glass.appearance")
    raw = localStorage.getItem("local.aurora-glass.appearance");
  return { ...defaults, ...validate(parse(raw), "dark") };
}

function shared({ on, motion, speed, effects, mode }: Options) {
  return { on, motion, speed, effects, mode };
}

export function visualDefaults(scheme: keyof Profiles) {
  const { depth, blur, brightness, accent, sky } =
    scheme === "light" ? lightDefaults : defaults;
  const visual = { depth, blur, brightness, accent, sky };
  return scheme === "light" ? { ...visual, autoAccent: true } : visual;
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
    [other]: { ...profiles[other], ...shared(next) },
  };
}

function readProfiles(key: string) {
  const raw = localStorage.getItem(key + ".v2");
  const stored = parse(raw);
  const dark = raw === null ? legacy(key) : validate(stored?.dark, "dark");
  const light = validate(stored?.light, "light");
  const common = shared({ ...defaults, ...light, ...dark });
  return {
    raw,
    corrupt:
      raw !== null && !Object.keys(dark).length && !Object.keys(light).length,
    profiles: {
      dark: { ...defaults, ...dark, ...common },
      light: resolveLight({ ...lightDefaults, ...light, ...common }),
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
    for (const name of Object.keys(shared(defaults))) {
      if (Object.hasOwn(patch, name))
        Object.assign(pending[other], { [name]: patch[name as keyof Options] });
    }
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
