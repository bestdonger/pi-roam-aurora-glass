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
import { useLayoutEffect, useState } from "react";
import { aurora } from "./plugin.ts";
import { activate, paint, preview } from "./appearance.ts";
import { en, zhCN } from "./i18n.ts";
import { load, loadPreferences, type Options } from "./settings.ts";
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
  const { t } = useMessages(messages);
  const me = useMe();
  const owner = me?.kind === "person" && me.owner;
  const [value, set] = useState(() => load(key));
  const [open, show] = useState(false);
  const [saved, report] = useState(true);
  const active = owner && value.on;
  function change(patch: Partial<Options>) {
    const next = { ...value, ...patch };
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      report(true);
    } catch {
      report(false);
    }
  }
  useCommand(settings, owner ? () => show(true) : undefined);
  useCommand(toggle, owner ? () => change({ on: !value.on }) : undefined);
  useLayoutEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === key || e.key === null) set(load(key));
    };
    if (!owner) return;
    set(loadPreferences(key));
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [owner]);
  useLayoutEffect(() => (active ? activate() : undefined), [active]);
  useLayoutEffect(
    () => (active ? paint(value.sky) : undefined),
    [active, value.sky],
  );
  useLayoutEffect(() => (active ? preview(value) : undefined), [active, value]);
  return owner && open ? (
    <Panel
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
