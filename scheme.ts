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
  const observer = new MutationObserver(notify);
  observer.observe(root, {
    attributes: true,
    attributeFilter: ["data-color-scheme"],
  });
  const systemChanged = () => {
    if (!root.dataset.colorScheme) notify();
  };
  media.addEventListener("change", systemChanged);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", systemChanged);
  };
}
