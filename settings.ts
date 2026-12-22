import { accents, readable, skies } from "./presets.ts";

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
  sky: keyof typeof skies;
  speed: keyof typeof speeds;
  effects: keyof typeof effects;
  mode: (typeof modes)[number];
};
export const defaults: Options = {
  on: true,
  depth: 28,
  motion: true,
  blur: 22,
  brightness: 72,
  accent: accents.极光青,
  sky: "Aurora",
  speed: "标准",
  effects: "标准",
  mode: "自动",
};
export function load(key: string): Options {
  return readPreferences(key, false);
}

// Only the owner's mounted session may copy preferences to the new key.
export function loadPreferences(key: string): Options {
  return readPreferences(key, true);
}

function readPreferences(key: string, migrate: boolean): Options {
  try {
    const raw = localStorage.getItem(key);
    const fallback =
      raw === null && key === "bestdonger.aurora-glass.appearance";
    const v = JSON.parse(
      (fallback
        ? localStorage.getItem("local.aurora-glass.appearance")
        : raw) ?? "null",
    );
    if (!v || typeof v !== "object") return defaults;
    const range = (
      name: "depth" | "blur" | "brightness",
      min: number,
      max: number,
    ) =>
      Number.isInteger(v[name]) && v[name] >= min && v[name] <= max
        ? v[name]
        : defaults[name];
    const value: Options = {
      on: v.on !== false,
      motion: v.motion !== false,
      depth: range("depth", 20, 90),
      blur: range("blur", 0, 40),
      brightness: range("brightness", 0, 100),
      accent:
        typeof v.accent === "string" && readable(v.accent)
          ? v.accent.toUpperCase()
          : defaults.accent,
      sky: Object.keys(skies).includes(v.sky) ? v.sky : defaults.sky,
      speed: Object.keys(speeds).includes(v.speed) ? v.speed : defaults.speed,
      effects: Object.keys(effects).includes(v.effects)
        ? v.effects
        : defaults.effects,
      mode: modes.includes(v.mode) ? v.mode : defaults.mode,
    };
    if (fallback && migrate) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Keep using the previous preferences when storage is read-only.
      }
    }
    return value;
  } catch {
    return defaults;
  }
}
