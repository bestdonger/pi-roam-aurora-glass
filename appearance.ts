import type { Scheme } from "./scheme.ts";
import { lightPreviews, lightSkies, skies, skyAccents } from "./presets.ts";
import { maxBlur, type Options } from "./settings.ts";
import { enableChatWidth } from "./chat-width.ts";
import base from "./styles/tokens.module.css";
import nav from "./styles/navigation.module.css";
import chat from "./styles/transcript.module.css";
import controls from "./styles/controls.module.css";

export function activate(chinese = false) {
  const root = document.documentElement;
  const classes = [base, nav, chat, controls].map((m) => m.aurora);
  root.classList.add(...classes);
  root.style.setProperty(
    "--aurora-thinking-icon",
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round'%3E%3Cpath id='half' d='M12 6a3.5 3.5 0 0 0-7 0 4 4 0 0 0-2 6 4 4 0 0 0 2 6 3.5 3.5 0 0 0 7 0V6M5 6q0 2 2 2m-4 4q1-1 3-1m6 2q-3 0-4 3'/%3E%3Cuse href='%23half' transform='translate(24) scale(-1 1)'/%3E%3C/svg%3E")`,
  );
  root.toggleAttribute("data-aurora-zh", chinese);
  const disableChatWidth = enableChatWidth(chinese);
  return () => {
    disableChatWidth();
    root.removeAttribute("data-aurora-zh");
    root.style.removeProperty("--aurora-thinking-icon");
    root.classList.remove(...classes);
  };
}

export function preview(v: Options, scheme: Scheme = "dark") {
  const root = document.documentElement;
  root.dataset.auroraScheme = scheme;
  root.toggleAttribute("data-aurora-pure", v.sky === "Pure Dark");
  root.classList.toggle(base.light, scheme === "light");
  const [left, right, glow, , halo] = (scheme === "light" ? lightSkies : skies)[
    v.sky
  ];
  const blur = Math.min(v.blur, maxBlur);
  const vars = {
    ...(scheme === "light"
      ? { backdrop: lightPreviews[v.sky], tint: skyAccents[v.sky] }
      : {}),
    depth: `${v.depth}%`,
    accent: v.accent,
    left,
    right,
    brightness: String(v.brightness / 100),
    glow: glow ?? "transparent",
    halo: halo ?? "transparent",
    "overlay-filter": blur ? `blur(${blur}px)` : "none",
  };
  for (const [k, val] of Object.entries(vars))
    root.style.setProperty(`--aurora-${k}`, val);
  return () => {
    for (const k of Object.keys(vars))
      root.style.removeProperty(`--aurora-${k}`);
    root.classList.remove(base.light);
    delete root.dataset.auroraScheme;
    root.removeAttribute("data-aurora-pure");
  };
}
