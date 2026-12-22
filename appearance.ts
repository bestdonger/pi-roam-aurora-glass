import { skies } from "./presets.ts";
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
  let previous = root.getAttribute("data-color-scheme");
  const observer = new MutationObserver(dark);
  function dark() {
    previous = root.getAttribute("data-color-scheme");
    if (previous !== "dark") root.dataset.colorScheme = "dark";
    observer.takeRecords();
  }
  observer.observe(root, {
    attributes: true,
    attributeFilter: ["data-color-scheme"],
  });
  dark();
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
    observer.disconnect();
    cancelAnimationFrame(frame);
    root.classList.remove(...classes, motion.hidden, motion.starting);
    if (previous === null) root.removeAttribute("data-color-scheme");
    else root.setAttribute("data-color-scheme", previous);
  };
}

export function paint(sky: Options["sky"]) {
  if (sky !== "Pure Dark") return mountSky(motion.sky, skies[sky].slice(2));
}

export function preview(v: Options) {
  const root = document.documentElement;
  const [left, right] = skies[v.sky];
  const low = v.mode === "节能";
  const blur = low ? 0 : v.blur;
  const filter = (n: number) => (n ? `blur(${n}px) saturate(145%)` : "none");
  const duration = low ? Math.min(80, effects[v.effects]) : effects[v.effects];
  const vars = {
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
  };
  for (const [k, val] of Object.entries(vars))
    root.style.setProperty(`--aurora-${k}`, val);
  root.classList.toggle(base.eco, low);
  return () => {
    for (const k of Object.keys(vars))
      root.style.removeProperty(`--aurora-${k}`);
    root.classList.remove(base.eco);
  };
}
