import type { Options } from "./settings.ts";

// Paint once, then move the cached texture in CSS. Keep the texture bounded on Retina screens.
export function mountSky(
  className: string,
  bands: readonly string[],
  canvas = document.createElement("canvas"),
  lightSky?: Options["sky"],
) {
  canvas.className = className;
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = (canvas.width = 1800),
    h = (canvas.height = 1200);
  if (lightSky) {
    canvas.dataset.lightSky = lightSky;
    paintLight(ctx, lightSky, bands);
  } else {
    delete canvas.dataset.lightSky;
    paintDark(ctx, bands, w, h);
  }
  document.body.prepend(canvas);
  return () => canvas.remove();
}

function paintDark(
  ctx: CanvasRenderingContext2D,
  bands: readonly string[],
  w: number,
  h: number,
) {
  let seed = 36;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = "#f6fbff";
  for (let i = 0; i < 680; i++) {
    ctx.globalAlpha = random() * 0.72;
    ctx.beginPath();
    ctx.arc(random() * w, random() * h, random() * 1.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "lighter";
  bands.forEach((color, j) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, -h * 0.46);
    for (const [at, alpha] of [
      [0, "00"],
      [0.12, "27"],
      [0.19, "ac"],
      [0.26, "66"],
      [0.52, "26"],
      [1, "00"],
    ] as const)
      gradient.addColorStop(at, color + alpha);
    ctx.fillStyle = gradient;
    for (let x = -200; x < w + 200; x++) {
      const t = x / w,
        s = Math.sin;
      const y =
        0.44 +
        0.14 * j +
        0.18 * s(5.7 * t + 0.4 * j) +
        0.06 * s(10 * t + 1.1 * j) +
        0.009 * s(34 * t + j);
      const power = j === 0 ? 1 - t * 0.91 : j === 1 ? 0.42 : 0.1 + t * 0.8;
      ctx.globalAlpha = Math.max(0, (0.545 + 0.24 * s(16 * t + j)) * power);
      ctx.setTransform(1, 0, 0.28 - j * 0.21, 1, x, h * y);
      ctx.fillRect(0, -h * 0.46, 1.1, h * 0.46);
    }
  });
}

function paintLight(
  ctx: CanvasRenderingContext2D,
  sky: Options["sky"],
  [a, b, c]: readonly string[],
) {
  const { width, height } = ctx.canvas;
  ctx.scale(width, height);
  function glow(
    color: string,
    x: number,
    y: number,
    rx: number,
    ry: number,
    angle = 0,
  ) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(rx, ry);
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, color);
    light.addColorStop(0.42, color + "bb");
    light.addColorStop(1, color + "00");
    ctx.fillStyle = light;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  switch (sky) {
    case "Aurora":
      for (const [j, color] of [b, c, a].entries()) {
        const ribbon = ctx.createLinearGradient(0, -0.4, 0, 0.2);
        ribbon.addColorStop(0, color + "00");
        ribbon.addColorStop(0.58, color + "ed");
        ribbon.addColorStop(1, color + "00");
        ctx.fillStyle = ribbon;
        for (let x = 0; x < width; x++) {
          const t = x / width;
          const y =
            0.75 -
            0.19 * j +
            0.23 * Math.sin(t * 6 + j * 1.7) +
            0.06 * Math.sin(t * 12 + j);
          ctx.setTransform(1, 0, 0, height, x, y * height);
          ctx.fillRect(0, -0.4, 1, 0.6);
        }
      }
      ctx.setTransform(width, 0, 0, height, 0, 0);
      glow(c, 0.83, 0.55, 0.45, 0.18, -0.69);
      break;
    case "Midnight": {
      const dusk = ctx.createLinearGradient(0, 0, 0, 1);
      dusk.addColorStop(0, a);
      dusk.addColorStop(0.36, b);
      dusk.addColorStop(0.72, c);
      dusk.addColorStop(1, c + "00");
      ctx.fillStyle = dusk;
      ctx.fillRect(0, 0, 1, 1);
      glow(a, 0.2, 0.17, 0.59, 0.42);
      glow("#ffffff", 0.76, 0.65, 0.52, 0.16, -0.09);
      break;
    }
    case "Nebula":
      glow(b, 0.48, 0.5, 0.62, 0.51);
      glow(a, 0.2, 0.31, 0.43, 0.56);
      glow(c, 0.75, 0.67, 0.48, 0.54);
      glow(c, 0.63, 0.32, 0.22, 0.23);
      glow(a, 0.42, 0.76, 0.28, 0.29);
      break;
    case "Glacier":
      glow(a, 0.44, 0.5, 1.2, 0.65, -0.92);
      glow(b, 0.26, 0.48, 0.96, 0.14, -0.92);
      glow(c, 0.45, 0.53, 1.12, 0.13, -0.92);
      glow(b, 0.71, 0.56, 0.91, 0.19, -0.92);
      glow(c, 0.76, 0.62, 0.95, 0.06, -0.92);
      break;
    case "Forest":
      glow(b, 0.03, 0.72, 0.36, 0.8, -0.24);
      glow(a, 0.81, 0.99, 0.59, 0.34, -0.54);
      glow(a, 0.2, 0.02, 0.54, 0.36);
      glow(c, 0.87, 0.1, 0.62, 0.35, -0.68);
      glow(c, 0.08, 0.4, 0.38, 0.11, 0.65);
      break;
  }
}
