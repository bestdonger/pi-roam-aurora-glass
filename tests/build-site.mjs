import { build } from "esbuild";
import { copyFile, mkdir, rm } from "node:fs/promises";
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
await build({
  entryPoints: ["site/main.ts"],
  bundle: true,
  minify: true,
  loader: { ".module.css": "local-css" },
  outfile: "dist/main.js",
});
await copyFile("site/index.html", "dist/index.html");
await copyFile("assets/logo.svg", "dist/logo.svg");
await copyFile("assets/social.png", "dist/social.png");
