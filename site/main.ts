import "./site.css";
import { activate, paint, preview as apply } from "../appearance.ts";
import { accents, skies } from "../presets.ts";
import { defaults, type Options } from "../settings.ts";

const command =
  "pi-roam plugin install git:github.com/bestdonger/pi-roam-aurora-glass@v1.4.1";
const params = new URLSearchParams(location.search);
const demo = params.get("demo") === "1";
if (demo) document.body.classList.add("demo");
const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const each = (selector: string, fn: (el: HTMLElement) => void) =>
  document.querySelectorAll<HTMLElement>(selector).forEach(fn);
const labels = ["极光", "午夜", "星云", "冰川", "森林", "纯黑"];
const accentNames = ["Aurora", "Glacier", "Nebula", "Jade", "Amber"];
let zh =
  params.get("lang")?.startsWith("zh") ??
  (!demo && navigator.language.startsWith("zh"));
const options = { ...defaults };
let deactivate: ReturnType<typeof activate> | undefined;
let clear: ReturnType<typeof apply> | undefined;
let removeSky: ReturnType<typeof paint>;

function preview(patch: Partial<Options> = {}) {
  const repaint =
    !deactivate || (patch.sky !== undefined && options.sky !== patch.sky);
  Object.assign(options, patch);
  if (repaint || !options.on) removeSky?.();
  if (options.on) {
    deactivate ??= activate();
    clear = apply(options);
    if (repaint) removeSky = paint(options.sky);
  } else {
    clear?.();
    deactivate?.();
    deactivate = undefined;
  }
  get("#native").setAttribute("aria-pressed", String(!options.on));
  get("#theme").setAttribute("aria-pressed", String(options.on));
  each("#skies button", (el) =>
    el.setAttribute("aria-pressed", String(el.dataset.sky === options.sky)),
  );
  each("#accents button", (el) =>
    el.setAttribute(
      "aria-pressed",
      String(el.dataset.color === options.accent),
    ),
  );
  for (const k of ["blur", "depth"] as const) {
    get<HTMLInputElement>("#" + k).value = String(options[k]);
    get(`output[for=${k}]`).textContent =
      options[k] + (k === "blur" ? "px" : "%");
  }
  get<HTMLInputElement>("#motion").checked = options.motion;
}
Object.assign(window, { preview });

Object.entries(skies).forEach(([name, colors], i) => {
  const button = document.createElement("button");
  button.dataset.sky = name;
  button.innerHTML = `<i></i><span data-zh="${labels[i]}">${name}</span>`;
  colors.forEach((color, index) =>
    button.style.setProperty(`--s${index}`, color),
  );
  button.onclick = () => preview({ on: true, sky: name as Options["sky"] });
  get("#skies").append(button);
});
Object.entries(accents).forEach(([name, color], i) => {
  const button = document.createElement("button");
  button.dataset.color = color;
  button.style.setProperty("--swatch", color);
  button.innerHTML = `<span data-zh="${name}">${accentNames[i]}</span>`;
  button.onclick = () => preview({ on: true, accent: color });
  get("#accents").append(button);
});
get("#theme").onclick = () => preview({ on: true });
get("#native").onclick = () => preview({ on: false });
get("#reset").onclick = () => preview(defaults);
for (const k of ["blur", "depth"] as const) {
  const input = get<HTMLInputElement>("#" + k);
  input.oninput = () => preview({ on: true, [k]: input.valueAsNumber });
}
const motion = get<HTMLInputElement>("#motion");
motion.onchange = () => preview({ on: true, motion: motion.checked });
function translate() {
  document.documentElement.lang = zh ? "zh-CN" : "en";
  each("[data-zh]", (el) => {
    el.dataset.en ??= el.textContent ?? "";
    el.textContent = (zh ? el.dataset.zh : el.dataset.en)!;
  });
  each("#accents button", (el) => (el.title = el.textContent ?? ""));
  get("#lang").textContent = zh ? "English" : "中文";
}
get("#lang").onclick = () => {
  zh = !zh;
  translate();
};
const statusText = get("#status");
get("#install").title = command;
get("#install").onclick = async () => {
  try {
    await navigator.clipboard.writeText(command);
    statusText.textContent = zh
      ? "已复制，请在终端运行。"
      : "Copied. Paste into your terminal.";
  } catch {
    statusText.textContent = command;
    window.getSelection()?.selectAllChildren(statusText);
  }
};
const copy = get("[data-copy-state]");
copy.onclick = async () => {
  const code = Array.from(document.querySelectorAll("pre b"), (el) =>
    el.textContent?.slice(2),
  ).join("\n");
  try {
    await navigator.clipboard.writeText(code);
    copy.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#check"/></svg>';
    copy.dataset.copyState = "copied";
  } catch {
    copy.textContent = "Select code";
    window.getSelection()?.selectAllChildren(get("pre"));
  }
  setTimeout(() => {
    copy.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#copy"/></svg>';
    copy.dataset.copyState = "idle";
  }, 1800);
};
translate();
preview();
