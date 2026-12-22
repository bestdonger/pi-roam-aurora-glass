// Pi sets data-color-scheme only for an explicit choice. Leave that attribute to Pi.
export type Scheme = "light" | "dark";
const darkQuery = "(prefers-color-scheme: dark)";
export function themeSnapshot() {
  const chosen = document.documentElement.dataset.colorScheme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return matchMedia(darkQuery).matches ? "system-dark" : "system-light";
}

export function watchTheme(notify: () => void) {
  const root = document.documentElement;
  const media = matchMedia(darkQuery);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let transition: ViewTransition | undefined;
  let frame = 0;
  const clear = () => {
    cancelAnimationFrame(frame);
    transition?.skipTransition();
    transition = undefined;
    root.removeAttribute("data-aurora-transition");
  };
  const update = () => {
    clear();
    const painted = root.dataset.auroraScheme;
    if (!painted || themeSnapshot().endsWith(painted)) return notify();
    // Keep light-dark() and the plugin palette together until React commits.
    root.toggleAttribute("data-aurora-transition", true);
    if (
      root.style.getPropertyValue("--aurora-theme-duration") === "0ms" ||
      !document.startViewTransition ||
      reduced.matches
    ) {
      notify();
      // Let the new palette paint once before restoring control transitions.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(clear);
      });
      return;
    }
    const current = document.startViewTransition(() => {
      if (transition === current) notify();
    });
    transition = current;
    // A rapid second switch can cancel the snapshot before it is ready.
    void current.ready.catch(() => {});
    current.finished.then(() => {
      if (transition === current) clear();
    });
  };
  const observer = new MutationObserver(update);
  observer.observe(root, {
    attributes: true,
    attributeFilter: ["data-color-scheme"],
  });
  const systemChanged = () => {
    if (!root.dataset.colorScheme) update();
  };
  media.addEventListener("change", systemChanged);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", systemChanged);
    clear();
  };
}
