import { useLayoutEffect, useRef, useState } from "react";
import {
  accents,
  lightAccents,
  lightPreviews,
  readable,
  skies,
} from "./presets.ts";
import {
  visualDefaults,
  effects,
  modes,
  speeds,
  type Options,
  type Profiles,
} from "./settings.ts";
import { en, zhCN, type Translate } from "./i18n.ts";
import css from "./styles/panel.module.css";

function Choice<T extends keyof typeof en>({
  t,
  label,
  options,
  current,
  onPick,
}: {
  t: Translate;
  label: string;
  options: readonly T[];
  current: T;
  onPick: (v: T) => void;
}) {
  return (
    <div className={css.row} role="group" aria-label={label}>
      <span>{label}</span>
      <div className={css.segment}>
        {options.map((item) => (
          <button
            key={item}
            aria-pressed={current === item}
            onClick={() => onPick(item)}
          >
            {t(item)}
          </button>
        ))}
      </div>
    </div>
  );
}
function Hex({
  scheme,
  t,
  color,
  apply,
}: {
  t: Translate;
  scheme: keyof Profiles;
  color: string;
  apply: (hex: string) => void;
}) {
  const [draft, setDraft] = useState(color);
  useLayoutEffect(() => setDraft(color), [color]);
  const valid = readable(draft, scheme);
  return (
    <div>
      <input
        aria-label={t("hex")}
        aria-invalid={!valid}
        aria-describedby={!valid ? "aurora-hint" : undefined}
        value={draft}
        maxLength={7}
        spellCheck={false}
        onFocus={(e) => e.target.select()}
        // React filters same-value changes, but pasting the current HEX pins it.
        onInput={(e) => {
          const hex = e.currentTarget.value.toUpperCase();
          setDraft(hex);
          if (readable(hex, scheme)) apply(hex);
        }}
        onBlur={() => setDraft(color)}
      />
      {!valid && (
        <small id="aurora-hint">
          {draft.length < 7 || !/^#[A-F\d]{6}$/.test(draft)
            ? t("format")
            : t(scheme)}
        </small>
      )}
    </div>
  );
}
export function Panel({
  scheme = "dark",
  system = false,
  locale = "en",
  t = (key) => (locale === "zh-CN" ? zhCN : en)[key],
  value: v,
  change,
  close,
  saved,
}: {
  scheme?: keyof Profiles;
  system?: boolean;
  locale?: "en" | "zh-CN";
  t?: Translate;
  value: Options;
  change: (patch: Partial<Options>) => void;
  close: () => void;
  saved: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const toggle = (name: "on" | "motion" | "autoAccent", label: string) => (
    <label className={css.row}>
      {label}
      <input
        type="checkbox"
        role="switch"
        checked={v[name]}
        onChange={(e) => change({ [name]: e.target.checked })}
      />
    </label>
  );
  const slider = (
    name: "depth" | "blur" | "brightness",
    label: string,
    min: number,
    max: number,
    unit = "%",
  ) => (
    <label className={css.row}>
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={v[name]}
        aria-label={label}
        aria-valuetext={v[name] + unit}
        onChange={(e) => change({ [name]: Number(e.target.value) })}
      />
      <output>
        {v[name]}
        {unit}
      </output>
    </label>
  );
  const low = v.mode === "节能";
  const light = scheme === "light";
  const palette = light ? lightAccents : accents;
  const pure = v.sky === "Pure Dark";
  return (
    <dialog
      ref={ref}
      data-aurora-scheme={scheme}
      className={css.panel}
      aria-labelledby="aurora-title"
      style={{ "--accent": v.accent } as React.CSSProperties}
      onCancel={close}
      onKeyDown={(event) => {
        if (!event.metaKey && !event.ctrlKey) event.stopPropagation();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <header>
        <h2 id="aurora-title">Aurora Glass</h2>

        <a
          href="https://github.com/bestdonger/pi-roam-aurora-glass"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub ↗
        </a>
        <button aria-label={t("close")} onClick={close}>
          ×
        </button>
      </header>
      <main>
        {toggle("on", t("enabled"))}
        <div className={css.row} aria-live="polite">
          <span>{t("current")}</span>
          <span>
            {t(light ? "lightMode" : "darkMode")} ·{" "}
            {t(system ? "system" : "fixed")}
          </span>
        </div>
        <fieldset disabled={!v.on}>
          <legend>{t("appearance")}</legend>
          <div className={css.presets}>
            {(Object.keys(skies) as Options["sky"][]).map((sky) => {
              const [a, b, c, d, e] = skies[sky];
              return (
                <button
                  key={sky}
                  aria-pressed={sky === v.sky}
                  onClick={() => change({ sky })}
                >
                  <span
                    style={{
                      background: light
                        ? lightPreviews[sky]
                        : c
                          ? `radial-gradient(ellipse at 20% 80%,${c},transparent 50%),radial-gradient(ellipse at 80% 35%,${e},transparent 50%),linear-gradient(155deg,${a} 20%,${d},${b} 80%)`
                          : "#000000",
                    }}
                  />
                  {t(sky)}
                </button>
              );
            })}
          </div>
          {light && toggle("autoAccent", t("autoAccent"))}
          <div className={css.row}>
            <span>{t("accent")}</span>
            <div className={css.swatches}>
              {(Object.keys(accents) as (keyof typeof accents)[]).map(
                (title) => {
                  const accent = palette[title];
                  const selected = !v.autoAccent && accent === v.accent;
                  return (
                    <button
                      key={title}
                      aria-label={t(title)}
                      title={t(title)}
                      aria-pressed={selected}
                      style={{ backgroundColor: accent }}
                      onClick={() => change({ accent })}
                    >
                      {selected ? "✓" : ""}
                    </button>
                  );
                },
              )}
            </div>
            <Hex
              key={scheme}
              scheme={scheme}
              t={t}
              color={v.accent}
              apply={(accent) => change({ accent })}
            />
          </div>
          {slider("depth", t("depth"), 20, 90)}
          <fieldset disabled={low}>
            {slider("blur", t("blur"), 0, 40, "px")}
          </fieldset>
          <fieldset disabled={pure}>
            {slider("brightness", t("brightness"), 0, 100)}
          </fieldset>
        </fieldset>
        <fieldset disabled={!v.on}>
          <legend>{t("performance")}</legend>
          <fieldset disabled={pure || low}>
            {toggle("motion", t("motion"))}
            <fieldset disabled={!v.motion}>
              <Choice
                t={t}
                label={t("speed")}
                current={v.speed}
                options={Object.keys(speeds) as Options["speed"][]}
                onPick={(speed) => change({ speed })}
              />
            </fieldset>
          </fieldset>
          <Choice
            t={t}
            label={t("effects")}
            current={v.effects}
            options={Object.keys(effects) as Options["effects"][]}
            onPick={(effects) => change({ effects })}
          />
          <Choice
            t={t}
            label={t("mode")}
            current={v.mode}
            options={modes}
            onPick={(mode) => change({ mode })}
          />
          <small>
            {low
              ? t("ecoHint")
              : v.mode === "自动"
                ? t("autoHint")
                : t("highHint")}
          </small>
          <small className={css.reduced}>{t("reduced")}</small>
        </fieldset>
      </main>
      <footer>
        <button onClick={() => change(visualDefaults(scheme))}>
          {t("reset")}
        </button>
        <small role="status">{saved ? t("saved") : t("unsaved")}</small>
        <button onClick={close}>{t("done")}</button>
      </footer>
    </dialog>
  );
}
