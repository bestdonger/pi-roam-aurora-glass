export const accents = {
  极光青: "#96FFEC",
  冰川蓝: "#83CFFA",
  星云紫: "#B9A2FF",
  翡翠绿: "#83EBC2",
  琥珀金: "#FFD28A",
};

// Two ambient glows, followed by the three bands painted onto the cached texture.
export const skies = {
  Aurora: ["#074b61", "#392370", "#77ffe9", "#519aff", "#b795ff"],
  Midnight: ["#0a2139", "#171c40", "#44769e", "#35559c", "#575595"],
  Nebula: ["#292456", "#4b1c5a", "#8bb2ff", "#b87dff", "#ff8ada"],
  Glacier: ["#103958", "#163b62", "#b5f9ff", "#59c9ff", "#7da3ff"],
  Forest: ["#083d39", "#0a3247", "#82ecbb", "#25998b", "#57beda"],
  "Pure Dark": ["transparent", "transparent"],
} as const;

export const lightSkies = {
  Aurora: ["#67e4c4", "#c0a3ff", "#00cf9c", "#34bde2", "#9955ed"],
  Midnight: ["#838ece", "#c5ccde", "#34429d", "#717bc9", "#e2e6f1"],
  Nebula: ["#ff9ebd", "#ffbe8c", "#ea4c8d", "#ff8bb1", "#ff9b48"],
  Glacier: ["#75d1ff", "#edfaff", "#75e2ff", "#249eea", "#ffffff"],
  Forest: ["#97c88a", "#ffdf83", "#8cbd71", "#398764", "#ffcc53"],
  "Pure Dark": ["transparent", "transparent"],
} as const satisfies Record<keyof typeof skies, readonly string[]>;

export const skyAccents = {
  Aurora: "#007F73",
  Midnight: "#4655B5",
  Nebula: "#B33672",
  Glacier: "#006FA8",
  Forest: "#397441",
  "Pure Dark": "#485466",
} satisfies Record<keyof typeof skies, string>;

// The picker and the page share a backdrop, even when the moving bands are dimmed.
export const lightPreviews = {
  Aurora: `radial-gradient(ellipse at 0% 28%, ${lightSkies.Aurora[0]}, transparent 60%), radial-gradient(ellipse at 94% 76%, ${lightSkies.Aurora[1]}, transparent 61%), #f1f7ff`,
  Midnight: `linear-gradient(168deg, ${lightSkies.Midnight[0]}, ${lightSkies.Midnight[1]} 52%, #f6f7fb 92%)`,
  Nebula: `radial-gradient(ellipse at 14% 70%, ${lightSkies.Nebula[0]}, transparent 64%), radial-gradient(ellipse at 84% 20%, ${lightSkies.Nebula[1]}, transparent 63%), #fff3ed`,
  Glacier: `linear-gradient(128deg, ${lightSkies.Glacier[0]}, ${lightSkies.Glacier[1]} 42%, #ffffff 56%, #9cdcff 85%, #e1f7ff)`,
  Forest: `radial-gradient(ellipse at 95% 5%, ${lightSkies.Forest[1]}, transparent 58%), radial-gradient(ellipse at 0% 82%, ${lightSkies.Forest[0]}, transparent 70%), #eff6dc`,
  "Pure Dark": "#fff",
} satisfies Record<keyof typeof skies, string>;

export const lightAccents: typeof accents = {
  极光青: "#007F73",
  冰川蓝: "#12649A",
  星云紫: "#7045B6",
  翡翠绿: "#16744D",
  琥珀金: "#925600",
};

// WCAG relative luminance. The accent doubles as link text and a button fill.
export function readable(hex: string, scheme: "dark" | "light" = "dark") {
  if (!/^#[\da-f]{6}$/i.test(hex)) return false;
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
  return (
    (scheme === "light"
      ? (0.95 + 0.05) / luminance
      : luminance / (0.042 + 0.05)) >= 4.5
  );
}
