import "./styles/scheme.module.css";
import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import {
  AutoAwesomeIcon,
  command,
  pageHold,
  useCommand,
  useMe,
  useMessages,
  type Command,
} from "@earendil-works/pi-roam/v1/web";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { aurora } from "./plugin.ts";
import { activate, paint, preview } from "./appearance.ts";
import { en, zhCN } from "./i18n.ts";
import { themeSnapshot, watchTheme } from "./scheme.ts";
import { profileStore, type Options } from "./settings.ts";
import { Panel } from "./settings-panel.tsx";

const messages = aurora.messages({
  en,
  "zh-Hans": zhCN,
  "zh-CN": zhCN,
});
const settings: Command = {
  id: aurora.id("settings"),
  title: messages.message("menu"),
  icon: AutoAwesomeIcon,
};
const toggle: Command = {
  id: aurora.id("toggle"),
  title: messages.message("toggle"),
  icon: AutoAwesomeIcon,
  keys: ["mod+shift+g"],
};
const key = aurora.id("appearance");
function Hold() {
  const { t, locale } = useMessages(messages);
  const chinese = locale?.startsWith("zh") ?? false;
  const me = useMe();
  const owner = me?.kind === "person" && me.owner;
  const theme = useSyncExternalStore(watchTheme, themeSnapshot);
  const scheme = theme.endsWith("dark") ? "dark" : "light";
  const [store] = useState(() =>
    profileStore(key, (next, saved) => {
      set(next);
      report(saved);
    }),
  );
  const [profiles, set] = useState(store.current);
  const value = profiles[scheme];
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [open, show] = useState(false);
  const [saved, report] = useState(true);
  const active = owner && value.on;
  function change(patch: Partial<Options>) {
    void store.change(scheme, patch);
  }
  useCommand(settings, owner ? () => show(true) : undefined);
  useCommand(
    toggle,
    owner ? () => change({ on: !store.current[scheme].on }) : undefined,
  );
  useLayoutEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === key + ".v2" || e.key === null) store.sync();
    };
    if (!owner) return;
    void store.migrate();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [owner, store]);
  useLayoutEffect(
    () => (active ? activate(chinese) : undefined),
    [active, chinese],
  );
  useLayoutEffect(() => {
    if (!active || value.sky === "Pure Dark") {
      canvas.current = null;
      return;
    }
    canvas.current ??= document.createElement("canvas");
    return paint(value.sky, scheme, canvas.current);
  }, [active, value.sky, scheme]);
  useLayoutEffect(
    () => (active ? preview(value, scheme) : undefined),
    [active, value, scheme],
  );
  return owner && open ? (
    <Panel
      scheme={scheme}
      system={theme.startsWith("system-")}
      t={t}
      value={value}
      change={change}
      saved={saved}
      close={() => show(false)}
    />
  ) : null;
}
export default defineFacet((_host, self) => {
  self.contribute(Translations, messages.translations);
  command(self, settings);
  command(self, toggle);
  pageHold(self, Hold);
});
