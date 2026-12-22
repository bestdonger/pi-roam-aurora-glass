import type { Scheme } from "./scheme.ts";
import { lightPreviews, lightSkies, skies, skyAccents } from "./presets.ts";
import { effects, speeds, type Options } from "./settings.ts";
import { mountSky } from "./sky.ts";
import base from "./styles/tokens.module.css";
import nav from "./styles/navigation.module.css";
import chat from "./styles/transcript.module.css";
import controls from "./styles/controls.module.css";
import motion from "./styles/motion.module.css";

export function activate() {
  const root = document.documentElement;
  const classes = [base, nav, chat, controls, motion].map((m) => m.aurora);
  root.classList.add(...classes, motion.starting);
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => root.classList.remove(motion.starting));
  });
  const visibility = () =>
    root.classList.toggle(motion.hidden, document.hidden);
  document.addEventListener("visibilitychange", visibility);
  visibility();
  return () => {
    document.removeEventListener("visibilitychange", visibility);
    cancelAnimationFrame(frame);
    root.classList.remove(...classes, motion.hidden, motion.starting);
  };
}

function palette(scheme: Scheme) {
  return scheme === "light" ? lightSkies : skies;
}
export function paint(
  sky: Options["sky"],
  scheme: Scheme = "dark",
  canvas?: HTMLCanvasElement,
) {
  if (sky !== "Pure Dark")
    return mountSky(
      motion.sky,
      palette(scheme)[sky].slice(2),
      canvas,
      scheme === "light" ? sky : undefined,
    );
}

export function preview(v: Options, scheme: Scheme = "dark") {
  const root = document.documentElement;
  root.dataset.auroraScheme = scheme;
  root.toggleAttribute("data-aurora-pure", v.sky === "Pure Dark");
  root.classList.toggle(base.light, scheme === "light");
  const [left, right] = palette(scheme)[v.sky];
  const low = v.mode === "节能";
  const blur = low ? 0 : v.blur;
  const filter = (n: number) =>
    n ? `blur(${n}px) saturate(${scheme === "light" ? 110 : 145}%)` : "none";
  const duration = low ? Math.min(80, effects[v.effects]) : effects[v.effects];
  const vars = {
    ...(scheme === "light"
      ? { backdrop: lightPreviews[v.sky], tint: skyAccents[v.sky] }
      : {}),
    depth: `${v.depth}%`,
    accent: v.accent,
    left,
    right,
    brightness: String(v.brightness / 100),
    speed: `${speeds[v.speed]}s`,
    play: v.motion && !low && v.brightness ? "running" : "paused",
    frost: filter(blur),
    "overlay-filter": filter(blur ? blur + 6 : 0),
    "bar-filter": filter(v.mode === "高质量" ? blur : 0),
    timing: `${duration}ms`,
    "theme-duration":
      low || !duration ? "0ms" : v.effects === "轻柔" ? "150ms" : "250ms",
  };
  for (const [k, val] of Object.entries(vars))
    root.style.setProperty(`--aurora-${k}`, val);
  root.classList.toggle(base.eco, low);
  return () => {
    for (const k of Object.keys(vars))
      root.style.removeProperty(`--aurora-${k}`);
    root.classList.remove(base.eco, base.light);
    delete root.dataset.auroraScheme;
    root.removeAttribute("data-aurora-pure");
  };
}
