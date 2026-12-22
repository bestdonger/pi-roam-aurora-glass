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
  Aurora: ["#dbf6ee", "#eee6ff", "#6cdec7", "#89c6f5", "#c1a3fa"],
  Midnight: ["#dce9fa", "#e8e6fc", "#87b4df", "#8f9ee2", "#ababde"],
  Nebula: ["#eae4fc", "#fbe4ef", "#abaff1", "#cc95e8", "#f49ac4"],
  Glacier: ["#e1f7fc", "#e0ecff", "#8adfea", "#6fc7f0", "#9daef6"],
  Forest: ["#e3f4df", "#d9f2ed", "#9ada9d", "#66cba6", "#8cd9d4"],
  "Pure Dark": ["transparent", "transparent"],
} as const satisfies Record<keyof typeof skies, readonly string[]>;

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
