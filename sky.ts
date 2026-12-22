// Paint once, then move the cached texture in CSS. Keep the texture bounded on Retina screens.
export function mountSky(
  className: string,
  bands: readonly string[],
  canvas = document.createElement("canvas"),
) {
  canvas.className = className;
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = (canvas.width = 1800),
    h = (canvas.height = 1200);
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
  document.body.prepend(canvas);
  return () => canvas.remove();
}
